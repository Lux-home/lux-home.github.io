/**
 * LUXHOME — ĐỀ XUẤT CỦA NHÂN VIÊN (cùng dự án với canho-api.gs / khach-api.gs / nhatky-api.gs)
 * Nhân viên (app phụ, có quyền Check in - Check out) được xem danh sách khách, nhưng mọi
 * SỬA / OUT / XUẤT FILE chỉ là ĐỀ XUẤT. Admin duyệt thì mới ghi vào file / mới được tải file.
 * Mọi đề xuất + quyết định đều ghi vào Nhật ký nhân viên.
 */
const KP_PREFIX = 'khp_';
const KP_KEEP_DAYS = 7;          // đề xuất đã xử lý giữ lại để xem trong 7 ngày
const KP_EXPORT_HOURS = 24;      // xuất file đã duyệt: tải được trong 24 giờ, 1 lần

function staffWho_(p) {
  const w = nvWho_(p.tok, p.dev, p.devname);
  if (!w) return null;
  const ps = w.perms || [];
  if (ps.indexOf('checkin') < 0 && ps.indexOf('checkinout') < 0) return null;
  return w;
}
function kpAll_() {
  const P = PropertiesService.getScriptProperties(), all = P.getProperties(), now = Date.now(), out = [];
  Object.keys(all).forEach(k => {
    if (k.indexOf(KP_PREFIX) !== 0) return;
    let o; try { o = JSON.parse(all[k]); } catch (e) { return; }
    if (o.status !== 'cho' && now - (o.decidedAt || o.t) > KP_KEEP_DAYS * 86400000) { P.deleteProperty(k); return; }
    o.id = k; out.push(o);
  });
  return out.sort((a, b) => b.t - a.t);
}
function kpSave_(o) { try { tgOnProposal_(o); } catch (e) {} const c = Object.assign({}, o); delete c.id; PropertiesService.getScriptProperties().setProperty(o.id, JSON.stringify(c)); }
function kpLabel_(o) { return o.type === 'thuhoi' ? 'Đề xuất THU HỒI khách đã out' : o.type === 'unitout' ? 'Đề xuất CHECK-OUT cả phòng' : o.type === 'out' ? 'Đề xuất check-out khách lẻ' : o.type === 'export' ? 'Yêu cầu xuất Excel' : o.type === 'add' ? 'Đề xuất bổ sung khách check-in' : 'Đề xuất sửa khách'; }
function kpDetail_(o) {
  if (o.type === 'export') return 'Xuất file QUAN LY KHACH HANG';
  if (o.type === 'thuhoi') return (o.ma || '') + ' · ' + (o.guests || []).map(g => g.ten).join(', ') + (o.note ? ' · ghi chú: ' + o.note : '');
  if (o.type === 'unitout') return (o.ma || '') + ' · ' + (o.guests || []).map(g => g.ten).join(', ') + (o.note ? ' · ghi chú: ' + o.note : '');
  if (o.type === 'add') return (o.add.step === 'giayto' ? 'BƯỚC 1 — cho check-in, CHƯA kiểm tra thanh toán (O–U tô đen) · ' : o.add.step === 'pay' ? 'BƯỚC 2 — thanh toán đạt, điền cột O–U · ' : '') + (o.add.ma || '') + ' · ' + (o.add.guests || []).map(g => g.ten).join(', ') + (o.add.file ? ' · HĐ ' + o.add.file : '') + (o.kq ? ' · thanh toán: ' + o.kq : '');
  const g = o.expect || {};
  let d = (g.ma || '') + ' · ' + (g.ten || '(dòng trống)') + ' · dòng ' + o.row;
  if (o.type === 'save') d += ' · ' + Object.keys(o.fields || {}).map(k => k + ': "' + ((o.before || {})[k] || '') + '" → "' + o.fields[k] + '"').join('; ');
  if (o.type === 'out' && o.note) d += ' · ghi chú: ' + o.note;
  return d;
}
function kpPendingByRow_() {
  const m = {}; kpAll_().forEach(o => { if (o.status === 'cho' && o.row) m[o.row] = (m[o.row] || 0) + 1; }); return m;
}

