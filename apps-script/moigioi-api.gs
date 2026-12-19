/* ===================== NHÂN VIÊN MÔI GIỚI (in cuối hợp đồng) =====================
 * Danh sách lưu trong Script Properties 'mg_list' (KHÔNG nằm trong mã nguồn công khai).
 *  mgds  : nhân viên có quyền hợp đồng/check-in xem danh sách để tick chọn
 *  mgluu : thêm / sửa 1 người   { id?, ten, hkd, ms, dc, dt } — chủ ghi ngay, nhân viên thành đề xuất chờ duyệt
 *  mgxoa : xoá 1 người          { id }                         — như trên
 *  mgduyet: chủ duyệt / từ chối đề xuất { pid, ok, ly }
 */
function mgList_() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('mg_list') || '[]'); } catch (e) { return []; } }
function mgSave_(L) { PropertiesService.getScriptProperties().setProperty('mg_list', JSON.stringify(L)); }
function mgClean_(s, n) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n || 200); }
function mgUpsert_(o) {
  const L = mgList_();
  const r = { id: mgClean_(o.id, 40) || Utilities.getUuid().replace(/-/g, '').slice(0, 10), ten: mgClean_(o.ten, 80).toUpperCase(), hkd: mgClean_(o.hkd, 160),
    ms: mgClean_(o.ms, 30), dc: mgClean_(o.dc, 250), dt: mgClean_(o.dt, 30), anh: mgClean_(o.anh, 300) };
  if (!r.ten) throw new Error('Thiếu họ tên');
  const i = L.findIndex(x => x.id === r.id);
  if (i >= 0 && !r.anh) r.anh = L[i].anh || '';
  if (i >= 0) L[i] = r; else L.push(r);
  L.sort((a, b) => a.ten.localeCompare(b.ten, 'vi'));
  mgSave_(L);
  return r;
}
/* Nhân viên thêm / sửa / xoá → thành ĐỀ XUẤT chờ chủ duyệt ('mg_pend'); chủ làm thì ghi ngay. */
function mgPend_() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('mg_pend') || '[]'); } catch (e) { return []; } }
function mgPendSave_(L) { PropertiesService.getScriptProperties().setProperty('mg_pend', JSON.stringify(L.slice(-100))); }
function mgRoute_(a, p) {
  const who = roleOf_(p.pw) === 'admin' ? { owner: true } : hdAuth_(p, ['hopdong', 'checkin', 'checkinout', 'thanhtoandauvao']);
  if (!who) return { ok: false, err: 'noperm', msg: 'Không có quyền' };
  const nv = who.owner ? null : { ma: who.ma || '', ten: who.ten || '' };
  const cho = () => mgPend_().filter(x => who.owner || (x.who && x.who.ma === nv.ma));
  if (/^mghh/.test(a)) return hhRoute_(a, p, who);                  // hoa hồng môi giới (chỉ Admin)
  if (a === 'mgds') return { ok: true, list: mgList_(), owner: !!who.owner, pend: cho() };
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    if (a === 'mgluu' || a === 'mgxoa') {
      let o = null;
      if (a === 'mgluu') {
        o = Object.assign({}, typeof p.o === 'string' ? JSON.parse(p.o) : (p.o || {}));
        if (p.anh) o.anh = mgAnh_(p.anh, o); else delete o.anh;
      }
      if (who.owner) {
        if (a === 'mgluu') return { ok: true, item: mgUpsert_(o), list: mgList_() };
        mgSave_(mgList_().filter(x => x.id !== String(p.id || ''))); return { ok: true, list: mgList_() };
      }
      // nhân viên → đề xuất
      const id = String(a === 'mgxoa' ? p.id : (o.id || '')), cu = mgList_().filter(x => x.id === id)[0] || null;
      if (a === 'mgxoa' && !cu) return { ok: false, err: 'notfound', msg: 'Không thấy người này trong danh sách' };
      if (a === 'mgluu' && !mgClean_(o.ten)) return { ok: false, err: 'need', msg: 'Thiếu họ tên' };
      const rq = { pid: 'P' + Date.now() + Math.floor(Math.random() * 1000), kind: a === 'mgxoa' ? 'xoa' : (cu ? 'sua' : 'them'), id: id,
        o: o, cu: cu, who: nv, at: Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm') };
      const L = mgPend_().filter(x => !(x.who && x.who.ma === nv.ma && x.id && x.id === rq.id && rq.kind !== 'them'));   // đề xuất mới thay đề xuất cũ cùng người
      L.push(rq); mgPendSave_(L);
      const tenMG = (o && o.ten) || (cu && cu.ten) || '';
      try { lxNotify_('ADMIN', '🧾 <b>' + tgEsc_(nv.ten) + '</b> đề xuất ' + ({ them: 'THÊM', sua: 'SỬA', xoa: 'XOÁ' })[rq.kind] + ' môi giới <b>' + tgEsc_(String(tenMG).toUpperCase()) + '</b> — chờ bạn duyệt', ['Mở danh sách môi giới', TG_APP + 'moigioi.html']); } catch (e) {}
      return { ok: true, pending: true, req: rq, pend: cho() };
    }
    if (a === 'mgduyet') {
      if (!who.owner) return { ok: false, err: 'noperm', msg: 'Chỉ chủ được duyệt' };
      const L = mgPend_(), rq = L.filter(x => x.pid === String(p.pid || ''))[0];
      if (!rq) return { ok: false, err: 'done', msg: 'Đề xuất đã được xử lý' };
      const dongY = p.ok === true || p.ok === 1 || p.ok === '1' || p.ok === 'true';
      if (dongY) {
        if (rq.kind === 'xoa') mgSave_(mgList_().filter(x => x.id !== rq.id));
        else mgUpsert_(rq.o);
      }
      mgPendSave_(L.filter(x => x.pid !== rq.pid));
      try { if (rq.who && rq.who.ma) lxNotify_(rq.who.ma, (dongY ? '✅ Admin đã DUYỆT' : '✕ Admin TỪ CHỐI') + ' đề xuất ' + ({ them: 'thêm', sua: 'sửa', xoa: 'xoá' })[rq.kind] + ' môi giới <b>' + tgEsc_(String((rq.o && rq.o.ten) || (rq.cu && rq.cu.ten) || '').toUpperCase()) + '</b>' + (p.ly ? '\n📝 ' + tgEsc_(String(p.ly).slice(0, 200)) : ''), ['Mở danh sách môi giới', TG_APP + 'moigioi.html']); } catch (e) {}
      return { ok: true, list: mgList_(), pend: mgPend_() };
    }
  } finally { lock.releaseLock(); }
  return { ok: false, err: 'unknown' };
}

