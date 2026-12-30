/**
 * LUXHOME — THEO DÕI CÔNG NỢ (trang congno.html)
 * ------------------------------------------------------------------
 *  Dữ liệu mỗi tháng bill lưu 1 file JSON trên Drive của Admin (thư mục LUXHOME_CONGNO):
 *   { thang:'12/2026', han:'03/12/2026', tu:'25/11/2026', bills:[{ma,ten,qt,lh,sdt,thue,dien,kwh,nuoc,dv,khac,tong,inb}],
 *     t, by, gan:{ txKey: 'MÃ CĂN' | '#BO' }, tm:{ 'MÃ CĂN':[{id,so,ngay,ghi,by,t}] }, gc:{ 'MÃ CĂN':{txt,by,t} } }
 *  Sao kê dùng chung với mục Bổ sung khách check-in (skget / skput — saoke-api.gs).
 *   cnlist  : {}                                   → { ok, months:[{thang,n,tong,t}] }
 *   cnget   : { thang }                            → { ok, data }
 *   cnbills : { thang, han, tu, bills }            → CHỈ ADMIN — nạp / thay danh sách bill (giữ gán tay, tiền mặt, ghi chú)
 *   cnset   : { thang, kind, ... }                 → Admin + nhân viên có quyền Quản lý thanh toán
 *        kind 'gan'  { key, ma }   gán giao dịch cho căn ('' = bỏ gán, '#BO' = không phải tiền thuê)
 *        kind 'tm'   { ma, so, ngay, ghi }         thêm khoản thu tiền mặt / khác
 *        kind 'xoatm'{ ma, id }
 *        kind 'gc'   { ma, txt }                    ghi chú căn
 *   cnlich  : { thang, lich? }                    → lịch thu tiền mặt dùng chung (đọc / lưu)
 *   cnanh   : { thang, mas:[MÃ] }               → đọc chữ ảnh bill (Gửi hóa đơn) → { ok, anh:{MÃ:{text,link}}, cho:[MÃ chưa đọc kịp] }
 *   cntoado : { sua?:{ma,lat,lng} }             → { ok, toa:{ T03:{lat,lng,dc,map,src} } } — tọa độ tòa (Lịch thu tiền mặt)
 *  (thêm vào CÙNG dự án Apps Script với canho-api.gs, hopdong-api.gs)
 */
const CN_PERM = ['congno', 'bill', 'quanlythanhtoan'];

