/* LUXHOME · CHUÔNG THÔNG BÁO việc chờ duyệt (góc trên bên phải) — chỉ hiện trên máy của ADMIN
   Nguồn: đề xuất của nhân viên (máy chủ Quản lý căn hộ), đợt check-in chờ duyệt (máy chủ Check-in),
   máy nhân viên chờ duyệt (máy chủ Lưu trú). */
(function () {
  var CK = "https://script.google.com/macros/s/AKfycbylsYx2qOuQgp92bb5o_Q0Pg7K3I6FYfjvhlyBxUvBYgcE5yOOBth3PyniM3wgGtT4y/exec";
  var NV = "https://script.google.com/macros/s/AKfycbyFhO_xjflBHiofIY_XuQCcUNKd1VCwTUKhW5Jvaya51WBD5IId5owYfZM_Q9DY0aZoWQ/exec";
  function ls(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  var PW = ls('luxAdminPw'), CKPW = ls('ck_pw'), MG = ls('mg_pin');
  var TOK = new URLSearchParams(location.search).get('tok') || ((!PW && !CKPW && !MG) ? ls('nv_tok') : '');
  var NV_MODE = !!TOK;                                                   // máy / trang nhân viên → chuông "lệnh của tôi đã được xử lý"
  if (!NV_MODE && !PW && !CKPW && !MG) {
    // Máy chưa đăng nhập Admin (vd vừa cài lại app trên iPhone) → vẫn hiện chuông, bấm vào để đăng nhập
    var b0 = document.createElement('button'); b0.id = 'lxBell0'; b0.title = 'Đăng nhập Admin để xem thông báo'; b0.textContent = '🔔';
    b0.style.cssText = 'position:fixed;top:calc(env(safe-area-inset-top,0px) + 12px);right:14px;z-index:9000;width:46px;height:46px;border-radius:50%;border:0;cursor:pointer;background:rgba(255,255,255,.95);box-shadow:0 4px 16px rgba(0,40,60,.25);font-size:1.35rem;opacity:.75';
    // Không gõ mật khẩu: máy này gửi yêu cầu → Admin bấm "Cho phép" trên máy đã đăng nhập (laptop / điện thoại khác)
    var hop = document.createElement('div');
    hop.style.cssText = 'position:fixed;top:calc(env(safe-area-inset-top,0px) + 66px);right:12px;z-index:9001;width:min(360px,calc(100vw - 24px));background:#fff;color:#13242a;border-radius:18px;box-shadow:0 18px 50px rgba(0,30,45,.3);padding:16px;font:15px/1.45 -apple-system,system-ui,sans-serif;display:none';
    var hen = null;
    var esc0 = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    function rnd() { var a = new Uint8Array(24); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach(function (_, i) { a[i] = Math.random() * 256; }); return Array.prototype.map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
    function hoi() {
      var ua = navigator.userAgent || '', dev = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Điện thoại Android' : 'Máy tính';
      var k = rnd(); hop.style.display = 'block'; hop.innerHTML = '⏳ Đang gửi yêu cầu…';
      window.luxApi('adghep', { k: k, dev: dev }, true).then(function (d) {
        if (!d || !d.ok) { hop.innerHTML = '⚠️ ' + esc0((d && (d.msg || d.err)) || 'Không gửi được'); return; }
        hop.innerHTML = '<b>📱 Đã gửi yêu cầu đăng nhập Admin</b><br>Mã: <b style="font-size:1.3rem;letter-spacing:2px">' + d.ma + '</b><br><span style="color:#5f727a">Trên <b>laptop hoặc điện thoại đã đăng nhập Admin</b>: mở thông báo / chuông 🔔 → bấm <b>Cho phép</b> (kiểm tra đúng mã). Máy này sẽ tự vào.</span>'
          + '<div id="lxG0" style="margin-top:8px;color:#0e7ba8;font-weight:700">⏳ Đang chờ cho phép…</div><div style="margin-top:10px;font-size:.85rem"><a href="#" id="lxGpw">Nhập mật khẩu thay vào đó</a></div>';
        document.getElementById('lxGpw').onclick = function (e) { e.preventDefault(); nhapPw(); };
        var dem = 0; clearInterval(hen);
        hen = setInterval(function () {
          if (++dem > 200) { clearInterval(hen); document.getElementById('lxG0').textContent = '⌛ Hết hạn — bấm chuông để gửi lại'; return; }
          window.luxApi('adghepxem', { id: d.id, k: k }, true).then(function (r) {
            if (!r || !r.ok) { if (r && r.err === 'het') { clearInterval(hen); var g = document.getElementById('lxG0'); if (g) g.textContent = '⌛ Hết hạn — bấm chuông để gửi lại'; } return; }
            if (r.st === 'ok' && r.pw) { clearInterval(hen); try { localStorage.setItem('luxAdminPw', r.pw); } catch (e) {} hop.innerHTML = '✅ Đã đăng nhập Admin — đang tải lại…'; setTimeout(function () { location.reload(); }, 600); }
            else if (r.st === 'tuchoi') { clearInterval(hen); var g2 = document.getElementById('lxG0'); if (g2) g2.textContent = '✕ Yêu cầu bị từ chối'; }
          }).catch(function () {});
        }, 3000);
      }).catch(function () { hop.innerHTML = '⚠️ Không kết nối được máy chủ'; });
    }
    function nhapPw() {
      var p = prompt('Mật khẩu Admin:'); if (!p) return; p = p.trim();
      window.luxApi('pushinfo', { pw: p }, true).then(function (d) {
        if (d && d.ok) { try { localStorage.setItem('luxAdminPw', p); } catch (e) {} location.reload(); } else alert('Sai mật khẩu Admin');
      }).catch(function () { alert('Không kết nối được máy chủ'); });
    }
    b0.onclick = function () { if (!window.luxApi) { alert('Chưa tải xong, thử lại sau vài giây'); return; } if (hop.style.display === 'block') { hop.style.display = 'none'; clearInterval(hen); return; } hoi(); };
    var gan0 = function () { if (document.body) document.body.appendChild(hop); else setTimeout(gan0, 50); }; gan0();
    var gan = function () { if (document.body) document.body.appendChild(b0); else setTimeout(gan, 50); }; gan();
    return;
  }
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function jsonp(url) { return fetch(url + (url.indexOf('?') < 0 ? '?' : '&') + 'callback=cb&t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (t) { return JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); }); }

  var css = document.createElement('style');
  css.textContent =
    '#lxBell{position:fixed;top:calc(env(safe-area-inset-top,0px) + 12px);right:14px;z-index:9000;width:46px;height:46px;border-radius:50%;border:0;cursor:pointer;' +
    'background:rgba(255,255,255,.95);box-shadow:0 4px 16px rgba(0,40,60,.25);font-size:1.35rem;display:flex;align-items:center;justify-content:center}' +
    '#lxBell.rung{animation:lxRung 1s ease 2}@keyframes lxRung{0%,100%{transform:rotate(0)}20%{transform:rotate(14deg)}40%{transform:rotate(-12deg)}60%{transform:rotate(8deg)}80%{transform:rotate(-5deg)}}' +
    '#lxBell .c{position:absolute;top:-3px;right:-3px;min-width:21px;height:21px;padding:0 6px;border-radius:999px;background:#dc2626;color:#fff;font:800 .74rem/21px system-ui,sans-serif;box-shadow:0 0 0 2px #fff}' +
    '#lxPanel{position:fixed;top:calc(env(safe-area-inset-top,0px) + 66px);right:12px;z-index:9001;width:min(380px,calc(100vw - 24px));max-height:75vh;overflow:auto;' +
    'background:#fff;color:#13242a;border-radius:18px;box-shadow:0 18px 50px rgba(0,30,45,.30);display:none;font-family:-apple-system,"Segoe UI",Roboto,system-ui,sans-serif}' +
    '#lxPanel.on{display:block}#lxPanel h4{margin:0;padding:14px 16px;font-size:1rem;display:flex;flex-direction:column;align-items:flex-start;gap:8px;white-space:nowrap;border-bottom:1px solid #e8eef0;position:sticky;top:0;background:#fff;border-radius:18px 18px 0 0}' +
    '#lxPanel h4 span{display:flex;gap:6px;flex-wrap:nowrap}#lxPanel h4 button{white-space:nowrap;border:0;background:#eef5f7;border-radius:999px;padding:5px 10px;font-weight:700;cursor:pointer;color:#0e7ba8}' +
    '.lxS{display:block;text-decoration:none;color:inherit;padding:12px 16px;border-bottom:1px solid #f0f4f5}.lxS:hover{background:#f6fbfc}' +
    '.lxS .t{display:flex;align-items:center;gap:10px;font-weight:800;font-size:.92rem}.lxS .t i{font-style:normal;width:34px;height:34px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:1.1rem;flex:none}' +
    '.lxS .t b{margin-left:auto;min-width:24px;height:24px;border-radius:999px;color:#fff;font-size:.78rem;display:flex;align-items:center;justify-content:center;padding:0 7px}' +
    '.lxS ul{margin:6px 0 0 44px;padding:0;list-style:none;font-size:.8rem;color:#5f727a}.lxS li{padding:2px 0}.lxS li b{color:#13242a}' +
    '.lxS .go{margin:6px 0 0 44px;font-size:.78rem;font-weight:800;color:#0e7ba8}.lxE{padding:26px 16px;text-align:center;color:#5f727a;font-size:.9rem}' +
    '.lxF{padding:10px 16px;font-size:.72rem;color:#90a4ac;text-align:center}' +
    '@media (prefers-color-scheme:dark){#lxPanel,#lxPanel h4{background:#13222a;color:#e8f1f3}#lxPanel h4,.lxS{border-color:#20333c}.lxS:hover{background:#18303a}.lxS li b{color:#e8f1f3}#lxBell{background:#1b2f38}}';
  document.head.appendChild(css);
  var bell = document.createElement('button'); bell.id = 'lxBell'; bell.title = 'Việc chờ duyệt'; bell.innerHTML = '🔔<span class="c" style="display:none"></span>';
  var panel = document.createElement('div'); panel.id = 'lxPanel';
  document.body.appendChild(bell); document.body.appendChild(panel);
  bell.onclick = function (e) { e.stopPropagation(); TGV = false; panel.classList.toggle('on'); if (panel.classList.contains('on')) {
    AMOI = {}; (D.feed || []).forEach(function (x) { if (!ASEEN[x.id]) AMOI[x.id] = 1; ASEEN[x.id] = 1; }); try { localStorage.setItem('lx_seen_ad', JSON.stringify(ASEEN)); } catch (er) {}
    ve(); tai(); } };
  document.addEventListener('click', function (e) { if (!panel.contains(e.target) && e.target !== bell) panel.classList.remove('on'); });
  /* ---------- 📲 THÔNG BÁO TELEGRAM: liên kết điện thoại để nhận tin đẩy ---------- */
  function tgAuth() {
    if (!NV_MODE) return { pw: PW };
    var ua = navigator.userAgent || '';
    return { tok: TOK, dev: ls('nv_devid'), devname: /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : (navigator.platform || 'Máy') };
  }
  // gọi máy chủ bằng POST (GET bị chặn ở một số trình duyệt) — qs dạng "&k=v&k2=v2"
  function postQS(url, a, qs) { var o = { a: a }; String(qs || '').split('&').forEach(function (kv) { if (!kv) return; var i = kv.indexOf('='); var k = decodeURIComponent(i < 0 ? kv : kv.slice(0, i)); if (k) o[k] = i < 0 ? '' : decodeURIComponent(kv.slice(i + 1).replace(/\+/g, ' ')); }); return fetch(url, { method: 'POST', body: JSON.stringify(o), cache: 'no-store' }); }
  function tgCall(a, x) { return window.luxApi ? window.luxApi(a, Object.assign(tgAuth(), x || {}), true) : Promise.reject(new Error('noapi')); }
  var tgPoll = null;
  function tgBox(html) {
    panel.innerHTML = '<h4>'+(TGH||'📲 Thông báo Telegram')+'<button onclick="event.stopPropagation();window.lxTgDong()">← Quay lại</button></h4><div style="padding:16px;font-size:.92rem;line-height:1.5">' + html + '</div>';
  }
  var BTN = 'display:inline-block;border:0;border-radius:12px;padding:10px 14px;font-weight:800;cursor:pointer;text-decoration:none;margin:4px 6px 4px 0;';
  var TGH = '';
  /* ---------- 📲 THÔNG BÁO NGAY TRÊN APP (Web Push) ---------- */
  function b64u(s) { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; var r = atob(s), o = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) o[i] = r.charCodeAt(i); return o; }
  function laIOS() { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
  function daCai() { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; }
  function luuSid(sid) { try { localStorage.setItem('lx_push_sid', sid || ''); } catch (e) {} return caches.open('lx-push').then(function (c) { return sid ? c.put('./__sid', new Response(sid)) : c.delete('./__sid'); }).catch(function () {}); }
  window.lxPush = function () {
    if (NV_MODE ? !TOK : !PW) { alert('Cần đăng nhập Admin (hoặc app nhân viên) để bật thông báo.'); return; }
    TGV = true; TGH = '📲 Thông báo trên app'; panel.classList.add('on');
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      tgBox(laIOS() && !daCai()
        ? '<b>Trên iPhone/iPad</b> cần cài app trước:<ol style="margin:6px 0 0 18px;padding:0"><li>Mở trang này bằng <b>Safari</b>.</li><li>Bấm nút <b>Chia sẻ</b> (ô vuông có mũi tên lên) → <b>Thêm vào MH chính</b>.</li><li>Mở LUXHOME từ biểu tượng mới trên màn hình chính → bấm 🔔 → <b>📲 Bật thông báo</b>.</li></ol><p style="font-size:.82rem;color:#5f727a">Cần iOS 16.4 trở lên.</p>'
        : '⚠️ Trình duyệt này không hỗ trợ thông báo đẩy. Hãy dùng <b>Chrome</b> (Android / máy tính) hoặc app LUXHOME đã cài trên iPhone.');
      return;
    }
    tgBox('⏳ Đang kiểm tra…');
    var sid = ls('lx_push_sid');
    tgCall('pushinfo', { sid: sid }).then(function (d) {
      if (!d || !d.ok) { tgBox('⚠️ Không kết nối được máy chủ (' + esc(d && (d.msg || d.err)) + ').'); return; }
      var bat = d.me && Notification.permission === 'granted';
      if (Notification.permission === 'denied') {
        tgBox('⚠️ Máy này đang <b>chặn thông báo</b> của LUXHOME.<br>Mở <b>Cài đặt</b> của trình duyệt/điện thoại → Thông báo → cho phép LUXHOME, rồi bấm lại.'); return;
      }
      tgBox((bat ? '✅ <b>Đã bật</b> thông báo trên máy này.' : 'Bật để điện thoại <b>rung + hiện thông báo</b> ngay cả khi không mở app.')
        + '<br><span style="font-size:.85rem;color:#5f727a">' + (NV_MODE ? 'Bạn nhận tin khi đề xuất của mình được Admin duyệt / từ chối / huỷ.' : 'Bạn nhận tin mỗi khi nhân viên gửi đề xuất chờ duyệt.')
        + (d.n ? ' · Đang bật trên ' + d.n + ' máy.' : '') + '</span>'
        + '<div style="margin-top:12px">' + (bat
          ? '<button id="lxPT" style="' + BTN + 'background:#15803d;color:#fff">Gửi tin thử</button><button id="lxPO" style="' + BTN + 'background:#fde8e8;color:#b91c1c">Tắt trên máy này</button>'
          : '<button id="lxPB" style="' + BTN + 'background:#0e7ba8;color:#fff">🔔 Bật thông báo trên máy này</button>')
        + '</div><div id="lxTgMsg" style="font-size:.85rem;color:#5f727a;margin-top:6px"></div>');
      var msg = function (t) { var m = document.getElementById('lxTgMsg'); if (m) m.innerHTML = t; };
      if (bat) {
        document.getElementById('lxPT').onclick = function (e) { e.stopPropagation(); msg('⏳ Đang gửi…'); tgCall('pushtest').then(function (r) { msg(r && r.n ? '✓ Đã gửi — thông báo sẽ hiện trong vài giây.' : '⚠️ Chưa gửi được.'); }); };
        document.getElementById('lxPO').onclick = function (e) {
          e.stopPropagation(); msg('⏳ Đang tắt…');
          navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (s) { return s && s.unsubscribe(); }).catch(function () {})
            .then(function () { return tgCall('pushunsub', { sid: sid }); }).then(function () { return luuSid(''); }).then(function () { window.lxPush(); });
        };
        return;
      }
      document.getElementById('lxPB').onclick = function (e) {
        e.stopPropagation(); msg('⏳ Đang xin quyền thông báo…');
        Promise.resolve(Notification.requestPermission()).then(function (perm) {
          if (perm !== 'granted') throw new Error('Bạn chưa cho phép thông báo');
          msg('⏳ Đang đăng ký máy…');
          return navigator.serviceWorker.register('sw.js').then(function () { return navigator.serviceWorker.ready; });
        }).then(function (reg) {
          var key = b64u(d.key);
          return reg.pushManager.getSubscription().then(function (s) {
            if (s && s.options && s.options.applicationServerKey) {
              var a = new Uint8Array(s.options.applicationServerKey), same = a.length === key.length && a.every(function (v, i) { return v === key[i]; });
              if (same) return s; return s.unsubscribe().then(function () { return null; });
            }
            return s;
          }).then(function (s) { return s || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }); });
        }).then(function (sub) {
          var ua = navigator.userAgent || '';
          return tgCall('pushsub', { endpoint: sub.endpoint, devname: /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : 'Máy tính' });
        }).then(function (r) {
          if (!r || !r.ok) throw new Error((r && (r.msg || r.err)) || 'Máy chủ không nhận');
          return luuSid(r.sid).then(function () { return tgCall('pushtest'); });
        }).then(function () { window.lxPush(); })
          .catch(function (er) { msg('⚠️ ' + esc(er && er.message || er)); });
      };
    }).catch(function () { tgBox('⚠️ Không kết nối được máy chủ.'); });
  };
  /* Tự giữ thông báo luôn bật: mỗi lần mở app, nếu máy đã cho phép thông báo thì kiểm tra lại đăng ký
     (iPhone/Chrome có thể tự đổi hoặc huỷ địa chỉ nhận tin; máy chủ xoá địa chỉ hết hạn) → đăng ký lại âm thầm */
  function pushGiu() {
    try {
      if (NV_MODE ? !TOK : !PW) return;
      if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window) || Notification.permission !== 'granted') return;
      var sid = ls('lx_push_sid'); if (!sid) return;                        // chỉ máy đã từng bật (người dùng chưa tự tắt)
      var tg = +ls('lx_push_chk') || 0; if (Date.now() - tg < 6 * 3600e3) return;   // tối đa 6 tiếng kiểm tra 1 lần
      try { localStorage.setItem('lx_push_chk', String(Date.now())); } catch (e) {}
      tgCall('pushinfo', { sid: sid }).then(function (d) {
        if (!d || !d.ok) return;
        return navigator.serviceWorker.ready.then(function (reg) {
          var key = b64u(d.key);
          return reg.pushManager.getSubscription().then(function (s) {
            if (s && s.options && s.options.applicationServerKey) {
              var a = new Uint8Array(s.options.applicationServerKey), same = a.length === key.length && a.every(function (v, i) { return v === key[i]; });
              if (!same) return s.unsubscribe().then(function () { return null; });
            }
            return s;
          }).then(function (s) { return s || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }); });
        }).then(function (sub) {
          if (!sub) return;
          var ua = navigator.userAgent || '';
          // máy chủ nhận theo địa chỉ: trùng thì giữ mã máy cũ, mất (đã bị xoá) thì tạo lại
          return tgCall('pushsub', { endpoint: sub.endpoint, devname: /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : 'Máy tính' })
            .then(function (r) { if (r && r.ok && r.sid) return luuSid(r.sid); });
        });
      }).catch(function () {});
    } catch (e) {}
  }
  setTimeout(pushGiu, 4000);
  // Máy đã đăng nhập Admin mở link "Cho phép" (từ thông báo) → xác nhận cho máy mới đăng nhập
  (function () {
    var gid = new URLSearchParams(location.search).get('ghep'); if (!gid || NV_MODE || !PW) return;
    setTimeout(function () {
      if (!window.luxApi) return;
      window.luxApi('adghepok', { pw: PW, id: gid, info: 1 }, true).then(function (d) {
        if (!d || !d.ok) { alert('⚠️ ' + ((d && (d.msg || d.err)) || 'Yêu cầu không còn')); return; }
        if (d.st !== 'cho') { alert('Yêu cầu này đã được xử lý.'); return; }
        var ok = confirm('📱 ' + d.dev + ' xin đăng nhập Admin.\nMã trên máy đó: ' + d.ma + '\n\nChỉ bấm OK nếu đúng là máy của bạn và mã trùng khớp.');
        return window.luxApi('adghepok', { pw: PW, id: gid, ok: ok ? 1 : 0 }, true).then(function (r) { alert(r && r.ok ? (ok ? '✅ Đã cho phép — máy kia sẽ tự đăng nhập trong vài giây.' : 'Đã từ chối.') : '⚠️ ' + ((r && (r.msg || r.err)) || 'Lỗi')); });
      }).then(function () { try { history.replaceState(null, '', location.pathname); } catch (e) {} }).catch(function () {});
    }, 1200);
  })();
  window.lxTgDong = function () { TGV = false; if (tgPoll) { clearInterval(tgPoll); tgPoll = null; } ve(); };
  window.lxTg = function () {
    if (NV_MODE ? !TOK : !PW) { alert('Cần đăng nhập Admin (hoặc app nhân viên) để bật thông báo Telegram.'); return; }
    TGV = true; TGH = ''; panel.classList.add('on'); tgBox('⏳ Đang kiểm tra…');
    tgCall('tginfo').then(function (d) {
      if (!d || !d.ok) { tgBox('⚠️ Không kết nối được máy chủ (' + esc(d && (d.msg || d.err)) + ').'); return; }
      if (!d.cfg) {
        if (NV_MODE) { tgBox('Admin chưa cài bot Telegram cho LUXHOME. Nhờ Admin cài trước rồi bật lại ở đây.'); return; }
        tgBox('<b>Bước 1 — tạo bot (chỉ làm 1 lần):</b><ol style="margin:6px 0 10px 18px;padding:0"><li>Mở Telegram, tìm <b>@BotFather</b> → bấm <b>Start</b>.</li><li>Gõ <b>/newbot</b>, đặt tên (vd <i>LUXHOME Thông báo</i>) và tên đăng nhập kết thúc bằng <i>bot</i> (vd <i>luxhome_tb_bot</i>).</li><li>BotFather gửi lại <b>mã bot</b> dạng <code>123456789:AAH…</code> → sao chép, dán vào ô dưới.</li></ol>'
          + '<input id="lxTgTk" placeholder="Dán mã bot ở đây" style="width:100%;box-sizing:border-box;padding:10px;border:1px solid #cfdde2;border-radius:10px;font-size:.9rem">'
          + '<div style="margin-top:8px"><button id="lxTgSave" style="' + BTN + 'background:#0e7ba8;color:#fff">Lưu mã bot</button></div><div id="lxTgMsg" style="color:#b91c1c;font-size:.85rem"></div>');
        document.getElementById('lxTgSave').onclick = function (e) {
          e.stopPropagation(); var tk = document.getElementById('lxTgTk').value.trim(); if (!tk) return;
          document.getElementById('lxTgMsg').textContent = '⏳ Đang kiểm tra mã…';
          tgCall('tgtoken', { token: tk }).then(function (r) { if (r && r.ok) window.lxTg(); else document.getElementById('lxTgMsg').textContent = '⚠️ ' + ((r && (r.msg || r.err)) || 'Không lưu được'); });
        };
        return;
      }
      if (d.linked) {
        tgBox('✅ Đã bật thông báo Telegram (' + d.linked + ' tài khoản Telegram' + (d.bot ? ' · bot @' + esc(d.bot) : '') + ').<br>'
          + (NV_MODE ? 'Bạn nhận tin khi đề xuất của mình được Admin <b>duyệt / từ chối</b>.' : 'Bạn nhận tin mỗi khi nhân viên <b>gửi đề xuất chờ duyệt</b>.')
          + '<div style="margin-top:12px"><button id="lxTgTest" style="' + BTN + 'background:#15803d;color:#fff">Gửi tin thử</button><button id="lxTgAdd" style="' + BTN + 'background:#eef5f7;color:#0e7ba8">+ Thêm điện thoại khác</button><button id="lxTgOff" style="' + BTN + 'background:#fde8e8;color:#b91c1c">Tắt</button></div><div id="lxTgMsg" style="font-size:.85rem;color:#5f727a"></div>');
        document.getElementById('lxTgTest').onclick = function (e) { e.stopPropagation(); document.getElementById('lxTgMsg').textContent = '⏳ Đang gửi…'; tgCall('tgtest').then(function (r) { document.getElementById('lxTgMsg').textContent = r && r.n ? '✓ Đã gửi — xem Telegram trên điện thoại.' : '⚠️ Chưa gửi được.'; }); };
        document.getElementById('lxTgAdd').onclick = function (e) { e.stopPropagation(); tgLienKet(); };
        document.getElementById('lxTgOff').onclick = function (e) { e.stopPropagation(); if (!confirm('Tắt thông báo Telegram cho tài khoản này?')) return; tgCall('tgoff').then(function () { window.lxTg(); }); };
        return;
      }
      tgLienKet();
    }).catch(function () { tgBox('⚠️ Không kết nối được máy chủ.'); });
  };
  function tgLienKet() {
    tgBox('⏳ Đang tạo mã liên kết…');
    tgCall('tglink').then(function (d) {
      if (!d || !d.ok) { tgBox('⚠️ ' + esc((d && (d.msg || d.err)) || 'Không tạo được mã')); return; }
      tgBox('<b>Liên kết điện thoại:</b><ol style="margin:6px 0 10px 18px;padding:0"><li>Bấm nút xanh bên dưới → mở Telegram (cài Telegram nếu chưa có).</li><li>Trong Telegram bấm <b>Start / Bắt đầu</b>.</li><li>Quay lại đây — app tự nhận trong vài giây.</li></ol>'
        + '<a href="' + d.url + '" target="_blank" rel="noopener" style="' + BTN + 'background:#229ed9;color:#fff">📲 Mở Telegram (@' + esc(d.bot) + ')</a>'
        + '<div id="lxTgMsg" style="margin-top:8px;font-size:.85rem;color:#5f727a">Đang chờ bạn bấm Start… (mã dùng trong 30 phút)</div>');
      var n = 0; if (tgPoll) clearInterval(tgPoll);
      tgPoll = setInterval(function () {
        if (++n > 60 || !TGV) { clearInterval(tgPoll); tgPoll = null; return; }
        if (document.hidden) return;
        tgCall('tgcheck').then(function (r) { if (r && r.ok && r.linked) { clearInterval(tgPoll); tgPoll = null; window.lxTg(); } });
      }, 4000);
    });
  }

  var D = { de: null, hd: null, dots: null, dev: null, at: 0, cb: null, feed: null };
  // hiện ngay số thông báo lần trước (lưu trên máy), rồi tải mới ở nền
  try { var _c = JSON.parse(localStorage.getItem('lx_bell_D') || 'null'); if (_c) for (var _k in _c) D[_k] = _c[_k]; } catch (e) {}
  /* BẢNG TIN: việc Admin đã duyệt / thông tin đã thay đổi (check-in, check-out, sửa khách, thanh toán…) — Admin và nhân viên đều thấy */
  var FEED_API = window.LUX_CANHO_API || 'https://script.google.com/macros/s/AKfycbzaTUFKx22skc9TsRs1dXl8cKMgeBrDCsPBihN3bMtJ9hLvVecgnC7G0925BWYqbQp5gw/exec';
  var FEED_IC = { in: '🛎️', pay: '💰', out: '🚪', save: '✏️', tuchoi: '✕', kyhd: '✍️', kyluu: '📁', lichthu: '💵' };
  function feedTai(qs) {
    return postQS(FEED_API, 'nvfeed', qs).then(function (r) { return r.text(); }).then(function (t) {
      var d = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1));
      if (d && d.ok) D.feed = (d.items || []).filter(function (x) { return x.kind !== 'canhbao'; });
    }).catch(function () {});
  }
  var ASEEN = {}; try { ASEEN = JSON.parse(ls('lx_seen_ad') || '{}'); } catch (e) {}
  var AMOI = {};
  function feedMoi() { return (D.feed || []).filter(function (x) { return !ASEEN[x.id]; }).length; }
  function feedHtml() {
    var f = D.feed || []; if (!f.length) return '';
    var h = '<div style="padding:12px 16px 4px;font-weight:800;color:#0e7ba8;font-size:.85rem">📢 ĐÃ DUYỆT & THÔNG TIN ĐÃ THAY ĐỔI</div>';
    f.slice(0, 30).forEach(function (x) {
      var moi = AMOI[x.id] || !ASEEN[x.id], tc = x.kind === 'tuchoi';
      h += '<div class="lxS"><div class="t"><i style="background:' + (tc ? '#b91c1c' : '#15803d') + '22">' + (FEED_IC[x.kind] || '📢') + '</i><span style="font-weight:700">' + esc(x.text) + '</span>'
        + (moi ? '<b style="background:#dc2626">Mới</b>' : '') + '</div><ul><li><b style="color:' + (tc ? '#b91c1c' : '#15803d') + '">' + (tc ? '✕ Từ chối' : x.kind === 'kyluu' ? (/check-in/.test(x.text) ? '📁 Đã lưu Kho HĐ · cần kiểm tra check-in' : '📁 Đã lưu Kho HĐ') : x.kind === 'kyhd' ? '✍️ Khách đã ký' : '✅ Đã duyệt · đã ghi file') + '</b> · ' + tf(x.t) + '</li>'
        + (x.by ? '<li>Đề xuất / thực hiện: ' + esc(x.by) + '</li>' : '') + '</ul></div>';
    });
    return h;
  }
  /* CẢNH BÁO HẰNG NGÀY (máy chủ Quản lý căn hộ): hạn lưu trú – visa ≤ 5 ngày / quá hạn + hợp đồng check-in chưa KT thanh toán */
  var CB_API = window.LUX_CANHO_API || 'https://script.google.com/macros/s/AKfycbzaTUFKx22skc9TsRs1dXl8cKMgeBrDCsPBihN3bMtJ9hLvVecgnC7G0925BWYqbQp5gw/exec';
  /* Chủ nhà đã nhận cảnh báo lưu trú / hợp đồng qua EMAIL hằng ngày → chuông KHÔNG hiện mục này nữa, chỉ còn lệnh duyệt / sửa / check-in-out */
  var CB_TAT = true;
  function cbTai(qs) {
    if (CB_TAT) return Promise.resolve();
    return postQS(CB_API, 'cbngay', qs).then(function (r) { return r.text(); }).then(function (t) {
      var d = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); if (d && d.ok) D.cb = d; }).catch(function () {});
  }
  function cbN() { return !CB_TAT && D.cb ? (D.cb.luutru || []).length + (D.cb.chuaTT || []).length : 0; }
  function cbHtml(href2) {
    var c = D.cb; if (!c || !cbN()) return '';
    var lt = c.luutru || [], tt = c.chuaTT || [], h = '';
    if (lt.length) h += sec('🛂', '#dc2626', 'Hạn lưu trú – visa ≤ 5 ngày / quá hạn', lt.length,
      lt.slice(0, 8).map(function (x) { return '<li><b>' + esc(x.ma) + '</b> · ' + esc(x.ten) + ' · ' + esc(x.lt) + ' · <b style="color:' + (x.con < 0 ? '#dc2626' : '#b45309') + '">' + (x.chuaCo ? 'QUÁ HẠN · chưa có hạn lưu trú' : x.con < 0 ? 'QUÁ HẠN ' + (-x.con) + ' ngày' : x.con === 0 ? 'HẾT HẠN HÔM NAY' : 'còn ' + x.con + ' ngày') + '</b></li>'; })
        .concat(lt.length > 8 ? ['<li>… và ' + (lt.length - 8) + ' khách khác</li>'] : []), 'luutru.html' + (TOK ? '?tok=' + encodeURIComponent(TOK) : ''), 'Mở Lưu trú & hạn visa');
    if (tt.length) h += sec('💰', '#7c3aed', 'Đã check-in, CHƯA kiểm tra thanh toán', tt.length,
      tt.slice(0, 8).map(function (x) { return '<li><b>' + esc(x.room) + '</b> · vào ' + esc(x.vao || '?') + (x.ngay != null ? ' · <b style="color:' + (x.ngay >= 2 ? '#dc2626' : '#b45309') + '">đã ở ' + x.ngay + ' ngày</b>' : '') + (x.by ? ' · ' + esc(x.by) : '') + '</li>'; })
        .concat(tt.length > 8 ? ['<li>… và ' + (tt.length - 8) + ' hợp đồng khác</li>'] : []), href2, 'Mở kiểm tra thanh toán');
    return '<div style="padding:8px 16px 0;font-weight:800;color:#dc2626;font-size:.85rem">⚠️ CẢNH BÁO HÔM NAY ' + esc(c.ngay || '') + '</div>' + h;
  }
  function tf(t) { var d = new Date(t); return isNaN(d) ? '' : ('0' + d.getDate()).slice(-2) + '/' + ('0' + (d.getMonth() + 1)).slice(-2) + ' ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function sec(ic, bg, title, n, items, href, go) {
    if (!n) return '';
    return '<a class="lxS" href="' + href + '"><div class="t"><i style="background:' + bg + '22">' + ic + '</i>' + title + '<b style="background:' + bg + '">' + n + '</b></div>'
      + (items.length ? '<ul>' + items.join('') + '</ul>' : '') + '<div class="go">' + go + ' ›</div></a>';
  }
  function tong() {
    return (D.de ? D.de.length : 0) + (D.dots ? D.dots.length : 0) + (D.dev ? D.dev.length : 0) + cbN() + feedMoi();
  }
  var TGV = false;
  function ve() {
    if (TGV) return;
    var n = tong(), c = bell.querySelector('.c');
    c.textContent = n > 99 ? '99+' : n; c.style.display = n ? 'block' : 'none';
    var h = '<h4>🔔 Chờ duyệt & đã duyệt<span><button onclick="event.stopPropagation();window.lxPush()">📲 Bật thông báo</button><button onclick="event.stopPropagation();window.lxBellTai(1)">↻ Làm mới</button></span></h4>' + cbHtml('checkin.html');
    if (D.de && D.de.length) {
      var lo = {}, le = [];
      D.de.forEach(function (o) { if (o.lo) { (lo[o.lo] = lo[o.lo] || { who: o.who, src: o.src, t: o.t, n: 0 }).n++; } else le.push(o); });
      var it = Object.keys(lo).map(function (k) { var g = lo[k]; return '<li>📁 <b>Lô DS Check-in</b> · ' + g.n + ' căn · ' + esc(g.who) + '</li>'; })
        .concat(le.slice(0, 6).map(function (o) { return '<li><b>' + esc(o.lb) + '</b> · ' + esc(o.who) + ' · ' + tf(o.t) + '<br>' + esc(o.dt) + '</li>'; }));
      if (le.length > 6) it.push('<li>… và ' + (le.length - 6) + ' đề xuất khác</li>');
      h += sec('📋', '#dc2626', 'Đề xuất của nhân viên', D.de.length, it, 'khach.html?view=props', 'Mở để duyệt');
    }
    if (D.dots && D.dots.length) h += sec('🛎️', '#ea580c', 'Đợt check-in chờ duyệt', D.dots.length,
      D.dots.slice(0, 5).map(function (x) { return '<li><b>' + esc(x.ten || 'Nhân viên') + '</b>' + (x.so ? ' · ' + esc(x.so) + ' khách' : '') + (x.ngay ? ' · ' + esc(x.ngay) : '') + '</li>'; }),
      'checkin.html?tab=cho', 'Mở Chờ duyệt');
    if (D.dev && D.dev.length) h += sec('📱', '#7c3aed', 'Máy nhân viên chờ duyệt', D.dev.length,
      D.dev.slice(0, 5).map(function (x) { return '<li><b>' + esc(x.nv) + '</b> · ' + esc(x.name || 'máy mới') + '</li>'; }), 'nvadmin.html', 'Mở Phân quyền trợ lý');
    var cho = (D.de ? D.de.length : 0) + (D.dots ? D.dots.length : 0) + (D.dev ? D.dev.length : 0);
    if (!cho) h += '<div class="lxE">' + (D.at ? '✅ Không có yêu cầu nào của nhân viên đang chờ' : '⏳ Đang tải…') + '</div>';
    h += feedHtml();
    h += '<div class="lxF">' + (D.at ? 'Cập nhật lúc ' + tf(D.at) + ' · tự làm mới mỗi phút' : '') + '</div>';
    panel.innerHTML = h;
  }
  var dangTai = false, truoc = -1;
  function tai(force) {
    if (dangTai) return; dangTai = true;
    var jobs = [];
    if (PW && window.luxApi) jobs.push(window.luxApi('thongbao', { pw: PW }).then(function (d) { if (d && d.ok) { D.de = d.de || []; } }).catch(function () {}));
    if (CKPW) jobs.push(jsonp(CK + '?list=1&pw=' + encodeURIComponent(CKPW)).then(function (d) { if (d && d.ok) D.dots = (d.dots || []).filter(function (x) { return x.st === 'CHỜ DUYỆT'; }); }).catch(function () {}));
    if (PW || CKPW) jobs.push(cbTai(PW ? '&pw=' + encodeURIComponent(PW) : '&ckpw=' + encodeURIComponent(CKPW)));
    if (PW || CKPW) jobs.push(feedTai(PW ? '&pw=' + encodeURIComponent(PW) : '&ckpw=' + encodeURIComponent(CKPW)).then(function () {
      if (!ls('lx_seen_ad_init') && D.feed) { D.feed.forEach(function (x) { ASEEN[x.id] = 1; }); try { localStorage.setItem('lx_seen_ad', JSON.stringify(ASEEN)); localStorage.setItem('lx_seen_ad_init', '1'); } catch (e) {} }
    }));
    if (MG) jobs.push(jsonp(NV + '?nvadmin=list&pw=' + encodeURIComponent(MG)).then(function (d) {
      if (d && d.ok) { var a = []; (d.list || []).forEach(function (nv) { (nv.devices || []).forEach(function (x) { if (x.status !== 'ok') a.push({ nv: nv.ten || nv.ma || '', name: x.name }); }); }); D.dev = a; } }).catch(function () {}));
    jobs.forEach(function (j) { j.then(function () { ve(); }); });
    Promise.all(jobs).then(function () {
      dangTai = false; D.at = Date.now(); var n = tong();
      try { localStorage.setItem('lx_bell_D', JSON.stringify(D)); } catch (e) {}
      if (truoc >= 0 && n > truoc) { bell.classList.remove('rung'); void bell.offsetWidth; bell.classList.add('rung'); }
      truoc = n; ve();
    });
  }
  if (NV_MODE) {
    var dev = ls('nv_devid'), ua = navigator.userAgent || '', dn = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad' : /Android/.test(ua) ? 'Android' : (navigator.platform || 'Máy');
    var q = '&tok=' + encodeURIComponent(TOK) + '&dev=' + encodeURIComponent(dev) + '&devname=' + encodeURIComponent(dn), tq = '?tok=' + encodeURIComponent(TOK);
    var SEEN = {}; try { SEEN = JSON.parse(ls('lx_seen') || '{}'); } catch (e) {}
    var NV = { items: [], at: 0, moi: {} };
    try { var _n = JSON.parse(localStorage.getItem('lx_bell_NV') || 'null'); if (_n && _n.items) { NV.items = _n.items; NV.at = _n.at || 0; } } catch (e) {}
    var LAB = { save: '✏️ Sửa thông tin khách', out: '🚪 Check-out khách lẻ', unitout: '🏁 Check-out cả phòng', thuhoi: '↩️ Thu hồi khách đã out', add: '🛎️ Bổ sung khách', export: '⬇️ Xuất Excel' };
    var STL = { feed: ['📢 Admin đã duyệt · đã ghi file', '#0e7ba8'], duyet: ['✅ Đã duyệt', '#15803d'], tuchoi: ['✕ Từ chối', '#b91c1c'], loi: ['⚠️ Lỗi ghi file', '#b45309'], huy: ['↩️ Admin đã huỷ lệnh', '#b45309'],
      'ĐÃ DUYỆT': ['✅ Đã duyệt', '#15803d'], 'ĐÃ CẬP NHẬT FILE': ['✅ Đã duyệt · đã ghi file', '#15803d'], 'TRẢ LẠI': ['↩️ Admin trả lại', '#b91c1c'], 'ĐÃ NHẬP EXCEL': ['✅ Đã nhập Excel', '#15803d'] };
    var chuaXem = function () { return NV.items.filter(function (x) { return !SEEN[x.k]; }).length + (SEEN['cb' + ((D.cb || {}).ngay || '')] ? 0 : (cbN() ? 1 : 0)); };
    tong = chuaXem;
    ve = function () {
      if (TGV) return;
      var n = chuaXem(), c = bell.querySelector('.c');
      c.textContent = n > 99 ? '99+' : n; c.style.display = n ? 'block' : 'none';
      var h = '<h4>🔔 Thông báo<span><button onclick="event.stopPropagation();window.lxPush()">📲 Bật thông báo</button><button onclick="event.stopPropagation();window.lxBellTai(1)">↻ Làm mới</button></span></h4>' + cbHtml('checkin.html' + tq);
      if (!NV.items.length) h += '<div class="lxE">' + (NV.at ? 'Chưa có thông báo' : '⏳ Đang tải…') + '</div>';
      NV.items.slice(0, 40).forEach(function (x) {
        var st = STL[x.st] || [x.st, '#5f727a'];
        h += '<a class="lxS" href="' + x.href + '"><div class="t"><i style="background:' + st[1] + '22">' + x.ic + '</i><span>' + esc(x.lb) + '</span>'
          + (SEEN[x.k] && !NV.moi[x.k] ? '' : '<b style="background:#dc2626">Mới</b>') + '</div><ul><li><b style="color:' + st[1] + '">' + st[0] + '</b>' + (x.at ? ' · ' + esc(x.at) : '') + '</li>'
          + (x.dt ? '<li>' + esc(x.dt) + '</li>' : '') + (x.ly ? '<li>📝 ' + esc(x.ly) + '</li>' : '') + '</ul></a>';
      });
      h += '<div class="lxF">' + (NV.at ? 'Cập nhật lúc ' + tf(NV.at) + ' · tự làm mới mỗi phút' : '') + '</div>';
      panel.innerHTML = h;
    };
    tai = function () {
      if (dangTai) return; dangTai = true;
      var a = [], jobs = [];
      if (window.luxApi) jobs.push(window.luxApi('khmyreqs', { tok: TOK, dev: dev, devname: dn }).then(function (d) {
        if (d && d.ok) (d.items || []).forEach(function (o) {
          if (o.status === 'cho') return;
          var g = o.expect || {};
          a.push({ k: 'K' + o.id + o.status, t: o.huyAt || o.decidedAt || o.t, st: o.status, ic: (LAB[o.type] || '📋').split(' ')[0], lb: (LAB[o.type] || o.type).replace(/^\S+\s/, '') + (o.lo ? ' (lô DS Check-in)' : ''),
            dt: [o.ma || g.ma, g.ten].filter(Boolean).join(' · '), ly: o.reason || o.err || '', at: tf(o.huyAt || o.decidedAt || o.t), href: 'khach.html' + tq + '&view=mine' });
        });
      }).catch(function () {}));
      // BẢNG TIN chung: lệnh Admin đã duyệt / đã ghi file (check-in, check-out, sửa khách, điền thanh toán…) — mọi nhân viên thấy
      var API = window.LUX_CANHO_API || 'https://script.google.com/macros/s/AKfycbzaTUFKx22skc9TsRs1dXl8cKMgeBrDCsPBihN3bMtJ9hLvVecgnC7G0925BWYqbQp5gw/exec';
      jobs.push(cbTai(q));
      var FIC = { canhbao: '⚠️', in: '🛎️', pay: '💰', out: '🚪', save: '✏️', tuchoi: '✕', kyhd: '✍️', kyluu: '📁', lichthu: '💵' };
      jobs.push(postQS(API, 'nvfeed', q).then(function (r) { return r.text(); }).then(function (t) {
        var d = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1));
        if (d && d.ok) (d.items || []).forEach(function (x) {
          if (x.kind === 'canhbao') return;
          a.push({ k: 'F' + x.id, t: x.t, st: x.kind === 'tuchoi' ? 'tuchoi' : 'feed', ic: FIC[x.kind] || '📢', lb: x.text, dt: x.by ? 'Đề xuất / thực hiện: ' + x.by : '', ly: '', at: tf(x.t), href: '#' });
        });
      }).catch(function () {}));
      jobs.push(jsonp(CK + '?list=1' + q).then(function (d) {
        if (d && d.ok) (d.dots || []).forEach(function (x) {
          if (!x.st || x.st === 'CHỜ DUYỆT') return;
          a.push({ k: 'D' + x.id + x.st, t: 0, st: x.st, ic: '🛎️', lb: 'Đợt check-in' + (x.so ? ' · ' + x.so + ' khách' : ''), dt: x.ngay ? 'Gửi ' + x.ngay : '', ly: x.dnote || '', at: '', href: 'checkin.html' + tq + '&tab=cua' });
        });
      }).catch(function () {}));
      Promise.all(jobs).then(function () {
        dangTai = false; a.sort(function (x, y) { return (y.t || 0) - (x.t || 0); }); NV.items = a; NV.at = Date.now();
        try { localStorage.setItem('lx_bell_NV', JSON.stringify({ items: a.slice(0, 60), at: NV.at })); } catch (e) {}
        if (!ls('lx_seen_init')) { a.forEach(function (x) { SEEN[x.k] = 1; }); try { localStorage.setItem('lx_seen', JSON.stringify(SEEN)); localStorage.setItem('lx_seen_init', '1'); } catch (e) {} }
        var n = chuaXem(); if (truoc >= 0 && n > truoc) { bell.classList.remove('rung'); void bell.offsetWidth; bell.classList.add('rung'); }
        truoc = n; ve();
      });
    };
    bell.title = 'Thông báo: lệnh Admin đã duyệt + yêu cầu của tôi';
    bell.onclick = function (e) {
      e.stopPropagation(); TGV = false; panel.classList.toggle('on');
      if (panel.classList.contains('on')) { NV.moi = {}; if (D.cb) SEEN['cb' + D.cb.ngay] = 1; NV.items.forEach(function (x) { if (!SEEN[x.k]) NV.moi[x.k] = 1; SEEN[x.k] = 1; }); ve(); try { localStorage.setItem('lx_seen', JSON.stringify(SEEN)); } catch (er) {} var c = bell.querySelector('.c'); c.style.display = 'none'; tai(); }
    };
  }
  window.lxBellTai = tai;
  ve(); tai();
  setInterval(function () { if (!document.hidden) tai(); }, 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) tai(); });
})();
