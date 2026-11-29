/**
 * LUXHOME — QUYỀN NẠP HỢP ĐỒNG PDF (mục "Bổ sung khách check-in" → Nạp hợp đồng PDF)
 * Admin tick chọn nhân viên nào được nạp hợp đồng. Chưa bật → mọi nhân viên có quyền check-in đều nạp được (như cũ).
 *   hdperm    : {}                    → { ok, on, list:[{ma,ten}], me:{ok}, staff:[{ma,ten}] (chỉ Admin) }
 *   hdpermset : { on, list:[{ma,ten}] } → CHỈ ADMIN
 */
function hdPermCfg_() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('hd_up_allow') || '{}') || {}; } catch (e) { return {}; } }
function hdUpOk_(who) {
  if (!who) return false; if (who.owner) return true;
  const c = hdPermCfg_(); if (!c.on) return true;
  const ma = String(who.ma || '').toUpperCase().trim();
  return (c.list || []).some(x => String(x.ma || '').toUpperCase().trim() === ma);
}
function hdPerm_(p) {
  const who = hdAuth_(p, ['checkin', 'checkinout', 'hopdong']);
  if (!who) return { ok: false, err: 'noperm' };
  const c = hdPermCfg_(), out = { ok: true, on: !!c.on, list: c.list || [], me: { ok: hdUpOk_(who), ma: who.ma, ten: who.ten } };
  if (who.owner) {
    const seen = {}, staff = [];
    const add = (ma, ten) => { ma = String(ma || '').trim(); if (!ma || /^(ADMIN|CHỦ|CHU)$/i.test(ma) || seen[ma.toUpperCase()]) return; seen[ma.toUpperCase()] = 1; staff.push({ ma: ma, ten: String(ten || '').trim() }); };
    (c.list || []).forEach(x => add(x.ma, x.ten));
    try { const sh = nkSheet_(), n = sh.getLastRow(); if (n > 1) sh.getRange(2, 2, n - 1, 2).getDisplayValues().reverse().forEach(r => add(r[0], r[1])); } catch (e) {}
    out.staff = staff.sort((a, b) => a.ten.localeCompare(b.ten));
  }
  return out;
}
function hdPermSet_(p) {
  const who = hdAuth_(p, []);
  if (!who || !who.owner) return { ok: false, err: 'noperm', msg: 'Chỉ Admin được phân quyền' };
  const list = (p.list || []).slice(0, 100).map(x => ({ ma: String(x.ma || '').trim().slice(0, 30), ten: String(x.ten || '').trim().slice(0, 80) })).filter(x => x.ma);
  PropertiesService.getScriptProperties().setProperty('hd_up_allow', JSON.stringify({ on: !!p.on, list: list, at: Date.now() }));
  try { feedAdd_('save', 'Admin đổi quyền NẠP HỢP ĐỒNG PDF: ' + (p.on ? 'chỉ ' + (list.map(x => x.ten || x.ma).join(', ') || '(không ai)') : 'mọi nhân viên check-in'), 'Admin'); } catch (e) {}
  return { ok: true };
}
