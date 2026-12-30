/**
 * LUXHOME — THÔNG BÁO ĐẨY NGAY TRÊN APP (Web Push, không cần Telegram)
 * ------------------------------------------------------------------
 *  - Mỗi điện thoại/máy tính bấm "🔔 Bật thông báo" trong chuông → trình duyệt tạo "đăng ký nhận tin" (subscription)
 *    → gửi lên máy chủ kèm danh tính (ADMIN hoặc mã nhân viên).
 *  - Khi có việc (đề xuất mới / đã duyệt / từ chối…): máy chủ cất nội dung tin vào hàng chờ của máy đó, rồi gửi
 *    1 "cú hích" KHÔNG nội dung tới dịch vụ đẩy (Google / Apple / Mozilla). Service worker (sw.js) thức dậy,
 *    gọi ?a=pushmsg&sid=… lấy nội dung và hiện thông báo.  → không cần mã hoá nội dung, chỉ cần ký VAPID (ES256).
 *  - Khoá VAPID tự sinh lần đầu, lưu trong Script Properties (KHÔNG có trong mã nguồn).
 *  (thêm vào CÙNG dự án Apps Script với canho-api.gs, dexuat-api.gs)
 */

/* ---------- toán học đường cong P-256 (ECDSA ES256) bằng BigInt ---------- */
const EC_0 = BigInt(0), EC_1 = BigInt(1), EC_2 = BigInt(2), EC_3 = BigInt(3), EC_4 = BigInt(4), EC_8 = BigInt(8);   // (Apps Script không nhận số dạng 0n)
const EC_P = BigInt('0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff');
const EC_N = BigInt('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551');
const EC_G = [BigInt('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'), BigInt('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5')];
function ecMod_(a, m) { const r = a % m; return r < EC_0 ? r + m : r; }
function ecInv_(a, m) { let [x0, x1, r0, r1] = [EC_0, EC_1, m, ecMod_(a, m)]; while (r1) { const q = r0 / r1; [x0, x1] = [x1, x0 - q * x1]; [r0, r1] = [r1, r0 - q * r1]; } return ecMod_(x0, m); }
// toạ độ Jacobian: [X, Y, Z]
function ecDbl_(P) {
  const [X, Y, Z] = P; if (!Y) return [EC_0, EC_1, EC_0];
  const p = EC_P, YY = Y * Y % p, S = EC_4 * X * YY % p, ZZ = Z * Z % p, M = EC_3 * (X - ZZ) * (X + ZZ) % p;
  const X3 = ecMod_(M * M - EC_2 * S, p), Y3 = ecMod_(M * (S - X3) - EC_8 * YY * YY, p), Z3 = EC_2 * Y * Z % p;
  return [X3, Y3, Z3];
}
function ecAdd_(P, Q) {
  if (!P[2]) return Q; if (!Q[2]) return P;
  const p = EC_P, Z1Z1 = P[2] * P[2] % p, Z2Z2 = Q[2] * Q[2] % p;
  const U1 = P[0] * Z2Z2 % p, U2 = Q[0] * Z1Z1 % p, S1 = P[1] * Q[2] % p * Z2Z2 % p, S2 = Q[1] * P[2] % p * Z1Z1 % p;
  if (U1 === U2) return S1 === S2 ? ecDbl_(P) : [EC_0, EC_1, EC_0];
  const H = ecMod_(U2 - U1, p), R = ecMod_(S2 - S1, p), HH = H * H % p, HHH = H * HH % p, V = U1 * HH % p;
  const X3 = ecMod_(R * R - HHH - EC_2 * V, p), Y3 = ecMod_(R * (V - X3) - S1 * HHH, p), Z3 = P[2] * Q[2] % p * H % p;
  return [X3, Y3, Z3];
}
function ecMul_(k, G) {
  let R = [EC_0, EC_1, EC_0], A = [G[0], G[1], EC_1];
  while (k > EC_0) { if (k & EC_1) R = ecAdd_(R, A); A = ecDbl_(A); k >>= EC_1; }
  if (!R[2]) return null;
  const zi = ecInv_(R[2], EC_P), zi2 = zi * zi % EC_P;
  return [R[0] * zi2 % EC_P, R[1] * zi2 % EC_P * zi % EC_P];
}
function ecHex_(b) { return b.map(x => ((x & 255) + 256).toString(16).slice(1)).join(''); }
function ecBytes_(n, len) { let h = n.toString(16); while (h.length < len * 2) h = '0' + h; const o = []; for (let i = 0; i < len * 2; i += 2) o.push(parseInt(h.substr(i, 2), 16)); return o; }
function ecB64u_(bytes) { return Utilities.base64EncodeWebSafe(bytes.map(x => x > 127 ? x - 256 : x)).replace(/=+$/, ''); }
function ecSha_(x) { return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, x).map(v => v & 255); }
function ecRand_() { let d = EC_0; while (d === EC_0 || d >= EC_N) d = BigInt('0x' + ecHex_(ecSha_(Utilities.getUuid() + Utilities.getUuid() + Date.now() + Math.random()))); return d; }
/** ký ES256 (r||s, 64 byte) cho chuỗi msg */
function ecSign_(msg, d) {
  const z = BigInt('0x' + ecHex_(ecSha_(msg)));
  for (;;) {
    const k = ecRand_(), R = ecMul_(k, EC_G), r = ecMod_(R[0], EC_N); if (!r) continue;
    const s = ecInv_(k, EC_N) * (z + r * d) % EC_N; if (!s) continue;
    return ecBytes_(r, 32).concat(ecBytes_(s, 32));
  }
}