/* ---------- nhân viên ---------- */
function staffRoute_(a, p) {
  const who = staffWho_(p);
  if (!who) return { ok: false, err: 'notok', msg: 'Tài khoản nhân viên không có quyền Check in - Check out hoặc máy chưa được duyệt.' };
  if (a === 'khlist') {
    if (khPending_().length) withLock_(() => khApply_());
    return Object.assign(khList_(), { staff: true, who: who, pend: kpPendingByRow_() });
  }
  if (/^tg/.test(a)) return tgRoute_(a, p, String(who.ma || '').toUpperCase(), who.ten);   // thông báo Telegram
  if (/^push/.test(a)) return pushRoute_(a, p, String(who.ma || '').toUpperCase(), who.ten); // thông báo trên app
  if (a === 'khoutlist') return khOutList_();          // nhân viên xem khách đã trả phòng (để đề xuất thu hồi)
  if (a === 'khpropose') {
    const type = ['save', 'out', 'export', 'unitout', 'thuhoi'].indexOf(p.type) >= 0 ? p.type : 'save';
    const o = { t: Date.now(), status: 'cho', who: { ma: who.ma, ten: who.ten }, type: type };
    if (type === 'thuhoi') {
      o.rows = [].concat(p.rows || []).map(Number).filter(n => n >= 2).slice(0, 20); if (!o.rows.length) return { ok: false, err: 'nothing' };
      o.ma = String(p.ma || '').toUpperCase().trim(); o.guests = [].concat(p.guests || []).map(t => ({ ten: String(t).slice(0, 80) })).slice(0, 12); o.note = String(p.note || '').slice(0, 300);
    } else if (type === 'unitout') {
      o.ma = String(p.ma || '').toUpperCase().trim(); if (!o.ma) return { ok: false, err: 'nothing' };
      o.guests = (p.guests || []).map(khSnap_).slice(0, 12); o.note = String(p.note || '').slice(0, 300); o.row = +p.row || 0;
    } else if (type !== 'export') {
      o.row = +p.row; if (!(o.row > 8)) return { ok: false, err: 'badrow' };
      o.expect = { ma: (p.expect || {}).ma || '', ten: (p.expect || {}).ten || '' };
    }
    if (type === 'save') {
      const f = {}, b = {}; Object.keys(p.fields || {}).forEach(k => { if (K_EDIT.indexOf(k) >= 0) { f[k] = String(p.fields[k]); b[k] = String((p.before || {})[k] || ''); } });
      if (!Object.keys(f).length) return { ok: false, err: 'nothing' };
      o.fields = f; o.before = b;
    }
    if (type === 'out') { o.guest = khSnap_(p.guest || {}); o.note = String(p.note || '').slice(0, 300); o.openUnit = !!p.openUnit; }
    o.id = KP_PREFIX + o.t + '_' + Math.random().toString(36).slice(2, 7);
    kpSave_(o);
    try { nkAppend_(who.ma, who.ten, kpLabel_(o), kpDetail_(o), 'khach.html', p.devname); } catch (e) {}
    return { ok: true, id: o.id };
  }
  if (a === 'khmyreqs') {
    return { ok: true, items: kpAll_().filter(o => o.who && o.who.ma === who.ma).slice(0, 50).map(o => ({
      id: o.id, t: o.t, type: o.type, status: o.status, row: o.row, expect: o.expect, fields: o.fields, before: o.before, note: o.note, ma: o.ma || (o.add || {}).ma || '', lo: o.lo || '', src: o.src || '', huyAt: o.huyAt || 0,
      reason: o.reason || '', err: o.err || '', decidedAt: o.decidedAt || 0,
      canDownload: o.type === 'export' && o.status === 'duyet' && !o.used && Date.now() - o.decidedAt < KP_EXPORT_HOURS * 3600000 })) };
  }
  if (a === 'khexportget') {
    const o = kpAll_().find(x => x.id === p.id);
    if (!o || o.type !== 'export' || !o.who || o.who.ma !== who.ma) return { ok: false, err: 'notfound' };
    if (o.status !== 'duyet') return { ok: false, err: 'notapproved', msg: 'Yêu cầu chưa được duyệt' };
    if (o.used || Date.now() - o.decidedAt > KP_EXPORT_HOURS * 3600000) return { ok: false, err: 'expired', msg: 'Lượt tải đã dùng hoặc đã hết hạn — gửi yêu cầu mới' };
    const f = khExport_(); if (!f.ok) return f;
    o.used = Date.now(); kpSave_(o);
    try { nkAppend_(who.ma, who.ten, 'Tải file Excel (đã duyệt)', f.name, 'khach.html', p.devname); } catch (e) {}
    return f;
  }
  return { ok: false, err: 'noperm' };
}

