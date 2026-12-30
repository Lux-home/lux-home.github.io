/**
 * LUXHOME — BÁO CÁO NGÀY: CHECK-IN / CHECK-OUT + HẠN VISA + HẠN HỢP ĐỒNG
 * (thêm vào CÙNG dự án Apps Script với canho-api.gs, khach-api.gs, hopdong-api.gs)
 * ------------------------------------------------------------------
 *  - 00:00 mỗi đêm: chụp lại danh sách khách trong QUAN LY KHACH HANG (sheet DANH SACH LUU TRU).
 *    So với ảnh chụp đêm trước:
 *      + khách MỚI xuất hiện  = CHECK-IN
 *      + khách BIẾN MẤT       = CHECK-OUT
 *      + khách đổi phòng      = 1 CHECK-OUT (phòng cũ) + 1 CHECK-IN (phòng mới)
 *    Kết quả ghi vào bảng tính "LUXHOME - THEO DÕI CHECK-IN/OUT" (sheet NHẬT KÝ).
 *  - Gửi email 1 lần/ngày, ở GIỜ ĐẦU TIÊN và tới CÁC EMAIL đã cài trong app Lưu trú
 *    (Cài đặt → Email cảnh báo). Nội dung:
 *      1. Check-in / check-out ngày hôm trước, chia theo toà, đủ mã căn + thông tin khách
 *      2. Visa khách NN đã quá hạn
 *      3. Visa khách NN sắp hết hạn trong 5 ngày
 *      4. Hợp đồng đã hết hạn / sắp hết trong 7 ngày
 *      5. Khách NN chưa có ngày hạn lưu trú
 *
 *  CÀI ĐẶT: chọn hàm bcCaiDat → Chạy (1 lần). Gửi thử: chọn hàm bcGuiThu → Chạy.
 */

const BC_NAME = 'LUXHOME - THEO DÕI CHECK-IN/OUT';
const BC_TZ = 'Asia/Ho_Chi_Minh';
const BC_VISA_NGAY = 5;     // báo trước visa sắp hết (ngày)
const BC_HD_NGAY = 7;       // báo trước hợp đồng sắp hết (ngày)
const BC_LOG_HDR = ['Kỳ', 'Ngày', 'Loại', 'Toà', 'Mã căn', 'Tên khách', 'Năm sinh', 'Quốc tịch', 'Quốc gia / Địa chỉ', 'Giới tính',
  'CCCD', 'Hộ chiếu', 'Bắt đầu HĐ', 'Kết thúc HĐ', 'Hạn lưu trú', 'Sale', 'Liên hệ', 'SĐT'];

/* ---------------- lưu trữ ---------------- */
function bcSS_() {
  const P = PropertiesService.getScriptProperties();
  let ss = null, id = P.getProperty('bc_ss');
  if (id) { try { ss = SpreadsheetApp.openById(id); } catch (e) { ss = null; } }
  if (!ss) {
    ss = SpreadsheetApp.create(BC_NAME);
    const nk = ss.getSheets()[0]; nk.setName('NHẬT KÝ'); nk.appendRow(BC_LOG_HDR); nk.setFrozenRows(1);
    const ac = ss.insertSheet('ẢNH CHỤP'); ac.appendRow(['Khoá', 'Dữ liệu (JSON)']); ac.setFrozenRows(1);
    P.setProperty('bc_ss', ss.getId());
  }
  return ss;
}
function bcSheet_(name) { return bcSS_().getSheetByName(name); }