/** Lịch thu tiền mặt: Admin + MỌI nhân viên (token app phụ hợp lệ, không cần quyền riêng) */
function cnLtAuth_(p) {
  const a = hdAuth_(p, CN_PERM); if (a) return a;
  if (p.tok) { const w = nvWho_(p.tok, p.dev, p.devname); if (w) return { ok: true, owner: false, ma: w.ma, ten: w.ten, lt: true }; }
  return null;
}
/** Báo lên app cho Admin + mọi nhân viên đã bật thông báo (cả người vừa làm) + bảng tin chuông. */
function cnBaoTatCa_(html, tru) {
  try {
    const ds = {}; ds.ADMIN = 1;
    pushSubs_().forEach(s => { if (s.who) ds[String(s.who).toUpperCase()] = 1; });
    try { Object.keys(tgChats_()).forEach(k => { ds[k] = 1; }); } catch (e) {}
    Object.keys(ds).forEach(w => { lxNotify_(w, html, ['Mở Lịch thu tiền mặt', TG_APP + 'lichthu.html']); });   // MỌI người, kể cả người vừa làm
  } catch (e) {}
  try { feedAdd_('lichthu', String(html).replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/\n/g, ' · '), tru || ''); } catch (e) {}   // bảng tin chuông 🔔
}
/** Lịch thu: số tiền bill + khoản đã thu, CHỈ của các căn trong lịch tháng đó (nhân viên không xem cả bảng công nợ). */
function cnLtGet_(p) {
  const who = cnLtAuth_(p); if (!who) return { ok: false, err: 'noperm' };
  const d = cnRead_(p.thang); if (!d) return { ok: true, data: null, owner: !!who.owner, who: who.ten };
  const f = cnLichFile_(p.thang, false); let mas = {};
  if (f) { try { (JSON.parse(f.getBlob().getDataAsString('UTF-8')).rows || []).forEach(r => { mas[cnRoom_(r.ma)] = 1; }); } catch (e) {} }
  let pm = p.mas; if (typeof pm === 'string') { try { pm = JSON.parse(pm); } catch (e) { pm = pm.split(','); } }
  (pm || []).slice(0, 400).forEach(m => { if (cnRoom_(m)) mas[cnRoom_(m)] = 1; });   // căn vừa thêm vào lịch (chưa kịp lưu)
  const tm = {}; Object.keys(d.tm || {}).forEach(k => { if (mas[k]) tm[k] = d.tm[k]; });
  return { ok: true, owner: !!who.owner, who: who.ten, data: { thang: d.thang, file: d.file, n: (d.bills || []).length, bills: (d.bills || []).filter(b => mas[b.ma]), tm: tm } };
}
function cnKey_(thang) { const m = String(thang || '').match(/^(\d{1,2})\/(\d{4})$/); return m ? m[2] + '-' + ('0' + m[1]).slice(-2) : ''; }
function cnFolder_() {
  const P = PropertiesService.getScriptProperties(), id = P.getProperty('cn_folder');
  if (id) { try { const f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (e) {} }
  const f = DriveApp.createFolder('LUXHOME_CONGNO'); P.setProperty('cn_folder', f.getId()); return f;
}
function cnFile_(thang, create) {
  const k = cnKey_(thang); if (!k) return null;
  const it = cnFolder_().getFilesByName('CONGNO_' + k + '.json');
  if (it.hasNext()) return it.next();
  return create ? cnFolder_().createFile('CONGNO_' + k + '.json', '{}', 'application/json') : null;
}
function cnRead_(thang) { const f = cnFile_(thang, false); if (!f) return null; try { return JSON.parse(f.getBlob().getDataAsString('UTF-8')) || null; } catch (e) { return null; } }
function cnWrite_(thang, d) { cnFile_(thang, true).setContent(JSON.stringify(d)); }
function cnRoom_(s) { return String(s || '').toUpperCase().replace(/\s+/g, ''); }

function cnList_(p) {
  if (!hdAuth_(p, CN_PERM)) {
    if (!(p.lt && cnLtAuth_(p))) return { ok: false, err: 'noperm' };
    const ms = [], it = cnFolder_().getFiles();   // nhân viên (Lịch thu): chỉ tên tháng có lịch / bill
    while (it.hasNext()) { const m = it.next().getName().match(/^(?:CONGNO|LICHTHU)_(\d{4})-(\d{2})\.json$/); if (m && !ms.some(x => x.k === m[1] + m[2])) ms.push({ thang: +m[2] + '/' + m[1], k: m[1] + m[2] }); }
    ms.sort((a, b) => b.k.localeCompare(a.k)); return { ok: true, months: ms };
  }
  const out = [], it = cnFolder_().getFiles();
  while (it.hasNext()) {
    const f = it.next(), m = f.getName().match(/^CONGNO_(\d{4})-(\d{2})\.json$/); if (!m) continue;
    let d = {}; try { d = JSON.parse(f.getBlob().getDataAsString('UTF-8')) || {}; } catch (e) {}
    out.push({ thang: +m[2] + '/' + m[1], k: m[1] + m[2], n: (d.bills || []).length, tong: (d.bills || []).reduce((a, b) => a + (+b.tong || 0), 0), t: d.t || 0 });
  }
  out.sort((a, b) => b.k.localeCompare(a.k));
  return { ok: true, months: out };
}
function cnGet_(p) {
  const who = hdAuth_(p, CN_PERM); if (!who) return { ok: false, err: 'noperm' };
  const d = cnRead_(p.thang);
  return { ok: true, data: d, owner: !!who.owner, who: who.ten };
}
function cnBills_(p) {
  const who = hdAuth_(p, CN_PERM); if (!who || !who.owner) return { ok: false, err: 'noperm', msg: 'Chỉ Admin được nạp danh sách bill' };
  if (!cnKey_(p.thang)) return { ok: false, err: 'thang', msg: 'Tháng không hợp lệ' };
  const N = v => Math.round(+v || 0), S = (v, n) => String(v == null ? '' : v).slice(0, n || 120);
  const bills = (p.bills || []).slice(0, 3000).map(b => ({ ma: cnRoom_(b.ma), ten: S(b.ten), qt: S(b.qt, 10), lh: S(b.lh, 20), sdt: S(b.sdt, 40),
    thue: N(b.thue), dien: N(b.dien), kwh: N(b.kwh), nuoc: N(b.nuoc), dv: N(b.dv), khac: N(b.khac), ghik: S(b.ghik, 200), tong: N(b.tong), inb: b.inb ? 1 : 0 }))
    .filter(b => b.ma && b.tong > 0);
  if (!bills.length) return { ok: false, err: 'nothing', msg: 'Không có bill nào có tổng tiền > 0' };
  return withLock_(() => {
    const old = cnRead_(p.thang) || {};
    const d = { thang: p.thang, han: S(p.han, 12), tu: S(p.tu, 12), bills: bills, file: S(p.file, 200), t: Date.now(), by: who.ten,
      gan: old.gan || {}, tm: old.tm || {}, gc: old.gc || {} };
    cnWrite_(p.thang, d);
    try { nkAppend_('ADMIN', 'Admin', 'Nạp bill công nợ tháng ' + p.thang, bills.length + ' căn · ' + d.file, 'congno.html', ''); } catch (e) {}
    return { ok: true, n: bills.length, t: d.t };
  });
}
function cnSet_(p) {
  const who = hdAuth_(p, CN_PERM) || (p.lt && /^(tm|xoatm|yctm)$/.test(p.kind) ? cnLtAuth_(p) : null); if (!who) return { ok: false, err: 'noperm' };
  if ((p.kind === 'xoatm' || p.kind === 'duyettm') && !who.owner) return { ok: false, err: 'noperm', msg: 'Chỉ Admin được thu hồi khoản đã thu — hãy gửi đề xuất thu hồi' };
  let bao = null;
  const kq = withLock_(() => {
    let d = cnRead_(p.thang);
    if (!d && p.kind === 'tm' && cnKey_(p.thang)) d = { thang: p.thang, bills: [], file: '', t: 0, by: '', gan: {}, tm: {}, gc: {} };   // chưa nạp IN_Bill: Lịch thu dùng số tiền đọc từ ảnh bill
    if (!d) return { ok: false, err: 'nodata', msg: 'Tháng này chưa có danh sách bill' };
    d.gan = d.gan || {}; d.tm = d.tm || {}; d.gc = d.gc || {};
    const ma = cnRoom_(p.ma); let log = '';
    if (p.kind === 'gan') {
      const key = String(p.key || '').slice(0, 300); if (!key) return { ok: false, err: 'key' };
      if (!ma) delete d.gan[key]; else d.gan[key] = ma === '#BO' ? '#BO' : ma;
      log = (ma === '#BO' ? 'Bỏ qua giao dịch' : ma ? 'Gán giao dịch cho ' + ma : 'Bỏ gán giao dịch') + ' · ' + key.split('|').slice(0, 2).join(' · ');
    } else if (p.kind === 'tm') {
      if (!ma || !(+p.so)) return { ok: false, err: 'bad' };
      (d.tm[ma] = d.tm[ma] || []).push({ id: Utilities.getUuid().slice(0, 8), so: Math.round(+p.so), ngay: String(p.ngay || '').slice(0, 12), ghi: String(p.ghi || '').slice(0, 200), by: who.ten, t: Date.now() });
      log = 'Ghi thu khác ' + ma + ': ' + Math.round(+p.so).toLocaleString('vi-VN') + 'đ' + (p.ghi ? ' · ' + p.ghi : '');
      // báo lên app (chuông / thông báo đẩy + Telegram nếu có) cho Admin
      const bl = (d.bills || []).filter(x => x.ma === ma)[0] || (+p.btong ? { ten: String(p.bten || '').slice(0, 80), tong: +p.btong } : null), da = d.tm[ma].reduce((s, x) => s + (+x.so || 0), 0), VN = n => Math.round(+n || 0).toLocaleString('vi-VN');
      bao = '💵 <b>Đã thu ' + tgEsc_(ma) + '</b>' + (bl && bl.ten ? ' · ' + tgEsc_(bl.ten) : '') + '\n'
        + VN(p.so) + 'đ · ' + tgEsc_(who.ten) + (p.ngay ? ' · ' + tgEsc_(p.ngay) : '') + (p.ghi ? '\n📝 ' + tgEsc_(p.ghi) : '')
        + (bl ? '\nBill tháng ' + tgEsc_(p.thang) + ': ' + VN(bl.tong) + 'đ · ' + (bl.tong - da <= 1000 ? '✅ đã thu đủ' : 'còn ' + VN(bl.tong - da) + 'đ') : '');
    } else if (p.kind === 'xoatm' || p.kind === 'duyettm' || p.kind === 'yctm') {
      // THU HỒI khoản đã thu: nhân viên đề xuất (yctm, bắt buộc ghi lý do) → Admin duyệt (duyettm ok=1 xoá / ok=0 từ chối); Admin xoá thẳng (xoatm)
      const x = (d.tm[ma] || []).filter(y => y.id === p.id)[0]; if (!x) return { ok: false, err: 'nf', msg: 'Không thấy khoản thu này (có thể đã bị thu hồi)' };
      const VN = n => Math.round(+n || 0).toLocaleString('vi-VN'), ly = String(p.ghi || '').trim().slice(0, 200), mo = tgEsc_(ma) + ' · ' + VN(x.so) + 'đ (' + tgEsc_(x.by || '') + (x.ngay ? ' · ' + tgEsc_(x.ngay) : '') + ')';
      if (p.kind === 'yctm') {
        if (!ly) return { ok: false, err: 'ghi', msg: 'Ghi rõ lý do thu hồi' };
        if (x.yc) return { ok: false, err: 'dup', msg: 'Khoản này đã có đề xuất thu hồi, đang chờ Admin duyệt' };
        x.yc = { by: who.ten, ghi: ly, t: Date.now() };
        log = 'Đề xuất thu hồi đã thu ' + ma + ': ' + VN(x.so) + 'đ · ' + ly;
        bao = '↩️ <b>Đề xuất thu hồi "Đã thu"</b>\n' + mo + '\n👤 ' + tgEsc_(who.ten) + ' · 📝 ' + tgEsc_(ly) + '\n⏳ Chờ Admin duyệt';
      } else if (p.kind === 'duyettm' && !(+p.ok)) {
        const yc = x.yc || {}; delete x.yc;
        log = 'Từ chối thu hồi ' + ma + ': ' + VN(x.so) + 'đ' + (ly ? ' · ' + ly : '');
        bao = '✕ <b>Admin TỪ CHỐI thu hồi</b> — vẫn giữ "Đã thu"\n' + mo + (yc.by ? '\nĐề xuất của ' + tgEsc_(yc.by) : '') + (ly ? '\n📝 ' + tgEsc_(ly) : '');
      } else {
        if (p.kind === 'xoatm' && !ly && p.lt) return { ok: false, err: 'ghi', msg: 'Ghi rõ lý do thu hồi' };
        const yc = x.yc || {};
        d.tm[ma] = d.tm[ma].filter(y => y.id !== p.id); if (!d.tm[ma].length) delete d.tm[ma];
        d.thuhoi = (d.thuhoi || []).concat([{ ma: ma, so: x.so, ngay: x.ngay, by: x.by, ycBy: yc.by || '', ycGhi: yc.ghi || '', ghi: ly, duyet: who.ten, t: Date.now() }]).slice(-300);
        log = 'Thu hồi đã thu ' + ma + ': ' + VN(x.so) + 'đ' + (ly || yc.ghi ? ' · ' + (ly || yc.ghi) : '');
        bao = '🗑 <b>Admin đã THU HỒI "Đã thu"</b>\n' + mo + (yc.by ? '\nĐề xuất của ' + tgEsc_(yc.by) + ': ' + tgEsc_(yc.ghi || '') : '') + (ly ? '\n📝 ' + tgEsc_(ly) : '') + '\n→ căn trở lại "Chưa thu"';
      }
    } else if (p.kind === 'gc') {
      const txt = String(p.txt || '').slice(0, 300);
      if (txt) d.gc[ma] = { txt: txt, by: who.ten, t: Date.now() }; else delete d.gc[ma];
      log = 'Ghi chú công nợ ' + ma + ': ' + txt;
    } else return { ok: false, err: 'kind' };
    d.tv = Date.now();
    cnWrite_(p.thang, d);
    try { nkAppend_(who.ma, who.ten, 'Công nợ ' + p.thang, log, 'congno.html', p.devname || ''); } catch (e) {}
    return { ok: true, data: d };
  });
  if (bao && kq && kq.ok) cnBaoTatCa_(bao, who.ten);
  if (kq && kq.ok && who.lt) kq.data = { tm: kq.data.tm, bills: [] };      // nhân viên: không trả cả bảng công nợ
  return kq;
}
function cnDel_(p) {
  const who = hdAuth_(p, CN_PERM); if (!who || !who.owner) return { ok: false, err: 'noperm', msg: 'Chỉ Admin được xoá' };
  return withLock_(() => {
    const f = cnFile_(p.thang, false); if (f) f.setTrashed(true);
    try { nkAppend_('ADMIN', 'Admin', 'Xoá công nợ tháng ' + p.thang, '', 'congno.html', ''); } catch (e) {}
    return { ok: true };
  });
}
function cnRoute_(a, p) {
  if (a === 'cndel')   return cnDel_(p);
  if (a === 'cnlist')  return cnList_(p);
  if (a === 'cnget')   return cnGet_(p);
  if (a === 'cnbills') return cnBills_(p);
  if (a === 'cnset')   return cnSet_(p);
  if (a === 'cntoado') return cnToaDo_(p);
  if (a === 'cnlich')  return cnLich_(p);
  if (a === 'cnanh')   return cnAnh_(p);
  if (a === 'cnltget') return cnLtGet_(p);
  return { ok: false, err: 'unknown' };
}

/* ===================== LỊCH THU TIỀN MẶT — lưu trên máy chủ (mọi máy dùng chung) =====================
 *  cnlich : { thang }               → { ok, lich }       (lich = { thang, file, rows:[{id,ma,gio,ngay}], t, by })
 *           { thang, lich:{file,rows} } → lưu / thay lịch tháng đó (rows rỗng = xoá lịch)
 *  File LICHTHU_yyyy-mm.json trong thư mục LUXHOME_CONGNO.
 */
function cnLichFile_(thang, create) {
  const k = cnKey_(thang); if (!k) return null;
  const it = cnFolder_().getFilesByName('LICHTHU_' + k + '.json');
  if (it.hasNext()) return it.next();
  return create ? cnFolder_().createFile('LICHTHU_' + k + '.json', '{}', 'application/json') : null;
}
function cnLich_(p) {
  const who = cnLtAuth_(p); if (!who) return { ok: false, err: 'noperm' };
  if (!cnKey_(p.thang)) return { ok: false, err: 'thang' };
  if (p.lich == null) {
    const f = cnLichFile_(p.thang, false); let l = null;
    if (f) { try { l = JSON.parse(f.getBlob().getDataAsString('UTF-8')) || null; } catch (e) {} }
    return { ok: true, lich: l && l.rows ? l : null };
  }
  let L = p.lich; if (typeof L === 'string') { try { L = JSON.parse(L); } catch (e) { return { ok: false, err: 'bad' }; } }
  const rows = (L.rows || []).slice(0, 2000).map(r => ({ id: String(r.id || '').slice(0, 12), ma: cnRoom_(r.ma).slice(0, 20), gio: String(r.gio || '').slice(0, 40), ngay: String(r.ngay || '').slice(0, 10) })).filter(r => r.ma);
  const r = withLock_(() => {
    const d = { thang: p.thang, file: String(L.file || '').slice(0, 200), rows: rows, t: Date.now(), by: who.ten };
    cnLichFile_(p.thang, true).setContent(JSON.stringify(d));
    if (p.log) { try { nkAppend_(who.ma, who.ten, 'Lịch thu tiền mặt ' + p.thang, String(p.log).slice(0, 200), 'lichthu.html', p.devname || ''); } catch (e) {} }
    return { ok: true, t: d.t, n: rows.length };
  });
  if (r && r.ok) cnBaoTatCa_('🗓 <b>Lịch thu tiền mặt ' + tgEsc_(p.thang) + '</b>\n' + tgEsc_(who.ten) + ': ' + tgEsc_(String(p.log || 'cập nhật lịch').slice(0, 200)) + ' · ' + rows.length + ' căn', who.ten);
  return r;
}


/* ===================== TỌA ĐỘ TÒA NHÀ (cho trang Lịch thu tiền mặt) =====================
 *  Lấy từ cột "LINK GOOGLE MAP" sheet DANH MỤC TÒA: đọc tọa độ trong link (@lat,lng · q=lat,lng · !3d..!4d..);
 *  link rút gọn (goo.gl / maps.app.goo.gl) → mở link (không tự chuyển trang) để lấy link đầy đủ.
 *  Kết quả lưu đệm trong Script Properties ('cntd_' + mã tòa); nhập tay: { sua:{ ma, lat, lng } } (lat/lng rỗng = xoá nhập tay).
 */
function cnVN_(lat, lng) { return isFinite(lat) && isFinite(lng) && lat >= 8 && lat <= 24 && lng >= 102 && lng <= 110; }   // trong Việt Nam
function cnToaDoTuLink_(u) {
  const tim = (s, quet) => {
    s = String(s || ''); try { s = decodeURIComponent(s); } catch (e) {}
    const ok = (a, b) => cnVN_(+a, +b) ? { lat: +a, lng: +b } : (cnVN_(+b, +a) ? { lat: +b, lng: +a } : null);
    let m = s.match(/!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/); if (m && ok(m[1], m[2])) return ok(m[1], m[2]);
    m = s.match(/@(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)/); if (m && ok(m[1], m[2])) return ok(m[1], m[2]);
    m = s.match(/[?&](?:q|ll|query|destination|center|sll)=(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/); if (m && ok(m[1], m[2])) return ok(m[1], m[2]);
    const re = /(-?\d{1,3}\.\d{4,})\s*,\s*(-?\d{1,3}\.\d{4,})/g; let x, n = 0;   // quét mọi cặp số, chỉ nhận cặp nằm trong Việt Nam
    while ((x = re.exec(s)) && n++ < 5000) { const k = ok(x[1], x[2]); if (k) return k; if (!quet) break; }
    return null;
  };
  let url = String(u || '').trim(); if (!/^https?:\/\//i.test(url)) return tim(url, true);
  for (let i = 0; i < 5; i++) {
    const t = tim(url, false); if (t) return t;
    let r; try { r = UrlFetchApp.fetch(url, { followRedirects: false, muteHttpExceptions: true, headers: { 'Accept-Language': 'vi,en' } }); } catch (e) { return null; }
    const h = r.getHeaders(), loc = h.Location || h.location;
    if (!loc) return tim(r.getContentText().slice(0, 400000), true);
    url = /^https?:/i.test(loc) ? loc : url.replace(/^(https?:\/\/[^\/]+).*/, '$1') + loc;
  }
  return tim(url, true);
}
function cnToaDo_(p) {
  const who = cnLtAuth_(p); if (!who) return { ok: false, err: 'noperm' };
  const P = PropertiesService.getScriptProperties();
  if (p.sua && p.sua.ma) {
    if (!who.owner) return { ok: false, err: 'noperm', msg: 'Chỉ Admin được sửa tọa độ' };
    const ma = String(p.sua.ma).toUpperCase().trim(), lat = +p.sua.lat, lng = +p.sua.lng;
    if (isFinite(lat) && isFinite(lng) && lat && lng) P.setProperty('cntd_tay_' + ma, JSON.stringify({ lat: lat, lng: lng })); else P.deleteProperty('cntd_tay_' + ma);
  }
  const tt = toaTable_(); if (!tt) return { ok: false, err: 'notoa', msg: 'Không thấy sheet DANH MỤC TÒA' };
  const all = P.getProperties(), out = {}, t0 = Date.now();
  for (let r = tt.hr + 1; r < tt.v.length; r++) {
    const ma = String(tt.v[r][tt.cMa] || '').toUpperCase().trim(); if (!ma) continue;
    const map = tt.cMap >= 0 ? String(tt.v[r][tt.cMap] || '').trim() : '', dc = tt.cDc >= 0 ? String(tt.v[r][tt.cDc] || '').trim() : '';
    const o = { dc: dc, map: map };
    let tay = null; try { tay = JSON.parse(all['cntd_tay_' + ma] || 'null'); } catch (e) {}
    if (tay) { o.lat = tay.lat; o.lng = tay.lng; o.src = 'tay'; out[ma] = o; continue; }
    let c = null; try { c = JSON.parse(all['cntd_' + ma] || 'null'); } catch (e) {}
    if (c && c.map === map && (!c.lat || cnVN_(c.lat, c.lng)) && c.v === 2) { if (c.lat) { o.lat = c.lat; o.lng = c.lng; o.src = 'link'; } out[ma] = o; continue; }   // v2: bản đọc mới (bỏ tọa độ ngoài VN)
    if (map && Date.now() - t0 < 20000) {
      const k = cnToaDoTuLink_(map);
      P.setProperty('cntd_' + ma, JSON.stringify({ map: map, lat: k ? k.lat : 0, lng: k ? k.lng : 0, v: 2 }));
      if (k) { o.lat = k.lat; o.lng = k.lng; o.src = 'link'; }
    } else if (map) o.cho = 1;     // hết giờ xử lý lần này → lần mở sau lấy tiếp
    out[ma] = o;
  }
  return { ok: true, toa: out, owner: !!who.owner };
}


/* ===================== ĐỌC SỐ TIỀN TỪ ẢNH BILL (Gửi hóa đơn) — cho Lịch thu khi chưa nạp file IN_Bill =====================
 *  Ảnh bill đã nạp ở trang Gửi hóa đơn (nhật ký LUXHOME_BILL_…json, có link Drive) → Google Drive OCR → trả chữ (trang tự tách số tiền).
 *  Chữ đã đọc lưu trong OCRBILL_yyyy-mm.json (thư mục LUXHOME_CONGNO) theo mã file ảnh → mỗi ảnh chỉ đọc 1 lần.
 */
function cnOcrFile_(thang, create) {
  const k = cnKey_(thang); if (!k) return null;
  const it = cnFolder_().getFilesByName('OCRBILL_' + k + '.json');
  if (it.hasNext()) return it.next();
  return create ? cnFolder_().createFile('OCRBILL_' + k + '.json', '{}', 'application/json') : null;
}
function cnOcrAnh_(fileId) {
  const blob = DriveApp.getFileById(fileId).getBlob(), tok = ScriptApp.getOAuthToken(), bd = 'luxocr' + Date.now();
  const mime = /^image\/(jpeg|png|webp)$/.test(blob.getContentType()) ? blob.getContentType() : 'image/jpeg';
  const meta = JSON.stringify({ name: 'LUX_OCR_TAM_' + Date.now(), mimeType: 'application/vnd.google-apps.document' });
  const body = Utilities.newBlob('--' + bd + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + meta + '\r\n--' + bd + '\r\nContent-Type: ' + mime + '\r\n\r\n').getBytes()
    .concat(blob.getBytes()).concat(Utilities.newBlob('\r\n--' + bd + '--').getBytes());
  const r = UrlFetchApp.fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&ocrLanguage=vi', {
    method: 'post', contentType: 'multipart/related; boundary=' + bd, payload: body, headers: { Authorization: 'Bearer ' + tok }, muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) throw new Error('ocr ' + r.getResponseCode());
  const id = JSON.parse(r.getContentText()).id; let text = '';
  try {
    const e = UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + id + '/export?mimeType=text/plain', { headers: { Authorization: 'Bearer ' + tok }, muteHttpExceptions: true });
    text = e.getResponseCode() === 200 ? e.getContentText('UTF-8') : '';
  } finally { try { UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + id, { method: 'delete', headers: { Authorization: 'Bearer ' + tok }, muteHttpExceptions: true }); } catch (e2) {} }
  return text.replace(/^\uFEFF/, '').slice(0, 6000);
}
function cnAnh_(p) {
  const who = cnLtAuth_(p); if (!who) return { ok: false, err: 'noperm' };
  const m = String(p.thang || '').match(/^(\d{1,2})\/(\d{4})$/); if (!m) return { ok: false, err: 'thang' };
  let mas = p.mas; if (typeof mas === 'string') { try { mas = JSON.parse(mas); } catch (e) { mas = mas.split(','); } }
  mas = (mas || []).map(cnRoom_).filter(Boolean).slice(0, 400);
  const bl = blogRead_(('0' + m[1]).slice(-2) + '/' + m[2]).bills, f = cnOcrFile_(p.thang, false);
  let cache = {}; if (f) { try { cache = JSON.parse(f.getBlob().getDataAsString('UTF-8')) || {}; } catch (e) {} }
  const out = {}, cho = [], t0 = Date.now(); let moi = 0;
  mas.forEach(ma => {
    const b = bl[ma], id = b && ((String(b.link || '').match(/\/d\/([\w-]{20,})/) || [])[1]); if (!id) return;
    if (cache[id] == null && (p.lai ? true : true) && Date.now() - t0 < 22000) {
      try { cache[id] = cnOcrAnh_(id); moi++; } catch (e) { cache[id] = ''; moi++; }
    }
    if (cache[id] == null) { cho.push(ma); return; }
    out[ma] = { text: cache[id], link: b.link, t: b.t || 0 };
  });
  if (moi) withLock_(() => { cnOcrFile_(p.thang, true).setContent(JSON.stringify(cache)); return { ok: true }; });
  return { ok: true, anh: out, cho: cho };
}
