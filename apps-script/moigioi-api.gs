/* ===================== NHÂN VIÊN MÔI GIỚI (in cuối hợp đồng) =====================
 * Danh sách lưu trong Script Properties 'mg_list' (KHÔNG nằm trong mã nguồn công khai).
 *  mgds  : nhân viên có quyền hợp đồng/check-in xem danh sách để tick chọn
 *  mgluu : chủ (admin) thêm / sửa 1 người   { id?, ten, hkd, ms, dc, dt }
 *  mgxoa : chủ (admin) xoá 1 người          { id }
 */
function mgList_() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('mg_list') || '[]'); } catch (e) { return []; } }
function mgSave_(L) { PropertiesService.getScriptProperties().setProperty('mg_list', JSON.stringify(L)); }
function mgClean_(s, n) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n || 200); }
function mgUpsert_(o) {
  const L = mgList_();
  const r = { id: mgClean_(o.id, 40) || Utilities.getUuid().replace(/-/g, '').slice(0, 10), ten: mgClean_(o.ten, 80).toUpperCase(), hkd: mgClean_(o.hkd, 160),
    ms: mgClean_(o.ms, 30), dc: mgClean_(o.dc, 250), dt: mgClean_(o.dt, 30) };
  if (!r.ten) throw new Error('Thiếu họ tên');
  const i = L.findIndex(x => x.id === r.id);
  if (i >= 0) L[i] = r; else L.push(r);
  L.sort((a, b) => a.ten.localeCompare(b.ten, 'vi'));
  mgSave_(L);
  return r;
}
function mgRoute_(a, p) {
  const who = roleOf_(p.pw) === 'admin' ? { owner: true } : hdAuth_(p, ['hopdong', 'checkin', 'checkinout']);
  if (!who) return { ok: false, err: 'noperm', msg: 'Không có quyền' };
  if (a === 'mgds') return { ok: true, list: mgList_(), owner: !!who.owner };
  if (!who.owner) return { ok: false, err: 'noperm', msg: 'Chỉ chủ được sửa danh sách môi giới' };
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    if (a === 'mgluu') { const o = typeof p.o === 'string' ? JSON.parse(p.o) : p.o; return { ok: true, item: mgUpsert_(o || {}), list: mgList_() }; }
    if (a === 'mgxoa') { mgSave_(mgList_().filter(x => x.id !== String(p.id || ''))); return { ok: true, list: mgList_() }; }
  } finally { lock.releaseLock(); }
  return { ok: false, err: 'unknown' };
}
