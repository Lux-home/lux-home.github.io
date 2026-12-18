// ===== LUXHOME · ĐỌC GIẤY TỜ KHÁCH TỪ ẢNH =====
// - CCCD / Căn cước gắn chip: đọc mã QR trên thẻ (số CCCD, họ tên, ngày sinh, giới tính, địa chỉ)
// - Hộ chiếu: đọc 2 dòng mã MRZ ở cuối trang thông tin (họ tên, số hộ chiếu, quốc tịch, ngày sinh)
// Kết quả chỉ là GỢI Ý — nhân viên luôn phải đối chiếu lại với ảnh trước khi xuất hợp đồng.
(function (root) {
  var QT = { VNM: "Việt Nam", RUS: "Nga", CHN: "Trung Quốc", KOR: "Hàn Quốc", JPN: "Nhật Bản", USA: "Hoa Kỳ", GBR: "Anh", GBD: "Anh", AUS: "Úc", CAN: "Canada",
    FRA: "Pháp", DEU: "Đức", D: "Đức", ITA: "Ý", ESP: "Tây Ban Nha", NLD: "Hà Lan", BEL: "Bỉ", CHE: "Thụy Sĩ", AUT: "Áo", SWE: "Thụy Điển", NOR: "Na Uy", DNK: "Đan Mạch",
    FIN: "Phần Lan", POL: "Ba Lan", CZE: "Séc", UKR: "Ukraina", BLR: "Belarus", KAZ: "Kazakhstan", UZB: "Uzbekistan", KGZ: "Kyrgyzstan", TJK: "Tajikistan", ARM: "Armenia",
    AZE: "Azerbaijan", GEO: "Gruzia", MDA: "Moldova", LTU: "Litva", LVA: "Latvia", EST: "Estonia", ISR: "Israel", TUR: "Thổ Nhĩ Kỳ", IND: "Ấn Độ", THA: "Thái Lan",
    LAO: "Lào", KHM: "Campuchia", MYS: "Malaysia", SGP: "Singapore", IDN: "Indonesia", PHL: "Philippines", MMR: "Myanmar", TWN: "Đài Loan", HKG: "Hồng Kông", MNG: "Mông Cổ",
    NZL: "New Zealand", IRL: "Ireland", PRT: "Bồ Đào Nha", GRC: "Hy Lạp", HUN: "Hungary", ROU: "Romania", BGR: "Bulgaria", SRB: "Serbia", SVK: "Slovakia", SVN: "Slovenia",
    HRV: "Croatia", BRA: "Brazil", ARG: "Argentina", MEX: "Mexico", ZAF: "Nam Phi", EGY: "Ai Cập", ARE: "UAE", IRN: "Iran", PAK: "Pakistan", BGD: "Bangladesh", NPL: "Nepal", LKA: "Sri Lanka" };
  var QT_EN = { VNM: "Vietnam", RUS: "Russia", CHN: "China", KOR: "Korea", JPN: "Japan", USA: "USA", GBR: "United Kingdom", AUS: "Australia", FRA: "France", DEU: "Germany", D: "Germany",
    UKR: "Ukraine", BLR: "Belarus", KAZ: "Kazakhstan", IND: "India", THA: "Thailand", ISR: "Israel", TUR: "Turkey", POL: "Poland", ITA: "Italy", ESP: "Spain", NLD: "Netherlands" };
  function tenQT(code) { code = (code || "").replace(/</g, ""); var vi = QT[code], en = QT_EN[code]; return vi ? (en && en !== vi ? vi + " (" + en + ")" : vi) : code; }

  // ---------- MRZ hộ chiếu (TD3: 2 dòng × 44 ký tự) ----------
  function chk(s) {
    var w = [7, 3, 1], t = 0;
    for (var i = 0; i < s.length; i++) {
      var ch = s[i], v = ch === "<" ? 0 : /\d/.test(ch) ? +ch : ch.charCodeAt(0) - 55;
      t += v * w[i % 3];
    }
    return String(t % 10);
  }
  var toNum = { O: "0", Q: "0", D: "0", I: "1", L: "1", Z: "2", S: "5", B: "8", G: "6", T: "7" };
  var toAlp = { "0": "O", "1": "I", "2": "Z", "5": "S", "8": "B", "6": "G" };
  function fixNum(s) { return s.replace(/[A-Z]/g, function (c) { return toNum[c] || c; }); }
  function fixAlp(s) { return s.replace(/[0-9]/g, function (c) { return toAlp[c] || c; }); }
  function ymd(yymmdd, past) {
    if (!/^\d{6}$/.test(yymmdd)) return "";
    var yy = +yymmdd.slice(0, 2), cur = new Date().getFullYear() % 100;
    var y = past ? (yy > cur ? 1900 + yy : 2000 + yy) : 2000 + yy;
    return y + "-" + yymmdd.slice(2, 4) + "-" + yymmdd.slice(4, 6);
  }
  // Nhận chuỗi văn bản OCR, tìm 2 dòng MRZ và giải mã
  function parseMRZ(text) {
    var lines = String(text || "").toUpperCase().split(/\r?\n/).map(function (l) {
      return l.replace(/[«‹]/g, "<").replace(/\s+/g, "").replace(/[^A-Z0-9<]/g, "");
    }).filter(function (l) { return l.length >= 18; });
    var l1 = null, l2 = null, i;
    // Dòng 2: có cụm [ngày sinh 6 số][số KT][giới tính][ngày hết hạn 6 số] — nhận ra được cả khi đầu dòng bị mất (ảnh nghiêng / ngón tay che)
    var RE2 = /[0-9OIDBSZQ]{7}[MF<X][0-9OIDBSZQ]{6}/;
    for (i = 0; i < lines.length; i++) if (RE2.test(lines[i]) && lines[i].length >= 24) { l2 = lines[i]; break; }
    for (i = 0; i < lines.length; i++) {
      if (lines[i] !== l2 && /^P[A-Z<]/.test(lines[i]) && lines[i].indexOf("<<") > 0) { l1 = lines[i]; if (!l2) l2 = lines[i + 1] || null; break; }
    }
    if (!l2) { // không thấy dòng 2 rõ ràng: lấy 2 dòng cuối dài nhất
      var dai = lines.filter(function (l) { return l.length >= 30; });
      if (dai.length >= 2) { l1 = dai[dai.length - 2]; l2 = dai[dai.length - 1]; } else return null;
    }
    if (!l1) l1 = "P<<<";
    // đầu dòng 2 bị mất ký tự → đệm "<" phía trước cho đủ 44 ký tự (đuôi dòng luôn kết thúc bằng 2 số kiểm tra)
    if (l2.length < 44 && /\d\d$/.test(l2)) l2 = "<".repeat(44 - l2.length) + l2;
    l1 = (l1 + "<".repeat(44)).slice(0, 44); l2 = (l2 + "<".repeat(44)).slice(0, 44);
    // Họ tên: phần đệm "<<<<" cuối dòng hay bị đọc nhầm thành L, K, S… -> cắt bỏ
    var names = fixAlp(l1.slice(5)).replace(/<+$/, "").split("<<");
    var ho = (names[0] || "").replace(/</g, " ").trim();
    var toks = names.slice(1).join("<").split("<").filter(Boolean), keep = [];
    for (var t = 0; t < toks.length; t++) {
      if (/(.)\1\1/.test(toks[t])) break;                                   // 3 chữ giống nhau liền -> phần đệm
      if (keep.length && toks[t].length <= 2 && /^[LKSCEXRZ]+$/.test(toks[t])) break;
      var tk = toks[t].length > 4 ? toks[t].replace(/[KL]{2,}$/, '') : toks[t];   // đệm <<< cuối tên hay bị đọc thành KK / LL
      keep.push(tk); if (tk !== toks[t]) break;
    }
    var ten = keep.join(" ");
    // Dòng 2 hay bị đọc thừa / thiếu 1–2 ký tự (ảnh nghiêng) → dò vị trí quốc tịch (3 chữ) + ngày sinh + giới tính + hạn
    // sao cho số kiểm tra khớp nhiều nhất, thay vì cắt cứng ở ký tự 11.
    function ngayOk(x) { return /^\d{6}$/.test(x) && +x.slice(2, 4) >= 1 && +x.slice(2, 4) <= 12 && +x.slice(4, 6) >= 1 && +x.slice(4, 6) <= 31; }
    var bestP = 10, bestD = -1;
    for (var q = 0; q <= 16; q++) {
      var n_ = fixAlp(l2.slice(q, q + 3)), d_ = fixNum(l2.slice(q + 3, q + 9)), e_ = fixNum(l2.slice(q + 11, q + 17)), sx_ = l2[q + 10];
      var dd = (/^[A-Z<]{3}$/.test(n_) ? 1 : 0) + (ngayOk(d_) ? 2 : 0) + (chk(d_) === fixNum(l2[q + 9]) ? 3 : 0)
             + (/[MF<]/.test(sx_ || '') ? 1 : 0) + (ngayOk(e_) ? 1 : 0) + (chk(e_) === fixNum(l2[q + 17]) ? 3 : 0)
             + (q >= 10 && chk(l2.slice(q - 10, q - 1)) === fixNum(l2[q - 1]) ? 2 : 0) - Math.abs(q - 10) * 0.1;
      if (dd > bestD) { bestD = dd; bestP = q; }
    }
    var P0 = bestP;
    var soHC = l2.slice(Math.max(0, P0 - 10), P0 - 1), c1 = fixNum(l2[P0 - 1]);
    var nat = fixAlp(l2.slice(P0, P0 + 3)), dob = fixNum(l2.slice(P0 + 3, P0 + 9)), c2 = fixNum(l2[P0 + 9]);
    var sex = l2[P0 + 10], exp = fixNum(l2.slice(P0 + 11, P0 + 17)), c3 = fixNum(l2[P0 + 17]);
    // quốc tịch đọc hỏng → lấy nước cấp ở dòng 1 (P<RUS…), thường trùng quốc tịch
    if (!/^[A-Z]{3}$/.test(nat.replace(/</g, '')) || !tenQT(nat)) { var nc = fixAlp(l1.slice(2, 5)); if (/^[A-Z]{3}$/.test(nc)) nat = nc; }
    var thieuSo = /^</.test(soHC) || soHC.length < 9;                    // đầu dòng 2 bị mất → số hộ chiếu không đủ, để nhập tay
    var okSo = !thieuSo && chk(soHC) === c1;
    if (!okSo) { var alt = fixNum(soHC); if (!thieuSo && chk(alt) === c1) { soHC = alt; okSo = true; } }
    var res = {
      loai: "hc", ten: (ho + " " + ten).trim(), soGT: thieuSo ? "" : soHC.replace(/</g, ""), quocTichMa: nat.replace(/</g, ""), quocTich: tenQT(nat),
      ngaySinh: ymd(dob, true), gioiTinh: sex === "F" ? "Nữ" : sex === "M" ? "Nam" : "", hetHan: ymd(exp, false),
      kiemTra: { soGT: okSo, ngaySinh: chk(dob) === c2, hetHan: chk(exp) === c3 }, mrz: [l1, l2]
    };
    // Hộ chiếu Nga in số dạng "67№7884427" (2 số sê-ri + № + 7 số); MRZ bỏ chữ №  → ghi lại 67N7884427
    if (res.quocTichMa === "RUS" && /^\d{9}$/.test(res.soGT)) res.soGT = res.soGT.slice(0, 2) + "N" + res.soGT.slice(2);
    res.tinCay = (res.kiemTra.soGT ? 1 : 0) + (res.kiemTra.ngaySinh ? 1 : 0) + (res.kiemTra.hetHan ? 1 : 0);
    return res;
  }

  // ---------- QR trên CCCD ----------
  // Định dạng: SốCCCD|SốCMNDcũ|Họ tên|ddmmyyyy (ngày sinh)|Giới tính|Địa chỉ thường trú|ddmmyyyy (ngày cấp)
  function parseCCCD(s) {
    var p = String(s || "").split("|");
    if (p.length < 6 || !/^\d{9,12}$/.test(p[0].trim())) return null;
    function d(x) { x = (x || "").trim(); return /^\d{8}$/.test(x) ? x.slice(4) + "-" + x.slice(2, 4) + "-" + x.slice(0, 2) : ""; }
    return { loai: "cccd", soGT: p[0].trim(), ten: (p[2] || "").trim(), ngaySinh: d(p[3]), gioiTinh: (p[4] || "").trim(), diaChi: (p[5] || "").trim(),
             ngayCap: d(p[6]), quocTich: "Việt Nam", quocTichMa: "VNM", tinCay: 3 };
  }

  // ---------- Xử lý ảnh ----------
  function loadImg(src) {
    return new Promise(function (ok, no) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = no; im.src = src; });
  }
  function canvasOf(im, maxW, crop) {
    crop = crop || [0, 0, 1, 1];
    var sx = im.naturalWidth * crop[0], sy = im.naturalHeight * crop[1], sw = im.naturalWidth * crop[2], sh = im.naturalHeight * crop[3];
    var k = Math.min(1, maxW / sw); if (maxW > sw) k = maxW / sw;
    var cv = document.createElement("canvas"); cv.width = Math.round(sw * k); cv.height = Math.round(sh * k);
    var cx = cv.getContext("2d", { willReadFrequently: true }); cx.imageSmoothingQuality = "high"; cx.drawImage(im, sx, sy, sw, sh, 0, 0, cv.width, cv.height);
    return cv;
  }
  function rotate(cv, deg) {
    var r = document.createElement("canvas"), s = deg % 180 !== 0;
    r.width = s ? cv.height : cv.width; r.height = s ? cv.width : cv.height;
    var x = r.getContext("2d"); x.translate(r.width / 2, r.height / 2); x.rotate(deg * Math.PI / 180); x.drawImage(cv, -cv.width / 2, -cv.height / 2);
    return r;
  }
  function grayContrast(cv) {
    var x = cv.getContext("2d", { willReadFrequently: true }), d = x.getImageData(0, 0, cv.width, cv.height), a = d.data, h = new Array(256).fill(0), i;
    for (i = 0; i < a.length; i += 4) { var g = (a[i] * 0.299 + a[i + 1] * 0.587 + a[i + 2] * 0.114) | 0; a[i] = g; h[g]++; }
    var n = a.length / 4, lo = 0, hi = 255, acc = 0;
    for (i = 0; i < 256; i++) { acc += h[i]; if (acc > n * 0.02) { lo = i; break; } }
    acc = 0; for (i = 255; i >= 0; i--) { acc += h[i]; if (acc > n * 0.02) { hi = i; break; } }
    var sc = 255 / Math.max(1, hi - lo);
    for (i = 0; i < a.length; i += 4) { var v = Math.max(0, Math.min(255, (a[i] - lo) * sc)); a[i] = a[i + 1] = a[i + 2] = v; }
    x.putImageData(d, 0, 0); return cv;
  }
  // Thu nhỏ ảnh để lưu / đính kèm PDF
  function nen(src, maxW, q) {
    return loadImg(src).then(function (im) {
      var k = Math.min(1, (maxW || 1600) / Math.max(im.naturalWidth, im.naturalHeight));
      var cv = document.createElement("canvas"); cv.width = Math.round(im.naturalWidth * k); cv.height = Math.round(im.naturalHeight * k);
      cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height);
      return cv.toDataURL("image/jpeg", q || 0.82);
    });
  }

  // ---------- Đọc QR ----------
  function docQR(src) {
    return loadImg(src).then(function (im) {
      var tries = [];
      var crops = [[0, 0, 1, 1], [0.5, 0, 0.5, 0.5], [0.4, 0, 0.6, 0.6], [0, 0, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5], [0, 0.5, 0.5, 0.5]];
      var widths = [1400, 900, 2000];
      function viaDetector(cv) {
        if (!("BarcodeDetector" in window)) return Promise.resolve(null);
        try { return new BarcodeDetector({ formats: ["qr_code"] }).detect(cv).then(function (r) { return r && r[0] ? r[0].rawValue : null; }).catch(function () { return null; }); }
        catch (e) { return Promise.resolve(null); }
      }
      function viaJsQR(cv) {
        if (!window.jsQR) return null;
        var d = cv.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, cv.width, cv.height);
        var r = window.jsQR(d.data, d.width, d.height, { inversionAttempts: "attemptBoth" });
        return r ? r.data : null;
      }
      crops.forEach(function (c) { widths.forEach(function (w) { tries.push([c, w]); }); });
      var i = 0;
      function next() {
        if (i >= tries.length) return Promise.resolve(null);
        var t = tries[i++], cv = canvasOf(im, t[1] * t[0][2], t[0]);
        return viaDetector(cv).then(function (v) { v = v || viaJsQR(cv); return v ? v : next(); });
      }
      return next();
    });
  }

  // ---------- Đọc MRZ bằng Tesseract (tải thư viện khi cần) ----------
  var TESS_URL = "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js", worker = null;
  function loadScript(u) {
    return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = u; s.onload = ok; s.onerror = function () { no(new Error("Không tải được thư viện đọc chữ (cần mạng)")); }; document.head.appendChild(s); });
  }
  function getWorker(onMsg) {
    if (worker) return Promise.resolve(worker);
    return (window.Tesseract ? Promise.resolve() : loadScript(TESS_URL)).then(function () {
      return window.Tesseract.createWorker("eng", 1, { logger: function (m) { if (onMsg && m.status) onMsg(m.status, m.progress); } });
    }).then(function (w) {
      return w.setParameters({ tessedit_char_whitelist: "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<", tessedit_pageseg_mode: "6" }).then(function () { worker = w; return w; });
    });
  }
  function docMRZ(src, onMsg) { return docMRZNhieu([src], onMsg); }
  // Đọc MRZ trên nhiều ảnh: thử LƯỢT NHANH trên mọi ảnh trước (dải cuối trang), rồi mới tới lượt chậm (cả trang, xoay).
  // Dừng ngay khi đọc chắc chắn. huy() → true thì dừng giữa chừng.
  function docMRZNhieu(srcs, onMsg, huy) {
    var plan = [
      { r: [0, 0.55, 1, 0.45], w: 1500, xoay: 0, ten: "dải cuối trang" },
      { r: [0, 0.35, 1, 0.65], w: 1400, xoay: 0, ten: "nửa dưới" },
      { r: [0, 0, 1, 1], w: 1200, xoay: 0, ten: "cả trang" },
      { r: [0, 0, 1, 1], w: 1100, xoay: 90, ten: "xoay ngang" },
      { r: [0, 0, 1, 1], w: 1100, xoay: 270, ten: "xoay ngang" }
    ];
    var tong = plan.length * srcs.length, buoc = 0, best = null, ims = [], phieu = {};
    return Promise.all([Promise.all(srcs.map(loadImg)), getWorker(function (st, pr) { if (onMsg && st !== "recognizing text") onMsg(st, pr); })]).then(function (r) {
      ims = r[0]; var w = r[1], pi = 0, ii = 0;
      function next() {
        if (best && best.tinCay >= 3) return Promise.resolve(best);       // đủ 3 số kiểm tra mới dừng sớm
        if (huy && huy()) return Promise.resolve(best);
        if (ii >= ims.length) { ii = 0; pi++; }
        if (pi >= plan.length) return Promise.resolve(best);
        var p = plan[pi], im = ims[ii], k = ii;
        ii++; buoc++;
        var cv = canvasOf(im, p.w, p.r);
        if (p.xoay) cv = rotate(cv, p.xoay);
        grayContrast(cv);
        if (onMsg) onMsg("Đang đọc" + (ims.length > 1 ? " ảnh " + (k + 1) + "/" + ims.length : "") + " · " + p.ten + " (bước " + buoc + "/" + tong + ")");
        return w.recognize(cv).then(function (res) {
          var m = parseMRZ(res.data.text);
          if (m && m.ten) phieu[m.ten] = (phieu[m.ten] || 0) + 1 + m.tinCay * 0.01;
          if (m && (!best || m.tinCay > best.tinCay)) best = m;
          return next();
        });
      }
      return next().then(function (b) {
        // họ tên không có số kiểm tra → lấy tên đọc ra nhiều lần nhất qua các lượt (tránh 1 lượt đọc nhầm I → L)
        if (b) { var top = null; Object.keys(phieu).forEach(function (k) { if (!top || phieu[k] > phieu[top]) top = k; }); if (top && phieu[top] >= 2) b.ten = top; }
        return b;
      });
    });
  }

  root.LUX_GT = { parseMRZ: parseMRZ, parseCCCD: parseCCCD, docQR: docQR, docMRZ: docMRZ, docMRZNhieu: docMRZNhieu, nen: nen, tenQT: tenQT, chk: chk };
})(typeof window !== "undefined" ? window : globalThis);