/** Lưu ảnh giấy ĐKKD vào Drive (thư mục riêng của chủ), trả về link xem. */
function mgAnh_(dataUrl, o) {
  const m = String(dataUrl).match(/^data:(image\/(?:jpeg|png));base64,(.+)$/);
  if (!m) return '';
  const bytes = Utilities.base64Decode(m[2]);
  if (bytes.length > 4 * 1024 * 1024) throw new Error('Ảnh quá lớn');
  const pr = PropertiesService.getScriptProperties();
  let fid = pr.getProperty('mg_folder'), folder = null;
  try { if (fid) folder = DriveApp.getFolderById(fid); } catch (e) { folder = null; }
  if (!folder) { folder = DriveApp.createFolder('LUXHOME MÔI GIỚI - ĐKKD'); pr.setProperty('mg_folder', folder.getId()); }
  const name = (hdClean_(o.ten || 'moigioi') + (o.ms ? '_' + hdClean_(o.ms) : '') + '_' + Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyyMMdd')) + (m[1] === 'image/png' ? '.png' : '.jpg');
  const f = folder.createFile(Utilities.newBlob(bytes, m[1], name));
  return f.getUrl();
}

/* ===================== HOA HỒNG MÔI GIỚI (chỉ Admin) =====================
   Nguồn hợp đồng: danh sách HĐ check-in (tdReport_). Sheet "HOA HỒNG MG" lưu phần Admin chỉnh tay:
   tên môi giới sửa lại, số tiền hoa hồng thoả thuận (ghi đè cách tính tự động), đã trả, ghi chú. */
const HH_HDR = ['Tên file', 'Phòng', 'Môi giới', 'Hoa hồng (đ)', 'Đã trả', 'Ghi chú', 'Sửa lúc', 'Ngày trả', 'Xoá hoa hồng (lý do)'];
function hhSheet_() {
  const ss = tdSheet_().getParent(); let sh = ss.getSheetByName('HOA HỒNG MG');
  if (!sh) { sh = ss.insertSheet('HOA HỒNG MG'); sh.appendRow(HH_HDR); sh.setFrozenRows(1); }
  else if (sh.getLastColumn() < HH_HDR.length) sh.getRange(1, 1, 1, HH_HDR.length).setValues([HH_HDR]);   // thêm cột Xoá hoa hồng
  return sh;
}
function hhPend_() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('hh_pend') || '[]'); } catch (e) { return []; } }
function hhPendSave_(L) { PropertiesService.getScriptProperties().setProperty('hh_pend', JSON.stringify(L.slice(-150))); }
/* ghi 1 dòng vào sheet HOA HỒNG MG (o: {file, room, mg, tien, tra, ghi}) */
function hhGhi_(o) {
  const sh = hhSheet_(), n = sh.getLastRow(), v = n > 1 ? sh.getRange(2, 1, n - 1, HH_HDR.length).getDisplayValues() : [];
  const file = String(o.file || '').trim(), tien = String(o.tien == null ? '' : o.tien).replace(/\D/g, '');
  const now = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm');
  const i = v.findIndex(r => r[0] === file), cu = i >= 0 ? v[i] : null;
  const tra = o.tra ? '1' : '', ngayTra = tra ? ((cu && cu[4] === '1' && cu[7]) ? cu[7] : now.slice(0, 10)) : '';
  const huy = o.huy === undefined ? (cu ? cu[8] : '') : mgClean_(o.huy, 300);
  const row = ["'" + file, "'" + String(o.room || '').slice(0, 40), "'" + mgClean_(o.mg, 120), tien ? "'" + tien : '', tra ? "'1" : '', "'" + mgClean_(o.ghi, 300), now, ngayTra ? "'" + ngayTra : '', huy ? "'" + huy : ''];
  if (i >= 0) sh.getRange(i + 2, 1, 1, HH_HDR.length).setValues([row]); else sh.appendRow(row);
  return { at: now, ngayTra: ngayTra };
}
/* giá trị đang lưu của 1 hợp đồng (để xoá / khôi phục mà không mất tiền, môi giới, đã trả, ghi chú) */
function hhCu_(file) {
  const sh = hhSheet_(), n = sh.getLastRow(), v = n > 1 ? sh.getRange(2, 1, n - 1, HH_HDR.length).getDisplayValues() : [];
  const r = v.filter(x => x[0] === file)[0];
  return r ? { room: r[1], mg: r[2], tien: r[3], tra: r[4] === '1', ghi: r[5] } : { room: '', mg: '', tien: '', tra: false, ghi: '' };
}
function hhRoute_(a, p, who) {
  const nv = who.owner ? null : { ma: who.ma || '', ten: who.ten || '' };
  if (a === 'mghhds') {
    const sh = hhSheet_(), n = sh.getLastRow(), v = n > 1 ? sh.getRange(2, 1, n - 1, HH_HDR.length).getDisplayValues() : [];
    const m = {}; v.forEach(r => { if (r[0]) m[r[0]] = { mg: r[2], tien: r[3], tra: r[4] === '1' ? 1 : 0, ghi: r[5], at: r[6], ngayTra: r[7], huy: r[8] || '' }; });
    const rep = tdReport_(Object.assign({}, p, { full: false, tu: '', den: '' }));
    if (!rep.ok) return rep;
    const rows = (rep.rows || []).map(x => ({ file: x.file, room: x.room, toa: x.toa, start: x.start, end: x.end, at: x.at, by: x.by, gia: x.gia, mg: x.mg, khach: ((x.khach || [])[0] || {}).ten || '' }));
    return { ok: true, owner: !!who.owner, rows: rows, hh: m, pend: hhPend_() };
  }
  const lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    if (a === 'mghhluu' && (p.xoa || p.khoi)) {     // XOÁ hoa hồng (vd HĐ đã ký bị huỷ) / khôi phục — Admin làm thẳng · nhân viên đề xuất
      const file = String(p.file || '').trim(); if (!file) return { ok: false, err: 'need' };
      const ly = mgClean_(p.ly, 300); if (p.xoa && !ly) return { ok: false, err: 'need', msg: 'Nhập lý do xoá hoa hồng' };
      if (who.owner) { const cu = hhCu_(file); hhGhi_(Object.assign(cu, { file: file, room: p.room || cu.room, huy: p.xoa ? ly : '' })); hhPendSave_(hhPend_().filter(x => x.file !== file)); return { ok: true }; }
      const L = hhPend_().filter(x => !(x.file === file && x.who && x.who.ma === nv.ma));
      const rq = { pid: 'HH' + Date.now() + Math.random().toString(36).slice(2, 5), kind: p.xoa ? 'xoa' : 'khoi', file: file, room: String(p.room || '').slice(0, 40), ly: ly, who: nv, at: Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm') };
      L.push(rq); hhPendSave_(L);
      try { lxNotify_('ADMIN', (p.xoa ? '🗑 <b>' : '↩️ <b>') + tgEsc_(nv.ten) + '</b> đề nghị ' + (p.xoa ? 'XOÁ' : 'khôi phục') + ' hoa hồng căn <b>' + tgEsc_(rq.room) + '</b>' + (ly ? '\n📝 ' + tgEsc_(ly) : '') + ' — chờ bạn duyệt', ['Mở Hoa hồng môi giới', TG_APP + 'hoahong.html']); } catch (e) {}
      return { ok: true, pending: true, pend: hhPend_() };
    }
    if (a === 'mghhluu') {              // Admin ghi thẳng · nhân viên → đề xuất chờ duyệt
      const file = String(p.file || '').trim(); if (!file) return { ok: false, err: 'need' };
      const o = { file: file, room: p.room, mg: p.mg, tien: p.tien, tra: p.tra, ghi: p.ghi };
      if (who.owner) { const r = hhGhi_(o); hhPendSave_(hhPend_().filter(x => x.file !== file)); return Object.assign({ ok: true }, r); }
      const L = hhPend_().filter(x => !(x.file === file && x.who && x.who.ma === nv.ma));
      const rq = { pid: 'HH' + Date.now() + Math.random().toString(36).slice(2, 5), file: file, room: String(p.room || '').slice(0, 40), mg: mgClean_(p.mg, 120), tien: String(p.tien == null ? '' : p.tien).replace(/\D/g, ''),
        ghi: mgClean_(p.ghi, 300), tu: String(p.tu || '').replace(/\D/g, ''), who: nv, at: Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm') };
      L.push(rq); hhPendSave_(L);
      try { lxNotify_('ADMIN', '💰 <b>' + tgEsc_(nv.ten) + '</b> đề xuất hoa hồng căn <b>' + tgEsc_(rq.room) + '</b>' + (rq.mg ? ' · MG ' + tgEsc_(rq.mg) : '') + ': <b>' + (rq.tien ? Number(rq.tien).toLocaleString('en-US') + ' đ' : 'theo cách tự tính') + '</b> — chờ bạn duyệt', ['Mở Hoa hồng môi giới', TG_APP + 'hoahong.html']); } catch (e) {}
      return { ok: true, pending: true, pend: hhPend_() };
    }
    if (a === 'mghhduyet') {
      if (!who.owner) return { ok: false, err: 'noperm', msg: 'Chỉ Admin được duyệt' };
      const L = hhPend_(), rq = L.filter(x => x.pid === String(p.pid || ''))[0];
      if (!rq) return { ok: false, err: 'gone', msg: 'Đề xuất không còn' };
      const dongY = String(p.ok) === '1';
      if (dongY && (rq.kind === 'xoa' || rq.kind === 'khoi')) { const cu = hhCu_(rq.file); hhGhi_(Object.assign(cu, { file: rq.file, room: rq.room || cu.room, huy: rq.kind === 'xoa' ? (rq.ly || 'Đã xoá') : '' })); }
      else if (dongY) {
        const sh = hhSheet_(), n = sh.getLastRow(), v = n > 1 ? sh.getRange(2, 1, n - 1, HH_HDR.length).getDisplayValues() : [];
        const cu = v.filter(r => r[0] === rq.file)[0];
        hhGhi_({ file: rq.file, room: rq.room, mg: rq.mg, tien: rq.tien, tra: cu && cu[4] === '1', ghi: rq.ghi });
      }
      hhPendSave_(L.filter(x => x.pid !== rq.pid));
      try { if (rq.who && rq.who.ma) lxNotify_(rq.who.ma, (dongY ? '✅ Admin đã DUYỆT' : '✕ Admin TỪ CHỐI') + ' đề xuất hoa hồng căn <b>' + tgEsc_(rq.room) + '</b>' + (p.ly ? '\n📝 ' + tgEsc_(String(p.ly).slice(0, 200)) : ''), ['Mở Hoa hồng môi giới', TG_APP + 'hoahong.html']); } catch (e) {}
      return { ok: true, pend: hhPend_() };
    }
  } finally { lock.releaseLock(); }
  return { ok: false, err: 'unknown' };
}
