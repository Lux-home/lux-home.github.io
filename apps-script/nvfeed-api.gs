/**
 * LUXHOME — BẢNG TIN CHO NHÂN VIÊN: mỗi lệnh Admin đã duyệt / đã ghi vào file (check-in, check-out, sửa khách,
 * điền thanh toán…) hoặc từ chối → ghi 1 dòng; MỌI nhân viên thấy ở chuông 🔔 trên app.
 * Lưu ở tab "THÔNG BÁO NV" trong bảng "LUXHOME - NHẬT KÝ NHÂN VIÊN".
 *   nvfeed : { tok | pw | ckpw } → { ok, items:[{id,t,kind,text,by}] } (60 tin mới nhất)
 */
const FEED_TAB = 'THÔNG BÁO NV';
function feedSheet_() {
  const ss = nkSheet_().getParent();
  let sh = ss.getSheetByName(FEED_TAB);
  if (!sh) { sh = ss.insertSheet(FEED_TAB); sh.appendRow(['Mốc', 'Thời gian', 'Loại', 'Nội dung', 'Người đề xuất / làm']); sh.setFrozenRows(1); }
  return sh;
}
function feedAdd_(kind, text, by) {
  const t = Date.now();
  feedSheet_().appendRow([t, Utilities.formatDate(new Date(t), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm'), String(kind || ''), "'" + String(text || '').slice(0, 300), "'" + String(by || '').slice(0, 60)]);
}
function nvFeed_(p) {
  let ok = false;
  if (p.tok) ok = !!nvWho_(p.tok, p.dev, p.devname) || (typeof blStaffOk_ === 'function' && blStaffOk_(p));
  else ok = !!(roleOf_(p.pw) || (typeof hdAuth_ === 'function' && hdAuth_(p, [])));
  if (!ok) return { ok: false, err: 'noperm' };
  const sh = feedSheet_(), n = sh.getLastRow();
  if (n < 2) return { ok: true, items: [] };
  const from = Math.max(2, n - 59), v = sh.getRange(from, 1, n - from + 1, 5).getValues();
  return { ok: true, items: v.reverse().map(r => ({ id: String(r[0]), t: +r[0] || 0, kind: String(r[2]), text: String(r[3]), by: String(r[4]) })) };
}
