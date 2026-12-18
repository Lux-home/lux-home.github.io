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
  if (!pl && !im) { try { tdRecord_(name, room, toa, lv2, ngay[3] + '/' + ngay[2] + '/' + ngay[1], 'Ký điện tử · ' + (by.ten || '')); } catch (e) {} }
  o.khoPath = path; o.khoAt = kyNow_(); kyWrite_(o);
  let deXuat = '';
  if (!pl && !im) { try { deXuat = kyDeXuatCheckin_(o, name); } catch (e) { deXuat = ''; } }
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
function kyDeXuatCheckin_(o, fileName) {
  const d = o.d || {}, by = o.by || {};
  const ten = String(d.B_TEN || '').trim(); if (!ten || !d.CAN_HO || !d.MA_TOA) return '';
  const ma = (hdClean_(d.CAN_HO) + '-' + hdClean_(d.MA_TOA)).toUpperCase();
  const dmy = s => { const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[3] + '/' + m[2] + '/' + m[1] : ''; };
  const so = s => String(s == null ? '' : s).replace(/[^\d]/g, '');
  const qtTxt = String(d.B_QUOCTICH || '').trim();
  const vn = !qtTxt || /viet\s*nam|^vn$/i.test(qtTxt.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd'));
  const g = { ten: vn ? ten : ten.toUpperCase(), ns: dmy(d.B_NGAYSINH), qt: vn ? 'VN' : 'NN', dc: vn ? String(d.B_DIACHI || '') : qtTxt,
    bd: dmy(d.NGAY_KY), kt: dmy(d.NGAY_KT), coc: so(d.COC), tp: so(d.GT), sn: so(d.SO_NGUOI), dck: so(d.CHI_SO_DIEN),
    ttnp: dmy(d.Y_NGAY), sale: String((d.MG && d.MG.ten) || ''), lh: String(d.LH_APP || ''), sdt: String(d.LH_SO || '') };
  if (d.B_LOAIGT === 'cccd') g.cccd = so(d.B_SOGT); else g.hc = String(d.B_SOGT || '').toUpperCase().replace(/\s/g, '');
  Object.keys(g).forEach(k => { if (g[k] === '' || g[k] == null) delete g[k]; });
  const thieu = [];
  if (!vn) thieu.push('hạn lưu trú');
  if ((+d.SO_KH || 1) > 1) thieu.push((+d.SO_KH - 1) + ' khách ở cùng (chỉ có ảnh giấy tờ)');
  thieu.push('giới tính', 'đơn giá nước / dịch vụ');
  const now = Date.now();
  const p = { t: now, status: 'cho', who: { ma: by.ma || 'ADMIN', ten: (by.ten || 'Admin') + ' (ký điện tử)' }, type: 'add',
    add: { type: 'add', ma: ma, guests: [g], force: false, file: fileName, mode: 'ghide', step: 'giayto', chuaKT: false },
    kq: 'HĐ ký điện tử — dữ liệu lấy từ hợp đồng · thanh toán: CHƯA KIỂM TRA · cần bổ sung sau: ' + thieu.join(', '),
    note: 'Tự tạo khi khách ký link ' + (o.signedAt || ''), tgN: 1 };
  p.id = KP_PREFIX + now + '_' + Math.random().toString(36).slice(2, 7);
  kpSave_(p);
  return ' (thiếu: ' + thieu.join(', ') + ')';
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
  const out = [], it = kyFolder_().getFilesByType('application/json');
  const fs = []; while (it.hasNext()) { const f = it.next(); fs.push(f); }
  fs.sort((a, b) => b.getLastUpdated() - a.getLastUpdated());
  fs.slice(0, 40).forEach(f => {
    try {
      const o = JSON.parse(f.getBlob().getDataAsString('UTF-8'));
      if (!who.owner && o.by && o.by.ma !== who.ma) return;      // nhân viên chỉ thấy phiên mình tạo
      out.push({ id: o.id, k: o.k, ma: o.ma, ten: o.ten, at: o.at, het: o.het, status: o.status, signedAt: o.signedAt || '', xem: o.xem || '', by: (o.by || {}).ten || '',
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
  if (a === 'kyluu') return kyLuu_(p);
  if (a === 'kyds')  return kyDs_(p);
  if (a === 'kylay') return kyLay_(p);
  if (a === 'kyhuy') return kyHuy_(p);
  return { ok: false, err: 'unknown' };
}
