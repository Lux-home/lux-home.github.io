/**
 * LUXHOME — THÔNG BÁO TELEGRAM (đẩy tin về điện thoại)
 * ------------------------------------------------------------------
 *  - Admin nhận tin khi nhân viên gửi đề xuất mới (sửa khách, check-out, thu hồi, bổ sung khách…).
 *  - Nhân viên nhận tin khi đề xuất của mình được duyệt / từ chối / lỗi ghi file / Admin huỷ lệnh.
 *  - Mã bot (token) lưu trong Script Properties 'tg_token' — KHÔNG ghi trong mã nguồn.
 *  - Liên kết: người dùng bấm "Nhận thông báo Telegram" trong chuông → mở bot → bấm Start (mã liên kết 1 lần)
 *    → app gọi tgcheck → máy chủ đọc getUpdates, ghép chat với tài khoản (ADMIN hoặc mã nhân viên).
 *  (thêm vào CÙNG dự án Apps Script với canho-api.gs, dexuat-api.gs)
 */
const TG_APP = 'https://lux-home.github.io/';

function tgProps_() { return PropertiesService.getScriptProperties(); }
function tgToken_() { return tgProps_().getProperty('tg_token') || ''; }
function tgChats_() { try { return JSON.parse(tgProps_().getProperty('tg_chats') || '{}'); } catch (e) { return {}; } }
function tgSaveChats_(m) { tgProps_().setProperty('tg_chats', JSON.stringify(m)); }
function tgApi_(method, payload) {
  const tk = tgToken_(); if (!tk) return null;
  const r = UrlFetchApp.fetch('https://api.telegram.org/bot' + tk + '/' + method, {
    method: 'post', contentType: 'application/json', payload: JSON.stringify(payload || {}), muteHttpExceptions: true });
  try { return JSON.parse(r.getContentText()); } catch (e) { return null; }
}
function tgEsc_(s) { return String(s == null ? '' : s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]); }

/** Gửi tin cho 1 "người nhận" (ADMIN hoặc mã nhân viên) — mọi máy/chat đã liên kết. Không bao giờ làm hỏng lệnh chính. */
function tgSend_(who, html, link) {
  try {
    if (!tgToken_()) return 0;
    const ids = tgChats_()[String(who || '').toUpperCase()] || []; if (!ids.length) return 0;
    const tk = tgToken_(), reqs = ids.map(id => ({
      url: 'https://api.telegram.org/bot' + tk + '/sendMessage', method: 'post', contentType: 'application/json', muteHttpExceptions: true,
      payload: JSON.stringify(Object.assign({ chat_id: id, text: html, parse_mode: 'HTML', disable_web_page_preview: true },
        link ? { reply_markup: { inline_keyboard: [[{ text: link[0], url: link[1] }]] } } : {})) }));
    UrlFetchApp.fetchAll(reqs);
    return ids.length;
  } catch (e) { return 0; }
}

