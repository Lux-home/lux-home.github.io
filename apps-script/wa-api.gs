/**
 * LUXHOME — GỬI BILL TỰ ĐỘNG QUA WHATSAPP BUSINESS API (Meta Cloud API)
 * ------------------------------------------------------------------
 *  - Cấu hình (chỉ Admin, mật khẩu Admin thật): mã truy cập (token), Phone number ID, tên mẫu tin, ngôn ngữ mẫu.
 *    Lưu trong Script Properties — KHÔNG có trong mã nguồn.
 *  - Gửi: lấy danh sách bill đã nạp ở trang Gửi hóa đơn (nhật ký bill tháng) + số WhatsApp của khách chính
 *    (file QUAN LY KHACH HANG, cột Liên hệ = WhatsApp) → tải ảnh bill lên WhatsApp → gửi mẫu tin có ảnh.
 *    Chạy theo lô (~4 phút/lần), phần còn lại tự chạy tiếp bằng trình kích hoạt mỗi phút cho tới khi xong.
 *  - Gửi xong đánh dấu "Đã gửi" trong nhật ký bill (người gửi: "WhatsApp tự động").
 *  Mẫu tin (tạo trong WhatsApp Manager, loại UTILITY): đầu = HÌNH ẢNH; nội dung có 3 biến {{1}} tên khách, {{2}} mã căn, {{3}} tháng.
 *  (thêm vào CÙNG dự án Apps Script với canho-api.gs, billloi-api.gs, khach-api.gs)
 */
const WA_VER = 'v21.0';
function waP_() { return PropertiesService.getScriptProperties(); }
function waCfg_() { const P = waP_(); return { token: P.getProperty('wa_token') || '', pid: P.getProperty('wa_pid') || '', tpl: P.getProperty('wa_tpl') || 'luxhome_bill', lang: P.getProperty('wa_lang') || 'en' }; }
function waAdmin_(p) { return roleOf_(p.pw) === 'admin'; }
function waGraph_(path, opt) {
  const c = waCfg_(); opt = opt || {};
  const r = UrlFetchApp.fetch('https://graph.facebook.com/' + WA_VER + '/' + path, Object.assign({ muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + c.token } }, opt));
  let j = {}; try { j = JSON.parse(r.getContentText()); } catch (e) {}
  return { code: r.getResponseCode(), j: j };
}
function waErr_(j) { const e = (j && j.error) || {}; return (e.error_user_msg || e.message || 'Lỗi không rõ') + (e.code ? ' (mã ' + e.code + ')' : ''); }

/* ---------- cấu hình ---------- */
function waInfo_(p) {
  if (!waAdmin_(p)) return { ok: false, err: 'noperm', msg: 'Cần mật khẩu Admin' };
  const c = waCfg_(); if (!c.token || !c.pid) return { ok: true, cfg: false };
  const r = waGraph_(c.pid + '?fields=display_phone_number,verified_name,quality_rating');
  return { ok: true, cfg: true, tpl: c.tpl, lang: c.lang, live: r.code === 200, so: r.j.display_phone_number || '', ten: r.j.verified_name || '', chatluong: r.j.quality_rating || '', loi: r.code === 200 ? '' : waErr_(r.j) };
}
function waSetCfg_(p) {
  if (!waAdmin_(p)) return { ok: false, err: 'noperm', msg: 'Cần mật khẩu Admin' };
  const P = waP_();
  if (p.token) P.setProperty('wa_token', String(p.token).trim());
  if (p.pid) P.setProperty('wa_pid', String(p.pid).replace(/\D/g, ''));
  if (p.tpl) P.setProperty('wa_tpl', String(p.tpl).trim());
  if (p.lang) P.setProperty('wa_lang', String(p.lang).trim());
  return waInfo_(p);
}