/* ---------- khoá VAPID + JWT ---------- */
function pushProps_() { return PropertiesService.getScriptProperties(); }
function pushKeys_() {
  const P = pushProps_(); let d = P.getProperty('vapid_d'), pub = P.getProperty('vapid_pub');
  if (!d || !pub) {
    const lock = LockService.getScriptLock(); lock.waitLock(20000);
    try {
      d = P.getProperty('vapid_d'); pub = P.getProperty('vapid_pub');
      if (!d || !pub) { const dd = ecRand_(), Q = ecMul_(dd, EC_G); d = dd.toString(16); pub = ecB64u_([4].concat(ecBytes_(Q[0], 32), ecBytes_(Q[1], 32))); P.setProperty('vapid_d', d); P.setProperty('vapid_pub', pub); }
    } finally { lock.releaseLock(); }
  }
  return { d: BigInt('0x' + d), pub: pub };
}
function pushJwt_(aud) {
  const C = CacheService.getScriptCache(), k = 'vj_' + aud.replace(/\W/g, '');
  const c = C.get(k); if (c) return c;
  const K = pushKeys_(), enc = o => Utilities.base64EncodeWebSafe(JSON.stringify(o)).replace(/=+$/, '');
  const head = enc({ typ: 'JWT', alg: 'ES256' }) + '.' + enc({ aud: aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'https://lux-home.github.io' });
  const jwt = head + '.' + ecB64u_(ecSign_(head, K.d));
  C.put(k, jwt, 6 * 3600); return jwt;
}

