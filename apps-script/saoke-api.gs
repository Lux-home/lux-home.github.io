/**
 * LUXHOME — SAO KÊ NGÂN HÀNG DÙNG CHUNG cho mục Bổ sung khách check-in (checkin.html)
 * Chỉ Admin tải lên / xoá; nhân viên (có quyền check-in) chỉ đọc để bấm KIỂM TRA DANH SÁCH CHECKIN.
 * Lưu 1 file JSON trên Drive của chủ: { files:[{name,n}], sk:[{file,so,ngay,nd,ten}], t, by }
 *   skget : {}                → { ok, files, sk, t }
 *   skput : { files, sk }     → CHỈ ADMIN — ghi đè toàn bộ (xoá = gửi danh sách đã bỏ file)
 */
function skFile_(create) {
  const P = PropertiesService.getScriptProperties(), id = P.getProperty('sk_file');
  if (id) { try { const f = DriveApp.getFileById(id); if (!f.isTrashed()) return f; } catch (e) {} }
  if (!create) return null;
  const f = DriveApp.createFile('LUXHOME_SAOKE_CHECKIN.json', '{"files":[],"sk":[]}', 'application/json');
  P.setProperty('sk_file', f.getId());
  return f;
}
function skGet_(p) {
  const who = hdAuth_(p, ['checkin', 'checkinout', 'hopdong', 'congno', 'bill', 'quanlythanhtoan']);
  if (!who) return { ok: false, err: 'noperm' };
  const f = skFile_(false); if (!f) return { ok: true, files: [], sk: [], t: 0 };
  let d = {}; try { d = JSON.parse(f.getBlob().getDataAsString('UTF-8')) || {}; } catch (e) {}
  return { ok: true, files: d.files || [], sk: d.sk || [], t: d.t || 0, by: d.by || '' };
}
function skPut_(p) {
  const who = hdAuth_(p, ['checkin', 'checkinout', 'hopdong']);
  if (!who || !who.owner) return { ok: false, err: 'noperm', msg: 'Chỉ Admin được tải / xoá sao kê' };
  const files = (p.files || []).slice(0, 50).map(x => ({ name: String(x.name || '').slice(0, 200), n: +x.n || 0 }));
  const names = {}; files.forEach(x => { names[x.name] = 1; });
  const sk = (p.sk || []).filter(x => x && names[x.file]).slice(0, 60000).map(x => ({ file: String(x.file).slice(0, 200), so: +x.so || 0, ngay: String(x.ngay || '').slice(0, 20), nd: String(x.nd || '').slice(0, 400), ten: String(x.ten || '').slice(0, 120) }));
  const t = Date.now();
  return withLock_(() => { skFile_(true).setContent(JSON.stringify({ files: files, sk: sk, t: t, by: who.ten })); return { ok: true, t: t, n: sk.length }; });
}