/* ---------------- tiện ích ---------------- */
function bcHom_(offset) {           // 'yyyy-MM-dd' theo giờ VN (offset ngày)
  return Utilities.formatDate(new Date(Date.now() + (offset || 0) * 864e5), BC_TZ, 'yyyy-MM-dd');
}
function bcHienThi_(ymd) { const p = String(ymd).split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : ymd; }
function bcSoNgay_(ymd) { const p = String(ymd).split('-').map(Number); return Date.UTC(p[0], p[1] - 1, p[2]) / 864e5; }
/** Chuỗi ngày trong file → số ngày (UTC). '' nếu không đọc được. Ưu tiên ngày/tháng/năm. */
function bcNgay_(s) {
  const m = String(s || '').trim().match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})/);
  if (!m) return '';
  let a = +m[1], b = +m[2], y = +m[3]; if (y < 100) y += 2000;
  let d = a, mo = b;
  if (a <= 12 && b > 12) { mo = a; d = b; }          // dạng tháng/ngày (kiểu Mỹ)
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return '';
  return Date.UTC(y, mo - 1, d) / 864e5;
}
function bcLaOut_(ten) { return /\(\s*(đã\s*)?out\s*\)/i.test(String(ten || '')); }
function bcKhoa_(o) {
  const id = cmp_(o.hc) || cmp_(o.cccd) || (norm_(o.ten) + '#' + cmp_(o.ns));
  return id + '|' + cmp_(o.ma);
}
function bcDocKhach_() {
  const r = khList_();
  if (!r.ok) throw new Error(r.msg || 'Không đọc được file khách');
  return r.rows.filter(o => o.ten && o.ma && o.toa && !bcLaOut_(o.ten));
}
const BC_GIU = ['toa', 'ma', 'phong', 'ten', 'ns', 'qt', 'gt', 'cccd', 'hc', 'dc', 'bd', 'kt', 'lt', 'sale', 'lh', 'sdt'];
function bcGon_(o) { const x = {}; BC_GIU.forEach(k => { if (o[k]) x[k] = String(o[k]).slice(0, 200); }); return x; }

/* ---------------- chụp danh sách + so sánh ---------------- */
function bcChup_() {
  const P = PropertiesService.getScriptProperties();
  const hom = bcHom_(0), rows = bcDocKhach_(), moi = {};
  rows.forEach(o => { moi[bcKhoa_(o)] = bcGon_(o); });

  const ac = bcSheet_('ẢNH CHỤP'), n = ac.getLastRow(), cu = {};
  if (n > 1) ac.getRange(2, 1, n - 1, 2).getValues().forEach(r => { try { cu[r[0]] = JSON.parse(r[1]); } catch (e) {} });
  const coCu = n > 1 && !!P.getProperty('bc_snapday');

  if (coCu) {
    const ngayGhi = Utilities.formatDate(new Date(), BC_TZ, 'dd/MM/yyyy HH:mm'), log = [];
    const dong = (loai, x) => [hom, ngayGhi, loai, x.toa || '', "'" + (x.ma || ''), x.ten || '', "'" + (x.ns || ''), x.qt || '', x.dc || '', x.gt || '',
      "'" + (x.cccd || ''), "'" + (x.hc || ''), "'" + (x.bd || ''), "'" + (x.kt || ''), "'" + (x.lt || ''), x.sale || '', x.lh || '', "'" + (x.sdt || '')];
    Object.keys(moi).forEach(k => { if (!cu[k]) log.push(dong('CHECK-IN', moi[k])); });
    Object.keys(cu).forEach(k => { if (!moi[k]) log.push(dong('CHECK-OUT', cu[k])); });
    if (log.length) { const nk = bcSheet_('NHẬT KÝ'); nk.getRange(nk.getLastRow() + 1, 1, log.length, BC_LOG_HDR.length).setValues(log); }
  }

  // ghi đè ảnh chụp mới
  ac.getRange(2, 1, Math.max(n - 1, 1), 2).clearContent();
  const data = Object.keys(moi).map(k => [k, JSON.stringify(moi[k])]);
  if (data.length) ac.getRange(2, 1, data.length, 2).setValues(data);

  P.setProperty('bc_prevday', coCu ? (P.getProperty('bc_snapday') || '') : '');
  P.setProperty('bc_snapday', hom);
  return { khach: data.length, soSanh: coCu };
}