/** Gọi từ kpSave_: đề xuất mới → báo Admin; đổi trạng thái → báo nhân viên gửi đề xuất. Lô DS Check-in chỉ báo 1 lần. */
/** Gửi 1 thông báo qua mọi kênh đã bật: thông báo trên app (Web Push) + Telegram (nếu có bot). */
function lxNotify_(who, html, link) {
  try { pushSend_(who, 'LUXHOME', String(html).replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'), link ? link[1].replace(TG_APP, './') : './'); } catch (e) {}
  try { tgSend_(who, html, link); } catch (e) {}
}
function tgOnProposal_(o) {
  try {
    const C = CacheService.getScriptCache(), nv = o.who ? o.who.ten : 'Nhân viên', ma = o.ma || (o.add && o.add.ma) || (o.expect || {}).ma || '';
    if (o.status === 'cho' && !o.tgN) {
      o.tgN = 1;
      if (o.lo) { const k = 'tgl_' + o.lo; if (C.get(k)) return; C.put(k, '1', 21600);
        lxNotify_('ADMIN', '🔔 <b>' + tgEsc_(nv) + '</b> gửi lô bổ sung khách check-in' + (o.src ? '\n📄 ' + tgEsc_(o.src) : '') + '\nChờ Admin duyệt.', ['Mở trang duyệt', TG_APP + 'khach.html?view=props']); return; }
      lxNotify_('ADMIN', '🔔 <b>' + tgEsc_(nv) + '</b>: ' + tgEsc_(kpLabel_(o)) + (ma ? ' · <b>' + tgEsc_(ma) + '</b>' : '')
        + '\n' + tgEsc_(String(kpDetail_(o) || '').slice(0, 300)) + (o.note ? '\n📝 ' + tgEsc_(o.note) : ''), ['Mở trang duyệt', TG_APP + 'khach.html?view=props']);
      return;
    }
    if (['duyet', 'tuchoi', 'loi', 'huy'].indexOf(o.status) < 0 || o.tgD === o.status || !o.who) return;
    o.tgD = o.status;
    if (o.lo) { const k = 'tgd_' + o.lo + '_' + o.status; if (C.get(k)) return; C.put(k, '1', 21600); }
    const ST = { duyet: '✅ Admin đã DUYỆT', tuchoi: '✕ Admin TỪ CHỐI', loi: '⚠️ Lỗi ghi file', huy: '↩️ Admin đã HUỶ lệnh' }[o.status];
    lxNotify_(o.who.ma, ST + ': ' + tgEsc_(o.lo ? 'lô bổ sung khách check-in' : kpLabel_(o).replace(/^Đề xuất\s*/i, '')) + (ma && !o.lo ? ' · <b>' + tgEsc_(ma) + '</b>' : '')
      + (o.reason ? '\n📝 Lý do: ' + tgEsc_(o.reason) : '') + (o.status === 'loi' && o.err ? '\n' + tgEsc_(o.err) : ''), ['Xem đề xuất của tôi', TG_APP + 'khach.html?view=mine']);
  } catch (e) {}
}

/* ---------- liên kết tài khoản ↔ Telegram ---------- */
function tgInfo_(id) {
  const tk = tgToken_(); if (!tk) return { ok: true, cfg: false };
  let bot = tgProps_().getProperty('tg_bot') || '';
  if (!bot) { const r = tgApi_('getMe'); bot = r && r.ok ? r.result.username : ''; if (bot) tgProps_().setProperty('tg_bot', bot); }
  return { ok: true, cfg: true, bot: bot, linked: (tgChats_()[id] || []).length };
}
function tgSetToken_(p) {
  const tk = String(p.token || '').trim();
  if (!/^\d+:[\w-]{20,}$/.test(tk)) return { ok: false, err: 'badtoken', msg: 'Mã bot không đúng dạng (vd 123456789:AAH…)' };
  const r = JSON.parse(UrlFetchApp.fetch('https://api.telegram.org/bot' + tk + '/getMe', { muteHttpExceptions: true }).getContentText() || '{}');
  if (!r.ok) return { ok: false, err: 'badtoken', msg: 'Telegram không nhận mã bot này' };
  tgProps_().setProperty('tg_token', tk); tgProps_().setProperty('tg_bot', r.result.username);
  return { ok: true, bot: r.result.username };
}
function tgLink_(id, ten) {
  const inf = tgInfo_(id); if (!inf.cfg) return { ok: false, err: 'nocfg', msg: 'Admin chưa cài bot Telegram' };
  const code = Utilities.getUuid().replace(/-/g, '').slice(0, 16);
  CacheService.getScriptCache().put('tgc_' + code, JSON.stringify({ id: id, ten: ten }), 1800);
  return { ok: true, url: 'https://t.me/' + inf.bot + '?start=' + code, bot: inf.bot };
}
/** Đọc tin mới của bot: "/start <mã>" → ghép chat với tài khoản. */
function tgCheck_(id) {
  if (!tgToken_()) return { ok: false, err: 'nocfg' };
  const lock = LockService.getScriptLock(); if (!lock.tryLock(15000)) return { ok: true, linked: (tgChats_()[id] || []).length };
  try {
    const off = +(tgProps_().getProperty('tg_off') || 0);
    const r = tgApi_('getUpdates', { offset: off, timeout: 0, allowed_updates: ['message'] });
    if (!r || !r.ok) return { ok: false, err: 'tg', msg: (r && r.description) || 'Không đọc được Telegram' };
    const C = CacheService.getScriptCache(), m = tgChats_(); let last = off - 1, changed = false;
    (r.result || []).forEach(u => {
      last = Math.max(last, u.update_id);
      const msg = u.message; if (!msg || !msg.text) return;
      const mm = msg.text.match(/^\/start\s+(\w{8,})/); if (!mm) return;
      const w = C.get('tgc_' + mm[1]); if (!w) { tgApi_('sendMessage', { chat_id: msg.chat.id, text: 'Mã liên kết đã hết hạn — mở lại app LUXHOME, bấm 🔔 → "Nhận thông báo Telegram".' }); return; }
      const who = JSON.parse(w); C.remove('tgc_' + mm[1]);
      Object.keys(m).forEach(k => { m[k] = (m[k] || []).filter(x => x !== msg.chat.id); });       // 1 chat chỉ thuộc 1 tài khoản
      m[who.id] = (m[who.id] || []).filter(x => x !== msg.chat.id).concat([msg.chat.id]).slice(-5); changed = true;
      tgApi_('sendMessage', { chat_id: msg.chat.id, parse_mode: 'HTML', text: '✅ Đã liên kết LUXHOME cho <b>' + tgEsc_(who.ten) + '</b>.\n'
        + (who.id === 'ADMIN' ? 'Bạn sẽ nhận tin mỗi khi nhân viên gửi đề xuất chờ duyệt.' : 'Bạn sẽ nhận tin khi đề xuất của bạn được Admin duyệt / từ chối.') });
    });
    if (changed) tgSaveChats_(m);
    if (last >= off) tgProps_().setProperty('tg_off', String(last + 1));
    return { ok: true, linked: (m[id] || []).length };
  } finally { lock.releaseLock(); }
}
function tgOff_(id) {
  const m = tgChats_(), ids = m[id] || [];
  ids.forEach(c => { try { tgApi_('sendMessage', { chat_id: c, text: 'Đã tắt thông báo LUXHOME trên Telegram này.' }); } catch (e) {} });
  delete m[id]; tgSaveChats_(m); return { ok: true };
}
function tgTest_(id) { const n = tgSend_(id, '🔔 Tin thử từ LUXHOME — thông báo đang hoạt động.'); return { ok: true, n: n }; }

/** Định tuyến: id = 'ADMIN' (Admin) hoặc mã nhân viên. */
function tgRoute_(a, p, id, ten) {
  if (a === 'tginfo')  return tgInfo_(id);
  if (a === 'tglink')  return tgLink_(id, ten);
  if (a === 'tgcheck') return tgCheck_(id);
  if (a === 'tgoff')   return tgOff_(id);
  if (a === 'tgtest')  return tgTest_(id);
  if (a === 'tgtoken') return id === 'ADMIN' ? tgSetToken_(p) : { ok: false, err: 'noperm' };
  return { ok: false, err: 'unknown' };
}
