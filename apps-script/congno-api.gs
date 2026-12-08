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
 *  (thêm vào CÙNG dự án Apps Script với canho-api.gs, hopdong-api.gs)
 */
const CN_PERM = ['congno', 'bill', 'quanlythanhtoan'];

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
  if (!hdAuth_(p, CN_PERM)) return { ok: false, err: 'noperm' };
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
  const who = hdAuth_(p, CN_PERM); if (!who) return { ok: false, err: 'noperm' };
  return withLock_(() => {
    const d = cnRead_(p.thang); if (!d) return { ok: false, err: 'nodata', msg: 'Tháng này chưa có danh sách bill' };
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
    } else if (p.kind === 'xoatm') {
      d.tm[ma] = (d.tm[ma] || []).filter(x => x.id !== p.id); if (!d.tm[ma].length) delete d.tm[ma];
      log = 'Xoá khoản thu khác ' + ma;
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
  return { ok: false, err: 'unknown' };
}
