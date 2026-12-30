/* LUXHOME · ĐĂNG NHẬP ADMIN BẰNG FACE ID / VÂN TAY (passkey — lưu trong iCloud Keychain / Google Password Manager)
   - Máy đã đăng nhập Admin (có mật khẩu) → hiện nút nhỏ "Bật Face ID" (1 lần).
   - Máy chưa đăng nhập Admin → hiện nút "🔐 Đăng nhập bằng Face ID": nhìn Face ID → máy chủ kiểm chữ ký → vào Admin, không gõ mật khẩu.
   Dùng: window.luxFaceLogin() / window.luxFaceReg() ; trang tự gắn nút nếu thiếu đăng nhập. */
(function () {
  if (window.__luxFid) return; window.__luxFid = 1;
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k) || ''; if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return ''; } }
  var CO = !!(window.PublicKeyCredential && navigator.credentials && navigator.credentials.create && window.isSecureContext);
  window.luxFaceCo = CO;
  function b64u(buf) { var b = new Uint8Array(buf), s = ''; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unb64u(s) { s = String(s).replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; var r = atob(s), b = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) b[i] = r.charCodeAt(i); return b; }
  function api(a, o) { return window.luxApi ? window.luxApi(a, o || {}, true) : Promise.reject(new Error('Chưa tải xong, thử lại sau vài giây')); }
  function tenMay() { var ua = navigator.userAgent || ''; return /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Mac/.test(ua) ? 'Mac' : 'Máy tính'; }
  function loiDe(e) { var n = e && e.name; return n === 'NotAllowedError' ? 'Đã huỷ hoặc hết thời gian Face ID' : n === 'InvalidStateError' ? 'Máy này đã bật Face ID rồi' : (e && e.message) || 'Lỗi Face ID'; }

  /** Đăng nhập Admin bằng Face ID → lưu mật khẩu vào máy (như ghép máy) → tải lại trang */
  window.luxFaceLogin = function () {
    if (!CO) return Promise.reject(new Error('Máy / trình duyệt này không hỗ trợ Face ID cho web'));
    return api('fidch').then(function (c) {
      if (!c || !c.ok) throw new Error('Không lấy được mã Face ID từ máy chủ');
      return navigator.credentials.get({ publicKey: { challenge: unb64u(c.ch), rpId: c.rp, userVerification: 'required', timeout: 60000 } });
    }).then(function (cr) {
      var r = cr.response;
      return api('fidlogin', { id: cr.id, ad: b64u(r.authenticatorData), cd: b64u(r.clientDataJSON), sig: b64u(r.signature), dev: tenMay() });
    }).then(function (d) {
      if (!d || !d.ok || !d.pw) throw new Error((d && (d.msg || d.err)) || 'Đăng nhập Face ID không thành công');
      ls('luxAdminPw', d.pw); ls('lux_fid_on', '1'); return d;
    }).catch(function (e) { throw new Error(loiDe(e)); });
  };
  /** Bật Face ID cho máy này (cần đang có mật khẩu Admin) */
  window.luxFaceReg = function () {
    var pw = ls('luxAdminPw');
    if (!CO) return Promise.reject(new Error('Máy / trình duyệt này không hỗ trợ Face ID cho web'));
    if (!pw) return Promise.reject(new Error('Đăng nhập Admin bằng mật khẩu trước'));
    var ch;
    return api('fidch').then(function (c) {
      if (!c || !c.ok) throw new Error('Không lấy được mã Face ID từ máy chủ'); ch = c;
      return navigator.credentials.create({ publicKey: {
        challenge: unb64u(c.ch), rp: { name: 'LUXHOME', id: c.rp },
        user: { id: new TextEncoder().encode('luxhome-admin'), name: 'LUXHOME Admin', displayName: 'LUXHOME Admin' },
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }],
        authenticatorSelection: { authenticatorAttachment: 'platform', residentKey: 'required', requireResidentKey: true, userVerification: 'required' },
        attestation: 'none', timeout: 60000 } });
    }).then(function (cr) {
      var r = cr.response;
      if (!r.getPublicKey) throw new Error('Máy này cần iOS 16 trở lên để bật Face ID');
      if (r.getPublicKeyAlgorithm && r.getPublicKeyAlgorithm() !== -7) throw new Error('Khoá Face ID không đúng loại');
      return api('fidreg', { pw: pw, id: cr.id, pub: b64u(r.getPublicKey()), cd: b64u(r.clientDataJSON), dev: tenMay() });
    }).then(function (d) {
      if (!d || !d.ok) throw new Error((d && (d.msg || d.err)) || 'Không bật được Face ID');
      ls('lux_fid_on', '1'); return d;
    }).catch(function (e) { throw new Error(loiDe(e)); });
  };

  /* ---------- nút tự gắn ---------- */
  var q = new URLSearchParams(location.search);
  if (q.get('tok') || /\/(nv|ky|catalog)\.html$/.test(location.pathname)) return;     // trang nhân viên / trang công khai
  if (!CO) return;
  function toast(t) { var x = document.createElement('div'); x.textContent = t; x.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#13242a;color:#fff;padding:11px 16px;border-radius:12px;font:600 .9rem system-ui,sans-serif;z-index:99999;max-width:90vw;text-align:center'; document.body.appendChild(x); setTimeout(function () { x.remove(); }, 4000); }
  function nut(txt, css, fn) { var b = document.createElement('button'); b.type = 'button'; b.innerHTML = txt; b.style.cssText = css; b.onclick = fn; return b; }
  function gan(el) { if (document.body) document.body.appendChild(el); else setTimeout(function () { gan(el); }, 60); }
  var CSS = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 18px);z-index:40;border:0;border-radius:999px;padding:13px 22px;font:800 1rem system-ui,sans-serif;background:#0e7ba8;color:#fff;box-shadow:0 8px 26px rgba(0,40,60,.35);cursor:pointer';
  if (!ls('luxAdminPw')) {
    var b = nut('🔐 Đăng nhập Admin bằng Face ID', CSS, function () {
      b.disabled = true; b.innerHTML = '⏳ Đang mở Face ID…';
      window.luxFaceLogin().then(function () { b.innerHTML = '✅ Đã đăng nhập — đang tải lại…'; setTimeout(function () { location.reload(); }, 400); })
        .catch(function (e) { b.disabled = false; b.innerHTML = '🔐 Đăng nhập Admin bằng Face ID'; toast('⚠️ ' + e.message); });
    });
    b.id = 'luxFidLogin'; gan(b);
  } else if (!ls('lux_fid_on') && !ls('lux_fid_bo')) {
    var w = document.createElement('div');
    w.style.cssText = CSS.replace('padding:13px 22px', 'padding:8px 8px 8px 16px').replace('background:#0e7ba8', 'background:#13242a') + ';display:flex;align-items:center;gap:8px;white-space:nowrap';
    var bt = nut('🔐 Bật Face ID — lần sau không cần mật khẩu', 'border:0;background:none;color:#fff;font:800 .9rem system-ui,sans-serif;cursor:pointer', function () {
      bt.disabled = true; bt.textContent = '⏳ Đang bật…';
      window.luxFaceReg().then(function () { w.remove(); toast('✅ Đã bật Face ID — lần sau bấm "Đăng nhập bằng Face ID", không cần mật khẩu'); })
        .catch(function (e) { bt.disabled = false; bt.textContent = '🔐 Bật Face ID — lần sau không cần mật khẩu'; toast('⚠️ ' + e.message); });
    });
    var x = nut('✕', 'border:0;background:rgba(255,255,255,.15);color:#fff;width:30px;height:30px;border-radius:50%;cursor:pointer;font-weight:800', function () { ls('lux_fid_bo', '1'); w.remove(); });
    w.appendChild(bt); w.appendChild(x); gan(w); setTimeout(function () { if (w.parentNode && !bt.disabled) w.remove(); }, 25000);   // tự ẩn, lần mở sau hiện lại
  }
})();
