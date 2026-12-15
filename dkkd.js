// ===== LUXHOME · Đọc ảnh Giấy chứng nhận đăng ký HỘ KINH DOANH (ĐKKD) → thông tin nhân viên môi giới =====
// LUX_DKKD.doc(file, onMsg)  — file: ảnh (JPG/PNG/HEIC…) hoặc PDF scan (đọc trang 1) → Promise<{ten, hkd, ms, dt, dc, anh (dataURL đã nén), raw}>
(function (root) {
  var TESS_URL = "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js", worker = null;
  function loadScript(u) { return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = u; s.onload = ok; s.onerror = function () { no(new Error("Không tải được bộ đọc chữ")); }; document.head.appendChild(s); }); }
  // PDF (bản scan từ máy quét / app CamScanner, ACE Scanner…): vẽ trang 1 thành ảnh rồi đọc như ảnh chụp
  var PDFJS = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/";
  function laPdf(file) { return /pdf$/i.test(file.type || "") || /\.pdf$/i.test(file.name || ""); }
  function pdfAnh(file) {
    return (window.pdfjsLib ? Promise.resolve() : loadScript(PDFJS + "pdf.min.js")).then(function () {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + "pdf.worker.min.js";
      return file.arrayBuffer();
    }).then(function (buf) { return window.pdfjsLib.getDocument({ data: buf }).promise; })
      .then(function (pdf) { return pdf.getPage(1); })
      .then(function (pg) {
        var v1 = pg.getViewport({ scale: 1 }), k = Math.min(4, 2400 / v1.width), v = pg.getViewport({ scale: k });
        var c = document.createElement("canvas"); c.width = Math.round(v.width); c.height = Math.round(v.height);
        var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height);
        return pg.render({ canvasContext: x, viewport: v }).promise.then(function () { c.naturalWidth = c.width; c.naturalHeight = c.height; return c; });
      }).catch(function (e) { throw new Error("Không mở được file PDF: " + (e && e.message || e)); });
  }
  function img(file) {
    if (laPdf(file)) return pdfAnh(file);
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onload = function () { ok(im); }; im.onerror = function () { no(new Error("Không mở được ảnh")); }; im.src = u;
    });
  }
  // ảnh lưu trữ: JPEG cạnh dài ≤ 1600px
  function nen(im) {
    var k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas");
    c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
    c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.82);
  }
  // ảnh để đọc chữ: rộng 2200px, đen trắng (bỏ nền hoa văn vàng)
  function denTrang(im) {
    var W = 2200, k = W / im.naturalWidth, c = document.createElement("canvas");
    c.width = W; c.height = Math.round(im.naturalHeight * k);
    var x = c.getContext("2d"); x.drawImage(im, 0, 0, c.width, c.height);
    var d = x.getImageData(0, 0, c.width, c.height), p = d.data;
    for (var i = 0; i < p.length; i += 4) { var v = 0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2] < 150 ? 0 : 255; p[i] = p[i + 1] = p[i + 2] = v; }
    x.putImageData(d, 0, 0);
    return c;
  }
  function getWorker(onMsg) {
    if (worker) return worker;
    worker = (window.Tesseract ? Promise.resolve() : loadScript(TESS_URL)).then(function () {
      return window.Tesseract.createWorker("vie", 1, { logger: function (m) { if (onMsg && m.status) onMsg(m.status, m.progress); } });
    }).then(function (w) { return w.setParameters({ tessedit_pageseg_mode: "4" }).then(function () { return w; }); })
      .catch(function (e) { worker = null; throw e; });
    return worker;
  }
  // ---- tách thông tin từ chữ đã đọc ----
  var HO = { "NGUYÊN": "NGUYỄN", "NGUYEN": "NGUYỄN", "TRÂN": "TRẦN", "TRAN": "TRẦN", "PHAM": "PHẠM", "PHAN": "PHAN", "HOANG": "HOÀNG", "VU": "VŨ", "VÕ": "VÕ", "DANG": "ĐẶNG", "ĐĂNG": "ĐẶNG",
    "BUI": "BÙI", "DO": "ĐỖ", "ĐÔ": "ĐỖ", "HÔ": "HỒ", "NGO": "NGÔ", "DUONG": "DƯƠNG", "DƯƠNG": "DƯƠNG", "LY": "LÝ", "HUYNH": "HUỲNH", "HUỲNH": "HUỲNH", "LE": "LÊ", "LÊ": "LÊ", "TRINH": "TRỊNH", "ĐINH": "ĐINH", "DINH": "ĐINH" };
  function so(s) { return String(s || "").replace(/[^\d]/g, ""); }
  function gon(s) { return String(s || "").replace(/\s+/g, " ").replace(/\s+([,.])/g, "$1").trim(); }
  function title(s) { return String(s || "").toLowerCase().replace(/(^|\s)(\S)/g, function (a, b, c) { return b + c.toUpperCase(); }); }
  function sau(L, re, n) {         // lấy phần sau nhãn, nối thêm n dòng kế tiếp cho tới nhãn mới
    for (var i = 0; i < L.length; i++) {
      var m = L[i].match(re); if (!m) continue;
      var t = L[i].slice(m.index + m[0].length);
      for (var j = 1; j <= (n || 0) && i + j < L.length; j++) { if (/^\s*(\d\s*[.,]|[A-ZĐ][^:]{2,30}:)/.test(L[i + j])) break; t += " " + L[i + j]; }
      return gon(t);
    }
    return "";
  }
  function tach(raw) {
    var L = String(raw || "").split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean);
    var r = { ten: "", hkd: "", ms: "", dt: "", dc: "" };
    // Chủ hộ: "Họ và tên: ..."
    var t = sau(L, /H[ọo]\s*v[àa]\s*t[êe]n\s*[:：]/i);
    t = t.replace(/[^A-Za-zÀ-ỹĐđ\s]/g, " ").replace(/\s+/g, " ").trim().toUpperCase();
    if (t) { var w = t.split(" "); if (HO[w[0]]) w[0] = HO[w[0]]; r.ten = w.join(" "); }
    // Số định danh cá nhân / Mã số hộ kinh doanh
    var dd = so(sau(L, /đ[ịi]nh\s*danh[^:：]*[:：]/i)).slice(0, 12);
    var ms = so(sau(L, /M[ãa]\s*s[ốo][^:：]{0,25}doanh\s*[:：]/i));
    r.ms = /^\d{10,13}$/.test(ms) ? ms : (dd.length === 12 ? dd : ms);
    if (dd.length === 12 && ms.length && ms !== dd && ms.slice(0, 8) === dd.slice(0, 8)) r.ms = dd;   // chữ số cuối đọc lỗi
    // Điện thoại
    var dt = so((sau(L, /[ĐD]i\S{0,2}n\s*tho\S{0,3}i\s*[:：]/i).match(/[\d .]{9,14}/) || [""])[0]);
    r.dt = /^0\d{9,10}$/.test(dt) ? dt : dt;
    // Trụ sở
    r.dc = sau(L, /Tr[ụu]\s*s[ởo][^:：]{0,25}[:：]/i, 2).split(/[ĐD]i\S{0,2}n\s*tho/i)[0].replace(/[,.\s]+$/, "")
      .replace(/\bT[ìi]nh\b/g, "Tỉnh").replace(/\bch[úu]ng\s+c[ưu]/gi, "chung cư").replace(/\bPh[ưu][ờo]ng\b/g, "Phường").replace(/\. Việt Nam$/, ", Việt Nam");
    // bản scan PDF: dòng cuối của địa chỉ (vd "Khánh Hòa, Việt Nam") hay bị máy đọc tách ra chỗ khác → tìm lại
    if (/(Tỉnh|Thành phố|TP\.?)$/i.test(r.dc)) {
      var tiep = L.filter(function (x) { return x.indexOf(":") < 0 && /^[A-ZĐÀ-Ỹ][^:]{2,40}Vi[ệe]t\s*Nam\s*\.?$/.test(x); })[0];
      if (tiep) r.dc = gon(r.dc + " " + tiep.replace(/\.$/, ""));
    }
    // Tên hộ kinh doanh
    var h = sau(L, /ti[ếe]ng\s*Vi[ệe]t\s*[:：]/i, 1);
    var hau = (h.match(/-\s*([A-ZĐ]{1,5})\s*$/) || [])[1];
    var sach = h && !/[\[\]`{}|\\\/<>_~"”“]/.test(h) && r.ten && h.toUpperCase().indexOf(r.ten.split(" ").pop()) >= 0;
    r.hkd = sach ? "Hộ kinh doanh " + title(h.replace(/^H[ỘỔỐO]\s*KINH\s*DOANH\s*/i, "")).replace(/\s*-\s*(\w+)$/, function (a, b) { return " - " + b.toUpperCase(); })
                 : (r.ten ? "Hộ kinh doanh " + title(r.ten) + (hau ? " - " + hau : "") : "");
    return r;
  }
  function doc(file, onMsg) {
    var IM = null;
    return img(file).then(function (im) {
      IM = im;
      if (onMsg) onMsg("start", 0);
      return getWorker(onMsg);
    }).then(function (w) { return w.recognize(denTrang(IM)); })
      .then(function (res) { var r = tach(res.data.text); r.raw = res.data.text; r.anh = nen(IM); return r; });
  }
  root.LUX_DKKD = { doc: doc, tach: tach };
})(typeof window !== "undefined" ? window : globalThis);