/* ---------- danh bạ: số WhatsApp của khách chính từng căn ---------- */
function waDanhBa_() {
  const rows = khList_().rows.slice().sort((a, b) => a.row - b.row), map = {};
  let blk = [];
  const xong = () => {
    if (!blk.length) return;
    const ma = String(blk[0].ma || '').toUpperCase().replace(/\s/g, '');
    const chinh = blk.find(r => r.ten) || blk[0], lh = (chinh.sdt ? chinh : blk.find(r => r.sdt)) || chinh;
    if (ma) map[ma] = { ten: String(chinh.ten || ''), sdt: String(lh.sdt || ''), lh: String(lh.lh || '') };
    blk = [];
  };
  rows.forEach(r => { if (blk.length && (r.ma !== blk[0].ma || r.row !== blk[blk.length - 1].row + 1)) xong(); if (r.ma) blk.push(r); else xong(); });
  xong();
  return map;
}
function waSo_(s) {
  let d = String(s || '').replace(/[^\d+]/g, '');
  if (d.charAt(0) === '+') d = d.slice(1);
  else if (d.charAt(0) === '0') d = '84' + d.slice(1);
  d = d.replace(/\D/g, '');
  return d.length >= 10 && d.length <= 15 ? d : '';
}
function waLaWA_(lh) { return /what|^wa\b|\bwa\b|ватс/i.test(String(lh || '')); }

/* ---------- xem trước: căn nào gửi được ---------- */
function waDanhSach_(thang, chiPhong) {
  const bl = blogRead_(thang), db = waDanhBa_(), out = [], bo = [];
  Object.keys(bl.bills).sort().forEach(R => {
    const b = bl.bills[R]; if (!b || b.vacant || !b.link) return;
    if (chiPhong && chiPhong.indexOf(R) < 0) return;
    const c = db[R], id = (String(b.link).match(/[-\w]{25,}/) || [])[0];
    if (!c) return bo.push({ room: R, ly: 'Không thấy căn trong file Quản lý khách hàng' });
    if (!waLaWA_(c.lh)) return bo.push({ room: R, ly: 'Kênh liên hệ: ' + (c.lh || 'chưa có') });
    const so = waSo_(c.sdt); if (!so) return bo.push({ room: R, ly: 'Số điện thoại không hợp lệ: ' + (c.sdt || 'trống') });
    if (!id) return bo.push({ room: R, ly: 'Không đọc được ảnh bill' });
    out.push({ room: R, ten: c.ten, so: so, fid: id, sent: !!bl.sent[R] });
  });
  return { list: out, bo: bo };
}
function waXem_(p) {
  if (!waAdmin_(p)) return { ok: false, err: 'noperm', msg: 'Cần mật khẩu Admin' };
  const r = waDanhSach_(p.thang), q = waQRead_(p.thang);
  return { ok: true, list: r.list, bo: r.bo, q: q ? waTom_(q) : null };
}

/* ---------- hàng đợi gửi ---------- */
function waQKey_(thang) { return 'waq_' + String(thang || '').replace(/[^0-9A-Za-z-]/g, ''); }
function waQRead_(thang) {
  const id = waP_().getProperty(waQKey_(thang)); if (!id) return null;
  try { return JSON.parse(DriveApp.getFileById(id).getBlob().getDataAsString('UTF-8')); } catch (e) { return null; }
}
function waQWrite_(thang, q) {
  const P = waP_(), k = waQKey_(thang), id = P.getProperty(k);
  if (id) { try { DriveApp.getFileById(id).setContent(JSON.stringify(q)); return; } catch (e) {} }
  const f = DriveApp.createFile('LUXHOME_WA_' + k + '.json', JSON.stringify(q), 'application/json'); P.setProperty(k, f.getId());
}
function waTom_(q) {
  const c = { cho: 0, ok: 0, loi: 0 }; q.items.forEach(x => c[x.st] = (c[x.st] || 0) + 1);
  return { thang: q.thang, t: q.t, by: q.by, dung: !!q.dung, tong: q.items.length, cho: c.cho, ok: c.ok, loi: c.loi, xong: !c.cho || !!q.dung,
    loiDs: q.items.filter(x => x.st === 'loi').map(x => ({ room: x.room, so: x.so, err: x.err })) };
}
function waGui_(p) {
  if (!waAdmin_(p)) return { ok: false, err: 'noperm', msg: 'Cần mật khẩu Admin' };
  const c = waCfg_(); if (!c.token || !c.pid) return { ok: false, err: 'nocfg', msg: 'Chưa cài WhatsApp API' };
  const chi = (p.rooms || []).map(r => String(r).toUpperCase().replace(/\s/g, ''));
  const r = waDanhSach_(p.thang, chi.length ? chi : null);
  const list = r.list.filter(x => p.guiLai || !x.sent);
  if (!list.length) return { ok: false, err: 'nothing', msg: 'Không có căn nào cần gửi' };
  const q = { thang: p.thang, t: Date.now(), by: 'Admin', items: list.map(x => ({ room: x.room, ten: x.ten, so: x.so, fid: x.fid, st: 'cho' })) };
  waQWrite_(p.thang, q);
  waP_().setProperty('wa_dang', p.thang);
  waHenGio_();
  waChay(45);                                      // gửi ngay ~45 giây, phần còn lại chạy nền mỗi phút
  return { ok: true, q: waTom_(waQRead_(p.thang)) };
}
function waTT_(p) {
  if (!waAdmin_(p)) return { ok: false, err: 'noperm' };
  const q = waQRead_(p.thang); return { ok: true, q: q ? waTom_(q) : null };
}
function waDung_(p) {
  if (!waAdmin_(p)) return { ok: false, err: 'noperm' };
  return withLock_(() => { const q = waQRead_(p.thang); if (q) { q.dung = true; waQWrite_(p.thang, q); } return { ok: true }; });
}
function waHenGio_() {
  if (ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'waChay')) return;
  ScriptApp.newTrigger('waChay').timeBased().everyMinutes(1).create();
}
function waBoHen_() { ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'waChay').forEach(t => ScriptApp.deleteTrigger(t)); }

