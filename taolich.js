// ===== LUXHOME · LỊCH THANH TOÁN + NHỮNG ĐIỀU CẦN NHỚ + BẢNG KHẤU TRỪ KHI CHECK-OUT =====
// Dùng chung cho Tạo HĐ mới (taohd.html), trang khách ký (ky.html) và file hợp đồng (taohd-pdf.js).
// Khách nước ngoài (hợp đồng song ngữ) → song ngữ Việt – Anh; khách Việt Nam → tiếng Việt.
// Tiền thuê luôn chẵn: thuê N tháng → tổng = N × giá thuê; đợt 1 tính theo ngày (làm tròn nghìn); đợt cuối = phần còn lại.
(function (root) {
  var G = [{"h": "💰 Thanh toán / Payment", "it": [["Thanh toán mỗi đợt trong 3 ngày kể từ khi nhận bill. Trễ quá 3 ngày: khóa cửa, ngắt điện nước. Quá 5 ngày: chấm dứt hợp đồng và mất tiền cọc.", "Pay each bill within 3 days. More than 3 days late: door access and utilities are cut. More than 5 days late: the contract is terminated and the deposit is lost."], ["Tài khoản: BIDV 8887990378, chủ tài khoản Hộ kinh doanh Luxhome.", "Account: BIDV 8887990378, account holder Hộ kinh doanh Luxhome."]]}, {"h": "👥 Người ở và giấy tờ / Occupants & documents", "it": [["Thêm người ở, kể cả khách ngủ qua đêm, phải báo trước và gửi giấy tờ để khai báo lưu trú. Vi phạm bị phạt 4 – 8 triệu đồng/lần.", "Any extra occupant, including overnight guests, must be reported in advance with ID for residence registration. Fine: VND 4–8 million per time."], ["Visa hoặc thẻ tạm trú hết hạn thì hợp đồng bị chấm dứt và mất tiền cọc. Khi gia hạn giấy tờ, gửi bản mới trong 3 ngày.", "An expired visa or residence card ends the contract and the deposit is lost. Send renewed documents within 3 days."]]}, {"h": "🚫 Cấm tuyệt đối (chấm dứt hợp đồng, mất cọc) / Strictly forbidden (contract ends, deposit lost)", "it": [["Nuôi thú cưng.", "Pets."], ["Mang xe đạp điện hoặc xe máy điện vào tòa nhà khi chưa được đồng ý.", "Bringing e-bikes or e-scooters inside without approval."], ["Cho thuê lại, cho mượn, cho thuê ngắn ngày (Airbnb), sang nhượng hợp đồng.", "Subletting, lending, short-term rental (Airbnb), transferring the contract."], ["Chất cháy nổ, ma túy, cờ bạc, mại dâm.", "Flammable or explosive materials, drugs, gambling, prostitution."]]}, {"h": "⚠️ Nội quy / House rules", "it": [["Ra vào phải khóa cổng. Phạt 500.000đ/lần và đền bù nếu xảy ra mất trộm.", "Always lock the gate. Fine VND 500,000 plus compensation if anything is stolen."], ["Quên chìa khóa cần mở cửa từ 17h đến 07h: phí từ 150.000đ/lần trở lên (theo thỏa thuận).", "Door opening for a forgotten key between 17:00 and 07:00: from VND 150,000 per time (as agreed)."], ["Xe máy lạ phải báo trước. Phạt 500.000đ/lần.", "Report any unregistered motorbike in advance. Fine VND 500,000."], ["Gây ồn hoặc xả rác sai chỗ: 300.000đ/lần. Vi phạm phòng cháy chữa cháy: 1.000.000đ/lần.", "Noise or littering: VND 300,000. Fire-safety violation: VND 1,000,000."], ["Không sạc xe điện, không dùng bếp gas hoặc bếp than, không đốt nến, hương, vàng mã trong căn hộ.", "No e-vehicle charging, no gas or charcoal stoves, no candles, incense or paper burning indoors."], ["Không tự thay khóa, khoan, đục, đóng đinh, sơn tường.", "Do not change locks, drill, nail or paint the walls."], ["Ra ngoài thì tắt điện, khóa nước, đóng cửa sổ.", "When you go out, turn off electrical devices, close the taps and close the windows."], ["Vắng nhà từ 7 ngày trở lên phải báo cho LUXHOME.", "Inform LUXHOME if you will be away for 7 days or more."]]}, {"h": "🔑 Trả phòng / Check-out", "it": [["Trả phòng trước 14h ngày kết thúc hợp đồng. Trả trễ hơn thì tính 50% tiền thuê một ngày (giá thuê ÷ 30 × 50%).", "Check out before 14:00 on the end date. Late check-out is charged 50% of one day's rent (monthly rent ÷ 30 × 50%)."], ["Tiền cọc được hoàn trong vòng 360 phút kể từ khi check-out, sau khi trừ điện nước, phí vệ sinh máy lạnh và sàn, và các hư hỏng nếu có.", "The deposit is refunded within 360 minutes (6 hours) of check-out, after deducting utilities, A/C and floor cleaning fees, and any damage."], ["Đồ để lại trong căn hộ sau khi trả phòng được coi là rác.", "Items left in the apartment after check-out are treated as rubbish."]]}, {"h": "💵 Nhận lại tiền đặt cọc / Deposit refund", "it": [["Bên B gửi ảnh đồng hồ điện cho bên A tối thiểu 180 phút trước khi check-out để bên A tính toán, gửi bảng quyết toán và hai bên cùng kiểm tra số liệu.", "Party B sends a photo of the electricity meter to Party A at least 180 minutes before check-out so Party A can calculate and send the settlement, and both parties check the figures."], ["Nhận tiền mặt: bên B thông báo cho bên A tối thiểu 360 phút trước khi check-out để bên A chuẩn bị (đổi) tiền mặt.", "Cash refund: notify Party A at least 360 minutes (6 hours) before check-out so Party A can prepare the cash."], ["Nhận chuyển khoản: nếu một trong hai bên có việc khẩn cấp chưa thể gặp nhau, bên B đặt chìa khóa và các loại remote phía trên tủ lạnh, chụp ảnh và quay video căn hộ gửi cho bên A rồi chủ động check-out. Bên A kiểm tra căn hộ, sau đó chuyển khoản tiền đặt cọc còn lại trong vòng 360 phút.", "Bank transfer: if either party has an emergency and cannot meet, Party B leaves the keys and all remotes on top of the fridge, sends photos and a video of the apartment to Party A and checks out. Party A inspects the apartment and transfers the remaining deposit within 360 minutes (6 hours)."]]}];
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function P(s) { var m = String(s || "").match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? new Date(+m[1], m[2] - 1, +m[3], 12) : null; }
  function dm(d) { return pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + "/" + d.getFullYear(); }
  function eom(d) { return new Date(d.getFullYear(), d.getMonth() + 1, 0, 12); }
  function days(a, b) { return Math.round((b - a) / 864e5) + 1; }
  function addM(d, k) { var x = new Date(d.getFullYear(), d.getMonth() + k, d.getDate(), 12); if (x.getDate() !== d.getDate()) x.setDate(0); return x; }
  function nextDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 12); }
  function r1k(x) { return Math.round(x / 1000) * 1000; }
  function fmt(n) { return n === "" || n == null || isNaN(n) ? "" : Math.round(+n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  function thMM(d) { return pad(d.getMonth() + 1) + "/" + d.getFullYear(); }
  // Ngày kết thúc = ngày bắt đầu + N tháng − 1 ngày
  function den(ci, n) { var c = P(ci); if (!c || !+n) return ""; var e = new Date(addM(c, +n).getTime() - 864e5); return e.getFullYear() + "-" + pad(e.getMonth() + 1) + "-" + pad(e.getDate()); }
  // d: NGAY_KY (hoặc X_NGAY), NGAY_KT, GT, COC, Y_NGAY, T (giá đợt 1 nếu sửa tay)
  function lich(d) {
    var ci = P(d.X_NGAY || d.NGAY_KY), kt = P(d.NGAY_KT), gt = +d.GT || 0;
    if (!ci || !kt || kt < ci || !gt) return null;
    var n = 0; while (new Date(addM(ci, n + 1).getTime() - 864e5) <= kt) n++;
    var st = addM(ci, n), extra = st <= kt ? days(st, kt) : 0, total = n * gt + r1k(gt * extra / 30);
    var rows = [], s = ci, k = 1, y1 = P(d.Y_NGAY);
    while (s <= kt) {
      var e = k === 1 && y1 && y1 >= s && y1 <= kt ? y1 : (eom(s) < kt ? eom(s) : kt);
      var nd = days(s, e), full = s.getDate() === 1 && e.getTime() === eom(s).getTime();
      var t1 = k === 1 && +d.T ? +d.T : gt;
      rows.push({ k: k, due: k === 1 ? ci : s, s: s, e: e, n: nd, full: full, tien: full ? t1 : r1k(t1 * nd / 30), dn: k === 1 ? "" : thMM(new Date(s.getFullYear(), s.getMonth() - 1, 1, 12)) });
      s = nextDay(e); k++;
    }
    var L = rows[rows.length - 1];
    if (rows.length > 1) { L.tien = total - rows.slice(0, -1).reduce(function (a, r) { return a + r.tien; }, 0); L.bu = !L.full; }
    else L.tien = rows[0].tien;
    total = rows.reduce(function (a, r) { return a + r.tien; }, 0);
    return { rows: rows, total: total, n: n, extra: extra, gt: gt, coc: d.COC === "" || d.COC == null ? "" : +d.COC, ci: ci, kt: kt };
  }
  var SAN = { studio: "150,000", "1pn": "200,000", "2pn": "250,000" }, LOAI = { studio: ["Studio", "Studio"], "1pn": ["1 phòng ngủ", "1 bedroom"], "2pn": ["2 phòng ngủ", "2 bedrooms"] };
  function khau(d) {
    var l = LOAI[d.LOAI];
    return [
      ["Tiền điện tháng cuối", "Electricity, last month", "", ""],
      ["Tiền nước tháng cuối", "Water, last month", "", ""],
      ["Phí dịch vụ tháng cuối", "Service fee, last month", "", ""],
      ["Vệ sinh máy lạnh", "A/C cleaning", "200,000 × số máy", "200,000 × units"],
      ["Vệ sinh sàn" + (l ? " – " + l[0] : ""), "Floor cleaning" + (l ? " – " + l[1] : ""), l ? SAN[d.LOAI] : "Studio 150,000 · 1PN 200,000 · 2PN 250,000", ""],
      ["Giặt ga, rèm (nếu bẩn)", "Sheets/curtain washing", "theo thỏa thuận", "as agreed"],
      ["Hư hỏng, mất mát", "Damage or loss", "theo giá thị trường", "market price"],
      ["Trả phòng sau 14h", "Check-out after 14:00", "giá thuê ÷ 30 × 50%", "monthly rent ÷ 30 × 50%"],
      ["Ở quá hạn hợp đồng", "Days after end date", "số ngày × giá thuê ÷ 30 × 2", "days × monthly rent ÷ 30 × 2"],
      ["Tiền phạt, khoản còn nợ", "Fines, unpaid amounts", "nếu có", "if any"]];
  }
  var BT = [[{"vi": "Kết cấu căn hộ: tường, trần, sàn, mái, cửa", "en": "Structure: walls, ceiling, floor, roof, doors"}, {"vi": "Hư hỏng do va đập, khoan, đục, dán, đóng đinh, sơn vẽ; ổ khóa hỏng do mất chìa, cạy phá", "en": "Damage from impact, drilling, chiselling, sticking, nailing, painting; locks damaged by lost keys or forcing"}], [{"vi": "Hệ thống điện, nước âm tường", "en": "Concealed electrical and water systems"}, {"vi": "Chập, cháy do dùng thiết bị quá tải, tự ý đấu nối thêm hoặc sửa chữa hệ thống điện nước", "en": "Short circuits or fire from overloading, unauthorised connections or repairs"}], [{"vi": "Thiết bị điện, điện tử: máy lạnh, tủ lạnh, máy giặt, ti vi, bếp từ, bình nóng lạnh, lò vi sóng…", "en": "Electrical appliances: air conditioner, fridge, washing machine, TV, induction cooker, water heater, microwave…"}, {"vi": "Hỏng do sử dụng sai hướng dẫn, va đập, vào nước, để vật lạ vào máy giặt; rơi vỡ remote; sử dụng quá tải", "en": "Damage from misuse, impact, water, foreign objects in the washing machine; dropped/broken remotes; overloading"}], [{"vi": "Thiết bị vệ sinh: bồn cầu, lavabo, vòi sen, vòi xịt, ống thoát nước", "en": "Sanitary fittings: toilet, washbasin, shower, spray, drains"}, {"vi": "Tắc nghẽn, nứt vỡ, dùng sai quy cách", "en": "Blockages, cracks or breakage, improper use"}], [{"vi": "Nội thất: giường, nệm, tủ, sofa, bàn ghế, rèm, chăn ga gối", "en": "Furniture: bed, mattress, wardrobe, sofa, tables, chairs, curtains, bedding"}, {"vi": "Rách, gãy, ố bẩn, cháy tàn thuốc, ẩm mốc do để ướt, bẩn không giặt sạch được", "en": "Tears, breakage, stains, cigarette burns, mould from wetness, dirt that cannot be washed out"}], [{"vi": "Vệ sinh điều hòa, máy giặt, tủ lạnh, sàn nhà, ga giường và rèm", "en": "Cleaning of air conditioner, washing machine, fridge, floor, bedding and curtains"}, {"vi": "Bên B chịu trách nhiệm kể từ ngày ký hợp đồng; khi check-out chịu phí vệ sinh theo bảng giá tại Phụ lục 04", "en": "Party B is responsible from signing; at check-out Party B pays the cleaning fees in Appendix 04"}], [{"vi": "Công tác nhỏ: thay pin khóa cửa phòng, thay bóng đèn", "en": "Minor works: door-lock batteries, light bulbs"}, {"vi": "Bên B chịu trách nhiệm thay thế nếu hỏng sau 1 tháng kể từ ngày ký hợp đồng", "en": "Party B replaces if failing after 1 month from signing"}]];
  function baoTri() { var H = root.LUX_HD && root.LUX_HD.pl03; return H && H.rows ? H.rows.map(function (r) { return [r[0], r[2]]; }) : BT; }
  // Ngôn ngữ thứ 2: song = true/'en' → Anh, 'ru' (hoặc d.LANG2 = 'ru') → Nga (từ điển LUX_RU)
  function mkT(d, song) { var ru = song === "ru" || (song && d.LANG2 === "ru"), R = root.LUX_RU || {};
    return { T: function (s) { return ru && s ? (R[s] || s) : s; }, E: function (o) { return ru ? (o.ru || R[o.en] || o.en) : o.en; } }; }
  // ---- nội dung pdfmake (bắt đầu trang mới) ----
  function content(d, song) {
    var L = lich(d); if (!L) return [];
    var TT = mkT(d, song), T = TT.T, E = TT.E;
    var S = !!song, fs = S ? 9.5 : 10, fe = S ? 8.5 : 9, maCH = (d.CAN_HO && d.MA_TOA) ? d.CAN_HO + "-" + d.MA_TOA : (d.CAN_HO || "");
    function lb(v, e) { return S ? v + " / " + e : v; }
    function th(v, e, o) { return Object.assign({ stack: S ? [v, { text: e, italics: true, bold: false, fontSize: fe - 0.5 }] : [v], bold: true, color: "#fff", fillColor: "#0e7ba8", fontSize: fs }, o || {}); }
    function td(v, e, o) { return Object.assign({ stack: S && e ? [v, { text: e, italics: true, color: "#555", fontSize: fe }] : [v], fontSize: fs }, o || {}); }
    var LAY = { hLineWidth: function () { return 0.5; }, vLineWidth: function () { return 0.5; }, hLineColor: function () { return "#9fb4bb"; }, vLineColor: function () { return "#9fb4bb"; }, paddingTop: function () { return 3; }, paddingBottom: function () { return 3; } };
    var C = [];
    C.push({ text: [{ text: "LUXHOME", color: "#c9962b", bold: true, characterSpacing: 1.5 }, { text: "  ·  " + lb("LỊCH THANH TOÁN", T("PAYMENT SCHEDULE")), bold: true }], fontSize: 14, margin: [0, 0, 0, 4] });
    C.push({ text: [lb("Khách", T("Tenant")) + ": ", { text: String(d.B_TEN || "").toUpperCase(), bold: true }, "     " + lb("Căn hộ", T("Apt")) + ": ", { text: maCH, bold: true },
      "     " + lb("Giá thuê", T("Rent")) + ": ", { text: fmt(L.gt) + " đ", bold: true }], fontSize: fs });
    C.push({ text: [lb("Thời hạn", T("Term")) + ": ", { text: dm(L.ci) + " → " + dm(L.kt) + (L.n ? " (" + L.n + (S ? " tháng / " + T("months") : " tháng") + (L.extra ? " " + L.extra + (S ? " ngày / " + T("days") : " ngày") : "") + ")" : ""), bold: true }], fontSize: fs, margin: [0, 1, 0, 6] });
    var body = [[th("Đợt", T("No.")), th("Ngày thanh toán", T("Due date")), th("Kỳ thuê", T("Rental period")), th("Tiền thuê (đ)", T("Rent (VND)"), { alignment: "right" }), th("Cộng thêm", T("Plus"))]];
    L.rows.forEach(function (r) {
      var f = r.k === 1 ? "#fff8e8" : null, ghi = r.full ? ["trọn tháng", T("full month")] : r.bu ? ["phần còn lại của tháng thuê", T("rest of the rental month")] : [r.n + " ngày", r.n + " " + T("days")];
      body.push([
        { stack: [{ text: String(r.k), bold: true }, r.k === 1 ? { text: S ? "ký HĐ / " + T("signing") : "ký HĐ", fontSize: fe, color: "#555" } : r.k === L.rows.length ? { text: S ? "cuối / " + T("last") : "cuối", fontSize: fe, color: "#555" } : ""], fontSize: fs, fillColor: f },
        td({ text: dm(r.due), bold: true }, "", { fillColor: f }),
        { stack: [dm(r.s) + " – " + dm(r.e), { text: lb(ghi[0], ghi[1]), italics: true, color: "#555", fontSize: fe }], fontSize: fs, fillColor: f },
        { text: fmt(r.tien), bold: true, alignment: "right", fontSize: fs, fillColor: f },
        r.k === 1 ? { stack: [lb("Tiền cọc", T("Deposit")) + ": " + fmt(L.coc), { text: lb("Tổng đợt 1", T("Total")) + ": " + fmt(r.tien + (+L.coc || 0)), bold: true, color: "#8a5a00" }], fontSize: fs, fillColor: f }
                  : td(lb("Điện nước T" + r.dn, T("utilities of") + " " + r.dn), "")
      ]);
    });
    body.push([{ text: lb("Tổng tiền thuê cả hợp đồng", T("Total rent")) + (L.n && !L.extra ? " = " + L.n + " × " + fmt(L.gt) : ""), colSpan: 3, bold: true, fontSize: fs, fillColor: "#f4f9fa" }, {}, {}, { text: fmt(L.total), bold: true, alignment: "right", fontSize: fs, fillColor: "#f4f9fa" }, { text: "", fillColor: "#f4f9fa" }]);
    C.push({ table: { headerRows: 1, dontBreakRows: true, widths: [40, S ? 66 : 70, "*", 72, S ? 120 : 110], body: body }, layout: LAY });
    var bu = L.rows.length > 1 && L.rows[L.rows.length - 1].bu;
    C.push({ text: "Mỗi đợt thanh toán trong 3 ngày kể từ khi nhận bill (gồm tiền thuê + điện nước tháng trước)." + (bu ? " Đợt 1 và đợt cuối cộng lại đúng 1 tháng tiền thuê." : "") + " Điện nước tháng cuối và các khoản khấu trừ quyết toán khi trả phòng.", fontSize: fe + 0.5, margin: [0, 4, 0, 0] });
    if (S) C.push({ text: T("Pay each bill within 3 days (rent + previous month's utilities).") + (bu ? " " + T("The first and last instalments together equal one month's rent.") : "") + " " + T("Last month's utilities and deductions are settled at check-out."), italics: true, color: "#555", fontSize: fe, margin: [0, 0, 0, 0] });
    // Những điều cần nhớ
    C.push({ text: lb("TÓM TẮT CÁC Ý QUAN TRỌNG CỦA HỢP ĐỒNG ĐÃ KÝ", T("SUMMARY OF KEY TERMS OF THE SIGNED CONTRACT")), bold: true, fontSize: 12, margin: [0, 10, 0, 2] });
    G.forEach(function (g) {
      var hp = g.h.split(" / "), h = (S && hp[1] ? hp[0] + " / " + T(hp[1]) : hp[0]).replace(/^[^A-Za-zÀ-ỹĐđ]+/, "");
      C.push({ text: h, bold: true, color: "#0e7ba8", fontSize: fs + 0.5, margin: [0, 5, 0, 1] });
      C.push({ ul: g.it.map(function (r) { return S ? { stack: [r[0], { text: T(r[1]), italics: true, color: "#555", fontSize: fe }], margin: [0, 0, 0, 1] } : { text: r[0], margin: [0, 0, 0, 1] }; }), fontSize: fs, margin: [4, 0, 0, 0] });
    });
    // Trách nhiệm bảo trì căn hộ của bên B (lấy từ Phụ lục 03 của hợp đồng)
    var bt = [[th("STT", T("No.")), th("Hạng mục", T("Item")), th("Trách nhiệm của bên B", T("Party B's responsibility"))]];
    baoTri().forEach(function (r, i) { bt.push([td(String(i + 1), "", { alignment: "center" }), td(r[0].vi, E(r[0])), td(r[1].vi, E(r[1]))]); });
    C.push({ stack: [{ text: lb("TRÁCH NHIỆM BẢO TRÌ CĂN HỘ CỦA BÊN B", T("PARTY B'S MAINTENANCE RESPONSIBILITIES")), bold: true, fontSize: 12, margin: [0, 10, 0, 1] },
      { text: S ? "Theo Phụ lục 03 của hợp đồng / " + T("Per Appendix 03 of the contract") : "Theo Phụ lục 03 của hợp đồng", italics: true, color: "#555", fontSize: fe, margin: [0, 0, 0, 4] },
      { table: { headerRows: 1, dontBreakRows: true, widths: [26, 150, "*"], body: bt }, layout: LAY }] });
    // Bảng khấu trừ (mẫu, điền khi check-out)
    var kb = [[th("STT", T("No.")), th("Khoản khấu trừ", T("Item")), th("Cách tính", T("Calculation")), th("Số tiền (đ)", T("Amount (VND)"), { alignment: "right" })]];
    khau(d).forEach(function (x, i) { kb.push([td(String(i + 1), ""), td(x[0], T(x[1])), td(x[2], T(x[3])), { text: "", fontSize: fs }]); });
    [[lb("Tổng khấu trừ", T("Total deductions")) + " (A)", "", "#f4f9fa"], [lb("Tiền cọc", T("Deposit")) + " (B)", fmt(L.coc), "#f4f9fa"], [lb("Tiền cọc hoàn lại", T("Deposit refund")) + " (B − A)", "", "#e7f6ec"]].forEach(function (x) {
      kb.push([{ text: x[0], colSpan: 3, bold: true, fontSize: fs, fillColor: x[2] }, {}, {}, { text: x[1], bold: true, alignment: "right", fontSize: fs, fillColor: x[2] }]);
    });
    C.push({ stack: [{ text: lb("BẢNG TÍNH KHẤU TRỪ TIỀN CỌC KHI CHECK-OUT", T("DEPOSIT DEDUCTIONS AT CHECK-OUT")), bold: true, fontSize: 12, margin: [0, 10, 0, 4] },
      { table: { headerRows: 1, dontBreakRows: true, widths: [30, "*", 170, 90], body: kb }, layout: LAY },
      { text: "Đơn giá theo Phụ lục 04 và 05 của hợp đồng. Nếu tổng khấu trừ lớn hơn tiền cọc, bên B trả thêm phần chênh lệch trước khi rời căn hộ.", fontSize: fe + 0.5, margin: [0, 4, 0, 0] },
      S ? { text: T("Prices per Appendices 04 and 05. If deductions exceed the deposit, the tenant pays the difference before leaving."), italics: true, color: "#555", fontSize: fe } : ""], unbreakable: true });
    return [{ stack: C, alignment: "left", pageBreak: "before" }];
  }
  // PDF riêng (chỉ lịch + điều cần nhớ + bảng khấu trừ)
  function build(d, song) {
    var C = content(d, song); if (C.length) { delete C[0].pageBreak; delete C[0].stack[0].pageBreak; }
    return { pageSize: "A4", pageMargins: [34, 28, 34, 32], defaultStyle: { font: "LS", fontSize: 10, lineHeight: 1.05 }, content: C,
      info: { title: "Lịch thanh toán " + ((d.CAN_HO && d.MA_TOA) ? d.CAN_HO + "-" + d.MA_TOA : ""), author: "LUXHOME" },
      footer: function (cur, tot) { return { text: "LUXHOME · " + (song ? "Lịch thanh toán / " + mkT(d, song).T("Payment schedule") : "Lịch thanh toán") + " · " + cur + "/" + tot, fontSize: 8, color: "#777", alignment: "right", margin: [34, 10, 34, 0] }; } };
  }
  // Chữ để dán Zalo / WhatsApp / WeChat
  function text(d, song) {
    var L = lich(d); if (!L) return "";
    var TT = mkT(d, song), T = TT.T, E = TT.E;
    var S = !!song, t = [], maCH = (d.CAN_HO && d.MA_TOA) ? d.CAN_HO + "-" + d.MA_TOA : (d.CAN_HO || "");
    function lb(v, e) { return S ? v + " / " + T(e) : v; }
    t.push("🏠 LUXHOME – " + lb("LỊCH THANH TOÁN", "PAYMENT SCHEDULE"));
    if (d.B_TEN) t.push(lb("Khách", "Tenant") + ": " + String(d.B_TEN).toUpperCase());
    if (maCH) t.push(lb("Căn hộ", "Apt") + ": " + maCH);
    t.push(lb("Thời hạn", "Term") + ": " + dm(L.ci) + " → " + dm(L.kt), lb("Giá thuê", "Rent") + ": " + fmt(L.gt) + " đ/tháng" + (S ? " (" + T("month") + ")" : ""), "");
    L.rows.forEach(function (r) {
      t.push("▪ " + lb("Đợt", "No.") + " " + r.k + " – " + dm(r.due) + (r.k === 1 ? " (" + lb("khi ký HĐ", "at signing") + ")" : ""));
      t.push("   " + dm(r.s) + " – " + dm(r.e) + ": " + fmt(r.tien) + " đ" + (r.k === 1 ? " + " + (S ? "cọc/" + T("deposit") : "cọc") + " " + fmt(L.coc) + " đ = " + fmt(r.tien + (+L.coc || 0)) + " đ" : " + " + (S ? "điện nước/" + T("utilities") : "điện nước") + " T" + r.dn));
    });
    t.push("", lb("Tổng tiền thuê", "Total rent") + ": " + fmt(L.total) + " đ", "⏰ Thanh toán trong 3 ngày kể từ khi nhận bill." + (S ? " / " + T("Pay within 3 days of the bill.") : ""));
    t.push("", "📌 " + lb("TÓM TẮT CÁC Ý QUAN TRỌNG CỦA HỢP ĐỒNG ĐÃ KÝ", "SUMMARY OF KEY TERMS OF THE SIGNED CONTRACT"));
    G.forEach(function (g) { var hp = g.h.split(" / "); t.push("", S && hp[1] ? hp[0] + " / " + T(hp[1]) : hp[0]); g.it.forEach(function (r) { t.push("• " + r[0]); if (S) t.push("  " + T(r[1])); }); });
    t.push("", "🛠 " + lb("TRÁCH NHIỆM BẢO TRÌ CĂN HỘ CỦA BÊN B", "PARTY B'S MAINTENANCE RESPONSIBILITIES"));
    baoTri().forEach(function (r, i) { t.push((i + 1) + ". " + r[0].vi + ": " + r[1].vi); if (S) t.push("   " + E(r[0]) + ": " + E(r[1])); });
    return t.join("\n");
  }
  root.LUX_LICH = { lich: lich, content: content, build: build, text: text, den: den, fmt: fmt };
})(typeof window !== "undefined" ? window : globalThis);