/* ---------- Admin ---------- */
function kpList_() {
  const all = kpAll_();
  return { ok: true, pending: all.filter(o => o.status === 'cho'), recent: all.filter(o => o.status !== 'cho').slice(0, 30) };
}
function kpDecide_(p) {
  const o = kpAll_().find(x => x.id === p.id);
  if (!o) return { ok: false, err: 'notfound' };
  if (o.status !== 'cho') return { ok: false, err: 'done', msg: 'Đề xuất này đã được xử lý' };
  o.decidedAt = Date.now();
  if (!p.approve) {
    o.status = 'tuchoi'; o.reason = String(p.reason || '').slice(0, 300); kpSave_(o);
    try { const g = o.expect || {}; feedAdd_('tuchoi', 'Admin TỪ CHỐI: ' + kpLabel_(o).replace(/^Đề xuất\s*/i, '') + ' · ' + (o.ma || (o.add && o.add.ma) || g.ma || '') + (o.reason ? ' — ' + o.reason : ''), o.who ? o.who.ten : ''); } catch (e) {}
    try { nkAppend_('ADMIN', 'Admin', 'Từ chối: ' + kpLabel_(o), (o.who ? o.who.ten + ' · ' : '') + kpDetail_(o) + (o.reason ? ' · lý do: ' + o.reason : ''), 'khach.html', ''); } catch (e) {}
    return { ok: true, status: o.status };
  }
  if (o.type === 'export') {
    o.status = 'duyet'; kpSave_(o);
  } else if (o.type === 'thuhoi') {
    const r = khOutUndo_({ rows: o.rows });
    o.decidedAt = Date.now();
    if (r && r.ok) { o.status = 'duyet'; o.err = r.catalog && r.catalog.length ? 'Catalog: ' + r.catalog.join(', ') : ''; }
    else { o.status = 'loi'; o.err = (r && (r.msg || r.err)) || 'Không thu hồi được'; }
    kpSave_(o);
    try { nkAppend_('ADMIN', 'Admin', 'Duyệt: ' + kpLabel_(o), (o.who ? o.who.ten + ' · ' : '') + kpDetail_(o) + (o.status === 'loi' ? ' · LỖI: ' + o.err : ''), 'khach.html', ''); } catch (e) {}
    return { ok: true, status: o.status, err: o.err };
  } else if (p.queueOnly) {
    // DUYỆT NHANH: chỉ xếp hàng (≈1 giây) — app tự ghi file ở nền (khapply), duyệt nhiều lệnh liền thì ghi chung 1 lần
    const q = o.type === 'add' ? khQueue_(Object.assign({}, o.add, { by: 'NV ' + (o.who ? o.who.ten : '') }))
      : o.type === 'unitout' ? khQueue_({ type: 'unitout', ma: o.ma, guests: o.guests, note: (o.note || '') + ' (NV ' + (o.who ? o.who.ten : '') + ' đề xuất)', openUnit: true, by: 'NV ' + (o.who ? o.who.ten : '') })
      : khQueue_(o.type === 'out'
      ? { type: 'out', row: o.row, guest: Object.assign({}, o.guest, { ma: o.expect.ma, ten: o.expect.ten }), note: (o.note || '') + ' (NV ' + (o.who ? o.who.ten : '') + ' đề xuất)', openUnit: o.openUnit }
      : { type: 'save', row: o.row, expect: o.expect, fields: o.fields });
    if (!q.ok) return { ok: false, err: 'queue', msg: 'Không đưa được vào hàng chờ' };
    o.status = 'duyet'; o.qt = q.t; o.err = ''; kpSave_(o);
    try { nkAppend_('ADMIN', 'Admin', 'Duyệt: ' + kpLabel_(o), (o.who ? o.who.ten + ' · ' : '') + kpDetail_(o), 'khach.html', ''); } catch (e) {}
    return { ok: true, status: o.status, queued: true };
  } else {
    // đưa vào hàng chờ ghi file và ghi ngay
    const q = o.type === 'add' ? khQueue_(Object.assign({}, o.add, { by: 'NV ' + (o.who ? o.who.ten : '') }))
      : o.type === 'unitout' ? khQueue_({ type: 'unitout', ma: o.ma, guests: o.guests, note: (o.note || '') + ' (NV ' + (o.who ? o.who.ten : '') + ' đề xuất)', openUnit: true, by: 'NV ' + (o.who ? o.who.ten : '') })
      : khQueue_(o.type === 'out'
      ? { type: 'out', row: o.row, guest: Object.assign({}, o.guest, { ma: o.expect.ma, ten: o.expect.ten }), note: (o.note || '') + ' (NV ' + (o.who ? o.who.ten : '') + ' đề xuất)', openUnit: o.openUnit }
      : { type: 'save', row: o.row, expect: o.expect, fields: o.fields });
    if (!q.ok) return { ok: false, err: 'queue', msg: 'Không đưa được vào hàng chờ' };
    o.status = 'duyet'; o.qt = q.t; kpSave_(o);            // đánh dấu ngay để không bị duyệt 2 lần · qt: mã lệnh ghi file (để huỷ lệnh)
    let r = null;
    try { r = withLock_(() => khApply_()); } catch (err) { r = { ok: false, msg: String(err.message || err) }; }
    const e = ((r && r.errors) || []).find(x => x.t === q.t);
    if (e) { o.status = 'loi'; o.err = e.msg; kpSave_(o); }
    else if (!r || !r.ok) { o.err = 'Đã duyệt — đang chờ ghi vào file (sẽ tự ghi ở lần kế tiếp)'; kpSave_(o); }
  }
  try { nkAppend_('ADMIN', 'Admin', 'Duyệt: ' + kpLabel_(o), (o.who ? o.who.ten + ' · ' : '') + kpDetail_(o) + (o.status === 'loi' ? ' · LỖI: ' + o.err : ''), 'khach.html', ''); } catch (e) {}
  return { ok: true, status: o.status, err: o.err || '' };
}
/** Admin duyệt / từ chối CẢ LÔ đề xuất bổ sung khách (nhân viên nạp từ file DS Check-in) — ghi file 1 lần */
function kpDecideLo_(p) {
  const lo = String(p.lo || ''); if (!lo) return { ok: false, err: 'nothing' };
  const ds = kpAll_().filter(o => o.status === 'cho' && o.type === 'add' && o.lo === lo && (!p.ids || p.ids.indexOf(o.id) >= 0));
  if (!ds.length) return { ok: false, err: 'done', msg: 'Lô này không còn đề xuất chờ duyệt' };
  const now = Date.now(), src = ds[0].src || lo, nv = ds[0].who ? ds[0].who.ten : '';
  if (!p.approve) {
    const reason = String(p.reason || '').slice(0, 300);
    ds.forEach(o => { o.status = 'tuchoi'; o.reason = reason; o.decidedAt = now; kpSave_(o); });
    try { nkAppend_('ADMIN', 'Admin', 'Từ chối lô DS Check-in', nv + ' · ' + src + ' · ' + ds.length + ' căn' + (reason ? ' · lý do: ' + reason : ''), 'khach.html', ''); } catch (e) {}
    return { ok: true, n: ds.length };
  }
  const theoT = {};
  ds.forEach(o => {
    const q = khQueue_(Object.assign({}, o.add, { by: 'NV ' + nv }));
    o.decidedAt = now;
    if (q.ok) { theoT[q.t] = o; o.status = 'duyet'; } else { o.status = 'loi'; o.err = 'Không đưa được vào hàng chờ'; }
    kpSave_(o);
  });
  let r = null;
  try { r = withLock_(() => khApply_()); } catch (err) { r = { ok: false, msg: String(err.message || err) }; }
  let ok = 0, loi = 0;
  ((r && (r.runErrors || r.errors)) || []).forEach(e => { const o = theoT[e.t]; if (o) { o.status = 'loi'; o.err = e.msg; kpSave_(o); } });
  ((r && r.added) || []).forEach(a => { const o = theoT[a.t]; if (o) { o.rows = a.rows; kpSave_(o); } });
  ds.forEach(o => { if (o.status === 'duyet') ok++; else loi++; });
  if (!r || !r.ok) ds.forEach(o => { if (o.status === 'duyet') { o.err = 'Đã duyệt — đang chờ ghi vào file (sẽ tự ghi ở lần kế tiếp)'; kpSave_(o); } });
  try { nkAppend_('ADMIN', 'Admin', 'Duyệt lô DS Check-in', nv + ' · ' + src + ' · ghi ' + ok + '/' + ds.length + ' căn' + (loi ? ' · ' + loi + ' lỗi' : ''), 'khach.html', ''); } catch (e) {}
  return { ok: true, n: ds.length, ghi: ok, loi: loi, errs: ds.filter(o => o.status === 'loi').map(o => (o.add.ma || '') + ': ' + o.err), pending: !r || !r.ok };
}
/** Lệnh ghi file tương ứng với 1 đề xuất (dùng chung cho duyệt nhiều) */
function kpCmd_(o) {
  const nv = 'NV ' + (o.who ? o.who.ten : '');
  if (o.type === 'add') return Object.assign({}, o.add, { by: nv });
  if (o.type === 'unitout') return { type: 'unitout', ma: o.ma, guests: o.guests, note: (o.note || '') + ' (' + nv + ' đề xuất)', openUnit: true, by: nv };
  if (o.type === 'out') return { type: 'out', row: o.row, guest: Object.assign({}, o.guest, { ma: o.expect.ma, ten: o.expect.ten }), note: (o.note || '') + ' (' + nv + ' đề xuất)', openUnit: o.openUnit };
  return { type: 'save', row: o.row, expect: o.expect, fields: o.fields };
}
/** Admin DUYỆT / TỪ CHỐI HÀNG LOẠT — chỉ xếp hàng (vài giây cho cả chục đề xuất), lưu 1 lần,
 *  ghi Nhật ký 1 lần, gửi 1 thông báo gộp cho mỗi nhân viên. File được ghi 1 lần ở nền (khapply). */
