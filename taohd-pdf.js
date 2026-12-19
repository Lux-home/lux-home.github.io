// ===== LUXHOME · DỰNG FILE PDF HỢP ĐỒNG (pdfmake) =====
// LUX_HD_BUILD(HD, d, opt) -> docDefinition cho pdfmake
//   HD  = window.LUX_HD (nội dung, file taohd-noidung.js)
//   d   = dữ liệu đã nhập (xem taohd.html)
//   opt = { song: true/false (song ngữ), truoc: [ảnh giấy tờ tùy thân — đầu file], sau: [ảnh công tơ, bill, giấy tờ khác — cuối file],
//           ky: { chu, nv, b: ảnh chữ ký điện tử (dataURL), chuAt, nvAt, bAt: thời điểm ký } }
(function (root) {
  var DOTS = "……………………";

  function fmt(n) {
    if (n === "" || n == null || isNaN(n)) return "";
    return Math.round(Number(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function parseD(s) { // yyyy-mm-dd -> Date (giờ địa phương 12:00 tránh lệch múi giờ)
    var m = String(s || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    return m ? new Date(+m[1], +m[2] - 1, +m[3], 12) : null;
  }
  function dmy(s) { var t = parseD(s); return t ? pad(t.getDate()) + "/" + pad(t.getMonth() + 1) + "/" + t.getFullYear() : ""; }
  function soNgay(a, b) { var x = parseD(a), y = parseD(b); if (!x || !y) return ""; var z = Math.round((y - x) / 86400000) + 1; return z > 0 ? z : ""; }

  // Tính các số tiền đợt 1
  function tinh(d) {
    var z = soNgay(d.X_NGAY, d.Y_NGAY);
    var t = Number(d.T || d.GT || 0);
    var X = (z && t) ? Math.round(t / 30 * z / 1000) * 1000 : "";   // làm tròn nghìn đồng (tiền thuê chẵn)
    var Y = d.COC === "" || d.COC == null ? "" : Number(d.COC);
    var tong = (X !== "" && Y !== "") ? X + Y : "";
    return { z: z, t: t || "", X: X, Y: Y, tong: tong };
  }

  function build(HD, d, opt) {
    opt = opt || {};
    var SONG = !!opt.song;
    // Ngôn ngữ thứ 2 của bản song ngữ: 'en' (Việt – Anh, mặc định) hoặc 'ru' (Việt – Nga, từ điển LUX_RU trong taohd-ru.js)
    var L2 = opt.lang === "ru" || d.LANG2 === "ru" ? "ru" : "en", RU = root.LUX_RU || {};
    function T(s) { return L2 === "ru" ? (RU[s] || s) : s; }
    function E(o) { return L2 === "ru" ? (o.ru || RU[o.en] || o.en) : o.en; }
    var A = HD.benA, c = tinh(d);
    var maCH = (d.CAN_HO && d.MA_TOA) ? (d.CAN_HO + "-" + d.MA_TOA) : (d.CAN_HO || "");
    var loai = d.LOAI || "";
    function box(v) { return loai === v ? "■" : "□"; }
    var V = {
      CAN_HO: d.CAN_HO || DOTS, TOA_DIACHI: d.TOA_DIACHI || DOTS + DOTS,
      // đã chọn loại căn → chỉ in đúng 1 loại; chưa chọn → in 3 ô □ để đánh dấu tay
      LOAI_VI: loai ? "**" + { studio: "Studio", "1pn": "1 phòng ngủ", "2pn": "2 phòng ngủ" }[loai] + "**" : box("studio") + " Studio    " + box("1pn") + " 1 phòng ngủ    " + box("2pn") + " 2 phòng ngủ",
      LOAI_EN: loai ? "**" + T({ studio: "Studio", "1pn": "1 bedroom", "2pn": "2 bedrooms" }[loai]) + "**" : box("studio") + " " + T("Studio") + "    " + box("1pn") + " " + T("1 bedroom") + "    " + box("2pn") + " " + T("2 bedrooms"),
      A_TK: A.taiKhoan, A_NH: A.nganHang, A_CHUTK: A.chuTK
    };
    function fill(s) { return String(s).replace(/\{(\w+)\}/g, function (m, k) { return V[k] != null ? V[k] : m; }); }
    function rich(s, base) {
      var parts = fill(s).split("**"), out = [];
      for (var i = 0; i < parts.length; i++) if (parts[i]) out.push(Object.assign({ text: parts[i] }, base || {}, i % 2 ? { bold: true } : {}));
      return out;
    }
    // Bản song ngữ dùng cỡ chữ nhỏ hơn một chút để gọn trong 8 trang
    var Z = SONG ? { body: 11, en: 11, td: 9.5, tdEn: 9.5, lh: 1.0 } : { body: 10.5, en: 9.5, td: 9.5, tdEn: 8.5, lh: 1.05 };
    if (SONG && L2 === "ru") Z = { body: 11, en: 10.5, td: 9.5, tdEn: 8.5, lh: 1.0 };   // tiếng Nga dài hơn tiếng Anh: chữ Nga nhỏ hơn một chút
    var EN = { italics: true, fontSize: Z.en };
    // Một đoạn 2 thứ tiếng
    function bi(o, viStyle) {
      if (!SONG) return { text: rich(o.vi, viStyle) };
      var enS = viStyle && viStyle.fontSize ? Object.assign({}, EN, { fontSize: viStyle.fontSize }) : EN;   // cỡ chữ tiếng Anh theo cỡ đoạn tiếng Việt
      return { stack: [{ text: rich(o.vi, viStyle) }, { text: rich(E(o), enS), margin: [0, 1, 0, 0] }] };
    }
    function label(vi, en) { return SONG ? vi + "/" + T(en) : vi; }

    function listItem(it) {
      var st = [bi(it)];
      if (it.note) st.push(Object.assign(bi(it.note, { italics: true }), { margin: [0, 2, 0, 0] }));
      if (it.sub) st.push({ ul: it.sub.map(function (s) { return bi(s); }), margin: [4, 2, 0, 0], markerColor: "#000" });
      return { stack: st, margin: [0, 0, 0, SONG ? 1.5 : 2.5] };
    }
    function block(b) {
      if (b.p) return Object.assign(bi(b.p), { margin: [0, 1, 0, 3] });
      if (b.h) return Object.assign(bi(b.h, { bold: true }), { margin: [0, 3, 0, 2], headlineLevel: 1 });
      var items = (b.ol || b.ul).filter(function (it) { return !it.onlySong || SONG; }).map(listItem);
      return b.ol ? { ol: items, margin: [6, 0, 0, 3] } : { ul: items, margin: [6, 0, 0, 3] };
    }

    var C = [];
    // ---- Quốc hiệu, tên HĐ, ngày ----
    C.push({ text: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", bold: true, alignment: "center", fontSize: 11.5 });
    C.push({ text: "Độc lập – Tự do – Hạnh phúc", bold: true, alignment: "center", fontSize: 11 });
    if (SONG) C.push({ text: T("SOCIALIST REPUBLIC OF VIETNAM · Independence – Freedom – Happiness"), italics: true, alignment: "center", fontSize: 9 });
    C.push({ canvas: [{ type: "line", x1: 200, y1: 2, x2: 327, y2: 2, lineWidth: 0.6 }], margin: [0, 0, 0, 8] });
    C.push({ text: "HỢP ĐỒNG THUÊ CĂN HỘ", bold: true, alignment: "center", fontSize: 15 });
    if (SONG) C.push({ text: T("APARTMENT LEASE CONTRACT"), bold: true, italics: true, alignment: "center", fontSize: 11 });
    var nk = parseD(d.NGAY_KY);
    C.push({ text: nk ? ("Ngày " + pad(nk.getDate()) + " tháng " + pad(nk.getMonth() + 1) + " năm " + nk.getFullYear() + (SONG ? "  (" + T("Date") + ": " + dmy(d.NGAY_KY) + ")" : ""))
                      : "Ngày …… tháng …… năm 20……", alignment: "right", italics: true, margin: [0, 6, 0, 6] });

    // ---- Các bên ----
    function line(lbVi, lbEn, val, bold) {
      return { text: [{ text: "– " + label(lbVi, lbEn) + ": " }, { text: val || DOTS + DOTS + DOTS, bold: !!(bold && val) }], margin: [8, 0.5, 0, 0.5] };
    }
    C.push({ text: label("BÊN CHO THUÊ", "THE LESSOR") + " (" + label("Bên A", "Party A") + ")", bold: true, decoration: "underline", margin: [0, 2, 0, 2] });
    C.push(line("Đại diện là ông", "Represented by Mr.", A.ten, true));
    C.push(line("Mã số kinh doanh", "Business code", A.msKD));
    C.push(line("Địa chỉ", "Address", A.diaChi));
    C.push(line("Số điện thoại", "Phone", A.dienThoai));
    C.push({ text: SONG ? "VÀ/" + T("AND") : "VÀ", bold: true, margin: [0, 4, 0, 4] });
    C.push({ text: label("BÊN THUÊ", "THE LESSEE") + " (" + label("Bên B", "Party B") + ")", bold: true, decoration: "underline", margin: [0, 0, 0, 2] });
    C.push(line("Họ và tên", "Full name", d.B_TEN, true));
    C.push(line("Ngày sinh", "Date of birth", dmy(d.B_NGAYSINH) || d.B_NGAYSINH_TXT));
    var gt = d.B_LOAIGT === "cccd" ? ["Số CCCD/Căn cước", "ID card No."] : ["Hộ chiếu số", "Passport No."];
    C.push(line(gt[0], gt[1], d.B_SOGT, true));
    C.push(line("Quốc tịch", "Nationality", d.B_QUOCTICH));
    C.push(line("Địa chỉ", "Address", d.B_DIACHI));
    C.push(line("Zalo/WhatsApp/WeChat (kênh liên lạc chính thức)", "official contact", d.B_LIENHE));

    // ---- Các Điều ----
    HD.dieu.forEach(function (dk) {
      C.push({ text: [{ text: label("Điều", "Article") + " " + dk.no + ": ", bold: true, decoration: "underline" },
                      { text: label(dk.vi, dk.en), bold: true }], margin: [0, 7, 0, 3], headlineLevel: 1 });
      dk.body.forEach(function (b) { C.push(block(b)); });
    });

    // ---- Khối chữ ký ----
    function sig() {
      var KY = SONG ? "(Ký, ghi rõ họ tên / " + T("Sign and full name") + ")" : "(Ký, ghi rõ họ tên)";
      var KYD = opt.ky || {};
      function nguoi(vi, en, name, img, at) {      // 1 người ký: chức danh, chỗ ký (ảnh chữ ký điện tử nếu có), họ tên
        // ô ký luôn cao như nhau (có hay không có chữ ký điện tử) để 3 tên thẳng hàng
        var cho = img ? { image: img, fit: [120, 52], alignment: "center", margin: [0, 3, 0, 1] } : { text: " ", fontSize: 1, margin: [0, 0, 0, 44] };
        var st = [{ text: SONG ? vi + " / " + T(en) : vi, bold: true, fontSize: Z.td + 0.5 }, cho];
        st.push({ text: img && at ? (SONG ? "Ký điện tử / " + T("e-signed") + " " : "Ký điện tử ") + at : " ", italics: true, fontSize: 7.5, color: "#555" });
        st.push({ text: name || "………………………………", bold: true });
        return { stack: st, alignment: "center" };
      }
      var benA = { width: "*", stack: [
        { text: SONG ? "ĐẠI DIỆN BÊN A / " + T("PARTY A") : "ĐẠI DIỆN BÊN A", bold: true, alignment: "center" },
        { text: KY, italics: true, fontSize: 9.5, alignment: "center", margin: [0, 0, 0, 4] },
        { columns: [nguoi("Chủ căn hộ", "Owner", A.ten, KYD.chu, KYD.chuAt), nguoi("Nhân viên", "Staff", d.NV_TEN, KYD.nv, KYD.nvAt)], columnGap: 8 }
      ] };
      var benB = { width: "34%", stack: [
        { text: SONG ? "ĐẠI DIỆN BÊN B / " + T("PARTY B") : "ĐẠI DIỆN BÊN B", bold: true, alignment: "center" },
        { text: KY, italics: true, fontSize: 9.5, alignment: "center", margin: [0, 0, 0, 4] },
        nguoi("Bên thuê", "Lessee", d.B_TEN, KYD.b, KYD.bAt)
      ] };
      var cols = { columns: [benA, benB], columnGap: 14 };
      var mg = d.MG && d.MG.ten ? d.MG : null;
      if (!mg) return Object.assign(cols, { margin: [0, 6, 0, 0], unbreakable: true });
      // Nhân viên môi giới (chọn trong app) — ghi cuối hợp đồng
      var ct = [mg.hkd ? mg.hkd : "", mg.ms ? (SONG ? "Mã số HKD / " + T("Business code") + ": " : "Mã số HKD: ") + mg.ms : "", mg.dt ? (SONG ? "ĐT / " + T("Tel") + ": " : "ĐT: ") + mg.dt : ""].filter(Boolean).join(" · ");
      return { stack: [cols, { margin: [0, 8, 0, 0], fontSize: Z.td + 0.5, text: [
        { text: (SONG ? "Nhân viên môi giới / " + T("Broker") + ": " : "Nhân viên môi giới: ") }, { text: mg.ten, bold: true }, ct ? { text: "  (" + ct + ")", fontSize: Z.td } : "" ] }],
        margin: [0, 6, 0, 0], unbreakable: true };
    }
    // ---- Phụ lục ----
    var TH = { bold: true, alignment: "center", fontSize: Z.td };
    var TD = { fontSize: Z.td, alignment: "left" };
    function cell(o, extra) {
      if (o == null) return Object.assign({ text: "" }, TD, extra || {});
      if (typeof o === "string") return Object.assign({ text: o }, TD, extra || {});
      if (!SONG) return Object.assign({ text: o.vi }, TD, extra || {});
      var enR = { text: E(o), italics: true, fontSize: Z.tdEn };
      if (o.vi.length <= 60) return Object.assign({ text: [{ text: o.vi }, { text: " / "  }, enR] }, TD, extra || {});   // ô ngắn: tiếng Anh nối cùng dòng
      return Object.assign({ stack: [{ text: o.vi }, enR] }, TD, extra || {});
    }
    function hcell(vi, en, extra) { return Object.assign({ text: SONG && en ? vi + "\n" + T(en) : vi }, TH, extra || {}); }
    var LAY = { hLineWidth: function () { return 0.5; }, vLineWidth: function () { return 0.5; }, hLineColor: function () { return "#333"; }, vLineColor: function () { return "#333"; },
                paddingLeft: function () { return 3; }, paddingRight: function () { return 3; }, paddingTop: function () { return 1.5; }, paddingBottom: function () { return 1.5; } };
    function title(no, o, pb) {
      return { text: [{ text: label("Phụ lục", "Appendix") + " " + pad(no) + ": ", bold: true, italics: true, decoration: "underline" },
                      { text: o.vi, bold: true }].concat(SONG ? [{ text: "\n" + E(o), bold: true, italics: true, fontSize: 10 }] : []),
               fontSize: 11.5, margin: [0, pb ? 0 : 10, 0, 4], pageBreak: pb ? "before" : undefined, headlineLevel: 1, isPL: true };
    }
    var C_ = { alignment: "center" };

    // PL01
    C.push(title(1, HD.pl01));
    var dv = { "bộ": "set", "cái": "pc", "hệ": "system" };
    var b1 = [[hcell("STT", "No."), hcell("Tên trang thiết bị", "Item"), hcell("Đơn vị", "Unit"), hcell("Có", "Yes"), hcell("Không", "No"), hcell("Số lượng", "Qty"), hcell("Ghi chú", "Note")]];
    HD.pl01.items.forEach(function (it, i) {
      var t = (d.TB && d.TB[i]) || {};
      b1.push([cell(String(i + 1), C_), cell({ vi: it[0], en: it[1] }), cell(SONG ? it[2] + "/" + T(dv[it[2]] || "") : it[2], C_),
               cell(t.co === true ? "■" : "□", C_), cell(t.co === false ? "■" : "□", C_), cell(t.sl ? String(t.sl) : (t.co === false ? "–" : "……"), C_), cell(t.gc || "")]);
    });
    C.push({ table: { headerRows: 1, dontBreakRows: true, widths: [24, "*", 46, 28, 34, 44, 95], body: b1 }, layout: LAY, keepWithHeaderRows: 1 });

    // PL02
    C.push(title(2, HD.pl02));
    var b2 = [[hcell("STT", "No."), hcell("Các vi phạm của bên B", "Violations by Party B"), hcell("Mức phạt cho bên B", "Penalty for Party B")]];
    HD.pl02.rows.forEach(function (r, i) { b2.push([cell(String(i + 1), C_), cell(r[0]), cell(r[1])]); });
    C.push({ table: { headerRows: 1, dontBreakRows: true, widths: [24, "*", "*"], body: b2 }, layout: LAY, keepWithHeaderRows: 1 });

    // PL03
    // Phụ lục 03–06: mỗi phụ lục (tên + bảng) nằm trọn trên một trang
    var KEEP = [];
    function keepTogether() { KEEP.forEach(function (n) { delete n.headlineLevel; }); C.push({ stack: KEEP, unbreakable: true }); KEEP = []; }   // tiêu đề trong khối giữ trọn trang: không cần ngắt trang riêng
    KEEP.push(title(3, HD.pl03));
    var b3 = [[hcell("STT", "No."), hcell("Hạng mục", "Item"), hcell("Bên A (chủ nhà) chịu trách nhiệm", "Party A (landlord) responsible"), hcell("Bên B (người thuê) chịu trách nhiệm", "Party B (tenant) responsible")]];
    HD.pl03.rows.forEach(function (r, i) { b3.push([cell(String(i + 1), C_), cell(r[0]), cell(r[1]), cell(r[2])]); });
    KEEP.push({ table: { headerRows: 1, dontBreakRows: true, widths: [24, 120, "*", "*"], body: b3 }, layout: LAY }); keepTogether();

    // PL04
    KEEP.push(title(4, HD.pl04));
    var b4 = [[hcell("STT", "No."), hcell("Nội dung", "Description"), hcell("Đơn vị", "Unit"), hcell("Đơn giá", "Price"), hcell("Ghi chú", "Note")]];
    HD.pl04.rows.filter(function (r) { return !r[4] || !loai || r[4] === loai; })      // đã chọn loại căn → chỉ in 1 dòng giá vệ sinh sàn đúng loại
      .forEach(function (r, i) { b4.push([cell(String(i + 1), C_), cell(r[0]), cell(r[1], C_), cell(r[2], C_), cell(r[3])]); });
    KEEP.push({ table: { headerRows: 1, dontBreakRows: true, widths: [24, "*", 50, 70, 80], body: b4 }, layout: LAY });
    KEEP.push(Object.assign(bi(HD.pl04.note, { italics: true, fontSize: Z.td }), { margin: [0, 3, 0, 0] })); keepTogether();

    // PL05
    KEEP.push(title(5, HD.pl05));
    var G = Object.assign({}, HD.gia, (HD.giaToa || {})[String(d.MA_TOA || '').toUpperCase()] || {});   // giá riêng theo tòa
    [['GIA_DIEN', 'dien'], ['GIA_NUOC', 'nuoc'], ['GIA_DV', 'dichVu']].forEach(function (x) { if (d[x[0]] !== '' && d[x[0]] != null) G[x[1]] = fmt(d[x[0]]); });   // giá ghi trong hợp đồng (nhân viên sửa theo thoả thuận)
    function v(x, bold) { return x === "" || x == null ? cell("…………", C_) : cell(String(x), Object.assign({ bold: !!bold }, C_)); }
    var r5 = [
      [{ vi: "Mã căn hộ", en: "Apartment code" }, null, v(maCH, true), null],
      [{ vi: "Đơn giá thuê phòng (GT)", en: "Monthly rent (GT)" }, { vi: "đồng/tháng", en: "VND/month" }, v(fmt(d.GT), true), { vi: "Tính 1 tháng bằng 30 ngày", en: "1 month = 30 days" }],
      [{ vi: "Số tiền đặt cọc", en: "Deposit" }, { vi: "đồng", en: "VND" }, v(fmt(d.COC), true), null],
      [{ vi: "Số người đăng ký ở", en: "Registered occupants" }, { vi: "người", en: "persons" }, v(d.SO_NGUOI, true), null],
      [{ vi: "Ngày ký hợp đồng", en: "Contract date" }, { vi: "ngày/tháng/năm", en: "dd/mm/yyyy" }, v(dmy(d.NGAY_KY), true), null],
      [{ vi: "Ngày kết thúc hợp đồng", en: "Contract end date" }, { vi: "ngày/tháng/năm", en: "dd/mm/yyyy" }, v(dmy(d.NGAY_KT), true), { vi: "8 giờ sáng – 14 giờ chiều", en: "8:00 – 14:00" }],
      [{ vi: "Ngày thanh toán hàng tháng", en: "Monthly payment day" }, { vi: "ngày", en: "day" }, v(G.ngayTT), null],
      [{ vi: "Đơn giá điện", en: "Electricity price" }, { vi: "đồng/kWh", en: "VND/kWh" }, v(G.dien), null],
      [{ vi: "Chỉ số đồng hồ điện tại thời điểm nhận phòng", en: "Electricity meter reading at check-in" }, { vi: "kWh", en: "kWh" }, v(d.CHI_SO_DIEN, true), null],
      [{ vi: "Đơn giá nước", en: "Water" }, { vi: "đồng/người/tháng", en: "VND/person/month" }, v(G.nuoc), null],
      [{ vi: "Phí dịch vụ: phí rác thải sinh hoạt, phí bảo trì thang máy", en: "Service fee: waste collection, elevator maintenance" }, { vi: "đồng/người/tháng", en: "VND/person/month" }, v(G.dichVu), null],
      [{ vi: "Phí bảo vệ quản lý", en: "Security/management fee" }, { vi: "đồng", en: "VND" }, v(G.baoVe), { vi: "Bên B tự bảo quản tài sản cá nhân", en: "Party B keeps own belongings safe" }],
      [{ vi: "Đơn giá khi bên B ở số ngày lẻ sau khi hết hạn hợp đồng", en: "Daily rate for extra days after the end date" }, { vi: "đồng/ngày", en: "VND/day" }, v("GT : 30 × 2"), { vi: "GT: giá thuê tháng", en: "GT: monthly rent" }],
      [{ vi: "Phí khi bên B muốn sang nhượng hợp đồng cho khách thuê mới (làm hợp đồng mới)", en: "Fee for transferring the contract to a new tenant (new contract)" }, { vi: "đồng", en: "VND" }, v(G.sangNhuong), { vi: "Thông báo trước cho bên A ít nhất 24h", en: "Notify Party A at least 24h in advance" }]
    ];
    var b5 = [[hcell("STT", "No."), hcell("Nội dung", "Description"), hcell("Đơn vị tính", "Unit"), hcell("Đơn giá hoặc ngày", "Amount / date"), hcell("Ghi chú", "Note")]];
    r5.forEach(function (r, i) { b5.push([cell(String(i + 1), C_), cell(r[0]), cell(r[1], C_), r[2], cell(r[3])]); });
    KEEP.push({ table: { headerRows: 1, dontBreakRows: true, widths: [24, "*", 80, 90, 100], body: b5 }, layout: LAY }); keepTogether();

    // PL06
    KEEP.push(title(6, HD.pl06));
    var b6 = [
      [hcell("STT", "No.", { rowSpan: 2 }), hcell("Nội dung", "Description", { rowSpan: 2 }), hcell("Ngày check-in", "Check-in date"), hcell("Ngày kết thúc đợt 1", "End of 1st period"),
       hcell("Số ngày thuê đợt 1", "Days"), hcell("Đơn giá thuê", "Monthly rent"), hcell("Thành tiền", "Amount")],
      [{}, {}, hcell("x"), hcell("y"), hcell("z = y − x + 1"), hcell("t"), hcell("= t : 30 × z")],
      [cell("1", C_), cell({ vi: "Tiền thuê căn hộ đợt 1 (X)", en: "1st rent instalment (X)" }), v(dmy(d.X_NGAY)), v(dmy(d.Y_NGAY)), v(c.z), v(fmt(c.t)), v(fmt(c.X), true)],
      [cell("2", C_), cell({ vi: "Tiền đặt cọc (Y)", en: "Deposit (Y)" }), cell("", { colSpan: 4 }), {}, {}, {}, v(fmt(c.Y), true)],
      [cell(SONG ? "Tổng số tiền bên B thanh toán đợt 1 = X + Y\n" + T("Total first payment by Party B = X + Y") : "Tổng số tiền bên B thanh toán đợt 1 = X + Y", { colSpan: 6, bold: true, alignment: "center" }), {}, {}, {}, {}, {}, v(fmt(c.tong), true)]
    ];
    KEEP.push({ table: { headerRows: 2, dontBreakRows: true, widths: [24, "*", 62, 66, 56, 62, 72], body: b6 }, layout: LAY }); keepTogether();

    // ---- Chữ ký (cuối hợp đồng, sau các phụ lục) ----
    C.push(sig());
    // (Lịch thanh toán KHÔNG kèm vào hợp đồng — chỉ xuất thành file PDF riêng gửi khách, xem taolich.js)

    // ---- Ảnh đính kèm: giấy tờ tùy thân ở ĐẦU file (như bộ HĐ scan: trang 1 hộ chiếu, trang 2 dấu nhập cảnh),
    //      ảnh công tơ, bill chuyển tiền, giấy tờ khác ở CUỐI file — mỗi ảnh 1 trang
    var FIT = SONG ? [535, 770] : [523, 762];
    var dau = (opt.truoc || []).map(function (src) { return { image: src, fit: FIT, alignment: "center", pageBreak: "after" }; });
    C = dau.concat(C);
    (opt.sau || []).forEach(function (src) { C.push({ image: src, fit: FIT, alignment: "center", pageBreak: "before" }); });
    return {
      pageSize: "A4",
      pageMargins: SONG ? [30, 26, 30, 32] : [36, 30, 36, 36],
      info: { title: "Hợp đồng thuê căn hộ " + maCH + (d.B_TEN ? " - " + d.B_TEN : ""), author: "LUXHOME", subject: "Hợp đồng thuê căn hộ" },
      defaultStyle: { font: "LS", fontSize: Z.body, lineHeight: Z.lh, alignment: "justify" },
      content: C,
      footer: function (cur, tot) {
        return { columns: [{ text: "LUXHOME · HĐ " + (maCH || ""), fontSize: 8, color: "#777" },
                           { text: (SONG ? "Trang/" + T("Page") + " " : "Trang ") + cur + "/" + tot, fontSize: 8, color: "#777", alignment: "right" }], margin: SONG ? [30, 10, 30, 0] : [36, 10, 36, 0] };
      },
      pageBreakBefore: function (node, follow) {
        // không để tiêu đề Điều / Phụ lục nằm trơ ở cuối trang
        if (node.headlineLevel !== 1) return false;
        if (follow.length === 0) return true;
        var sp = node.startPosition || {};
        return sp.verticalRatio > (node.isPL ? 0.86 : 0.93);
      }
    };
  }

  root.LUX_HD_BUILD = build;
  // Tên file hợp đồng: <mã căn hộ>_<ngày.tháng.năm ký>_<TÊN SALE>.pdf  (VD: 201-T08_15.12.2026_NGUYỄN THÙY LIÊN.pdf)
  // Sale = nhân viên môi giới đã chọn; không có thì lấy nhân viên ký bên A. Dấu "/" không dùng được trong tên file nên thay bằng "_".
  function tenFile(d) {
    d = d || {};
    var bo = function (s) { return String(s || "").replace(/[\\/:*?"<>|]+/g, " ").replace(/\s+/g, " ").trim(); };
    var ma = (d.CAN_HO && d.MA_TOA) ? d.CAN_HO + "-" + d.MA_TOA : (d.CAN_HO || "HD");
    var m = String(d.NGAY_KY || "").match(/^(\d{4})-(\d{2})-(\d{2})/), t = new Date();
    var ngay = m ? m[3] + "." + m[2] + "." + m[1] : ("0" + t.getDate()).slice(-2) + "." + ("0" + (t.getMonth() + 1)).slice(-2) + "." + t.getFullYear();
    var sale = bo((d.MG && d.MG.ten) || d.NV_TEN || "").toUpperCase();
    return [bo(ma), ngay, sale].filter(Boolean).join("_") + ".pdf";
  }
  root.LUX_HD_TENFILE = tenFile;
  root.LUX_HD_TINH = tinh;
  root.LUX_HD_FMT = fmt;
})(typeof window !== "undefined" ? window : globalThis);