/* ---------- đăng ký máy nhận tin ---------- */
function pushSubs_() {
  const all = pushProps_().getProperties(), out = [];
  Object.keys(all).forEach(k => { if (k.indexOf('psub_') === 0) { try { const o = JSON.parse(all[k]); o.sid = k.slice(5); out.push(o); } catch (e) {} } });
  return out;
}
function pushSub_(id, ten, p) {
  const ep = String(p.endpoint || ''); if (!/^https:\/\//.test(ep)) return { ok: false, err: 'bad' };
  const old = pushSubs_().find(s => s.ep === ep);
  const sid = old ? old.sid : Utilities.getUuid().replace(/-/g, '');
  pushProps_().setProperty('psub_' + sid, JSON.stringify({ who: id, ten: ten, ep: ep, dev: String(p.devname || '').slice(0, 40), t: Date.now() }));
  return { ok: true, sid: sid, n: pushSubs_().filter(s => s.who === id).length };
}
function pushUnsub_(id, p) {
  const sid = String(p.sid || ''); if (sid && pushProps_().getProperty('psub_' + sid)) { const o = JSON.parse(pushProps_().getProperty('psub_' + sid)); if (o.who === id) pushProps_().deleteProperty('psub_' + sid); }
  return { ok: true };
}
function pushInfo_(id, p) {
  const mine = pushSubs_().filter(s => s.who === id);
  return { ok: true, key: pushKeys_().pub, n: mine.length, me: !!(p.sid && mine.some(s => s.sid === p.sid)) };
}

var PUSH_KQ = [];
/** Gửi thông báo tới mọi máy của 1 người nhận (ADMIN hoặc mã nhân viên). Không bao giờ làm hỏng lệnh chính. */
function pushSend_(who, title, body, url) {
  try {
    const subs = pushSubs_().filter(s => s.who === String(who || '').toUpperCase()); if (!subs.length) return 0;
    const C = CacheService.getScriptCache(), K = pushKeys_(), reqs = [];
    subs.forEach(s => {
      const k = 'pm_' + s.sid; let q = []; try { q = JSON.parse(C.get(k) || '[]'); } catch (e) {}
      q.push({ title: title, body: body, url: url || './', t: Date.now() }); C.put(k, JSON.stringify(q.slice(-10)), 21600);
      const aud = s.ep.match(/^https:\/\/[^/]+/)[0];
      reqs.push({ url: s.ep, method: 'post', payload: '', muteHttpExceptions: true,
        headers: { TTL: '86400', Urgency: 'high', Authorization: 'vapid t=' + pushJwt_(aud) + ', k=' + K.pub } });
    });
    const res = UrlFetchApp.fetchAll(reqs);
    PUSH_KQ = [];
    res.forEach((r, i) => { const c = r.getResponseCode(); PUSH_KQ.push({ dev: subs[i].dev || '', host: (subs[i].ep.match(/^https:\/\/([^/]+)/) || [])[1] || '', code: c, msg: c >= 300 ? String(r.getContentText() || '').slice(0, 160) : '', t: subs[i].t || 0 });
      if (c === 404 || c === 410) pushProps_().deleteProperty('psub_' + subs[i].sid); });
    return subs.length;
  } catch (e) { return 0; }
}
/** iPhone/Chrome tự đổi địa chỉ nhận tin (pushsubscriptionchange) → service worker báo địa chỉ mới theo mã máy (sid), không cần đăng nhập */
function pushRenew_(p) {
  const sid = String(p.sid || '').replace(/\W/g, ''), ep = String(p.endpoint || '');
  if (!sid || !/^https:\/\//.test(ep)) return { ok: false };
  const raw = pushProps_().getProperty('psub_' + sid); if (!raw) return { ok: false, err: 'gone' };
  const o = JSON.parse(raw); o.ep = ep; o.t = Date.now(); pushProps_().setProperty('psub_' + sid, JSON.stringify(o));
  return { ok: true };
}
/** service worker lấy nội dung tin (công khai theo sid — sid là chuỗi ngẫu nhiên riêng của máy) */
function pushMsg_(p) {
  const sid = String(p.sid || '').replace(/\W/g, ''); if (!sid) return { ok: false };
  const C = CacheService.getScriptCache(), k = 'pm_' + sid; let q = []; try { q = JSON.parse(C.get(k) || '[]'); } catch (e) {}
  C.remove(k); return { ok: true, items: q };
}

/** Định tuyến: id = 'ADMIN' (Admin) hoặc mã nhân viên. */
function pushRoute_(a, p, id, ten) {
  if (a === 'pushinfo')  return pushInfo_(id, p);
  if (a === 'pushsub')   return pushSub_(id, ten, p);
  if (a === 'pushunsub') return pushUnsub_(id, p);
  if (a === 'pushtest')  { const n = pushSend_(id, 'LUXHOME', '🔔 Tin thử — thông báo trên app đang hoạt động.', './'); return { ok: true, n: n, kq: PUSH_KQ }; }
  return { ok: false, err: 'unknown' };
}


/* ===== ĐĂNG NHẬP ADMIN KHÔNG CẦN GÕ MẬT KHẨU: máy mới (vd iPhone vừa cài app) xin phép → Admin bấm Cho phép trên máy đã đăng nhập ===== */
function adGhep_(p) {          // máy mới tạo yêu cầu (công khai) — k: chuỗi bí mật do máy mới tự sinh
  const k = String(p.k || ''); if (k.length < 16) return { ok: false, err: 'bad' };
  const C = CacheService.getScriptCache(), ip = 'agn_' + Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'yyyyMMddHH');
  const n = +(C.get(ip) || 0); if (n > 20) return { ok: false, err: 'many', msg: 'Quá nhiều yêu cầu, thử lại sau' }; C.put(ip, String(n + 1), 3600);
  const id = Utilities.getUuid().replace(/-/g, '').slice(0, 16), ma = String(Math.floor(100000 + Math.random() * 900000));
  const dev = String(p.dev || 'Máy mới').slice(0, 40);
  C.put('agh_' + id, JSON.stringify({ kh: Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, k)), ma: ma, dev: dev, st: 'cho' }), 600);
  try { lxNotify_('ADMIN', '📱 <b>' + tgEsc_(dev) + '</b> xin đăng nhập Admin — mã <b>' + ma + '</b>. Bấm để CHO PHÉP (chỉ khi đúng là máy của bạn).', ['Cho phép', TG_APP + 'index.html?ghep=' + id]); } catch (e) {}
  return { ok: true, id: id, ma: ma };
}
function adGhepXem_(p) {       // máy mới hỏi kết quả (công khai, cần đúng chuỗi bí mật)
  const C = CacheService.getScriptCache(), raw = C.get('agh_' + String(p.id || '').replace(/\W/g, '')); if (!raw) return { ok: false, err: 'het', msg: 'Yêu cầu đã hết hạn' };
  const o = JSON.parse(raw);
  if (o.kh !== Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(p.k || '')))) return { ok: false, err: 'bad' };
  if (o.st === 'ok' && o.pw) { C.remove('agh_' + p.id); return { ok: true, st: 'ok', pw: o.pw }; }
  return { ok: true, st: o.st };
}
function adGhepOk_(p) {        // Admin (đã đăng nhập) cho phép / từ chối
  const C = CacheService.getScriptCache(), id = String(p.id || '').replace(/\W/g, ''), raw = C.get('agh_' + id); if (!raw) return { ok: false, err: 'het', msg: 'Yêu cầu đã hết hạn (10 phút)' };
  const o = JSON.parse(raw);
  if (p.info) return { ok: true, ma: o.ma, dev: o.dev, st: o.st };
  if (String(p.ok) === '1') { o.st = 'ok'; o.pw = String(p.pw); } else { o.st = 'tuchoi'; }
  C.put('agh_' + id, JSON.stringify(o), 300);
  return { ok: true, st: o.st };
}


