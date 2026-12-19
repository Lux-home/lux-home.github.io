/**
 * LUXHOME — KÝ HỢP ĐỒNG TỪ XA QUA LINK (thêm vào CÙNG dự án Apps Script, sau các file khác)
 * ------------------------------------------------------------------
 *  - Nhân viên / chủ (trang Tạo HĐ mới) tạo "phiên ký": lưu dữ liệu hợp đồng + chữ ký bên A (nếu đã ký)
 *    vào thư mục Drive "LUXHOME KÝ HĐ ĐIỆN TỬ", nhận link ky.html?s=<mã>&k=<khoá bí mật> gửi khách.
 *  - Khách mở link (không cần đăng nhập): xem hợp đồng, tick đồng ý, ký bằng ngón tay → máy chủ ghi
 *    chữ ký + thời điểm + thiết bị; khoá phiên (không ký lại được); báo Admin qua app/Telegram.
 *  - Trình duyệt của khách tạo PDF hợp đồng đã ký và gửi lên → lưu vào Drive cạnh phiên ký.
 *  - Link hết hạn sau 14 ngày.
 */
const KY_FOLDER = 'LUXHOME KÝ HĐ ĐIỆN TỬ';
const KY_HAN_NGAY = 14;

function kyFolder_() {
  const P = PropertiesService.getScriptProperties(), id = P.getProperty('ky_root');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const it = DriveApp.getFoldersByName(KY_FOLDER), f = it.hasNext() ? it.next() : DriveApp.createFolder(KY_FOLDER);
  P.setProperty('ky_root', f.getId());
  return f;
}
function kyFile_(id) {
  if (!/^[A-Za-z0-9]{6,40}$/.test(String(id || ''))) return null;
  const it = kyFolder_().getFilesByName(id + '.json');
  return it.hasNext() ? it.next() : null;
}
function kyRead_(id) { const f = kyFile_(id); if (!f) return null; try { const o = JSON.parse(f.getBlob().getDataAsString('UTF-8')); o._f = f; return o; } catch (e) { return null; } }
function kyWrite_(o) {
  const f = o._f; delete o._f;
  const js = JSON.stringify(o);
  if (f) f.setContent(js); else kyFolder_().createFile(o.id + '.json', js, 'application/json');
  return o;
}
function kyRand_(n) { let s = ''; while (s.length < n) s += Utilities.getUuid().replace(/-/g, ''); return s.slice(0, n); }   // mã ngẫu nhiên (hex)
function kyNow_() { return Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm'); }
function kyPublic_(o) {      // phần khách được xem (không có khoá, không có ghi chú nội bộ)
  return { ok: true, id: o.id, d: o.d, song: !!o.song, kyA: o.kyA || {}, status: o.status, signedAt: o.signedAt || '', bSig: o.bSig || '', pdfOk: !!o.pdfId, het: o.het };
}
function kyCheck_(p) {
  const o = kyRead_(p.s);
  if (!o || !p.k || String(p.k) !== o.k) return { err: { ok: false, err: 'notfound', msg: 'Link không đúng hoặc đã bị huỷ / Invalid or cancelled link' } };
  if (o.status === 'huy') return { err: { ok: false, err: 'huy', msg: 'Link đã bị huỷ / This link was cancelled' } };
  return { o: o };
}

/** Nhân viên / chủ: tạo phiên ký từ dữ liệu hợp đồng đang nhập. */
function kyTao_(p) {
  const who = hdAuth_(p, ['hopdong']);
  if (!who) return { ok: false, err: 'noperm' };
  const d = p.d || {};
  if (!d.B_TEN) return { ok: false, err: 'nothing', msg: 'Chưa có tên khách' };
  const js = JSON.stringify(d); if (js.length > 400000) return { ok: false, err: 'big', msg: 'Dữ liệu quá lớn' };
  const pl = d.LOAI_VB === 'pl';
  const ma = (pl ? 'PL ' : '') + ((d.CAN_HO && d.MA_TOA) ? d.CAN_HO + '-' + d.MA_TOA : (d.CAN_HO || ''));
  const o = { id: Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyMMdd') + kyRand_(8), k: kyRand_(24), t: Date.now(), at: kyNow_(),
    het: Utilities.formatDate(new Date(Date.now() + KY_HAN_NGAY * 864e5), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy'),
    by: { ma: who.ma, ten: who.ten }, ma: ma, ten: String(d.B_TEN || ''), d: d, song: !!p.song, kyA: {}, status: 'cho' };
  ['chu', 'nv'].forEach(k => { const v = (p.kyA || {})[k]; if (v && String(v).length < 300000) { o.kyA[k] = v; o.kyA[k + 'At'] = String((p.kyA || {})[k + 'At'] || ''); } });
  kyWrite_(o);
  try { nkAppend_(who.ma, who.ten, pl ? 'Gửi link ký phụ lục' : 'Gửi link ký HĐ', ma + ' · ' + o.ten, pl ? 'taopl.html' : 'taohd.html', p.devname || ''); } catch (e) {}
  return { ok: true, id: o.id, k: o.k, het: o.het };
}
/** Khách: xem hợp đồng theo link. */
function kyXem_(p) {
  const c = kyCheck_(p); if (c.err) return c.err;
  const o = c.o;
  if (o.status === 'cho' && Date.now() - o.t > KY_HAN_NGAY * 864e5) return { ok: false, err: 'het', msg: 'Link đã hết hạn / This link has expired' };
  if (!o.xem) { o.xem = kyNow_(); kyWrite_(o); }
  return kyPublic_(o);
}
/** Khách: ký. Chỉ ký 1 lần. */
function kyKy_(p) {
  const c = kyCheck_(p); if (c.err) return c.err;
  const o = c.o;
  if (o.status === 'daky') return { ok: false, err: 'daky', msg: 'Hợp đồng đã được ký / Already signed', signedAt: o.signedAt };
  if (Date.now() - o.t > KY_HAN_NGAY * 864e5) return { ok: false, err: 'het', msg: 'Link đã hết hạn / This link has expired' };
  const sig = String(p.sig || '');
  if (!/^data:image\/png;base64,/.test(sig) || sig.length > 300000) return { ok: false, err: 'sig', msg: 'Chữ ký không hợp lệ / Invalid signature' };
  if (!p.dongy) return { ok: false, err: 'dongy', msg: 'Chưa xác nhận đồng ý / Please confirm you agree' };
  o.bSig = sig; o.signedAt = kyNow_(); o.status = 'daky'; o.tKy = Date.now();
  o.bInfo = { ua: String(p.ua || '').slice(0, 300), lang: String(p.lang || '').slice(0, 20), tz: String(p.tz || '').slice(0, 60), ten: String(p.tenXN || '').slice(0, 120) };
  kyWrite_(o);
  const pl = /^PL /.test(o.ma || '');
  try { feedAdd_('kyhd', 'Khách đã ký ' + (pl ? 'phụ lục ' : 'HĐ ') + o.ma + ' · ' + o.ten, o.ten); } catch (e) {}
  try { lxNotify_('ADMIN', '✍️ Khách <b>' + tgEsc_(o.ten) + '</b> đã ký ' + (pl ? 'phụ lục gia hạn' : 'hợp đồng') + ' <b>' + tgEsc_(o.ma) + '</b> lúc ' + o.signedAt, pl ? ['Mở Tạo PLHĐ mới', TG_APP + 'taopl.html'] : ['Mở Tạo HĐ mới', TG_APP + 'taohd.html']); } catch (e) {}
  return kyPublic_(o);
}
/** Khách: gửi file PDF đã ký (trình duyệt khách tạo) để lưu vào Drive. */
function kyLuu_(p) {
  const c = kyCheck_(p); if (c.err) return c.err;
  const o = c.o;
  if (o.status !== 'daky') return { ok: false, err: 'chuaky' };
  if (o.pdfId) return { ok: true, pdfOk: true };
  const b64 = String(p.pdf || ''); if (!b64 || b64.length > 25e6) return { ok: false, err: 'pdf' };
  const d = o.d || {}, bo = s => String(s || '').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim();
  const nk = String(d.NGAY_KY || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  const name = /^PL /.test(o.ma || '')
    // Phụ lục: <mã căn hộ>_<dd.mm.yyyy ký phụ lục>_PLHĐ.pdf
    ? [bo(String(o.ma).replace(/^PL /, '')), (String(d.NGAY_PL || '').match(/^(\d{4})-(\d{2})-(\d{2})/) || []).slice(1).reverse().join('.'), 'PLHĐ'].filter(Boolean).join('_') + '.pdf'
    // Hợp đồng: <mã căn hộ>_<dd.mm.yyyy>_<TÊN SALE>.pdf (giống tên file trong app)
    : [bo(String(o.ma || 'HD')), nk ? nk[3] + '.' + nk[2] + '.' + nk[1] : '', bo((d.MG && d.MG.ten) || d.NV_TEN || '').toUpperCase()].filter(Boolean).join('_') + '.pdf';
  const f = kyFolder_().createFile(Utilities.newBlob(Utilities.base64Decode(b64), 'application/pdf', name));
  o.pdfId = f.getId(); o.pdfName = name; kyWrite_(o);
  try { kyVaoKho_(o, f); } catch (e) { try { lxNotify_('ADMIN', '⚠️ Chưa lưu được HĐ ký điện tử <b>' + tgEsc_(o.ma) + '</b> vào Kho HĐ: ' + tgEsc_(String(e && e.message || e)).slice(0, 200)); } catch (e2) {} }
  return { ok: true, pdfOk: true };
}
/** Khách ký xong → chép PDF vào KHO HĐ (LUXHOME - HỢP ĐỒNG / Tòa / Tháng m-yyyy / P<phòng>),
 *  HĐ thì thêm vào danh sách "Chưa kiểm tra" check-in; báo chuông 🔔 + tin nhắn cho Admin và người tạo link. */
function kyVaoKho_(o, f, im) {
  if (o.khoPath) return;
  const d = o.d || {}, pl = /^PL /.test(o.ma || '');
  const toa = hdClean_(d.MA_TOA).toUpperCase(), phong = hdClean_(d.CAN_HO).toUpperCase();
  if (!toa || !phong) return;
  const ngay = String((pl ? d.NGAY_PL : (d.X_NGAY || d.NGAY_KY)) || '').match(/^(\d{4})-(\d{2})-(\d{2})/)
    || Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM-dd').match(/^(\d{4})-(\d{2})-(\d{2})/);
  const lv2 = 'Tháng ' + (+ngay[2]) + '-' + ngay[1], lv3 = /^P/.test(phong) ? phong : 'P' + phong;
  const dir = hdChild_(hdChild_(hdChild_(hdRoot_(), toa), lv2), lv3);
  const name = o.pdfName || f.getName();
  if (!dir.getFilesByName(name).hasNext()) f.makeCopy(name, dir);
  const path = toa + ' / ' + lv2 + ' / ' + lv3, room = phong + '-' + toa, by = (o.by || {});
  if (!pl && !im) { try { kyTdHD_(name, d, 'Ký điện tử · ' + (by.ten || '')); } catch (e) { try { tdRecord_(name, room, toa, lv2, ngay[3] + '/' + ngay[2] + '/' + ngay[1], 'Ký điện tử · ' + (by.ten || '')); } catch (e2) {} } }
  o.khoPath = path; o.khoAt = kyNow_(); kyWrite_(o);
  let deXuat = '';
  if (!pl && !im) { try { deXuat = kyDeXuatCheckin_(o, name); if (o.dxId) kyWrite_(o); } catch (e) { deXuat = ''; } }
  const txt = (pl ? 'Phụ lục' : 'Hợp đồng') + ' ký điện tử ' + String(o.ma).replace(/^PL /, '') + ' · ' + o.ten + ' đã lưu vào Kho HĐ (' + path + ')' + (pl ? '' : deXuat ? ' — đã tạo đề xuất check-in, chờ duyệt' : ' — cần kiểm tra để check-in');
  if (im) return path;
  try { feedAdd_('kyluu', txt, by.ten || ''); } catch (e) {}
  const html = '📁 <b>' + (pl ? 'Phụ lục' : 'Hợp đồng') + ' đã hoàn thành</b>: khách <b>' + tgEsc_(o.ten) + '</b> đã ký <b>' + tgEsc_(String(o.ma).replace(/^PL /, '')) + '</b>'
    + '\n💾 Đã lưu vào Kho HĐ: ' + tgEsc_(path) + (pl ? '' : '\n🛎️ Cần kiểm tra để check-in (ngày vào ' + ngay[3] + '/' + ngay[2] + '/' + ngay[1] + ').')
    + (deXuat ? '\n📝 Đã tạo sẵn đề xuất "Bổ sung khách check-in" từ dữ liệu hợp đồng' + deXuat + ' — xem lại và bấm Duyệt để ghi vào file QUAN LY KHACH HANG.' : '');
  const link = pl ? ['Mở Lưu HĐ + PL', TG_APP + 'hdkho.html'] : deXuat ? ['Mở trang duyệt', TG_APP + 'khach.html?view=props'] : ['Mở kiểm tra check-in', TG_APP + 'checkin.html'];
  try { lxNotify_('ADMIN', html, link); } catch (e) {}
  if (by.ma && by.ma !== 'ADMIN') { try { lxNotify_(by.ma, html, link); } catch (e) {} }
  return path;
}
/** HĐ ký điện tử → tạo sẵn đề xuất "Bổ sung khách check-in" (bước ①: cho check-in, chưa KT thanh toán) từ dữ liệu hợp đồng.
 *  Admin duyệt ở trang duyệt như đề xuất của nhân viên → ghi khách chính vào file QUAN LY KHACH HANG. Trả về ghi chú phần còn thiếu. */
/** Đơn giá theo tòa (giống Phụ lục 05 trong taohd-noidung.js) — dùng khi hợp đồng không mang sẵn đơn giá (HĐ ký điện tử tạo trước bản sửa) */
const KY_GIA = { dien: 4500, nuoc: 150000, dv: 100000 };
const KY_GIA_TOA = { T61: { nuoc: 200000, dv: 250000 }, T02: { nuoc: 200000, dv: 250000 }, T26: { nuoc: 200000, dv: 250000 }, T16: { nuoc: 200000, dv: 250000 },
  T17: { nuoc: 200000, dv: 250000 }, T1717: { nuoc: 200000, dv: 250000 }, T103: { nuoc: 200000 } };
function kyGia_(d) { const g = Object.assign({}, KY_GIA, KY_GIA_TOA[String(d.MA_TOA || '').toUpperCase().trim()] || {}), so = v => String(v == null ? '' : v).replace(/[^\d]/g, '');
  const mb = /^MB/i.test(String(d.CAN_HO || '').trim());   // mặt bằng: không tính phí dịch vụ
  return { dien: so(d._DIEN) || String(g.dien), nuoc: so(d._NUOC) || String(g.nuoc), dv: mb ? '' : (so(d._DV) || String(g.dv)) }; }
function kyDeXuatCheckin_(o, fileName, opt) {
  opt = opt || {};
  const d = o.d || {}, by = o.by || {};
  const ten = String(d.B_TEN || '').trim(); if (!ten || !d.CAN_HO || !d.MA_TOA) return '';
  const ma = (hdClean_(d.CAN_HO) + '-' + hdClean_(d.MA_TOA)).toUpperCase();
  const dmy = s => { const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[3] + '/' + m[2] + '/' + m[1] : ''; };
  const so = s => String(s == null ? '' : s).replace(/[^\d]/g, '');
  const laVN = q => { q = String(q || '').trim(); return !q || /viet\s*nam|^vn$/i.test(q.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd')); };
  const nk = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim().split(' ').sort().join(' ');
  // đã có đề xuất (chờ duyệt / đã duyệt) cho cùng căn + cùng khách chính trong 45 ngày → không tạo trùng
  try {
    const cu = kpAll_().find(x => x.type === 'add' && x.add && x.add.ma === ma && (x.status === 'cho' || x.status === 'duyet')
      && x.add.step !== 'pay' && nk(((x.add.guests || [])[0] || {}).ten) === nk(ten) && Date.now() - x.t < 45 * 864e5);
    if (cu) { o.dxId = cu.id; o.dxDup = cu.status; return ''; }
  } catch (e) {}
  const vn = laVN(d.B_QUOCTICH);
  const g = { ten: vn ? ten : ten.toUpperCase(), ns: dmy(d.B_NGAYSINH), qt: vn ? 'VN' : 'NN', gt: String(d.B_GIOI || ''), dc: vn ? String(d.B_DIACHI || '') : String(d.B_QUOCTICH || ''),
    bd: dmy(d.NGAY_KY), kt: dmy(d.NGAY_KT), lt: vn ? '' : dmy(d.B_HAN), coc: so(d.COC), tp: so(d.GT), sn: so(d.SO_NGUOI), dck: so(d.CHI_SO_DIEN),
    nuoc: kyGia_(d).nuoc, bt: kyGia_(d).dv, gdien: kyGia_(d).dien, ttnp: dmy(d.Y_NGAY), sale: String((d.MG && d.MG.ten) || ''), lh: String(d.LH_APP || ''), sdt: String(d.LH_SO || '') };
  if (d.B_LOAIGT === 'cccd') g.cccd = so(d.B_SOGT); else g.hc = String(d.B_SOGT || '').toUpperCase().replace(/\s/g, '');
  const guests = [g], thieu = [];
  if (!g.gt) thieu.push('giới tính khách 1');
  if (!vn && !g.lt) thieu.push('hạn lưu trú khách 1');
  const n = +d.SO_KH || 1, P = d.KHP || {};
  for (let k = 2; k <= n; k++) {
    const x = P[k] || P[String(k)] || {};
    if (!x.ten) { thieu.push('thông tin khách ' + k); continue; }
    const v2 = laVN(x.qt), sg = String(x.sogt || '').toUpperCase().replace(/\s/g, '');
    const g2 = { ten: String(x.ten).toUpperCase(), ns: dmy(x.ns), qt: v2 ? 'VN' : 'NN', gt: String(x.gioi || ''), dc: v2 ? '' : String(x.qt || ''), lt: v2 ? '' : dmy(x.han) };
    if (/^\d{9,12}$/.test(sg)) g2.cccd = sg; else g2.hc = sg;
    if (!v2 && !g2.lt) thieu.push('hạn lưu trú khách ' + k);
    if (!sg) thieu.push('số giấy tờ khách ' + k);
    guests.push(g2);
  }
  // Nhân viên đề xuất: BẮT BUỘC đủ thông tin hợp đồng (trừ kiểm tra thanh toán) — thiếu thì báo lỗi, KHÔNG tạo đề xuất
  if (opt.nhanVien) {
    const L = [], mb = /^MB/i.test(String(d.CAN_HO || ''));
    if (!g.ns) L.push('ngày sinh khách 1'); if (!String(d.B_QUOCTICH || '').trim()) L.push('quốc tịch khách 1'); if (!g.cccd && !g.hc) L.push('số hộ chiếu/CCCD khách 1');
    if (!g.bd) L.push('ngày ký / bắt đầu HĐ'); if (!g.kt) L.push('ngày kết thúc HĐ'); if (!g.ttnp) L.push('ngày hết đợt 1');
    if (!g.tp) L.push('giá thuê'); if (!g.coc) L.push('tiền cọc'); if (!g.sn) L.push('số người ở'); if (!g.dck) L.push('chỉ số điện');
    if (!g.nuoc) L.push('đơn giá nước'); if (!g.bt && !mb) L.push('phí dịch vụ'); if (!g.gdien) L.push('đơn giá điện');
    const all = L.concat(thieu);
    if (all.length) { o.dxThieu = all; return ''; }
  }
  guests.forEach(x => Object.keys(x).forEach(k => { if (x[k] === '' || x[k] == null) delete x[k]; }));
  const now = Date.now();
  const p = { t: now, status: 'cho', who: { ma: by.ma || 'ADMIN', ten: (by.ten || 'Admin') + (opt.nhanVien ? '' : ' (ký điện tử)') }, type: 'add',
    add: { type: 'add', ma: ma, guests: guests, force: false, file: fileName, mode: 'ghide', step: 'giayto', chuaKT: false, pdfId: opt.pdfId || '', khoNgay: String(d.X_NGAY || d.NGAY_KY || '').slice(0, 10) },
    kq: (opt.nhanVien ? 'Nhân viên đã kiểm tra giấy tờ ' + guests.length + ' khách lúc ký HĐ' : 'HĐ ký điện tử — dữ liệu lấy từ hợp đồng') + ' · thanh toán: CHƯA KIỂM TRA (Tra soát thanh toán)' + (thieu.length ? ' · còn thiếu: ' + thieu.join(', ') : ''),
    note: opt.nhanVien ? 'Đề xuất từ ' + (opt.nguon || 'Tạo HĐ') : 'Tự tạo khi khách ký ' + (o.signedAt || '') };
  if (!opt.nhanVien) p.tgN = 1;           // tự tạo khi ký: tin báo gửi chung trong tin "hợp đồng đã hoàn thành"
  p.id = KP_PREFIX + now + '_' + Math.random().toString(36).slice(2, 7);
  kpSave_(p);
  o.dxId = p.id;
  return ' (' + guests.length + ' khách' + (thieu.length ? ' · thiếu: ' + thieu.join(', ') : '') + ')';
}
/** Tạo HĐ: nhân viên đã kiểm tra giấy tờ mọi khách → "Đề xuất duyệt check-in" (Admin duyệt là ghi lên QUAN LY KHACH HANG) */
function kyDxCi_(p) {
  const who = hdAuth_(p, ['hopdong', 'checkin', 'checkinout']);
  if (!who) return { ok: false, err: 'noperm', msg: 'Không có quyền' };
  const d = typeof p.d === 'string' ? JSON.parse(p.d) : (p.d || {});
  if (!d.B_TEN || !d.CAN_HO || !d.MA_TOA) return { ok: false, err: 'need', msg: 'Thiếu tên khách / căn hộ / mã tòa' };
  const o = { d: d, by: { ma: who.ma || 'ADMIN', ten: who.owner ? 'Admin' : who.ten } };
  const name = String(p.name || '').replace(/[\\/:*?"<>|]+/g, ' ').trim() || (d.CAN_HO + '-' + d.MA_TOA + '.pdf');
  const nguon = p.nguon === 'pdf' ? 'Nhập HĐ PDF ký tay' : 'Tạo HĐ';
  try { kyTdHD_(name, d, (who.owner ? 'Admin' : who.ten) + ' · ' + nguon); } catch (e) {}
  // PDF hợp đồng gửi kèm: để tạm trong thư mục ký HĐ; Admin duyệt vào QUAN LY KHACH HANG thì tự chép vào Kho HĐ
  let pdfId = '';
  const b64 = String(p.pdf || '').replace(/^data:[^,]*,/, '');
  if (b64 && b64.length < 45e6) { try { pdfId = kyFolder_().createFile(Utilities.newBlob(Utilities.base64Decode(b64), 'application/pdf', 'CHỜ DUYỆT CHECK-IN - ' + name)).getId(); } catch (e) {} }
  const r = kyDeXuatCheckin_(o, name, { nhanVien: true, nguon: nguon, pdfId: pdfId });
  if (o.dxThieu) { try { if (pdfId) DriveApp.getFileById(pdfId).setTrashed(true); } catch (e) {}
    return { ok: false, err: 'thieu', thieu: o.dxThieu, msg: 'Chưa gửi đề xuất — hợp đồng còn thiếu: ' + o.dxThieu.join(', ') }; }
  if (o.dxDup) {
    let kho = '';
    if (pdfId) { try {
      const P = PropertiesService.getScriptProperties(), raw = P.getProperty(o.dxId), x = raw ? JSON.parse(raw) : null;
      if (o.dxDup === 'cho' && x && x.add) { x.add.pdfId = pdfId; x.add.khoNgay = String(d.X_NGAY || d.NGAY_KY || '').slice(0, 10); P.setProperty(o.dxId, JSON.stringify(x)); }
      else if (o.dxDup === 'duyet') kho = kyKhoKhiDuyet_({ pdfId: pdfId, ma: (hdClean_(d.CAN_HO) + '-' + hdClean_(d.MA_TOA)).toUpperCase(), file: name, khoNgay: String(d.X_NGAY || d.NGAY_KY || '') }) || '';
    } catch (e) {} }
    return { ok: true, dup: true, st: o.dxDup, id: o.dxId, kho: kho };
  }
  if (!o.dxId) return { ok: false, err: 'need', msg: 'Không tạo được đề xuất' };
  try { nkAppend_(who.ma || 'ADMIN', who.ten || 'Admin', 'Đề xuất duyệt check-in (' + nguon + ')', d.CAN_HO + '-' + d.MA_TOA + ' · ' + d.B_TEN + r, 'taohd.html', p.devname || ''); } catch (e) {}
  return { ok: true, id: o.dxId };
}
/** Dữ liệu hợp đồng từ Tạo HĐ (giá, cọc, đợt 1, khách, bill chuyển khoản) → cột "Dữ liệu hợp đồng" sheet theo dõi check-in,
 *  để TRA SOÁT THANH TOÁN đối chiếu sao kê. Cùng căn + cùng ngày vào = 1 dòng (đề xuất ở Tạo HĐ rồi ký điện tử không tạo 2 dòng). */
function kyTdHD_(name, d, who) {
  const toa = hdClean_(d.MA_TOA).toUpperCase(), phong = hdClean_(d.CAN_HO).toUpperCase();
  if (!toa || !phong) return;
  const room = phong + '-' + toa;
  const dmy = s => { const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[3] + '/' + m[2] + '/' + m[1] : String(s || ''); };
  const so = v => String(v == null ? '' : v).replace(/[^\d]/g, '');
  const iso = String(d.X_NGAY || d.NGAY_KY || ''), start = dmy(iso), mm = iso.match(/^(\d{4})-(\d{2})/);
  const lv2 = mm ? 'Tháng ' + (+mm[2]) + '-' + mm[1] : '';
  const laVN = q => { q = String(q || '').trim(); return !q || /viet\s*nam|^vn$/i.test(q.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd')); };
  const k1 = { ten: String(d.B_TEN || '').toUpperCase(), ns: dmy(d.B_NGAYSINH), nn: !laVN(d.B_QUOCTICH), gt: String(d.B_GIOI || ''), nuoc: laVN(d.B_QUOCTICH) ? String(d.B_DIACHI || '') : String(d.B_QUOCTICH || ''), han: dmy(d.B_HAN), cccd: '', hc: '' };
  if (d.B_LOAIGT === 'cccd') k1.cccd = so(d.B_SOGT); else k1.hc = String(d.B_SOGT || '').toUpperCase().replace(/\s/g, '');
  const khach = [k1], P = d.KHP || {};
  for (let k = 2; k <= (+d.SO_KH || 1); k++) { const x = P[k] || P[String(k)] || {}; if (!x.ten) continue;
    const sg = String(x.sogt || '').toUpperCase().replace(/\s/g, '');
    khach.push({ ten: String(x.ten).toUpperCase(), ns: dmy(x.ns), nn: !laVN(x.qt), gt: String(x.gioi || ''), nuoc: String(x.qt || ''), han: dmy(x.han), cccd: /^\d{9,12}$/.test(sg) ? sg : '', hc: /^\d{9,12}$/.test(sg) ? '' : sg }); }
  const d1 = d._D1 || {}, T = +so(d.T) || +so(d.GT) || 0, O = +so(d.COC) || 0;
  let X = +d1.X || 0;
  if (!X && T && d.X_NGAY && d.Y_NGAY) { const z = Math.round((new Date(d.Y_NGAY) - new Date(d.X_NGAY)) / 864e5) + 1; if (z > 0) X = Math.round(T * z / 30 / 1000) * 1000; }
  const ck = [].concat(d.CK || []).filter(c => +c.so > 0).map(c => ({ so: +c.so, ngay: String(c.ngay || ''), nd: String(c.nd || '').slice(0, 300) }));
  const h = { nguon: 'taohd', room: room, start: start, end: dmy(d.NGAY_KT), hetDot1: dmy(d.Y_NGAY), phong: T ? String(T) : '', donGia: so(d.GT), coc: so(d.COC),
    soNguoi: so(d.SO_NGUOI), dien: so(d.CHI_SO_DIEN), nuoc: kyGia_(d).nuoc, dv: kyGia_(d).dv, gdien: kyGia_(d).dien, lh: String(d.LH_APP || ''), sdt: String(d.LH_SO || ''),
    mg: String((d.MG && d.MG.ten) || ''), tpd1: X ? String(X) : '', tong: (X || O) ? String(X + O) : '', khach: khach, ck: ck };
  const sh = tdSheet_(), n = sh.getLastRow(), v = n > 1 ? sh.getRange(2, 1, n - 1, 12).getDisplayValues() : [];
  let r = -1;
  for (let i = v.length - 1; i >= 0; i--) if (v[i][0] === name || (String(v[i][1]).toUpperCase() === room && start && v[i][4] === start && v[i][7] !== 'Đã xoá')) { r = i + 2; break; }
  if (r < 0) { tdRecord_(name, room, toa, lv2, start, who); r = sh.getLastRow(); }
  else {   // dòng cũ: giữ bill đã có nếu lần này chưa có bill
    let cu = {}; try { cu = JSON.parse(v[r - 2][11] || '{}'); } catch (e) {}
    if (!h.ck.length && cu.ck && cu.ck.length) h.ck = cu.ck;
    if (v[r - 2][7] === 'Đã xoá') sh.getRange(r, 8).setValue('Chưa kiểm tra');
  }
  sh.getRange(r, 12).setValue(JSON.stringify(h).slice(0, 45000));
}
/** Admin duyệt check-in vào QUAN LY KHACH HANG → chép PDF hợp đồng (gửi kèm đề xuất) vào Kho HĐ: Tòa / Tháng m-yyyy / P<phòng>. Trả về đường dẫn. */
function kyKhoKhiDuyet_(a) {
  if (!a || !a.pdfId) return '';
  const m = String(a.ma || '').toUpperCase().match(/^(.+)-(T?[A-Z0-9]+)$/); if (!m) return '';
  const phong = m[1], toa = m[2];
  const ng = String(a.khoNgay || '').match(/^(\d{4})-(\d{2})/) || Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyy-MM').match(/^(\d{4})-(\d{2})/);
  const lv2 = 'Tháng ' + (+ng[2]) + '-' + ng[1], lv3 = /^P/.test(phong) ? phong : 'P' + phong;
  const src = DriveApp.getFileById(a.pdfId);
  const name = String(a.file || '').trim() || src.getName().replace(/^CHỜ DUYỆT CHECK-IN - /, '');
  const dir = hdChild_(hdChild_(hdChild_(hdRoot_(), toa), lv2), lv3), path = toa + ' / ' + lv2 + ' / ' + lv3;
  if (!dir.getFilesByName(name).hasNext()) src.makeCopy(name, dir);
  try { src.setTrashed(true); } catch (e) {}
  try { feedAdd_('kyluu', 'Duyệt check-in ' + a.ma + ' → đã lưu hợp đồng vào Kho HĐ (' + path + ')', ''); } catch (e) {}
  a.kho = path;
  return path;
}
/* ---------- TIẾN TRÌNH 1 HỢP ĐỒNG: Đã gửi → Khách xem → Đã ký → Lưu kho → Duyệt check-in → KT thanh toán ---------- */
function kyCtx_() {
  let reg = {}; try { reg = JSON.parse(PropertiesService.getScriptProperties().getProperty('khadd_reg') || '{}'); } catch (e) {}
  const td = {}, tdP = {};   // theo tên file; và theo căn + ngày vào (HĐ đã nạp bản quét ở Check-in cũng tính)
  try { const sh = tdSheet_(), n = sh.getLastRow(); if (n > 1) sh.getRange(2, 1, n - 1, 11).getDisplayValues().forEach(r => {
    td[r[0]] = r[7]; const k = String(r[1]).toUpperCase() + '|' + r[4]; const c = tdP[k] || {}; tdP[k] = { st: c.st === 'Đạt' ? c.st : r[7], qlkh: c.qlkh || r[10] }; }); } catch (e) {}
  const kp = {}; try { kpAll_().forEach(x => { kp[x.id] = x.status; }); } catch (e) {}
  return { reg: reg, td: td, tdP: tdP, kp: kp };
}
function kyTienTrinh_(o, ctx) {
  const f = o.pdfName || '', r = ctx.reg[f], tdSt = ctx.td[f] || '', d = o.d || {};
  const m = String(d.X_NGAY || d.NGAY_KY || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  const qp = m ? ctx.tdP[(String(d.CAN_HO || '') + '-' + String(d.MA_TOA || '')).toUpperCase() + '|' + m[3] + '/' + m[2] + '/' + m[1]] : null;   // cùng căn + ngày vào (bản quét)
  const ci = !!r || !!(qp && qp.qlkh);                                      // khách đã vào file QUAN LY KHACH HANG (bước ①)
  const tt = !!(ctx.reg[f + '#pay'] || (r && !r.step) || tdSt === 'Đạt' || (qp && qp.st === 'Đạt'));   // đã KT thanh toán đợt 1
  const dx = o.dxId ? (ctx.kp[o.dxId] || (ci ? 'duyet' : '')) : '';         // đề xuất check-in: cho / duyet / tuchoi / loi
  return { ci: ci, tt: tt, dx: dx, tdSt: tdSt };
}
/** HĐ ký TRÊN MÁY (Xuất PDF có chữ ký điện tử / ký tay rồi xuất): lưu PDF lên máy chủ → cùng chuỗi tự động như ký qua link
 *  (Kho HĐ, danh sách kiểm tra check-in, đề xuất Bổ sung khách check-in, chuông + tin báo). */
function kyLuuMay_(p) {
  const who = hdAuth_(p, ['hopdong']);
  if (!who) return { ok: false, err: 'noperm', msg: 'Không có quyền' };
  const d = typeof p.d === 'string' ? JSON.parse(p.d) : (p.d || {});
  if (!d.B_TEN || !d.CAN_HO || !d.MA_TOA) return { ok: false, err: 'need', msg: 'Thiếu tên khách / căn hộ / mã tòa' };
  const b64 = String(p.pdf || '').replace(/^data:[^,]*,/, ''); if (!b64 || b64.length > 30e6) return { ok: false, err: 'pdf', msg: 'File PDF trống hoặc quá lớn' };
  const bo = s => String(s || '').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim();
  const name = bo(p.name) || 'HD.pdf';
  const P = PropertiesService.getScriptProperties(), key = 'kym_' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, name)).slice(0, 22);
  const cu = P.getProperty(key);
  if (cu && !p.force) { const oc = kyRead_(cu); if (oc && oc.khoPath) return { ok: true, exists: true, path: oc.khoPath, msg: 'Hợp đồng này đã được lưu trước đó' }; }
  const pl = d.LOAI_VB === 'pl';
  const o = { id: Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyMMdd') + kyRand_(8), k: kyRand_(24), t: Date.now(), at: kyNow_(),
    het: '', by: { ma: who.ma, ten: who.ten }, ma: (pl ? 'PL ' : '') + d.CAN_HO + '-' + d.MA_TOA, ten: String(d.B_TEN || ''), d: d, song: !!d.SONG, kyA: {},
    status: 'daky', signedAt: kyNow_(), tKy: Date.now(), may: true, xem: '' };
  const f = kyFolder_().createFile(Utilities.newBlob(Utilities.base64Decode(b64), 'application/pdf', name));
  o.pdfId = f.getId(); o.pdfName = name; kyWrite_(o); P.setProperty(key, o.id);
  try { nkAppend_(who.ma, who.ten, 'Lưu HĐ ký trên máy vào Kho HĐ', o.ma + ' · ' + o.ten, 'taohd.html', p.devname || ''); } catch (e) {}
  kyVaoKho_(o, f);
  return { ok: true, path: o.khoPath || '', dx: !!o.dxId };
}
/** Email báo cáo hằng ngày: HĐ ký điện tử đã lưu kho quá 24 giờ mà khách chưa vào file QUAN LY KHACH HANG */
function kyChoCheckin_() {
  const out = [], ctx = kyCtx_(), it = kyFolder_().getFilesByType('application/json'), now = Date.now();
  while (it.hasNext()) {
    const fj = it.next();
    if (now - fj.getLastUpdated().getTime() > 60 * 864e5) continue;
    try {
      const o = JSON.parse(fj.getBlob().getDataAsString('UTF-8'));
      if (o.status !== 'daky' || !o.khoPath || /^PL /.test(o.ma || '')) continue;
      const t = kyTienTrinh_(o, ctx), tKy = o.tKy || o.t || 0;
      if (t.ci || now - tKy < 864e5) continue;
      out.push({ ma: o.ma, ten: o.ten, ky: o.signedAt || '', by: (o.by || {}).ten || '', may: !!o.may, dx: t.dx, gio: Math.floor((now - tKy) / 36e5) });
    } catch (e) {}
  }
  return out.sort((a, b) => b.gio - a.gio);
}
/** Admin: chép các HĐ / PL đã ký trước đây (đã có PDF, chưa vào kho) vào Kho HĐ — không gửi thông báo. */
function kyKhoBu_(p) {
  if (roleOf_(p.pw) !== 'admin') return { ok: false, err: 'noperm' };
  const it = kyFolder_().getFilesByType('application/json'), out = [];
  while (it.hasNext()) {
    const fj = it.next();
    try {
      const o = JSON.parse(fj.getBlob().getDataAsString('UTF-8')); o._f = fj;
      if (o.status !== 'daky' || !o.pdfId || o.khoPath) continue;
      const path = kyVaoKho_(o, DriveApp.getFileById(o.pdfId), true);
      out.push((o.ma || '') + ' → ' + (path || 'thiếu tòa / phòng'));
    } catch (e) { out.push('lỗi: ' + (e && e.message)); }
  }
  return { ok: true, n: out.length, list: out };
}
/** Nhân viên / chủ: danh sách phiên ký gần đây. */
function kyDs_(p) {
  const who = hdAuth_(p, ['hopdong']);
  if (!who) return { ok: false, err: 'noperm' };
  const out = [], it = kyFolder_().getFilesByType('application/json'), ctx = kyCtx_();
  const fs = []; while (it.hasNext()) { const f = it.next(); fs.push(f); }
  fs.sort((a, b) => b.getLastUpdated() - a.getLastUpdated());
  fs.slice(0, 40).forEach(f => {
    try {
      const o = JSON.parse(f.getBlob().getDataAsString('UTF-8'));
      if (!who.owner && o.by && o.by.ma !== who.ma) return;      // nhân viên chỉ thấy phiên mình tạo
      const tt = kyTienTrinh_(o, ctx);
      out.push({ id: o.id, k: o.k, ma: o.ma, ten: o.ten, at: o.at, het: o.het, status: o.status, signedAt: o.signedAt || '', xem: o.xem || '', by: (o.by || {}).ten || '',
        may: !!o.may, dx: tt.dx, ci: tt.ci, tt: tt.tt,
        pdf: o.pdfId ? 'https://drive.google.com/file/d/' + o.pdfId + '/view' : '', kho: o.khoPath || '' });
    } catch (e) {}
  });
  return { ok: true, list: out };
}
/** Nhân viên / chủ: lấy chữ ký khách về máy để xuất bản đầy đủ (kèm giấy tờ, bill…). */
function kyLay_(p) {
  const who = hdAuth_(p, ['hopdong']);
  if (!who) return { ok: false, err: 'noperm' };
  const o = kyRead_(p.s); if (!o) return { ok: false, err: 'notfound' };
  return { ok: true, id: o.id, d: o.d, song: !!o.song, kyA: o.kyA || {}, bSig: o.bSig || '', signedAt: o.signedAt || '', status: o.status };
}
function kyHuy_(p) {
  const who = hdAuth_(p, ['hopdong']);
  if (!who) return { ok: false, err: 'noperm' };
  const o = kyRead_(p.s); if (!o) return { ok: false, err: 'notfound' };
  if (o.status === 'daky') return { ok: false, err: 'daky', msg: 'Khách đã ký — không huỷ được' };
  o.status = 'huy'; o.huy = kyNow_(); kyWrite_(o);
  return { ok: true };
}
function kyRoute_(a, p) {
  if (a === 'kytao') return kyTao_(p);
  if (a === 'kyxem') return kyXem_(p);
  if (a === 'kyky')  return withLock_(() => kyKy_(p));
  if (a === 'kykhobu') return kyKhoBu_(p);
  if (a === 'kyluumay') return withLock_(() => kyLuuMay_(p));
  if (a === 'kydxci') return withLock_(() => kyDxCi_(p));
  if (a === 'kyluu') return kyLuu_(p);
  if (a === 'kyds')  return kyDs_(p);
  if (a === 'kylay') return kyLay_(p);
  if (a === 'kyhuy') return kyHuy_(p);
  return { ok: false, err: 'unknown' };
}
