// ===== LUXHOME · NỘI DUNG HỢP ĐỒNG THUÊ CĂN HỘ (dùng cho mục "Tạo HĐ mới") =====
// Sửa câu chữ hợp đồng ở file này. Mỗi đoạn có 2 bản: vi (tiếng Việt) và en (tiếng Anh, chỉ in khi chọn SONG NGỮ).
// Chỗ điền dữ liệu viết dạng {TÊN_Ô}, ví dụ {CAN_HO}. Danh sách ô: xem LUX_HD_FIELDS ở cuối file.
// Cấu trúc khối: {p:{vi,en}} đoạn văn · {ol:[...]} danh sách số 1,2,3 · {ul:[...]} gạch đầu dòng · {h:{vi,en}} tiêu đề nhỏ
//   phần tử danh sách: {vi,en} hoặc {vi,en,sub:[...]} (danh sách con gạch đầu dòng), {vi,en,note:{vi,en}} (câu in nghiêng bên dưới)
// Chữ đặt giữa **...** sẽ in đậm.
window.LUX_HD = {
  benA: {
    ten: "Nguyễn Văn Chương",
    msKD: "038086014412",
    diaChi: "STH 39.16, đường số 7, khu đô thị Lê Hồng Phong, phường Nam Nha Trang, tỉnh Khánh Hòa",
    dienThoai: "0986.958.979",
    taiKhoan: "8887990378",
    nganHang: "BIDV",
    chuTK: "Hộ kinh doanh Luxhome"
  },

  dieu: [
    { no: 1, vi: "Đối tượng hợp đồng", en: "Object of the contract", body: [
      { p: { vi: "Bên B đồng ý thuê và bên A đồng ý cho thuê căn hộ số **{CAN_HO}** tại tòa nhà: **{TOA_DIACHI}**",
             en: "Party B agrees to rent and Party A agrees to lease apartment No. **{CAN_HO}** at the building: **{TOA_DIACHI}**" } },
      { p: { vi: "Loại căn hộ: {LOAI_VI}", en: "Apartment type: {LOAI_EN}" } }
    ]},

    { no: 2, vi: "Nội dung hợp đồng", en: "Contents of the contract", body: [
      { ol: [
        { vi: "Mục đích thuê: **để ở**.", en: "Purpose of rental: **residential use only**." },
        { vi: "Trang thiết bị nội thất: thể hiện tại Phụ lục 01 của Hợp đồng này.",
          en: "Furniture and equipment: as listed in Appendix 01 of this Contract." },
        { vi: "Đơn giá thuê: thể hiện chi tiết tại Phụ lục 05 của Hợp đồng. Tiền thuê căn hộ không bao gồm tiền điện nước, không bao gồm các loại tiền khác.",
          en: "Rental price: as detailed in Appendix 05 of this Contract. The rent does not include electricity, water or any other charges." },
        { vi: "Tiền đặt cọc: là tiền để đảm bảo việc thực hiện hợp đồng của bên B. Ngay khi ký hợp đồng này bên B sẽ chuyển cho bên A số tiền đặt cọc thể hiện tại dòng số 3 Phụ lục 05 của Hợp đồng. Tiền đặt cọc không được tính lãi. Bên A hoàn trả tiền đặt cọc (sau khi khấu trừ theo Điều 7) trong vòng 03 ngày làm việc kể từ ngày bên B bàn giao lại căn hộ và hai bên xác nhận thanh lý, bằng chuyển khoản vào tài khoản do bên B chỉ định hoặc bằng tiền mặt. Nếu tổng số tiền phải khấu trừ lớn hơn tiền đặt cọc, bên B phải thanh toán phần chênh lệch trước khi rời căn hộ.",
          en: "Deposit: the amount securing Party B's performance of this Contract. Upon signing, Party B shall transfer to Party A the deposit stated in line 3 of Appendix 05. The deposit bears no interest. Party A shall refund the deposit (after deductions under Article 7) within 03 working days from the date Party B hands back the apartment and both parties confirm the settlement, by bank transfer to the account designated by Party B or in cash. If the total deductions exceed the deposit, Party B shall pay the difference before leaving the apartment." },
        { vi: "Số người ở: căn hộ chỉ được sử dụng cho đúng số người đăng ký tại dòng số 4 Phụ lục 05. Việc tăng số người ở (kể cả người thân, bạn bè ở qua đêm) phải được bên A đồng ý trước và bên B phải gửi giấy tờ tùy thân để bên A khai báo lưu trú. Tiền nước và phí dịch vụ được tính theo số người ở thực tế.",
          en: "Number of occupants: the apartment may only be used by the number of persons registered in line 4 of Appendix 05. Any additional occupant (including relatives or friends staying overnight) requires Party A's prior consent, and Party B must provide their identity documents for residence registration. Water and service fees are charged according to the actual number of occupants." }
      ]}
    ]},

    { no: 3, vi: "Thanh toán tiền thuê căn hộ", en: "Payment of rent", body: [
      { h: { vi: "A. Đơn giá và hình thức thanh toán", en: "A. Prices and method of payment" } },
      { ul: [
        { vi: "Đơn giá thuê căn hộ và đơn giá các tiện ích khác thể hiện tại Phụ lục 05 của Hợp đồng này.",
          en: "The rental price and the prices of other utilities are set out in Appendix 05 of this Contract." },
        { vi: "Tiền thuê căn hộ được thanh toán bằng tiền mặt hoặc chuyển khoản bằng Việt Nam Đồng vào tài khoản của bên A số **{A_TK}** tại ngân hàng **{A_NH}**, chủ tài khoản là **{A_CHUTK}**.",
          en: "Rent shall be paid in Vietnamese Dong, in cash or by bank transfer to Party A's account No. **{A_TK}** at **{A_NH}** bank, account holder **{A_CHUTK}**." }
      ]},
      { h: { vi: "B. Các đợt thanh toán của hợp đồng", en: "B. Payment instalments" } },
      { p: { vi: "Tiền thuê căn hộ và các tiền tiện ích khác được chia làm nhiều đợt thanh toán trong thời gian hợp đồng.",
             en: "Rent and other utility charges are paid in several instalments during the term of the Contract." } },
      { ul: [
        { vi: "**Đợt thanh toán số 1:** ngay khi ký hợp đồng này, bên B thanh toán tiền thuê căn hộ đợt 1 tính từ ngày check-in đến ngày cuối cùng của tháng check-in (trừ khi có thỏa thuận khác) cộng với tiền đặt cọc thể hiện tại dòng số 3 Phụ lục 05. Tổng số tiền cần thanh toán thể hiện tại Phụ lục 06 của Hợp đồng này.",
          en: "**Instalment 1:** upon signing this Contract, Party B pays the first rent instalment from the check-in date to the last day of the check-in month (unless otherwise agreed) plus the deposit stated in line 3 of Appendix 05. The total amount payable is shown in Appendix 06 of this Contract." },
        { vi: "**Đợt thanh toán thứ 2 trở đi:** gồm tiền thuê căn hộ của tháng kế tiếp tính từ ngày đến hạn thanh toán, cộng tiền điện nước và các tiện ích khác của tháng trước.",
          en: "**Instalment 2 onwards:** the rent for the following month from the payment due date, plus electricity, water and other utility charges of the previous month." },
        { vi: "**Đợt thanh toán cuối cùng:** tính từ ngày đến hạn thanh toán cuối cùng của hợp đồng tới ngày kết thúc hợp đồng.",
          en: "**Final instalment:** from the last payment due date of the Contract to the end date of the Contract." },
        { vi: "**Ngày đến hạn thanh toán của các đợt:** là ngày thanh toán tiền thuê căn hộ của tháng kế tiếp cộng với tiền điện nước và các tiện ích khác của tháng trước, thể hiện tại dòng số 7 Phụ lục 05. Ngày thanh toán hàng tháng là ngày 01 (trừ khi có thỏa thuận khác).",
          en: "**Payment due date:** the date on which the next month's rent plus the previous month's electricity, water and other utility charges is payable, as stated in line 7 of Appendix 05. The monthly payment date is the 1st of each month (unless otherwise agreed)." }
      ]},
      { h: { vi: "C. Thời hạn thanh toán của từng đợt", en: "C. Payment deadlines" } },
      { ol: [
        { vi: "Bên B thanh toán hóa đơn từng đợt trong vòng 3 ngày kể từ khi bên A gửi bảng đề nghị thanh toán.",
          en: "Party B shall pay each invoice within 3 days from the date Party A sends the payment request." },
        { vi: "Nếu quá 3 ngày kể từ ngày đến hạn thanh toán của từng đợt mà bên B không thanh toán đủ số tiền theo bảng đề nghị thanh toán bên A đã gửi, bên A có quyền hủy hệ thống khóa đã cấp cho căn hộ và ngắt hệ thống điện nước của căn hộ.",
          en: "If, 3 days after the due date of any instalment, Party B has not paid in full the amount in the payment request sent by Party A, Party A has the right to deactivate the lock system issued for the apartment and to cut off the apartment's electricity and water supply." },
        { vi: "Nếu quá 5 ngày kể từ ngày đến hạn thanh toán của từng đợt mà bên B không thanh toán đủ số tiền theo bảng đề nghị thanh toán bên A đã gửi, bên A có quyền đơn phương chấm dứt hợp đồng, bên B mất toàn bộ tiền đặt cọc, đồng thời bên B phải dọn toàn bộ đồ đạc thuộc sở hữu của bên B ra khỏi căn hộ trong vòng 6 giờ kể từ khi bên A thông báo về việc vi phạm nghĩa vụ thanh toán. Trường hợp bên B cố tình không liên lạc hoặc không thu dọn đồ đạc ra khỏi căn hộ thì bên A có quyền chủ động thu dọn đồ đạc của bên B ra khỏi tòa nhà; mọi mất mát xảy ra (nếu có) bên B hoàn toàn chịu trách nhiệm và không khiếu nại.",
          en: "If, 5 days after the due date of any instalment, Party B has not paid in full the amount in the payment request sent by Party A, Party A has the right to unilaterally terminate the Contract, Party B forfeits the entire deposit and must remove all of Party B's belongings from the apartment within 6 hours of Party A's notice of the payment breach. If Party B deliberately fails to respond or to remove the belongings, Party A may remove them from the building itself; Party B bears full responsibility for any loss and waives any claim." },
        { vi: "Khi thu dọn đồ đạc của bên B theo khoản 3 nêu trên, bên A sẽ quay video, lập danh sách đồ đạc (có người làm chứng) và lưu giữ trong 07 ngày. Quá thời hạn này mà bên B không đến nhận lại và thanh toán các khoản còn nợ thì bên A được toàn quyền xử lý số đồ đạc đó và bên B cam kết không khiếu nại. Chi phí thu dọn, lưu giữ do bên B chịu.",
          en: "When removing Party B's belongings under clause 3 above, Party A will record a video, make an inventory (with a witness) and store the items for 07 days. If Party B does not collect them and settle the outstanding amounts within that period, Party A may dispose of them at its discretion and Party B waives any claim. Removal and storage costs are borne by Party B." },
        { vi: "Mọi khoản tiền bên B thanh toán sẽ được trừ lần lượt vào: tiền phạt và tiền bồi thường (nếu có); tiền điện, nước và phí dịch vụ; sau cùng là tiền thuê căn hộ.",
          en: "All payments made by Party B are applied in the following order: penalties and compensation (if any); electricity, water and service fees; and finally rent." }
      ]}
    ]},

    { no: 4, vi: "Nghĩa vụ của hai bên", en: "Obligations of the parties", body: [
      { h: { vi: "A. Nghĩa vụ của bên A", en: "A. Obligations of Party A" } },
      { ol: [
        { vi: "Bảo đảm cho bên B quyền sử dụng riêng biệt căn hộ trong suốt thời gian thuê.",
          en: "Guarantee Party B's exclusive use of the apartment throughout the rental term." },
        { vi: "Chịu trách nhiệm bảo hành, sửa chữa căn hộ và trang thiết bị trong suốt thời hạn thuê theo phân định tại Phụ lục 03 của Hợp đồng này.",
          en: "Be responsible for warranty and repair of the apartment and its equipment throughout the term, as allocated in Appendix 03 of this Contract." },
        { vi: "Đối với khách thuê là người nước ngoài, bên A có trách nhiệm khai báo tạm trú trên cổng thông tin lưu trú tại tỉnh Khánh Hòa.",
          en: "For foreign tenants, Party A is responsible for declaring temporary residence on the accommodation portal of Khanh Hoa province." },
        { vi: "Đối với khách thuê là người Việt Nam, bên A có trách nhiệm cung cấp các loại giấy tờ cần thiết để bên B khai báo, đăng ký tạm trú theo quy định (căn cứ Điều 27 Luật Cư trú).",
          en: "For Vietnamese tenants, Party A shall provide the documents Party B needs to declare and register temporary residence as required by law (Article 27 of the Law on Residence)." },
        { vi: "Bàn giao căn hộ cho bên B đúng ngày nhận phòng, kèm trang thiết bị theo Phụ lục 01, chìa khóa và thẻ từ.",
          en: "Hand over the apartment to Party B on the move-in date, together with the equipment in Appendix 01, keys and key cards." },
        { vi: "Tiếp nhận yêu cầu sửa chữa qua các kênh tại Điều 9 và bố trí kiểm tra trong vòng 24 giờ đối với sự cố khẩn cấp (mất điện, mất nước, rò rỉ nước, hỏng khóa cửa) và trong vòng 72 giờ đối với các hỏng hóc khác (không tính thời gian chờ linh kiện thay thế).",
          en: "Receive repair requests through the channels in Article 9 and arrange an inspection within 24 hours for emergencies (power cut, water cut, water leak, broken door lock) and within 72 hours for other faults (excluding time waiting for spare parts)." },
        { vi: "Thông báo trước cho bên B khi có lịch cắt điện, nước của nhà cung cấp hoặc lịch bảo trì tòa nhà (nếu bên A được biết trước).",
          en: "Notify Party B in advance of scheduled power or water cuts by the supplier or building maintenance (if known to Party A in advance)." }
      ]},
      { h: { vi: "B. Nghĩa vụ của bên B", en: "B. Obligations of Party B" } },
      { ol: [
        { vi: "Thanh toán tiền thuê đúng theo hợp đồng.", en: "Pay the rent as set out in the Contract." },
        { vi: "Sử dụng căn hộ đúng mục đích thuê và phạm vi sử dụng của căn hộ thuê. Bên B không cải tạo căn hộ, chịu trách nhiệm bảo quản trang thiết bị và chịu trách nhiệm nếu xảy ra mất mát, hỏng hóc trong thời hạn hợp đồng.",
          en: "Use the apartment only for the agreed purpose and within its scope of use. Party B shall not renovate the apartment, shall take care of the equipment and is responsible for any loss or damage during the term." },
        { vi: "Không được chuyển nhượng hợp đồng thuê nếu chưa có sự đồng ý của bên A bằng văn bản.",
          en: "Not transfer this lease without Party A's written consent." },
        { vi: "Tuân thủ nội quy tòa nhà thể hiện tại Phụ lục 02 của Hợp đồng này. Nếu vi phạm, bên B sẽ nộp phạt hoặc bên A sẽ khấu trừ vào tiền đặt cọc.",
          en: "Comply with the building rules in Appendix 02 of this Contract. In case of violation, Party B shall pay the fine or Party A will deduct it from the deposit." },
        { vi: "Tự dọn dẹp vệ sinh căn hộ, tự bảo quản đồ đạc cá nhân trong suốt thời gian thuê. Mọi trường hợp mất mát bên B hoàn toàn chịu trách nhiệm và không khiếu nại bên A, nhưng bên A sẽ phối hợp cùng bên B trình báo cơ quan công an nếu có dấu hiệu bị trộm.",
          en: "Clean the apartment and look after personal belongings throughout the term. Party B bears full responsibility for any loss and makes no claim against Party A, but Party A will assist Party B in reporting to the police if there are signs of theft." },
        { vi: "Đồng ý cho bên A vào căn hộ tối đa 2 lần mỗi tháng để kiểm tra công tác vệ sinh, phòng cháy chữa cháy, tạm trú tạm vắng; bên A thông báo trước khi kiểm tra. Bên B đồng ý cho bên A vào căn hộ mà không cần báo trước khi xảy ra sự cố nghiêm trọng của tòa nhà như tràn nước, nguy cơ cháy, các nguy cơ mất an toàn khác hoặc theo yêu cầu của chính quyền.",
          en: "Allow Party A to enter the apartment up to 2 times per month to inspect cleanliness, fire safety and residence registration, with prior notice. Party B agrees that Party A may enter without notice in case of a serious building incident such as flooding, fire risk, other safety hazards or at the request of the authorities." },
        { vi: "Khi bên B thông báo trả lại căn hộ, đồng nghĩa bên B cam kết đã dọn xong mọi đồ dùng thuộc sở hữu của mình và không khiếu nại nếu còn sót lại đồ đạc. Những đồ vật còn lại tại căn hộ được xem là rác thải vô giá trị và bên A có quyền vứt bỏ.",
          en: "When Party B gives notice of returning the apartment, Party B confirms that all of its belongings have been removed and waives any claim for items left behind. Any items remaining in the apartment are deemed worthless waste and may be discarded by Party A." },
        { vi: "Tuân thủ và chịu mọi mức phạt về luật cư trú đối với người Việt Nam hoặc người nước ngoài áp dụng với bên B.",
          en: "Comply with, and bear any penalty under, the residence laws applicable to Party B as a Vietnamese citizen or a foreigner." },
        { vi: "Cung cấp đầy đủ, trung thực giấy tờ tùy thân (hộ chiếu, thị thực/thẻ tạm trú đối với người nước ngoài; căn cước/CCCD đối với người Việt Nam) của bên B và tất cả người ở cùng ngay khi ký hợp đồng; gửi cho bên A bản mới trong vòng 03 ngày kể từ khi gia hạn hoặc thay đổi giấy tờ.",
          en: "Provide complete and accurate identity documents (passport and visa/temporary residence card for foreigners; ID card for Vietnamese citizens) for Party B and all co-occupants upon signing; send Party A the new version within 03 days of any renewal or change." },
        { vi: "Không tự ý thay ổ khóa, làm thêm chìa khóa/thẻ từ, khoan, đục, dán, sơn tường, đóng đinh hoặc thay đổi kết cấu, hệ thống điện nước của căn hộ khi chưa có sự đồng ý bằng văn bản của bên A.",
          en: "Not change locks, copy keys/key cards, drill, chisel, stick, paint or nail walls, or alter the structure or electrical and water systems of the apartment without Party A's written consent." },
        { vi: "Không cho thuê lại, cho mượn căn hộ; không sử dụng căn hộ để kinh doanh, làm văn phòng, cho thuê ngắn ngày (homestay, Airbnb…) hoặc đăng ký làm địa chỉ doanh nghiệp.",
          en: "Not sublet or lend the apartment; not use it for business, as an office, for short-term rental (homestay, Airbnb…) or as a registered business address." },
        { vi: "Tắt các thiết bị điện, khóa vòi nước, đóng cửa sổ và khóa cửa khi ra khỏi căn hộ; không sạc xe điện, không sử dụng bếp than, bếp gas, không đốt vàng mã, nến, hương trong căn hộ và hành lang.",
          en: "Switch off electrical appliances, turn off taps, close windows and lock the door when leaving; do not charge electric vehicles, use charcoal or gas stoves, or burn votive paper, candles or incense in the apartment or corridors." },
        { vi: "Thông báo cho bên A khi vắng mặt khỏi căn hộ từ 07 ngày liên tục trở lên. Nếu bên B vắng mặt, không liên lạc được quá 07 ngày và đang có khoản thanh toán quá hạn thì được xem là bên B đã từ bỏ căn hộ; bên A được áp dụng khoản 3 và khoản 4 mục C Điều 3.",
          en: "Inform Party A of any absence of 07 consecutive days or more. If Party B is absent and unreachable for more than 07 days while a payment is overdue, Party B is deemed to have abandoned the apartment and Party A may apply clauses 3 and 4 of section C, Article 3." },
        { vi: "Chịu trách nhiệm về hành vi của người ở cùng và khách đến thăm; mọi vi phạm của những người này được xem là vi phạm của bên B.",
          en: "Be responsible for the conduct of co-occupants and visitors; any violation by them is deemed a violation by Party B." }
      ]}
    ]},

    { no: 5, vi: "Kết thúc hợp đồng", en: "Termination of the contract", body: [
      { p: { vi: "Hợp đồng này kết thúc trong các trường hợp sau:", en: "This Contract terminates in the following cases:" } },
      { ul: [
        { vi: "Hết hạn hợp đồng.", en: "The Contract expires." },
        { vi: "Do thỏa thuận của hai bên.", en: "By mutual agreement of the parties." },
        { vi: "Do một bên vi phạm các điều khoản được quy định tại hợp đồng.", en: "A party breaches the terms of the Contract." },
        { vi: "Căn hộ bị thu hồi, giải tỏa, phá dỡ hoặc tòa nhà bị tạm dừng hoạt động theo quyết định của cơ quan nhà nước có thẩm quyền.",
          en: "The apartment is recovered, cleared or demolished, or the building is suspended by decision of a competent authority." },
        { vi: "Do sự kiện bất khả kháng theo Điều 8.", en: "Force majeure under Article 8." }
      ]}
    ]},

    { no: 6, vi: "Đơn phương chấm dứt hợp đồng trước thời hạn", en: "Early unilateral termination", body: [
      { ol: [
        { vi: "Nếu bên B muốn đơn phương chấm dứt hợp đồng trước thời hạn mà không có vi phạm từ bên A thì phải thông báo cho bên A tối thiểu trước 1 ngày. Bên B phải thanh toán tất cả chi phí điện nước, phí dịch vụ và các chi phí thuộc trách nhiệm của bên B trước khi rời khỏi căn hộ.",
          en: "If Party B wishes to terminate the Contract early without any breach by Party A, Party B must notify Party A at least 1 day in advance and pay all electricity, water, service fees and other costs for which Party B is responsible before leaving the apartment.",
          note: { vi: "Trong trường hợp này, bên A không phải hoàn trả tiền thuê căn hộ mà bên B đã thanh toán nhưng chưa sử dụng, và bên B đền bù việc phá vỡ hợp đồng bằng tiền đặt cọc cho bên A.",
                  en: "In this case, Party A is not required to refund rent paid but unused, and Party B compensates Party A for the breach of contract with the deposit." } },
        { vi: "Nếu bên A đơn phương chấm dứt hợp đồng trước thời hạn mà không phải do vi phạm của bên B thì bên A hoàn trả tiền đặt cọc và tiền thuê căn hộ bên B đã thanh toán nhưng chưa sử dụng, đồng thời đền bù cho bên B như sau:",
          en: "If Party A terminates the Contract early without any breach by Party B, Party A shall refund the deposit and the rent paid but unused, and compensate Party B as follows:",
          sub: [
            { vi: "Trong vòng 72 giờ kể từ khi bên A phát hành thông báo đơn phương chấm dứt hợp đồng, bên B phải bàn giao lại căn hộ. Số tiền đền bù bằng số tiền đặt cọc của bên B.",
              en: "Party B must hand back the apartment within 72 hours of Party A's termination notice. The compensation equals Party B's deposit." },
            { vi: "Sau 72 giờ kể từ khi bên A phát hành thông báo mà bên B không bàn giao lại căn hộ thì bên A không có trách nhiệm đền bù, đồng thời bên A thu hồi căn hộ và khai thác cho thuê.",
              en: "If Party B does not hand back the apartment within 72 hours of the notice, Party A owes no compensation and will recover the apartment and lease it out." }
          ] },
        { vi: "Bên B được quyền đơn phương chấm dứt hợp đồng và bên A phải hoàn trả tiền cọc và tiền thuê chưa sử dụng (sau khi trừ các chi phí bên B đã sử dụng), bên A không phải đền bù bất kỳ chi phí nào khác, nếu căn hộ xảy ra sự cố tới mức không thể sử dụng được: mất nguồn điện hoặc nguồn nước trong 5 ngày liên tiếp; tòa nhà bị tạm dừng hoạt động theo yêu cầu của cơ quan chức năng; căn hộ không đạt tiêu chuẩn phòng cháy chữa cháy hiện hành; căn hộ thuộc diện giải tỏa hoặc bị phá dỡ theo quy định của pháp luật. Những trường hợp không thuộc nội dung trên không được áp dụng khoản này.",
          en: "Party B may terminate the Contract, and Party A shall refund the deposit and unused rent (after deducting costs incurred by Party B) without any further compensation, if the apartment becomes unusable: loss of electricity or water for 5 consecutive days; suspension of the building by the authorities; failure to meet current fire-safety standards; or clearance or demolition of the apartment under the law. Cases outside the above do not qualify under this clause." }
      ]}
    ]},

    { no: 7, vi: "Thủ tục thanh lý hợp đồng", en: "Settlement procedure", body: [
      { p: { vi: "Hai bên thanh lý hợp đồng, bên A hoàn trả lại tiền cọc (nếu bên B không vi phạm các điều khoản phá hợp đồng) sau khi khấu trừ các chi phí sau (đơn giá khấu trừ thể hiện tại Phụ lục 04 của Hợp đồng này):",
             en: "Upon settlement, Party A refunds the deposit (if Party B has not breached the contract) after deducting the following (deduction prices in Appendix 04 of this Contract):" } },
      { ol: [
        { vi: "Tiền điện, nước, các khoản khấu trừ, các khoản phạt (nếu có) quy định tại hợp đồng.",
          en: "Electricity and water charges, deductions and penalties (if any) under the Contract." },
        { vi: "Giá trị đền bù nội thất, thiết bị mà bên B làm mất mát, hư hỏng. Nếu bên B không đồng ý mức đền bù thì bên B có quyền mua ngoài thị trường và hoàn trả cho bên A đúng chủng loại và giá trị.",
          en: "Compensation for furniture and equipment lost or damaged by Party B. If Party B disagrees with the amount, Party B may buy a replacement of the same type and value on the market and return it to Party A." },
        { vi: "Chi phí sửa chữa hỏng hóc căn hộ, chi phí những ngày sửa chữa khiến bên A không thể khai thác cho thuê.",
          en: "Repair costs for the apartment and the loss of rent for the days the apartment cannot be let during repairs." },
        { vi: "Thủ tục trả căn hộ: bên B hẹn giờ trả căn hộ với bên A trong khung 8 giờ – 14 giờ ngày kết thúc hợp đồng (dòng số 6 Phụ lục 05). Hai bên cùng kiểm tra căn hộ, đối chiếu Phụ lục 01, chốt chỉ số điện, chụp ảnh/quay video và xác nhận thanh lý (bằng biên bản hoặc tin nhắn).",
          en: "Check-out: Party B arranges a check-out time with Party A between 8:00 and 14:00 on the contract end date (line 6 of Appendix 05). Both parties inspect the apartment against Appendix 01, record the electricity meter, take photos/videos and confirm the settlement (by minutes or message)." },
        { vi: "Nếu bên B không có mặt vào thời điểm kiểm tra đã hẹn, kết quả kiểm tra cùng ảnh và video do bên A lập được dùng làm căn cứ thanh lý hợp đồng.",
          en: "If Party B is absent at the agreed inspection time, the inspection results, photos and videos made by Party A are used as the basis for settlement." }
      ]}
    ]},

    { no: 8, vi: "Bất khả kháng", en: "Force majeure", body: [
      { ol: [
        { vi: "Sự kiện bất khả kháng là sự kiện xảy ra một cách khách quan, không thể lường trước và không thể khắc phục được dù đã áp dụng mọi biện pháp cần thiết (thiên tai, bão lũ, hỏa hoạn không do lỗi của các bên, dịch bệnh, chiến tranh, quyết định của cơ quan nhà nước…), nhà nước ngắt điện nước để bảo trì hoặc xảy ra sự cố hệ thống.",
          en: "A force majeure event is an event that occurs objectively, cannot be foreseen and cannot be overcome despite all necessary measures (natural disasters, storms, floods, fire not caused by either party, epidemics, war, decisions of state authorities…), including power or water cuts by the state for maintenance or system failures." },
        { vi: "Nếu căn hộ không thể sử dụng quá 15 ngày liên tục do bất khả kháng, mỗi bên có quyền chấm dứt hợp đồng; bên A hoàn trả tiền đặt cọc và tiền thuê đã trả cho thời gian chưa sử dụng, sau khi trừ các khoản bên B còn nợ. Bất khả kháng không miễn nghĩa vụ thanh toán các khoản đã phát sinh trước đó; không bên nào phải đền bù cho bên còn lại.",
          en: "If the apartment cannot be used for more than 15 consecutive days due to force majeure, either party may terminate the Contract; Party A refunds the deposit and the rent paid for the unused period, less any amounts owed by Party B. Force majeure does not release obligations to pay amounts already incurred; neither party owes compensation to the other." }
      ]}
    ]},

    { no: 9, vi: "Thông báo và liên lạc", en: "Notices", body: [
      { ol: [
        { vi: "Mọi thông báo, bảng đề nghị thanh toán và xác nhận giữa hai bên được gửi qua số điện thoại hoặc tài khoản Zalo, WhatsApp, WeChat, Telegram… đã ghi tại phần thông tin các bên của hợp đồng này. Thông báo được xem là đã nhận khi đã gửi thành công đến số điện thoại/tài khoản đó, kể cả khi bên nhận chưa đọc.",
          en: "All notices, payment requests and confirmations between the parties are sent via the phone number or Zalo, WhatsApp, WeChat, Telegram… account stated in the parties' details of this Contract. A notice is deemed received once successfully delivered to that number/account, even if unread." },
        { vi: "Bên nào thay đổi số điện thoại hoặc tài khoản liên lạc phải báo cho bên kia trong vòng 24 giờ; nếu không báo, thông báo gửi đến thông tin cũ vẫn có giá trị.",
          en: "A party that changes its phone number or contact account must inform the other within 24 hours; otherwise notices sent to the old details remain valid." },
        { vi: "Tin nhắn, hình ảnh, video, ghi âm trao đổi giữa hai bên được dùng làm chứng cứ khi có tranh chấp.",
          en: "Messages, photos, videos and recordings exchanged between the parties may be used as evidence in a dispute." }
      ]}
    ]},

    { no: 10, vi: "Điều khoản chung", en: "General provisions", body: [
      { ol: [
        { vi: "Ngoài các điều khoản trong hợp đồng này, hai bên có thể trao đổi và thống nhất các điều khoản bổ sung, xác nhận bằng các công cụ liên lạc như tin nhắn, Zalo, Viber, WeChat, WhatsApp, Telegram… Các điều khoản này được xem là phụ lục hợp đồng và là một phần không thể tách rời của hợp đồng chính.",
          en: "In addition to these terms, the parties may agree on supplementary terms confirmed via messaging tools such as SMS, Zalo, Viber, WeChat, WhatsApp, Telegram… Such terms are deemed appendices and form an integral part of this Contract." },
        { vi: "Hợp đồng này có 10 Điều và 06 phụ lục (các phụ lục là phần không thể tách rời của hợp đồng), được lập thành một (01) bản. Bên A giữ bản gốc, chụp ảnh và hai bên xác nhận sao y bản gốc qua các phần mềm liên lạc như Zalo, WhatsApp, WeChat.",
          en: "This Contract consists of 10 Articles and 06 Appendices (which form an integral part of it) and is made in one (01) original. Party A keeps the original and sends a photo; both parties confirm it as a true copy via messaging apps such as Zalo, WhatsApp, WeChat." },
        { vi: "Bên B xác nhận đã đọc, được giải thích và hiểu rõ toàn bộ nội dung hợp đồng cùng các phụ lục, và tự nguyện ký kết.",
          en: "Party B confirms having read, been explained and fully understood the Contract and its appendices, and signs it voluntarily." },
        { vi: "Hai bên đồng ý giao kết hợp đồng này bằng chữ ký điện tử (ký trên thiết bị của bên A hoặc ký qua đường link do bên A gửi). Chữ ký điện tử có giá trị như chữ ký tay; bản hợp đồng điện tử đã ký được lưu trữ là bản gốc của hợp đồng.",
          en: "The parties agree to enter into this Contract by electronic signature (signed on Party A's device or via a link sent by Party A). Electronic signatures have the same effect as handwritten signatures; the signed electronic contract as stored is the original of this Contract." },
        { vi: "Hợp đồng được lập bằng tiếng Việt và tiếng Anh. Nếu có sự khác biệt, nội dung tiếng Việt được ưu tiên áp dụng.",
          en: "This Contract is made in Vietnamese and English. In case of any discrepancy, the Vietnamese version prevails.", onlySong: true }
      ]}
    ]}
  ],

  // ===== PHỤ LỤC (thứ tự in đúng như dưới đây) =====
  pl01: { vi: "BẢNG THỐNG KÊ TRANG THIẾT BỊ BÊN B NHẬN CỦA BÊN A", en: "LIST OF EQUIPMENT RECEIVED BY PARTY B",
    items: [
      ["Ti vi + remote", "Television and remote", "bộ"], ["Tủ lạnh", "Fridge", "cái"], ["Điều hòa + remote", "Air conditioner and remote", "bộ"],
      ["Hệ thống cửa", "Doors system", "hệ"], ["Hệ thống rèm", "Curtain system", "hệ"], ["Giường", "Bed", "cái"], ["Nệm", "Mattress", "cái"],
      ["Ga + 2 gối + 1 chăn", "Bed sheet + 2 pillows + 1 blanket", "cái"], ["Bếp từ", "Induction cooker", "cái"], ["Vòi sen", "Shower", "cái"],
      ["Bồn cầu + vòi xịt", "Toilet and spray", "cái"], ["Lavabo", "Washbasin", "cái"], ["Gương", "Mirror", "cái"], ["Ấm đun", "Kettle", "cái"],
      ["Nồi cơm điện", "Rice cooker", "cái"], ["Nồi đun", "Cooking pot", "cái"], ["Bàn ăn", "Dining table", "cái"], ["Bàn trang điểm", "Makeup table", "cái"],
      ["Ghế", "Chair", "cái"], ["Quạt", "Fan", "cái"], ["Táp đầu giường", "Bedside table", "cái"], ["Máy giặt", "Washing machine", "cái"],
      ["Thẻ từ", "Key card", "cái"], ["Chìa khóa phòng", "Room key", "cái"], ["Tường, trần, sàn", "Walls, ceiling, floor", "hệ"],
      ["Hệ thống bếp", "Kitchen system", "hệ"], ["Sofa", "Sofa", "cái"], ["Đôn sofa", "Sofa stool", "cái"], ["Tủ quần áo", "Wardrobe", "cái"],
      ["Lò vi sóng", "Microwave", "cái"], ["Chảo rán", "Frying pan", "cái"], ["Hệ thống điện nước", "Electrical and water system", "hệ"]
    ] },

  pl02: { vi: "BẢNG NỘI QUY TÒA NHÀ", en: "BUILDING RULES AND PENALTIES",
    rows: [
      [{ vi: "Bên B nuôi thú cưng hoặc đưa thú cưng vào tòa nhà", en: "Party B keeps or brings pets into the building" },
       { vi: "Bên A đơn phương thanh lý hợp đồng, bên B mất toàn bộ tiền đặt cọc và tiền thuê căn hộ đã thanh toán, đồng thời phải trả lại căn hộ trong vòng 24h kể từ khi nhận được thông báo của bên A", en: "Party A terminates the contract; Party B forfeits the deposit and rent paid and must return the apartment within 24 hours of Party A's notice" }],
      [{ vi: "Bên B sử dụng vật liệu có nguy cơ cháy nổ hoặc có hành vi liên quan đến cờ bạc, ma túy, mại dâm, buôn bán trái luật…", en: "Party B uses flammable/explosive materials or engages in gambling, drugs, prostitution or illegal trading…" },
       { vi: "Bên A đơn phương thanh lý hợp đồng; bên B mất toàn bộ tiền đặt cọc và tiền thuê căn hộ đã thanh toán; bên B chịu hoàn toàn trách nhiệm trước pháp luật và trả lại căn hộ trong vòng 24h kể từ khi nhận được thông báo của bên A", en: "Party A terminates the contract; Party B forfeits the deposit and rent paid, bears full legal responsibility and must return the apartment within 24 hours of Party A's notice" }],
      [{ vi: "Bên B đưa người lạ vào căn hộ nhưng không thông báo cho bên A và không gửi ảnh giấy tờ để bên A khai báo lưu trú", en: "Party B brings other persons into the apartment without informing Party A or sending their documents for residence registration" },
       { vi: "4,000,000 – 8,000,000 đồng/lần vi phạm, đồng thời bên B chịu hoàn toàn trách nhiệm trước pháp luật", en: "VND 4,000,000 – 8,000,000 per violation, and Party B bears full legal responsibility" }],
      [{ vi: "Bên B mang xe đạp điện hoặc xe máy điện vào tòa nhà mà chưa được bên A đồng ý", en: "Party B brings an electric bicycle or electric motorbike into the building without Party A's consent" },
       { vi: "Bên A đơn phương thanh lý hợp đồng, bên B mất toàn bộ tiền đặt cọc và tiền thuê căn hộ đã thanh toán", en: "Party A terminates the contract; Party B forfeits the deposit and rent paid" }],
      [{ vi: "Bên B xả rác sai nơi quy định hoặc gây mất vệ sinh chung", en: "Party B dumps rubbish in the wrong place or makes common areas dirty" },
       { vi: "300,000 đ/lần vi phạm", en: "VND 300,000 per violation" }],
      [{ vi: "Bên B gây ồn làm ảnh hưởng cư dân trong tòa nhà", en: "Party B makes noise disturbing other residents" },
       { vi: "300,000 đ/lần vi phạm", en: "VND 300,000 per violation" }],
      [{ vi: "Bên B là người nước ngoài có visa, giấy xác nhận tạm trú hoặc thẻ tạm trú đã hết hạn theo quy định của pháp luật Việt Nam", en: "Party B is a foreigner whose visa, temporary residence confirmation or card has expired under Vietnamese law" },
       { vi: "Bên A đơn phương thanh lý hợp đồng, bên B mất toàn bộ tiền đặt cọc và tiền thuê căn hộ đã thanh toán, bên A lấy lại căn hộ, bên B chịu mọi mức phạt theo quy định luật cư trú", en: "Party A terminates the contract and takes back the apartment; Party B forfeits the deposit and rent paid and bears all penalties under residence law" }],
      [{ vi: "Bên B vi phạm quy định về phòng cháy chữa cháy", en: "Party B violates fire-safety rules" },
       { vi: "1,000,000 đ/lần vi phạm, đồng thời chịu mọi trách nhiệm nếu gây ra thiệt hại", en: "VND 1,000,000 per violation, plus full liability for any damage caused" }],
      [{ vi: "Yêu cầu bên A mở cửa căn hộ do bên B thất lạc chìa khóa trong khung giờ 17:00 – 7:00", en: "Party B asks Party A to open the door due to a lost key between 17:00 and 7:00" },
       { vi: "150,000 đ/lần trở lên", en: "From VND 150,000 per time" }],
      [{ vi: "Bên B đưa xe máy lạ vào tòa nhà nhưng không thông báo cho bên A", en: "Party B brings an unregistered motorbike into the building without informing Party A" },
       { vi: "500,000 đ/lần vi phạm; bên A được khóa bánh xe và mở ra trong vòng 72h sau khi xác minh đúng chủ sở hữu xe", en: "VND 500,000 per violation; Party A may lock the wheel and release it within 72 hours after verifying the owner" }],
      [{ vi: "Bên B ra vào không khóa lại cửa cổng", en: "Party B does not lock the gate when entering or leaving" },
       { vi: "500,000 đ/lần vi phạm, đồng thời bên B đền bù mọi thiệt hại nếu xảy ra mất trộm", en: "VND 500,000 per violation, and Party B compensates any loss in case of theft" }],
      [{ vi: "Sang nhượng hợp đồng mà không có sự đồng ý của bên A bằng văn bản", en: "Transferring the contract without Party A's written consent" },
       { vi: "Bên A đơn phương thanh lý hợp đồng, bên B mất toàn bộ tiền đặt cọc và tiền thuê căn hộ đã thanh toán", en: "Party A terminates the contract; Party B forfeits the deposit and rent paid" }],
      [{ vi: "Bên B gây ra các thiệt hại khác", en: "Party B causes other damage" },
       { vi: "Bên B đền bù theo giá thị trường", en: "Party B compensates at market price" }]
    ] },

  pl03: { vi: "BẢNG PHÂN ĐỊNH TRÁCH NHIỆM BẢO HÀNH, SỬA CHỮA CĂN HỘ", en: "ALLOCATION OF WARRANTY AND REPAIR RESPONSIBILITIES",
    rows: [
      [{ vi: "Kết cấu căn hộ: tường, trần, sàn, mái, cửa", en: "Structure: walls, ceiling, floor, roof, doors" },
       { vi: "Thấm dột, nứt tường, ẩm mốc, bong tróc do kết cấu; cửa, bản lề, ổ khóa hỏng do hao mòn", en: "Leaks, wall cracks, damp, peeling due to the structure; doors, hinges, locks worn out" },
       { vi: "Hư hỏng do va đập, khoan, đục, dán, đóng đinh, sơn vẽ; ổ khóa hỏng do mất chìa, cạy phá", en: "Damage from impact, drilling, chiselling, sticking, nailing, painting; locks damaged by lost keys or forcing" }],
      [{ vi: "Hệ thống điện, nước âm tường", en: "Concealed electrical and water systems" },
       { vi: "Rò rỉ đường ống âm tường, chập dây điện âm tường, hỏng công tơ, aptomat do hao mòn", en: "Leaks in concealed pipes, short circuits in concealed wiring, worn-out meters or breakers" },
       { vi: "Chập, cháy do dùng thiết bị quá tải, tự ý đấu nối thêm hoặc sửa chữa hệ thống điện nước", en: "Short circuits or fire from overloading, unauthorised connections or repairs" }],
      [{ vi: "Thiết bị điện, điện tử: máy lạnh, tủ lạnh, máy giặt, ti vi, bếp từ, bình nóng lạnh, lò vi sóng…", en: "Electrical appliances: air conditioner, fridge, washing machine, TV, induction cooker, water heater, microwave…" },
       { vi: "Hỏng do hao mòn tự nhiên hoặc lỗi kỹ thuật của thiết bị", en: "Failure from normal wear or technical defects" },
       { vi: "Hỏng do sử dụng sai hướng dẫn, va đập, vào nước, để vật lạ vào máy giặt; rơi vỡ remote; sử dụng quá tải", en: "Damage from misuse, impact, water, foreign objects in the washing machine; dropped/broken remotes; overloading" }],
      [{ vi: "Thiết bị vệ sinh: bồn cầu, lavabo, vòi sen, vòi xịt, ống thoát nước", en: "Sanitary fittings: toilet, washbasin, shower, spray, drains" },
       { vi: "Hao mòn tự nhiên do sử dụng bình thường", en: "Normal wear and tear" },
       { vi: "Tắc nghẽn, nứt vỡ, dùng sai quy cách", en: "Blockages, cracks or breakage, improper use" }],
      [{ vi: "Nội thất: giường, nệm, tủ, sofa, bàn ghế, rèm, chăn ga gối", en: "Furniture: bed, mattress, wardrobe, sofa, tables, chairs, curtains, bedding" },
       { vi: "Hao mòn tự nhiên do sử dụng bình thường", en: "Normal wear and tear" },
       { vi: "Rách, gãy, ố bẩn, cháy tàn thuốc, ẩm mốc do để ướt, bẩn không giặt sạch được", en: "Tears, breakage, stains, cigarette burns, mould from wetness, dirt that cannot be washed out" }],
      [{ vi: "Vệ sinh điều hòa, máy giặt, tủ lạnh, sàn nhà, ga giường và rèm", en: "Cleaning of air conditioner, washing machine, fridge, floor, bedding and curtains" },
       { vi: "Bên A bàn giao sạch tại thời điểm ký hợp đồng", en: "Party A hands over clean at signing" },
       { vi: "Bên B chịu trách nhiệm kể từ ngày ký hợp đồng; khi check-out chịu phí vệ sinh theo bảng giá tại Phụ lục 04", en: "Party B is responsible from signing; at check-out Party B pays the cleaning fees in Appendix 04" }],
      [{ vi: "Công tác nhỏ: thay pin khóa cửa phòng, thay bóng đèn", en: "Minor works: door-lock batteries, light bulbs" },
       { vi: "Bên A bảo hành trong vòng 1 tháng từ ngày ký hợp đồng", en: "Party A warrants for 1 month from signing" },
       { vi: "Bên B chịu trách nhiệm thay thế nếu hỏng sau 1 tháng kể từ ngày ký hợp đồng", en: "Party B replaces if failing after 1 month from signing" }]
    ] },

  // Dòng có thêm "studio" / "1pn" / "2pn" ở cuối = giá vệ sinh sàn theo loại căn: khi đã chọn loại căn hộ, HĐ chỉ in đúng 1 dòng đó
  pl04: { vi: "BẢNG GIÁ KHẤU TRỪ VÀO TIỀN ĐẶT CỌC KHI BÊN B TRẢ CĂN HỘ", en: "DEPOSIT DEDUCTION PRICES AT CHECK-OUT",
    rows: [
      [{ vi: "Vệ sinh máy lạnh khi bên B trả căn hộ", en: "Air-conditioner cleaning at check-out" }, { vi: "đồng/cái", en: "VND/unit" }, "200,000", null],
      [{ vi: "Vệ sinh công nghiệp sàn nhà khi trả căn hộ – căn hộ studio", en: "Professional floor cleaning at check-out – studio" }, { vi: "đồng", en: "VND" }, "150,000", null, "studio"],
      [{ vi: "Vệ sinh công nghiệp sàn nhà khi trả căn hộ – căn hộ 1 phòng ngủ", en: "Professional floor cleaning at check-out – 1 bedroom" }, { vi: "đồng", en: "VND" }, "200,000", null, "1pn"],
      [{ vi: "Vệ sinh công nghiệp sàn nhà khi trả căn hộ – căn hộ 2 phòng ngủ", en: "Professional floor cleaning at check-out – 2 bedrooms" }, { vi: "đồng", en: "VND" }, "250,000", null, "2pn"],
      [{ vi: "Khấu trừ các thiệt hại, mất mát (nếu có) bên B gây ra trong quá trình sử dụng căn hộ", en: "Damage or loss (if any) caused by Party B during the tenancy" }, { vi: "đồng", en: "VND" }, { vi: "Theo thị trường", en: "Market price" }, null],
      [{ vi: "Giặt tẩy ga trải giường, rèm nếu có vết bẩn", en: "Stain removal for bed sheets, curtains" }, { vi: "đồng", en: "VND" }, { vi: "Theo thỏa thuận", en: "As agreed" }, null],
      [{ vi: "Bên B check-out sau 14h ngày kết thúc hợp đồng", en: "Check-out after 14:00 on the end date" }, { vi: "đồng", en: "VND" }, "GT ÷ 30 × 50%", { vi: "GT: giá thuê tháng", en: "GT: monthly rent" }],
      [{ vi: "Mở cửa khi bên B quên chìa khóa (từ 17h đến 07h)", en: "Door opening when Party B forgets the key (17:00–07:00)" }, { vi: "đồng/lần", en: "VND/time" }, { vi: "Từ 150,000 (thỏa thuận)", en: "From 150,000 (as agreed)" }, null]
    ],
    note: { vi: "Khi nhận bàn giao căn hộ tại thời điểm ký hợp đồng, nếu bên B thấy công tác vệ sinh căn hộ, vệ sinh máy lạnh không đạt hoặc căn hộ có bất thường thì phải chụp ảnh, quay video và gửi thông báo cho bên A để bên A khắc phục. Nếu bên B không có ý kiến tại thời điểm ký hợp đồng thì công tác vệ sinh được xem là đạt yêu cầu và căn hộ không có bất thường.",
            en: "On handover at signing, if Party B finds the cleaning of the apartment or air conditioner unsatisfactory or anything abnormal, Party B must take photos/videos and notify Party A to fix it. If Party B raises no comment at signing, the cleaning is deemed satisfactory and the apartment free of defects." } },

  pl05: { vi: "BẢNG ĐƠN GIÁ DỊCH VỤ CỦA CĂN HỘ", en: "APARTMENT PRICE SCHEDULE" },
  pl06: { vi: "BẢNG DIỄN GIẢI SỐ TIỀN THANH TOÁN ĐỢT 1 TẠI THỜI ĐIỂM CHECK-IN", en: "BREAKDOWN OF THE FIRST PAYMENT AT CHECK-IN" },

  // Giá cố định trong Phụ lục 05 (sửa ở đây nếu đổi giá)
  gia: { dien: "4,500", nuoc: "150,000", dichVu: "100,000", baoVe: "0", sangNhuong: "500,000", ngayTT: "01" },
  // Giá riêng theo tòa (ghi đè giá chung ở trên). Thêm tòa: thêm 1 dòng.
  giaToa: {
    T61:   { nuoc: "200,000", dichVu: "250,000" },
    T02:   { nuoc: "200,000", dichVu: "250,000" },
    T26:   { nuoc: "200,000", dichVu: "250,000" },
    T16:   { nuoc: "200,000", dichVu: "250,000" },
    T17:   { nuoc: "200,000", dichVu: "250,000" },
    T1717: { nuoc: "200,000", dichVu: "250,000" },
    T103:  { nuoc: "200,000" }                       // T103: chỉ nước 200,000; dịch vụ giữ giá chung
  }
};

// Ô dữ liệu nhập trên màn hình Tạo HĐ (để tham khảo)
window.LUX_HD_FIELDS = ["NGAY_KY", "CAN_HO", "MA_TOA", "TOA_DIACHI", "LOAI", "B_TEN", "B_NGAYSINH", "B_LOAIGT", "B_SOGT", "B_QUOCTICH", "B_DIACHI", "B_LIENHE",
  "GT", "COC", "SO_NGUOI", "NGAY_KT", "CHI_SO_DIEN", "X_NGAY", "Y_NGAY", "T"];