/* ===================== ĐĂNG NHẬP ADMIN BẰNG FACE ID / VÂN TAY (WebAuthn passkey, lưu trong iCloud Keychain) =====================
 *  fidch    : {}                                  → { ok, ch }   thử thách 1 lần (5 phút)
 *  fidreg   : { pw(Admin), id, pub(SPKI), cd, dev } → { ok }       đăng ký Face ID cho máy này (cần đang đăng nhập Admin)
 *  fidlogin : { id, ad, cd, sig }                  → { ok, pw }   Face ID đúng → trả mật khẩu Admin cho máy (như "ghép máy")
 *  fiddel   : { pw(Admin) }                        → { ok, n }    xoá mọi Face ID đã đăng ký
 *  Máy chủ tự kiểm chữ ký ES256 (P-256) của iPhone; mật khẩu Admin đổi → Face ID cũ hết hiệu lực, đăng ký lại.
 */
const FID_RP = 'lux-home.github.io', FID_ORIGIN = 'https://lux-home.github.io';
function fidB_(s) { return Utilities.base64DecodeWebSafe(String(s || '').replace(/=+$/, '') + '==='.slice((String(s || '').replace(/=+$/, '').length + 3) % 4)).map(x => x & 255); }
function fidSigned_(b) { return b.map(x => x > 127 ? x - 256 : x); }
function fidKey_(id) { return 'fid_' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(id || ''))).replace(/=+$/, ''); }
function ecMulJ_(k, G) { let R = [EC_0, EC_1, EC_0], A = [G[0], G[1], EC_1]; while (k > EC_0) { if (k & EC_1) R = ecAdd_(R, A); A = ecDbl_(A); k >>= EC_1; } return R; }
function ecVerify_(hash, r, s, Q) {
  if (r <= EC_0 || r >= EC_N || s <= EC_0 || s >= EC_N) return false;
  const z = BigInt('0x' + ecHex_(hash)), w = ecInv_(s, EC_N), u1 = z * w % EC_N, u2 = r * w % EC_N;
  const R = ecAdd_(ecMulJ_(u1, EC_G), ecMulJ_(u2, Q)); if (!R[2]) return false;
  const zi = ecInv_(R[2], EC_P), x = R[0] * zi % EC_P * zi % EC_P;
  return ecMod_(x, EC_N) === r;
}
function fidDer_(b) {   // chữ ký DER → [r, s]
  let i = 2; if (b[0] !== 0x30) return null; if (b[1] & 0x80) i += b[1] & 0x7f;
  if (b[i] !== 0x02) return null; const lr = b[i + 1], r = b.slice(i + 2, i + 2 + lr); i += 2 + lr;
  if (b[i] !== 0x02) return null; const ls = b[i + 1], s = b.slice(i + 2, i + 2 + ls);
  return [BigInt('0x' + (ecHex_(r) || '0')), BigInt('0x' + (ecHex_(s) || '0'))];
}
function fidCd_(cdB64, type) {   // kiểm clientDataJSON: loại, thử thách còn hạn (dùng 1 lần), đúng trang
  let cd; try { cd = JSON.parse(Utilities.newBlob(fidSigned_(fidB_(cdB64))).getDataAsString('UTF-8')); } catch (e) { return 'cd'; }
  if (cd.type !== type) return 'type'; if (cd.origin !== FID_ORIGIN) return 'origin';
  const C = CacheService.getScriptCache(), k = 'fidc_' + String(cd.challenge || '').replace(/[^\w-]/g, '');
  if (!cd.challenge || !C.get(k)) return 'challenge'; C.remove(k); return '';
}
function fidCh_() {
  const b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Utilities.getUuid() + Date.now());
  const ch = Utilities.base64EncodeWebSafe(b).replace(/=+$/, ''); CacheService.getScriptCache().put('fidc_' + ch, '1', 300);
  return { ok: true, ch: ch, rp: FID_RP };
}
function fidReg_(p) {
  if (roleOf_(p.pw) !== 'admin') return { ok: false, err: 'noperm', msg: 'Cần đăng nhập Admin trước' };
  const e = fidCd_(p.cd, 'webauthn.create'); if (e) return { ok: false, err: e, msg: 'Face ID không hợp lệ (' + e + ')' };
  const spki = fidB_(p.pub); if (spki.length < 65 || spki[spki.length - 65] !== 4) return { ok: false, err: 'key', msg: 'Khoá Face ID không đúng loại (cần ES256)' };
  const pt = spki.slice(spki.length - 64), x = ecHex_(pt.slice(0, 32)), y = ecHex_(pt.slice(32));
  PropertiesService.getScriptProperties().setProperty(fidKey_(p.id), JSON.stringify({ x: x, y: y, pw: String(p.pw), dev: String(p.dev || '').slice(0, 40), t: Date.now() }));
  try { nkAppend_('ADMIN', 'Admin', 'Bật đăng nhập Face ID', String(p.dev || ''), 'faceid', p.dev || ''); } catch (e2) {}
  return { ok: true };
}
function fidLogin_(p) {
  const raw = PropertiesService.getScriptProperties().getProperty(fidKey_(p.id)); if (!raw) return { ok: false, err: 'chuadk', msg: 'Face ID này chưa được bật cho LUXHOME — đăng nhập bằng mật khẩu rồi bấm "Bật Face ID"' };
  const o = JSON.parse(raw), e = fidCd_(p.cd, 'webauthn.get'); if (e) return { ok: false, err: e, msg: 'Face ID không hợp lệ (' + e + ')' };
  const ad = fidB_(p.ad), rpH = ecSha_(FID_RP);
  if (ad.length < 37 || ecHex_(ad.slice(0, 32)) !== ecHex_(rpH)) return { ok: false, err: 'rp' };
  if ((ad[32] & 0x05) !== 0x05) return { ok: false, err: 'uv', msg: 'Chưa xác thực Face ID' };
  const rs = fidDer_(fidB_(p.sig)); if (!rs) return { ok: false, err: 'sig' };
  const h = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, fidSigned_(ad.concat(ecSha_(fidSigned_(fidB_(p.cd)))))).map(v => v & 255);
  if (!ecVerify_(h, rs[0], rs[1], [BigInt('0x' + o.x), BigInt('0x' + o.y)])) return { ok: false, err: 'sig', msg: 'Chữ ký Face ID sai' };
  if (roleOf_(o.pw) !== 'admin') return { ok: false, err: 'pwdoi', msg: 'Mật khẩu Admin đã đổi — đăng nhập bằng mật khẩu mới rồi bật lại Face ID' };
  try { nkAppend_('ADMIN', 'Admin', 'Đăng nhập bằng Face ID', o.dev || '', 'faceid', p.dev || ''); } catch (e3) {}
  return { ok: true, pw: o.pw };
}
function fidDel_(p) {
  if (roleOf_(p.pw) !== 'admin') return { ok: false, err: 'noperm' };
  const P = PropertiesService.getScriptProperties(), ks = Object.keys(P.getProperties()).filter(k => k.indexOf('fid_') === 0);
  ks.forEach(k => P.deleteProperty(k)); return { ok: true, n: ks.length };
}
/** Chạy tay trong trình soạn thảo: tự kiểm hàm ký / kiểm chữ ký P-256 */
function fidTuKiem() { const d = ecRand_(), Q = ecMul_(d, EC_G), sig = ecSign_('abc', d); const r = BigInt('0x' + ecHex_(sig.slice(0, 32))), s = BigInt('0x' + ecHex_(sig.slice(32)));
  Logger.log('đúng: ' + ecVerify_(ecSha_('abc'), r, s, Q) + ' · sai: ' + ecVerify_(ecSha_('abd'), r, s, Q)); }
