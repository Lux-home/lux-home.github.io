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
  if (p.tok) { const w = nvWho_(p.tok, p.dev, p.devname); return w ? (w.ten || w.ma) : null; }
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
