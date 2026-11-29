/**
 * LUXHOME — BILL BỊ BÁO LỖI (cùng dự án với canho-api.gs)
 * Nhân viên / chủ bấm "Báo lỗi" trên trang Gửi hóa đơn (bill.html) kèm ghi chú.
 * Lưu trên máy chủ theo tháng để MỌI máy (chủ + nhân viên) đều thấy danh sách bill lỗi.
 *   blget  : { thang }                           → { ok, map: { ROOM: {room, note, by, t} } }
 *   blset  : { thang, room, flag, note, tok|pw } → ghi / bỏ lỗi
 */
const BL_PW = '20252026';   // giống PW trong bill.html

function blKey_(thang) { return 'blerr_' + String(thang || '').replace(/[^0-9A-Za-z-]/g, ''); }
function blRoom_(r) { return String(r || '').toUpperCase().replace(/\s+/g, ''); }
function blWho_(p) {
  if (p.tok) {
    const w = nvWho_(p.tok, p.dev, p.devname); if (w) return w.ten || w.ma;
    return blStaffOk_(p) ? 'Nhân viên' : null;   // dự phòng: ai mở được trang Gửi hóa đơn thì xem / báo lỗi được
  }
  if (String(p.pw || '') === BL_PW || roleOf_(p.pw)) return 'Chủ';
  return null;
}
function blGet_(p) {
  if (!blWho_(p)) return { ok: false, err: 'badpw' };
  const raw = PropertiesService.getScriptProperties().getProperty(blKey_(p.thang));
  let map = {}; try { map = JSON.parse(raw || '{}') || {}; } catch (e) {}
  return { ok: true, map: map };
}
function blSet_(p) {
  const who = blWho_(p); if (!who) return { ok: false, err: 'badpw' };
  const R = blRoom_(p.room); if (!R || !p.thang) return { ok: false, err: 'missing' };
  return withLock_(() => {
    const P = PropertiesService.getScriptProperties(), k = blKey_(p.thang);
    let map = {}; try { map = JSON.parse(P.getProperty(k) || '{}') || {}; } catch (e) {}
    const on = String(p.flag) === '1' || p.flag === true;
    if (on) map[R] = { room: String(p.room).slice(0, 40), note: String(p.note || '').slice(0, 300), by: who, t: Date.now() };
    else delete map[R];
    P.setProperty(k, JSON.stringify(map));
    return { ok: true, map: map };
  });
}
/** Nhân viên có quyền Gửi hóa đơn không? Hỏi máy chủ chính đúng lệnh mà bill.html dùng (dsbill) — nhớ 30 phút. */
function blStaffOk_(p) {
  const tok = String(p.tok || ''); if (!tok) return false;
  const cache = CacheService.getScriptCache();
  const key = 'blok_' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, tok + '|' + (p.dev || '')));
  const hit = cache.get(key); if (hit) return hit === '1';
  let ok = false;
  try {
    const t = UrlFetchApp.fetch(MAIN_EXEC + '?dsbill=1&callback=cb&tok=' + encodeURIComponent(tok) + '&dev=' + encodeURIComponent(p.dev || '') + '&devname=' + encodeURIComponent(p.devname || ''), { muteHttpExceptions: true }).getContentText();
    const d = JSON.parse(t.slice(t.indexOf('(') + 1, t.lastIndexOf(')')));
    ok = !!(d && d.ok);
  } catch (e) {}
  cache.put(key, ok ? '1' : '0', ok ? 1800 : 60);
  return ok;
}

/* ======================================================================
 * NHẬT KÝ BILL ĐÃ NẠP + ĐÃ GỬI — lưu trên máy chủ (file JSON trên Drive, 1 file/tháng)
 * để nhân viên thấy bill chủ đã nạp và mọi máy thấy cùng trạng thái "đã gửi".
 *   blogget : { thang }                                   → { ok, bills:{ROOM:{room,link,btext,vacant,t}}, sent:{ROOM:{t,n,last,by}} }
 *   blogput : { thang, items:[...], del:[rooms], clear } → CHỈ CHỦ (nạp ảnh chỉ chủ làm)
 *   blsent  : { thang, room }                             → đánh dấu đã gửi (chủ + nhân viên)
 * ====================================================================== */
function blogFile_(thang, create) {
  const P = PropertiesService.getScriptProperties(), k = 'blogf_' + blKey_(thang);
  const id = P.getProperty(k);
  if (id) { try { return DriveApp.getFileById(id); } catch (e) {} }
  if (!create) return null;
  const f = DriveApp.createFile('LUXHOME_BILL_' + blKey_(thang) + '.json', '{"bills":{},"sent":{}}', 'application/json');
  P.setProperty(k, f.getId());
  return f;
}
function blogRead_(thang) {
  const f = blogFile_(thang, false); if (!f) return { bills: {}, sent: {} };
  let d = {}; try { d = JSON.parse(f.getBlob().getDataAsString('UTF-8')) || {}; } catch (e) {}
  return { bills: d.bills || {}, sent: d.sent || {} };
}
function blogWrite_(thang, d) { blogFile_(thang, true).setContent(JSON.stringify(d)); }
function blogGet_(p) {
  if (!blWho_(p)) return { ok: false, err: 'badpw' };
  const d = blogRead_(p.thang);
  return { ok: true, bills: d.bills, sent: d.sent };
}
function blogPut_(p) {
  if (p.tok || blWho_(p) !== 'Chủ') return { ok: false, err: 'noperm' };   // chỉ chủ được nạp / xoá bill
  if (!p.thang) return { ok: false, err: 'missing' };
  return withLock_(() => {
    const d = p.clear ? { bills: {}, sent: blogRead_(p.thang).sent } : blogRead_(p.thang);
    (p.items || []).forEach(it => {
      const R = blRoom_(it && it.room); if (!R) return;
      d.bills[R] = { room: String(it.room).slice(0, 40), link: String(it.link || '').slice(0, 300), btext: String(it.btext || '').slice(0, 1000), vacant: !!it.vacant, t: +it.t || Date.now() };
    });
    (p.del || []).forEach(r => { delete d.bills[blRoom_(r)]; });
    blogWrite_(p.thang, d);
    return { ok: true, n: Object.keys(d.bills).length };
  });
}
function blSentMark_(p) {
  const who = blWho_(p); if (!who) return { ok: false, err: 'badpw' };
  const R = blRoom_(p.room); if (!R || !p.thang) return { ok: false, err: 'missing' };
  return withLock_(() => {
    const d = blogRead_(p.thang), o = d.sent[R], now = Date.now();
    d.sent[R] = o && o.t ? { t: o.t, n: (o.n || 1) + 1, last: now, by: who } : { t: now, n: 1, last: now, by: who };
    blogWrite_(p.thang, d);
    return { ok: true, s: d.sent[R] };
  });
}
