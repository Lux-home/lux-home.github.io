// ===== LUXHOME · PHỤ LỤC HỢP ĐỒNG: gia hạn thời hạn thuê & điều chỉnh đơn giá (pdfmake) =====
// LUX_PL_BUILD(HD, d, opt) → docDefinition. opt.song: song ngữ; opt.ky {chu,nv,b,chuAt,nvAt,bAt}: chữ ký điện tử.
(function (root) {
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function parseD(s) { var m = String(s || "").match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? new Date(+m[1], m[2] - 1, +m[3], 12) : null; }
  function dmy(s) { var t = parseD(s); return t ? pad(t.getDate()) + " / " + pad(t.getMonth() + 1) + " / " + t.getFullYear() : ""; }
  function fmt(n) { if (n === "" || n == null || isNaN(n)) return ""; return Math.round(+n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  var DD = "…… / …… / 20……", DOT = "………………", LONG = "……………………………………………………………………";

  function build(HD, d, opt) {
    opt = opt || {}; d = d || {};
    var S = !!opt.song, A = HD.benA, KYD = opt.ky || {};
    var Z = S ? { body: 10.5, en: 9.5, td: 9.5, tdEn: 8.5, lh: 1.0 } : { body: 11, en: 10, td: 10, tdEn: 9, lh: 1.06 };
    var maCH = (d.CAN_HO && d.MA_TOA) ? d.CAN_HO + "-" + d.MA_TOA : (d.CAN_HO || "");
    // Ngôn ngữ thứ 2: 'en' (Việt – Anh) hoặc 'ru' (Việt – Nga, từ điển LUX_RU trong taohd-ru.js)
    var RUm = opt.lang === "ru" || d.LANG2 === "ru", RUD = root.LUX_RU || {};
    function T(s) { if (!RUm || typeof s !== "string") return s; var k = s.trim(); if (!k) return s; var r = RUD[k]; if (!r) { (root.__RUMISS = root.__RUMISS || []).push(k); return s; } return s.replace(k, r); }
    function TX(x) { return Array.isArray(x) ? x.map(T) : T(x); }
    function v(x, dots) { return x ? { text: String(x), bold: true } : { text: dots || DOT }; }
    function lab(vi, en) { return S ? vi + " / " + T(en) : vi; }
    var C = [];
    function en(t, extra) { return Object.assign({ text: TX(t), italics: true, fontSize: Z.en, margin: [0, 0, 0, 2] }, extra || {}); }
    // đoạn văn: mảng phần tử (chuỗi hoặc {text,bold}); tiếng Anh dòng dưới
    function para(parts, enParts, o) {
      o = o || {};
      C.push({ text: parts, italics: !!o.i, margin: [o.ind || 0, o.top || 0, 0, S ? 0 : (o.after != null ? o.after : 2)] });
      if (S && enParts) C.push(en(enParts, { margin: [o.ind || 0, 0, 0, o.after != null ? o.after : 2] }));
    }
    function center(t, o) { C.push(Object.assign({ text: t, alignment: "center" }, o || {})); }
    // ---- Tiêu đề ----
    center("CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", { bold: true, fontSize: 11.5 });
    center("Độc lập – Tự do – Hạnh phúc", { bold: true });
    if (S) center(T("SOCIALIST REPUBLIC OF VIETNAM · Independence – Freedom – Happiness"), { italics: true, fontSize: 8.5 });
    center("—————————", { margin: [0, 0, 0, 4] });
    center("PHỤ LỤC HỢP ĐỒNG THUÊ CĂN HỘ", { bold: true, fontSize: 15 });
    if (S) center(T("ADDENDUM TO THE APARTMENT LEASE CONTRACT"), { bold: true, italics: true, fontSize: 10.5 });
    center(lab("Về việc gia hạn thời hạn thuê và điều chỉnh đơn giá", "On extension of the rental term and adjustment of prices"), { italics: true, fontSize: S ? 9.5 : 10.5 });
    center([lab("Số", "No.") + ": ", v(d.SO_PL, "………"), " / PLHĐ"], { margin: [0, 0, 0, 6] });
    // ---- Căn cứ ----
    para(["Căn cứ Hợp đồng thuê căn hộ số ", v(d.SO_HD), " ký ngày ", v(dmy(d.NGAY_HD), DD), " giữa bên A và bên B (sau đây gọi là \"Hợp đồng\");"],
      ["Pursuant to Apartment Lease Contract No. ", v(d.SO_HD), " signed on ", v(dmy(d.NGAY_HD), DD), " between Party A and Party B (the \"Contract\");"], { i: true, after: 0 });
    para("Căn cứ nhu cầu và sự thỏa thuận của hai bên.", "Based on the needs and agreement of both parties.", { i: true });
    var np = parseD(d.NGAY_PL);
    para(["Hôm nay, ngày ", np ? { text: pad(np.getDate()), bold: true } : "……", " tháng ", np ? { text: pad(np.getMonth() + 1), bold: true } : "……", " năm ", np ? { text: String(np.getFullYear()), bold: true } : "20……", ", tại căn hộ ", v(maCH, "……………"), ", chúng tôi gồm:"],
      ["Today, ", v(dmy(d.NGAY_PL), DD), ", at apartment ", v(maCH, "……………"), ", we are:"], { top: 2 });
    // ---- Các bên ----
    function head(t) { C.push({ text: t, bold: true, decoration: "underline", margin: [0, 3, 0, 1] }); }
    function line(vi, e, val, bold) { C.push({ text: ["– " + lab(vi, e) + ": ", val ? { text: val, bold: !!bold } : LONG], margin: [8, 0, 0, 0] }); }
    head(lab("BÊN CHO THUÊ", "THE LESSOR") + " (" + lab("Bên A", "Party A") + ")");
    line("Đại diện là ông", "Represented by Mr.", A.ten, true); line("Mã số kinh doanh", "Business code", A.msKD, true);
    line("Địa chỉ", "Address", A.diaChi, true); line("Số điện thoại", "Phone", A.dienThoai, true);
    head(lab("BÊN THUÊ", "THE LESSEE") + " (" + lab("Bên B", "Party B") + ")");
    line("Họ và tên", "Full name", d.B_TEN, true); line("Hộ chiếu/CCCD số", "Passport/ID No.", d.B_SOGT, true);
    line("Quốc tịch", "Nationality", d.B_QUOCTICH, true); line("Zalo/WhatsApp/WeChat", "Contact", d.B_LIENHE, true);
    para("Hai bên thống nhất ký Phụ lục này để gia hạn thời hạn thuê và điều chỉnh đơn giá của Hợp đồng với các nội dung sau:",
      "The parties agree to sign this Addendum to extend the rental term and adjust the prices of the Contract as follows:", { top: 3 });
    function dieu(n, vi, e) { C.push({ text: [{ text: lab("Điều", "Article") + " " + n + ":", decoration: "underline" }, " " + lab(vi, e)], bold: true, margin: [0, 4, 0, 1] }); }
    // ---- Điều 1 ----
    dieu(1, "Gia hạn thời hạn thuê", "Extension of the rental term");
    para(["1. Căn hộ thuê: căn hộ số ", v(d.CAN_HO, "…………"), " tại tòa nhà: ", v(d.TOA_DIACHI, LONG), "."],
      ["    Leased apartment: No. ", v(d.CAN_HO, "…………"), " at the building: ", v(d.TOA_DIACHI, "………………………………"), "."], { ind: 10 });
    para(["2. Hai bên đồng ý gia hạn thêm ", v(d.THANG, "………"), " tháng, từ ngày ", v(dmy(d.TU), DD), " đến ngày ", v(dmy(d.DEN), DD), " (ngày kết thúc mới; trả căn hộ trước 14 giờ)."],
      ["    The parties agree to extend the term by ", v(d.THANG, "………"), " months, from ", v(dmy(d.TU), DD), " to ", v(dmy(d.DEN), DD), " (new end date; check-out before 14:00)."], { ind: 10 });
    // ---- Điều 2 ----
    dieu(2, "Điều chỉnh đơn giá", "Price adjustment");
    para(["Kể từ ngày ", v(dmy(d.TU), DD), ", các đơn giá tại Phụ lục 05 của Hợp đồng được điều chỉnh như sau (ô để trống hoặc ghi \"giữ nguyên\" là không thay đổi):"],
      ["From ", v(dmy(d.TU), DD), ", the prices in Appendix 05 of the Contract are adjusted as follows (a blank cell or \"unchanged\" means no change):"], { after: 3 });
    function th(vi, e) { return { stack: S ? [vi, { text: T(e), italics: true, bold: false, fontSize: Z.tdEn }] : [vi], bold: true, alignment: "center", fillColor: "#e7eef0", fontSize: Z.td }; }
    function td(vi, e, o) { return Object.assign({ stack: S && e ? [vi, { text: T(e), italics: true, fontSize: Z.tdEn }] : [vi], fontSize: Z.td }, o || {}); }
    var GC = d.GC || [];
    var rows = [
      ["Thời gian bắt đầu", "Start date", "ngày/tháng/năm", "dd/mm/yyyy", dmy(d.TU) || DD],
      ["Thời gian kết thúc", "End date", "ngày/tháng/năm", "dd/mm/yyyy", dmy(d.DEN) || DD],
      ["Đơn giá thuê", "Monthly rent", "đồng/tháng", "VND/month", d.GT !== "" && d.GT != null ? fmt(d.GT) : DOT]
    ];
    var body = [[th("STT", "No."), th("Nội dung", "Item"), th("Đơn vị", "Unit"), th("Theo phụ lục hợp đồng", "Under this addendum"), th("Ghi chú", "Notes")]];
    rows.forEach(function (r, i) {
      body.push([td(String(i + 1), "", { alignment: "center" }), td(r[0], r[1]), td(r[2], r[3], { alignment: "center" }),
        { text: r[4], alignment: "center", bold: r[4].indexOf("…") < 0, fontSize: Z.td + 0.5 }, td(GC[i] || "", "")]);
    });
    C.push({ table: { headerRows: 1, widths: [26, "*", 82, 112, 92], body: body },
      layout: { hLineWidth: function () { return 0.6; }, vLineWidth: function () { return 0.6; }, paddingTop: function () { return 2; }, paddingBottom: function () { return 2; } }, margin: [0, 0, 0, 4] });
    para("–  Các đơn giá không ghi trong bảng trên giữ nguyên như Hợp đồng và các phụ lục đã ký.", "    Prices not listed above remain as stated in the Contract and its appendices.", { ind: 6, after: 0 });
    para("–  Tiền đặt cọc bên B đã nộp theo Hợp đồng tiếp tục được bên A giữ để bảo đảm cho thời gian gia hạn.", "    The deposit already paid by Party B continues to be held by Party A as security for the extended term.", { ind: 6 });
    // ---- Điều 3 ----
    dieu(3, "Điều khoản chung", "General provisions");
    [["Các điều khoản khác của Hợp đồng và các Phụ lục 01 đến 06 không được sửa đổi tại Phụ lục này vẫn giữ nguyên hiệu lực trong thời gian gia hạn.", "All other terms of the Contract and Appendices 01 to 06 not amended by this Addendum remain in force during the extended term."],
     ["Phụ lục này là một phần không tách rời của Hợp đồng. Nếu có nội dung khác nhau, Phụ lục này được ưu tiên áp dụng đối với các nội dung đã sửa đổi.", "This Addendum is an integral part of the Contract. In case of inconsistency, this Addendum prevails for the amended matters."],
     ["Phụ lục có hiệu lực kể từ ngày ký. Hai bên có thể ký bằng chữ ký tay (lập 02 bản, mỗi bên giữ 01 bản có giá trị như nhau) hoặc bằng chữ ký điện tử theo Điều 10 của Hợp đồng.", "This Addendum takes effect on signing. The parties may sign by hand (02 originals, one for each party, of equal validity) or electronically under Article 10 of the Contract."]
    ].forEach(function (x, i) { para((i + 1) + ". " + x[0], "    " + x[1], { ind: 10 }); });
    // ---- Chữ ký ----
    var KY = S ? "(Ký, ghi rõ họ tên / " + T("Sign and full name") + ")" : "(Ký, ghi rõ họ tên)";
    function nguoi(vi, e, name, img, at) {
      var cho = img ? { image: img, fit: [120, 52], alignment: "center", margin: [0, 3, 0, 1] } : { text: " ", fontSize: 1, margin: [0, 0, 0, 55] };
      return { stack: [{ text: lab(vi, e), bold: true, fontSize: Z.td + 0.5 }, cho,
        { text: img && at ? (S ? "Ký điện tử / " + T("e-signed") + " " : "Ký điện tử ") + at : " ", italics: true, fontSize: 7.5, color: "#555" },
        { text: name || "………………………………", bold: true }], alignment: "center" };
    }
    C.push({ columns: [
      { width: "*", stack: [{ text: lab("ĐẠI DIỆN BÊN A", "PARTY A"), bold: true, alignment: "center" }, { text: KY, italics: true, fontSize: 9, alignment: "center", margin: [0, 0, 0, 3] },
        { columns: [nguoi("Chủ căn hộ", "Owner", A.ten, KYD.chu, KYD.chuAt), nguoi("Nhân viên", "Staff", d.NV_TEN, KYD.nv, KYD.nvAt)], columnGap: 8 }] },
      { width: "34%", stack: [{ text: lab("ĐẠI DIỆN BÊN B", "PARTY B"), bold: true, alignment: "center" }, { text: KY, italics: true, fontSize: 9, alignment: "center", margin: [0, 0, 0, 3] },
        nguoi("Bên thuê", "Lessee", d.B_TEN, KYD.b, KYD.bAt)] }
    ], columnGap: 14, margin: [0, 10, 0, 0], unbreakable: true });
    var M = S ? [34, 26, 34, 30] : [40, 30, 40, 32];
    return {
      pageSize: "A4", pageMargins: M,
      info: { title: "Phụ lục gia hạn " + maCH + (d.B_TEN ? " - " + d.B_TEN : ""), author: "LUXHOME", subject: "Phụ lục hợp đồng thuê căn hộ" },
      defaultStyle: { font: "LS", fontSize: Z.body, lineHeight: Z.lh, alignment: "justify" },
      content: C,
      footer: function (cur, tot) {
        return { columns: [{ text: "LUXHOME · " + lab("Phụ lục gia hạn", "Extension addendum") + " " + maCH, fontSize: 8, color: "#777" },
          { text: (S ? "Trang/" + T("Page") + " " : "Trang ") + cur + "/" + tot, fontSize: 8, color: "#777", alignment: "right" }], margin: [M[0], 10, M[2], 0] };
      }
    };
  }
  // Ngày kết thúc = ngày bắt đầu + N tháng − 1 ngày
  function denNgay(tu, n) {
    var t = parseD(tu); n = +n; if (!t || !n) return "";
    var e = new Date(t.getFullYear(), t.getMonth() + n, t.getDate(), 12); if (e.getDate() !== t.getDate()) e.setDate(0);
    e.setDate(e.getDate() - 1);
    return e.getFullYear() + "-" + pad(e.getMonth() + 1) + "-" + pad(e.getDate());
  }
  // Tên file phụ lục: <mã căn hộ>_<dd.mm.yyyy ký phụ lục>_PLHĐ.pdf  (VD: 201-T08_15.11.2026_PLHĐ.pdf)
  function tenFile(d) {
    d = d || {}; var ma = (d.CAN_HO && d.MA_TOA) ? d.CAN_HO + "-" + d.MA_TOA : (d.CAN_HO || "PL"), t = parseD(d.NGAY_PL) || new Date();
    return String(ma).replace(/[\\/:*?"<>|]+/g, " ").trim() + "_" + pad(t.getDate()) + "." + pad(t.getMonth() + 1) + "." + t.getFullYear() + "_PLHĐ.pdf";
  }
  root.LUX_PL_TENFILE = tenFile;
  root.LUX_PL_BUILD = build;
  root.LUX_PL_DEN = denNgay;
})(typeof window !== "undefined" ? window : globalThis);