/* ---------------- tự chạy mỗi 15 phút ---------------- */
function bcTick() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return;
  try {
    const P = PropertiesService.getScriptProperties(), hom = bcHom_(0);
    const hm = Utilities.formatDate(new Date(), BC_TZ, 'HH:mm');
    if (P.getProperty('bc_snapday') !== hom) bcChup_();                 // lần chạy đầu tiên sau 00:00
    const cfg = tdCfg_(), gio = (cfg.times && cfg.times.length ? cfg.times.slice().sort()[0] : '07:00');
    if (P.getProperty('bc_sentday') !== hom && hm >= gio) {
      P.setProperty('bc_sentday', hom);
      bcGuiBaoCao_();
    }
  } finally { lock.releaseLock(); }
  try { khDemTuDong_(); } catch (e) { Logger.log('khDemTuDong_ lỗi: ' + e); }   // 15 phút/lần: file QLKH có thay đổi → đếm lại số người ở
}

/* ---------------- khách cần khai báo lưu trú (HĐ nạp ngày hôm trước) ---------------- */
function bcKhaiBao_(truoc) {
  const homQua = bcHom_(-1), tu = (truoc && truoc < homQua && bcSoNgay_(homQua) - bcSoNgay_(truoc) <= 7) ? truoc : homQua;
  const out = { ky: tu === homQua ? 'ngày ' + bcHienThi_(homQua) : 'từ ' + bcHienThi_(tu) + ' đến ' + bcHienThi_(homQua), rows: [], hd: 0, chua: 0 };
  try {
    const sh = tdSheet_(), n = sh.getLastRow(); if (n < 2) return out;
    sh.getRange(2, 1, n - 1, TD_HDR.length).getDisplayValues().forEach(r => {
      if (!r[0] || r[7] === 'Đã xoá') return;
      const m = String(r[5]).match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); if (!m) return;
      const ymd = m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
      if (ymd < tu || ymd > homQua) return;
      let d = {}; try { d = JSON.parse(r[11] || '{}'); } catch (x) {}
      const ql = /^Đã bổ sung/.test(r[10]), ks = (d.khach || []);
      out.hd++;
      (ks.length ? ks : [{}]).forEach(k => {
        out.rows.push({ room: r[1], toa: r[2], start: r[4], at: r[5], by: r[6], ten: k.ten || (ks.length ? '' : '(chưa đọc được dữ liệu HĐ — mở app Check-in)'),
          qt: k.nn === false ? 'Việt Nam' : (k.nuoc || ''), gt: k.hc || k.cccd || '', ns: k.ns || '', qlkh: ql });
        if (!ql) out.chua++;
      });
    });
  } catch (x) { out.err = x.message; }
  out.rows.sort((a, b) => String(a.toa).localeCompare(String(b.toa)) || String(a.room).localeCompare(String(b.room)));
  return out;
}