/** Chạy hàng đợi (trình kích hoạt mỗi phút gọi hàm này). */
function waChay(giay) {
  const han = Date.now() + ((typeof giay === 'number' ? giay : 270) * 1000);
  const lock = LockService.getUserLock(); if (!lock.tryLock(5000)) return;   // khoá riêng (không chặn các lệnh khác của app)
  try {
    const thang = waP_().getProperty('wa_dang'); if (!thang) { waBoHen_(); return; }
    const q = waQRead_(thang); if (!q || q.dung || !q.items.some(x => x.st === 'cho')) { waBoHen_(); waP_().deleteProperty('wa_dang'); return; }
    const c = waCfg_(); let n = 0;
    for (const x of q.items) {
      if (x.st !== 'cho') continue;
      if (Date.now() > han) break;
      try {
        const blob = DriveApp.getFileById(x.fid).getBlob();
        const up = waGraph_(c.pid + '/media', { method: 'post', payload: { messaging_product: 'whatsapp', type: blob.getContentType() || 'image/jpeg', file: blob } });
        if (up.code !== 200 || !up.j.id) throw new Error('Tải ảnh: ' + waErr_(up.j));
        const tl = String(thang).replace('-', '/');
        const body = { messaging_product: 'whatsapp', to: x.so, type: 'template', template: { name: c.tpl, language: { code: c.lang }, components: [
          { type: 'header', parameters: [{ type: 'image', image: { id: up.j.id } }] },
          { type: 'body', parameters: [{ type: 'text', text: x.ten || 'Customer' }, { type: 'text', text: x.room }, { type: 'text', text: tl }] }] } };
        const r = waGraph_(c.pid + '/messages', { method: 'post', contentType: 'application/json', payload: JSON.stringify(body) });
        if (r.code !== 200) throw new Error(waErr_(r.j));
        x.st = 'ok'; x.mid = ((r.j.messages || [])[0] || {}).id || ''; x.t = Date.now();
        try { blSentMark_({ pw: BL_PW, thang: thang, room: x.room }); } catch (e) {}
      } catch (e) { x.st = 'loi'; x.err = String(e.message || e).slice(0, 200); }
      if (++n % 10 === 0) waQWrite_(thang, q);
    }
    waQWrite_(thang, q);
    if (!q.items.some(x => x.st === 'cho')) {
      waBoHen_(); waP_().deleteProperty('wa_dang');
      const s = waTom_(q);
      try { lxNotify_('ADMIN', '📤 Đã gửi bill WhatsApp tự động tháng ' + thang + ': ' + s.ok + ' thành công, ' + s.loi + ' lỗi.', ['Xem', TG_APP + 'bill.html']); } catch (e) {}
    }
  } finally { lock.releaseLock(); }
}

function waRoute_(a, p) {
  if (a === 'wainfo') return waInfo_(p);
  if (a === 'wacfg')  return waSetCfg_(p);
  if (a === 'waxem')  return waXem_(p);
  if (a === 'wagui')  return waGui_(p);
  if (a === 'watt')   return waTT_(p);
  if (a === 'wadung') return waDung_(p);
  return { ok: false, err: 'unknown' };
}