function kpDecideMany_(p) {
  let ids = p.ids; if (typeof ids === 'string') { try { ids = JSON.parse(ids); } catch (e) { ids = ids.split(','); } }
  const want = {}; (ids || []).forEach(i => { want[String(i)] = 1; });
  const ds = kpAll_().filter(o => want[o.id] && o.status === 'cho').reverse();   // cũ trước → ghi đúng thứ tự gửi
  if (!ds.length) return { ok: false, err: 'done', msg: 'Các đề xuất đã chọn đã được xử lý' };
  const approve = p.approve === true || p.approve === 1 || p.approve === '1' || p.approve === 'true';
  const reason = String(p.reason || '').slice(0, 300), now = Date.now(), save = {}, logs = [], feed = [], byNv = {};
  let queued = 0, loi = 0;
  ds.forEach((o, i) => {
    o.decidedAt = now;
    const ma = o.ma || (o.add && o.add.ma) || (o.expect || {}).ma || '';
    if (!approve) { o.status = 'tuchoi'; o.reason = reason; feed.push(['Admin TỪ CHỐI: ' + kpLabel_(o).replace(/^Đề xuất\s*/i, '') + ' · ' + ma + (reason ? ' — ' + reason : ''), o.who ? o.who.ten : '']); }
    else if (o.type === 'export') o.status = 'duyet';
    else if (o.type === 'thuhoi') {
      let r = null; try { r = khOutUndo_({ rows: o.rows }); } catch (e) { r = { ok: false, msg: String(e.message || e) }; }
      if (r && r.ok) { o.status = 'duyet'; o.err = r.catalog && r.catalog.length ? 'Catalog: ' + r.catalog.join(', ') : ''; }
      else { o.status = 'loi'; o.err = (r && (r.msg || r.err)) || 'Không thu hồi được'; }
    } else {
      const q = khQueue_(Object.assign(kpCmd_(o), { _t: now + i }));
      if (q.ok) { o.status = 'duyet'; o.qt = q.t; o.err = ''; queued++; } else { o.status = 'loi'; o.err = 'Không đưa được vào hàng chờ'; }
    }
    if (o.status === 'loi') loi++;
    o.tgD = o.status;                                   // đã thông báo gộp bên dưới → không báo lẻ từng cái
    const c = Object.assign({}, o); delete c.id; save[o.id] = JSON.stringify(c);
    logs.push([(approve ? 'Duyệt: ' : 'Từ chối: ') + kpLabel_(o), (o.who ? o.who.ten + ' · ' : '') + kpDetail_(o) + (o.status === 'loi' ? ' · LỖI: ' + o.err : '') + (reason ? ' · lý do: ' + reason : '') + ' (hàng loạt)']);
    if (o.who && o.who.ma) { const g = byNv[o.who.ma] = byNv[o.who.ma] || []; if (ma && g.indexOf(ma) < 0) g.push(ma); g.n = (g.n || 0) + 1; }
  });
  PropertiesService.getScriptProperties().setProperties(save);
  const clip = (s, n) => String(s == null ? '' : s).replace(/[\r\n]+/g, ' ').slice(0, n);
  try {
    const sh = nkSheet_(), ts = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm:ss');
    sh.getRange(sh.getLastRow() + 1, 1, logs.length, 7).setValues(logs.map(l => [ts, 'ADMIN', 'Admin', clip(l[0], 60), "'" + clip(l[1], 500), 'khach.html', '']));
  } catch (e) {}
  if (feed.length) try {
    const sh = feedSheet_(), ts = Utilities.formatDate(new Date(now), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy HH:mm');
    sh.getRange(sh.getLastRow() + 1, 1, feed.length, 5).setValues(feed.map(f => [now, ts, 'tuchoi', "'" + clip(f[0], 300), "'" + clip(f[1], 60)]));
  } catch (e) {}
  Object.keys(byNv).forEach(m => { try {
    const g = byNv[m];
    lxNotify_(m, (approve ? '✅ Admin đã DUYỆT ' : '✕ Admin TỪ CHỐI ') + g.n + ' đề xuất của bạn' + (g.length ? ': ' + g.slice(0, 8).join(', ') + (g.length > 8 ? '…' : '') : '')
      + (reason ? '\n📝 Lý do: ' + reason : ''), ['Xem đề xuất của tôi', TG_APP + 'khach.html?view=mine']);
  } catch (e) {} });
  return { ok: true, n: ds.length, queued: queued, loi: loi, errs: ds.filter(o => o.status === 'loi').map(o => (o.ma || (o.add && o.add.ma) || (o.expect || {}).ma || '') + ': ' + o.err) };
}
/** Admin: tóm tắt mọi việc đang chờ (chuông thông báo trên app) */
function tbSum_(p) {
  const de = kpAll_().filter(o => o.status === 'cho').map(o => ({ t: o.t, who: o.who ? o.who.ten : '', lb: kpLabel_(o), dt: String(kpDetail_(o) || '').slice(0, 160), lo: o.lo || '', src: o.src || '' }));
  let hd = { cho: 0, ghi: 0, rows: [] };
  try {
    const r = tdPending_(p);
    if (r && r.ok) {
      r.rows.forEach(x => { if (x.st === 'Đạt') hd.ghi++; else hd.cho++; });
      hd.rows = r.rows.slice(-15).reverse().map(x => ({ room: x.room, st: x.st, by: x.by, at: x.at, qlkh: x.qlkh }));
    }
  } catch (e) {}
  return { ok: true, de: de, hd: hd, at: Date.now() };
}
/** Admin: HUỶ LỆNH đã duyệt — trả file Quản lý khách hàng về như trước khi duyệt */
function kpUndo_(p) {
  const o = kpAll_().find(x => x.id === p.id);
  if (!o) return { ok: false, err: 'notfound' };
  if (o.status !== 'duyet') return { ok: false, err: 'done', msg: o.status === 'huy' ? 'Lệnh này đã huỷ rồi' : 'Chỉ huỷ được lệnh đã duyệt' };
  let r;
  if (o.type === 'unitout' || o.type === 'out') {
    const ma = String(o.type === 'unitout' ? o.ma : (o.expect || {}).ma || '').toUpperCase();
    if (o.qt) {
      const id = PropertiesService.getScriptProperties().getProperty('kh_outlog'), sh = id ? SpreadsheetApp.openById(id).getSheets()[0] : null;
      const v = sh ? sh.getDataRange().getDisplayValues() : [], rows = [];
      v.forEach((x, i) => { if (i && String(x[21]) === String(o.qt) && !x[23]) rows.push(i + 1); });
      r = rows.length ? khOutUndo_({ rows: rows }) : khOutUndoCan_(ma);
    } else r = khOutUndoCan_(ma);
  } else if (o.type === 'save') {
    const f = {}; Object.keys(o.fields || {}).forEach(k => { f[k] = (o.before || {})[k] == null ? '' : (o.before || {})[k]; });
    const exp = { ma: (o.fields && o.fields.ma) || (o.expect || {}).ma || '', ten: (o.fields && o.fields.ten) || (o.expect || {}).ten || '' };
    const q = khQueue_({ type: 'save', row: o.row, expect: exp, fields: f });
    if (!q.ok) return { ok: false, err: 'queue', msg: 'Không đưa được vào hàng chờ' };
    let a; try { a = withLock_(() => khApply_()); } catch (e) { return { ok: false, err: 'apply', msg: String(e.message || e) }; }
    const e = ((a && (a.runErrors || a.errors)) || []).find(x => x.t === q.t);
    r = e ? { ok: false, msg: e.msg } : { ok: true };
  } else return { ok: false, err: 'nosupport', msg: 'Lệnh loại này chưa huỷ được tự động — sửa trực tiếp trong danh sách khách' };
  const daThuHoi = r && !r.ok && /chưa thu hồi|đã được thu hồi/.test(String(r.msg || ''));   // đã bấm Thu hồi ở Khách đã trả phòng
  if ((!r || !r.ok) && !daThuHoi) return { ok: false, err: 'undo', msg: (r && (r.msg || r.err)) || 'Không huỷ được' };
  if (daThuHoi) r = { ok: true, catalog: [], note: 'đã thu hồi trước đó' };
  o.status = 'huy'; o.huyAt = Date.now(); kpSave_(o);
  try { nkAppend_('ADMIN', 'Admin', 'Huỷ lệnh đã duyệt: ' + kpLabel_(o), (o.who ? o.who.ten + ' · ' : '') + kpDetail_(o), 'khach.html', ''); } catch (e) {}
  return { ok: true, catalog: r.catalog || [], note: r.note || '' };
}
/** khApply_ gọi: lệnh ghi lỗi → đề xuất tương ứng chuyển trạng thái "Lỗi ghi file" */
function kpMarkErr_(bad) {
  const byT = {}; bad.forEach(e => { if (e && e.t) byT[e.t] = e.msg || 'Lỗi ghi file'; });
  kpAll_().forEach(o => { if (o.status === 'duyet' && o.qt && byT[o.qt]) { o.status = 'loi'; o.err = byT[o.qt]; kpSave_(o); } });
}
function kpCount_() { return { ok: true, n: kpAll_().filter(o => o.status === 'cho').length }; }