/* ---------------- dựng + gửi email ---------------- */
function bcGuiBaoCao_() {
  const P = PropertiesService.getScriptProperties(), cfg = tdCfg_();
  if (!cfg.emails || !cfg.emails.length) return 'Chưa có email nhận';
  const ky = P.getProperty('bc_snapday') || bcHom_(0), truoc = P.getProperty('bc_prevday') || '';
  const homNay = bcSoNgay_(bcHom_(0));
  const e = s => String(s == null ? '' : s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const td = (s, st) => '<td style="padding:4px 6px;border:1px solid #ddd;' + (st || '') + '">' + e(s) + '</td>';
  const th = s => '<th style="text-align:left;padding:5px 6px;border:1px solid #ddd;background:#f1f5f9;white-space:nowrap">' + s + '</th>';
  const bang = (cot, dongs) => '<table style="border-collapse:collapse;font-size:12.5px;width:100%;margin:4px 0 12px"><tr>' + cot.map(th).join('') + '</tr>' + dongs.join('') + '</table>';

  // ---- 1. Check-in / check-out ----
  const nk = bcSheet_('NHẬT KÝ'), nn = nk.getLastRow();
  const ev = nn > 1 ? nk.getRange(2, 1, nn - 1, BC_LOG_HDR.length).getDisplayValues().filter(r => r[0] === ky) : [];
  const kyChu = !truoc ? '' : (bcSoNgay_(ky) - bcSoNgay_(truoc) === 1 ? 'ngày ' + bcHienThi_(truoc) : 'từ ' + bcHienThi_(truoc) + ' đến hết ngày ' + bcHienThi_(bcHom_(-1)));
  const soIn = ev.filter(r => r[2] === 'CHECK-IN').length, soOut = ev.length - soIn;
  const toaS = {}; ev.forEach(r => { (toaS[r[3]] = toaS[r[3]] || []).push(r); });
  const dsToa = Object.keys(toaS).sort();

  let h = '<div style="font-family:Arial,sans-serif;max-width:980px;color:#13242a">'
    + '<h2 style="color:#b8860b;margin:0 0 2px">LUXHOME · Báo cáo ngày ' + bcHienThi_(bcHom_(0)) + '</h2>'
    + '<p style="margin:0 0 14px;color:#555">Gửi lúc ' + Utilities.formatDate(new Date(), BC_TZ, 'HH:mm dd/MM/yyyy') + '</p>';

  // ---- 0. Khách cần KHAI BÁO LƯU TRÚ: hợp đồng check-in đã nạp ngày hôm trước ----
  const kb = bcKhaiBao_(truoc);
  h += '<h3 style="margin:14px 0 6px;color:#b91c1c">📝 NHẮC KHAI BÁO LƯU TRÚ — hợp đồng check-in nạp ' + e(kb.ky) + ' (' + kb.hd + ' HĐ · ' + kb.rows.length + ' khách)</h3>';
  if (kb.err) h += '<p style="color:#b91c1c">Không đọc được danh sách hợp đồng: ' + e(kb.err) + '</p>';
  else if (!kb.rows.length) h += '<p style="color:#555">Không có hợp đồng check-in mới.</p>';
  else {
    h += '<p style="margin:0 0 6px;color:#b91c1c;font-weight:bold">⚠️ Nhân viên kiểm tra & khai báo lưu trú cho tất cả khách dưới đây' + (kb.chua ? ' — ' + kb.chua + ' khách chưa nhập file QUAN LY KHACH HANG' : '') + '.</p>';
    h += bang(['Mã căn', 'Toà', 'Ngày vào', 'Nạp lúc', 'Người nạp', 'Tên khách', 'Quốc tịch', 'Hộ chiếu / CCCD', 'Ngày sinh', 'File QLKH'], kb.rows.map(o =>
      '<tr>' + td(o.room, 'font-weight:bold') + td(o.toa) + td(o.start) + td(o.at) + td(o.by) + td(o.ten, 'font-weight:bold') + td(o.qt) + td(o.gt) + td(o.ns)
      + td(o.qlkh ? '✅ Đã nhập' : '❌ CHƯA NHẬP', 'font-weight:bold;color:' + (o.qlkh ? '#15803d' : '#b91c1c')) + '</tr>'));
  }

  // ---- 0b. HĐ ký điện tử đã lưu kho > 24 giờ mà chưa duyệt check-in ----
  try {
    const cho = kyChoCheckin_();
    if (cho.length) {
      h += '<h3 style="margin:14px 0 6px;color:#b45309">✍️ HỢP ĐỒNG ĐÃ KÝ CHỜ CHECK-IN QUÁ 24 GIỜ (' + cho.length + ')</h3>'
        + '<p style="margin:0 0 6px;color:#b45309">Đề xuất "Bổ sung khách check-in" đã tạo sẵn — Admin mở app → Check-out và Check-in → duyệt.</p>';
      const DX = { cho: '⏳ Chờ duyệt', tuchoi: '✕ Đã từ chối', loi: '⚠️ Lỗi ghi file', duyet: '✅ Đã duyệt' };
      h += bang(['Mã căn', 'Khách', 'Ký lúc', 'Nhân viên', 'Cách ký', 'Đề xuất check-in', 'Đã chờ'], cho.map(o =>
        '<tr>' + td(o.ma, 'font-weight:bold') + td(o.ten) + td(o.ky) + td(o.by) + td(o.may ? 'Ký trên máy' : 'Link ký') + td(DX[o.dx] || 'Chưa có', 'font-weight:bold')
        + td(o.gio + ' giờ', 'color:#b91c1c;font-weight:bold') + '</tr>'));
    }
  } catch (err) {}

  h += '<h3 style="margin:14px 0 6px;color:#0e7ba8">🛎️ CHECK-IN / CHECK-OUT ' + (kyChu ? kyChu.toUpperCase() : '') + '</h3>';
  if (!truoc) {
    h += '<p style="color:#555">Hệ thống vừa bắt đầu theo dõi — số liệu check-in/check-out sẽ có từ báo cáo ngày mai.</p>';
  } else if (!ev.length) {
    h += '<p style="color:#555">Không có khách check-in hay check-out.</p>';
  } else {
    h += '<p style="margin:0 0 6px"><b style="color:#15803d">' + soIn + ' check-in</b> · <b style="color:#b91c1c">' + soOut + ' check-out</b></p>';
    h += bang(['Toà', 'Check-in', 'Check-out'], dsToa.map(t => {
      const a = toaS[t].filter(r => r[2] === 'CHECK-IN').length;
      return '<tr>' + td(t, 'font-weight:bold') + td(a, 'color:#15803d;text-align:center') + td(toaS[t].length - a, 'color:#b91c1c;text-align:center') + '</tr>';
    }));
    const cot = ['Loại', 'Mã căn', 'Tên khách', 'Năm sinh', 'QT', 'Quốc gia / Địa chỉ', 'Giới tính', 'Bắt đầu HĐ', 'Kết thúc HĐ', 'Hạn lưu trú', 'Sale', 'Liên hệ', 'SĐT'];
    dsToa.forEach(t => {
      const ds = toaS[t].slice().sort((x, y) => (x[2] === y[2] ? 0 : x[2] === 'CHECK-IN' ? -1 : 1) || String(x[4]).localeCompare(String(y[4])));
      const a = ds.filter(r => r[2] === 'CHECK-IN').length;
      h += '<h4 style="margin:10px 0 2px">Toà ' + e(t) + ' — <span style="color:#15803d">' + a + ' in</span> · <span style="color:#b91c1c">' + (ds.length - a) + ' out</span></h4>';
      h += bang(cot, ds.map(r => {
        const mau = r[2] === 'CHECK-IN' ? '#15803d' : '#b91c1c';
        return '<tr>' + td(r[2] === 'CHECK-IN' ? 'IN' : 'OUT', 'font-weight:bold;color:' + mau) + td(r[4], 'font-weight:bold') + td(r[5]) + td(r[6]) + td(r[7]) + td(r[8])
          + td(r[9]) + td(r[12]) + td(r[13]) + td(r[14]) + td(r[15]) + td(r[16]) + td(r[17]) + '</tr>';
      }));
    });
  }

  // ---- 2-5. Hạn visa / hợp đồng (đọc danh sách hiện tại) ----
  let ds = [];
  try { ds = bcDocKhach_(); } catch (err) { h += '<p style="color:#b91c1c">Không đọc được danh sách khách: ' + e(err.message) + '</p>'; }
  const laNN = o => norm_(o.qt) === 'nn';
  const quaVisa = [], sapVisa = [], thieuVisa = [], hetHD = [], sapHD = [];
  ds.forEach(o => {
    if (laNN(o)) {
      const lt = bcNgay_(o.lt);
      if (lt === '') { if (String(o.lt).trim() !== '-') quaVisa.push(Object.assign({}, o, { chuaCo: 1, con: -1e9, lt: '⚠️ CHƯA CÓ HẠN LƯU TRÚ' })); }   // NN quên nhập hạn → coi là QUÁ HẠN
      else if (lt < homNay) quaVisa.push(Object.assign({ con: lt - homNay }, o));
      else if (lt - homNay <= BC_VISA_NGAY) sapVisa.push(Object.assign({ con: lt - homNay }, o));
    }
    const kt = bcNgay_(o.kt);
    if (kt !== '') {
      if (kt < homNay) hetHD.push(Object.assign({ con: kt - homNay }, o));
      else if (kt - homNay <= BC_HD_NGAY) sapHD.push(Object.assign({ con: kt - homNay }, o));
    }
  });
  const theoNgay = (a, b) => a.con - b.con || String(a.ma).localeCompare(String(b.ma));
  const cotKH = ['Toà', 'Mã căn', 'Tên khách', 'Quốc gia', 'Bắt đầu HĐ', 'Kết thúc HĐ', 'Hạn lưu trú', 'Còn (ngày)', 'Sale', 'Liên hệ', 'SĐT'];
  const dongKH = (o, mau) => '<tr>' + td(o.toa) + td(o.ma, 'font-weight:bold') + td(o.ten) + td(o.dc) + td(o.bd) + td(o.kt) + td(o.lt)
    + td(o.chuaCo ? 'chưa có' : o.con == null ? '' : o.con, 'text-align:center;font-weight:bold;color:' + mau) + td(o.sale) + td(o.lh) + td(o.sdt) + '</tr>';
  const muc = (tieuDe, mau, list) => '<h3 style="margin:16px 0 6px;color:' + mau + '">' + tieuDe + ' (' + list.length + ')</h3>'
    + (list.length ? bang(cotKH, list.sort(theoNgay).map(o => dongKH(o, mau))) : '<p style="color:#555">Không có.</p>');

  h += muc('⛔ VISA KHÁCH NN ĐÃ QUÁ HẠN (gồm khách chưa có hạn lưu trú)', '#b91c1c', quaVisa);
  h += muc('⚠️ VISA KHÁCH NN SẮP HẾT HẠN (trong ' + BC_VISA_NGAY + ' ngày)', '#b45309', sapVisa);
  h += muc('📄 HỢP ĐỒNG ĐÃ HẾT HẠN', '#b91c1c', hetHD);
  h += muc('📄 HỢP ĐỒNG SẮP HẾT HẠN (trong ' + BC_HD_NGAY + ' ngày)', '#b45309', sapHD);

  h += '<p style="margin-top:16px"><a href="https://lux-home.github.io/luutru.html">Mở app Lưu trú</a> · '
    + '<a href="' + bcSS_().getUrl() + '">Xem nhật ký check-in/check-out</a></p></div>';

  const subject = 'LUXHOME · Báo cáo ngày ' + bcHienThi_(bcHom_(0)).slice(0, 5) + ': '
    + (kb.rows.length ? kb.rows.length + ' khách cần khai báo lưu trú · ' : '')
    + (truoc ? soIn + ' check-in, ' + soOut + ' check-out · ' : '')
    + quaVisa.length + ' visa quá hạn, ' + sapVisa.length + ' sắp hết · ' + hetHD.length + ' HĐ hết hạn';
  MailApp.sendEmail({ to: cfg.emails.join(','), subject: subject, htmlBody: h, name: 'LUXHOME' });
  return 'Đã gửi tới ' + cfg.emails.join(', ');
}

/* ---------------- chạy tay trong trình soạn thảo ---------------- */
/** Chạy 1 lần: tạo lịch tự chạy 15 phút/lần, chụp danh sách đầu tiên, gửi email thử. */
function bcCaiDat() {
  if (!ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'bcTick'))
    ScriptApp.newTrigger('bcTick').timeBased().everyMinutes(15).create();
  const P = PropertiesService.getScriptProperties();
  if (!P.getProperty('bc_snapday')) Logger.log('Chụp danh sách đầu tiên: ' + JSON.stringify(bcChup_()));
  Logger.log(bcGuiBaoCao_());
}
/** Gửi thử báo cáo ngay (không đổi lịch). */
function bcGuiThu() { Logger.log(bcGuiBaoCao_()); }
/** Tắt báo cáo ngày (xoá lịch tự chạy). */
function bcTat() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'bcTick').forEach(t => ScriptApp.deleteTrigger(t));
  Logger.log('Đã tắt báo cáo ngày');
}
