/* LUXHOME · ô chọn ngày chuẩn dd/mm/yyyy (lịch + nút nhanh) — thay cho prompt() gõ tay
   luxNgay('Tiêu đề', 'dd/mm/yyyy') → Promise trả 'dd/mm/yyyy' hoặc null nếu huỷ */
(function () {
  function p2(n) { return ('0' + n).slice(-2); }
  function toISO(s) { var m = String(s || '').trim().replace(/[.\-]/g, '/').match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/); if (!m) return ''; var y = +m[3]; if (y < 100) y += 2000; return y + '-' + p2(+m[2]) + '-' + p2(+m[1]); }
  function toVN(iso) { var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/); return m ? m[3] + '/' + m[2] + '/' + m[1] : ''; }
  function hopLe(vn) { var m = vn.match(/^(\d{2})\/(\d{2})\/(\d{4})$/); if (!m) return false; var d = new Date(+m[3], +m[2] - 1, +m[1]); return d.getDate() === +m[1] && d.getMonth() === +m[2] - 1 && +m[3] >= 2020 && +m[3] <= 2100; }
  window.luxNgay = function (title, init) {
    return new Promise(function (res) {
      var st = document.getElementById('lxNgayCss');
      if (!st) { st = document.createElement('style'); st.id = 'lxNgayCss'; st.textContent =
        '#lxNg{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:9700;display:flex;align-items:center;justify-content:center;padding:16px}' +
        '#lxNg .bx{background:#fff;color:#13242a;border-radius:18px;width:min(380px,100%);padding:18px;box-shadow:0 20px 50px rgba(0,0,0,.3);font-family:-apple-system,"Segoe UI",Roboto,system-ui,sans-serif}' +
        '#lxNg h3{margin:0 0 12px;font-size:1.02rem}#lxNg input{width:100%;box-sizing:border-box;padding:12px;font-size:1.05rem;border:2px solid #0e7ba8;border-radius:12px;font-family:inherit}' +
        '#lxNg .vn{margin:8px 0 2px;font-size:1.25rem;font-weight:800;text-align:center;color:#0e7ba8;letter-spacing:.04em}#lxNg .er{color:#b91c1c;font-size:.82rem;text-align:center;min-height:18px}' +
        '#lxNg .q{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}#lxNg .q button{flex:1;border:1px solid #d6e4ea;background:#f3f8fa;border-radius:999px;padding:7px 6px;font-weight:700;font-size:.8rem;cursor:pointer;color:#0e7ba8}' +
        '#lxNg .ft{display:flex;gap:8px;margin-top:6px}#lxNg .ft button{flex:1;padding:11px;border-radius:12px;border:0;font-weight:800;font-size:.95rem;cursor:pointer}' +
        '@media (prefers-color-scheme:dark){#lxNg .bx{background:#13222a;color:#e8f1f3}#lxNg input{background:#0f1c22;color:#e8f1f3}#lxNg .q button{background:#18303a;border-color:#20333c}}';
        document.head.appendChild(st); }
      var m = document.createElement('div'); m.id = 'lxNg';
      m.innerHTML = '<div class="bx"><h3>📅 ' + String(title || 'Chọn ngày').replace(/</g, '&lt;') + '</h3>'
        + '<input type="date" id="lxNgI" min="2020-01-01" max="2100-12-31"><div class="vn" id="lxNgV">--/--/----</div><div class="er" id="lxNgE"></div>'
        + '<div class="q"><button data-d="0">Hôm nay</button><button data-d="1">Ngày mai</button><button data-d="7">+7 ngày</button><button data-d="15">+15 ngày</button><button data-d="30">+30 ngày</button></div>'
        + '<div class="ft"><button id="lxNgH" style="background:#eef2f4;color:#13242a">Huỷ</button><button id="lxNgO" style="background:linear-gradient(135deg,#26bdd8,#0e7ba8);color:#fff">Lưu ngày</button></div></div>';
      document.body.appendChild(m);
      var I = m.querySelector('#lxNgI'), V = m.querySelector('#lxNgV'), E = m.querySelector('#lxNgE');
      var ve = function () { var vn = toVN(I.value); V.textContent = vn || '--/--/----'; E.textContent = ''; };
      I.value = toISO(init) || ''; ve(); I.oninput = ve; I.onchange = ve;
      [].forEach.call(m.querySelectorAll('.q button'), function (b) { b.onclick = function () { var d = new Date(); d.setDate(d.getDate() + (+b.getAttribute('data-d'))); I.value = d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); ve(); }; });
      var xong = function (v) { m.remove(); res(v); };
      m.querySelector('#lxNgH').onclick = function () { xong(null); };
      m.onclick = function (e) { if (e.target === m) xong(null); };
      m.querySelector('#lxNgO').onclick = function () { var vn = toVN(I.value); if (!vn || !hopLe(vn)) { E.textContent = 'Chọn ngày hợp lệ (dd/mm/yyyy)'; return; } xong(vn); };
      setTimeout(function () { try { I.focus(); if (I.showPicker) I.showPicker(); } catch (e) {} }, 80);
    });
  };
})();
