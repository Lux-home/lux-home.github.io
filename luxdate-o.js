/* LUXHOME · Ô ngày luôn hiện dd/mm/yyyy (mọi máy, mọi ngôn ngữ trình duyệt).
   Tự áp cho mọi <input type="date"> trên trang (kể cả ô vẽ sau): ô gốc vẫn giữ giá trị yyyy-mm-dd
   (mã cũ đọc/ghi .value như trước), chỉ ẩn đi; bên cạnh là ô chữ dd/mm/yyyy + nút 📅 mở lịch. */
(function () {
  if (window.__lxDateO) return; window.__lxDateO = 1;
  var D = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  function p2(n) { return ('0' + n).slice(-2); }
  function toVN(iso) { var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[3] + '/' + m[2] + '/' + m[1] : ''; }
  function toISO(vn) {
    var m = String(vn || '').trim().replace(/[.\-\s]/g, '/').match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/); if (!m) return '';
    var y = +m[3]; if (y < 100) y += 2000; var d = new Date(y, +m[2] - 1, +m[1]);
    return d.getFullYear() === y && d.getMonth() === +m[2] - 1 && d.getDate() === +m[1] ? y + '-' + p2(+m[2]) + '-' + p2(+m[1]) : '';
  }
  var css = document.createElement('style');
  css.textContent = '.lxdW{position:relative;display:block}.lxdW .lxdT{width:100%;box-sizing:border-box;padding-right:44px!important}'
    + '.lxdW .lxdB{position:absolute;right:4px;top:50%;transform:translateY(-50%);width:36px;height:36px;border:0;background:transparent;font-size:1.15rem;cursor:pointer;padding:0;line-height:1}'
    + '.lxdW input[type=date].lxdO{position:absolute;right:4px;top:50%;transform:translateY(-50%);width:36px;height:36px;opacity:0;padding:0;border:0;margin:0;cursor:pointer}'
    + '.lxdW .lxdT.bad{border-color:#dc2626!important;background:#fef2f2!important}';
  (document.head || document.documentElement).appendChild(css);

  function lam(o) {
    if (o.__lxd) return; o.__lxd = 1;
    var w = document.createElement('span'); w.className = 'lxdW';
    var t = document.createElement('input'); t.type = 'text'; t.className = (o.className || '') + ' lxdT';
    if (o.getAttribute('style')) t.setAttribute('style', o.getAttribute('style'));
    t.placeholder = 'dd/mm/yyyy'; t.inputMode = 'numeric'; t.autocomplete = 'off'; t.maxLength = 10;
    var b = document.createElement('span'); b.className = 'lxdB'; b.textContent = '📅'; b.setAttribute('aria-hidden', 'true');
    o.parentNode.insertBefore(w, o); w.appendChild(t); w.appendChild(b); w.appendChild(o);
    o.classList.add('lxdO'); o.tabIndex = -1;
    var hien = function () { t.value = toVN(D.get.call(o)); t.classList.remove('bad'); t.disabled = o.disabled; t.readOnly = o.readOnly; };
    // mã cũ gán o.value = '2026-12-15' → ô chữ tự cập nhật
    Object.defineProperty(o, 'value', { configurable: true, get: function () { return D.get.call(o); }, set: function (v) { D.set.call(o, v); hien(); } });
    var ban = function () { o.dispatchEvent(new Event('input', { bubbles: true })); o.dispatchEvent(new Event('change', { bubbles: true })); };
    o.addEventListener('input', hien); o.addEventListener('change', hien);
    o.addEventListener('click', function () { try { if (o.showPicker) o.showPicker(); } catch (e) {} });
    t.addEventListener('input', function () {
      var g = t.value.replace(/\D/g, '').slice(0, 8);                     // chỉ cần gõ số: 15122026 → 15/12/2026
      var v = g.slice(0, 2) + (g.length > 2 ? '/' + g.slice(2, 4) : '') + (g.length > 4 ? '/' + g.slice(4) : '');
      if (v !== t.value) t.value = v;
      var iso = toISO(v);
      if (iso) { if (iso !== D.get.call(o)) { D.set.call(o, iso); ban(); } t.classList.remove('bad'); }
      else if (!v) { if (D.get.call(o)) { D.set.call(o, ''); ban(); } t.classList.remove('bad'); }
    });
    t.addEventListener('blur', function () { var v = t.value.trim(); if (v && !toISO(v)) t.classList.add('bad'); else hien(); });
    hien();
  }
  function quet(root) { [].forEach.call((root || document).querySelectorAll('input[type=date]:not(.lxdO)'), lam); }
  var dang = false;
  new MutationObserver(function () { if (dang) return; dang = true; requestAnimationFrame(function () { dang = false; quet(); }); })
    .observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { quet(); }); else quet();
  window.lxDateQuet = quet;
})();
