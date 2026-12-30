// ===== DANH SÁCH MODULE DÙNG CHUNG (LUXHOME) =====
// Chỉ cần thêm/sửa 1 dòng ở đây là module tự xuất hiện đồng bộ:
//   - Màn hình chính (index.html)  -> hiện tất cả (kể cả mục quản trị)
//   - Phân quyền app phụ (nvadmin) -> hiện các mục staff:true để admin tick chọn
//   - App phụ (nv.html)            -> nhân viên thấy đúng mục được cấp quyền
// staff:false = mục chỉ dành cho admin, KHÔNG hiện trong phân quyền.
// Mục chưa xây xong thì KHÔNG đưa vào đây (để ở danh sách "Sắp có" trong index.html).
window.LUX_MODULES = [
  { k:"quanlycanho", ic:"🏢", nm:"Quản lý Catalog",    en:"Catalog management",  ds:"Danh mục · Lịch trống & bảng giá · Khóa/Mở căn", url:"quanlycanho.html", staff:true },
  { k:"luutru",   ic:"🛂", nm:"Lưu trú & hạn visa",    en:"Residence & visa",      ds:"Nhắc gia hạn lưu trú",   url:"luutru.html",   staff:true },
  { k:"quanlythanhtoan", ic:"💳", nm:"Theo dõi thanh toán của khách hàng", en:"Customer payment tracking", ds:"Gửi hóa đơn · Theo dõi thanh toán · Lịch thu tiền mặt · Tra soát thanh toán check-in", url:"quanlythanhtoan.html", staff:true },
  { k:"lichthu", ic:"🗓️", nm:"Lịch thu tiền mặt", en:"Cash collection schedule", ds:"Lịch hẹn thu · số tiền bill · ghi đã thu", url:"lichthu.html", staff:true, all:true },
  { k:"thanhtoandauvao", ic:"📥", nm:"Thanh toán đầu vào", en:"Payables",     ds:"Môi giới căn hộ: nhân viên MG · hoa hồng", url:"thanhtoandauvao.html", staff:true },
  { k:"thongbao", ic:"📢", nm:"Thông báo cư dân",      en:"Resident notices",      ds:"Báo cư dân theo toà",    url:"thongbao.html", staff:true },
  { k:"phanquyen", ic:"🧑‍💼", nm:"Phân quyền trợ lý",    en:"Assistant permissions", ds:"Quyền app phụ · Nhật ký nhân viên", url:"phanquyen.html", staff:false },
  { k:"noibo",    ic:"🔁", nm:"Hoạt động định kỳ công ty", en:"Company periodic activities",   ds:"Vệ sinh, PCCC…",         url:"noibo.html",    staff:true },
  { k:"hopdong",  ic:"📄", nm:"Tạo mới, lưu trữ HĐ khách thuê", en:"Create & store tenant contracts", ds:"Tạo HĐ/PLHĐ · nhập HĐ PDF ký tay · lưu trữ",            url:"hopdong.html",  staff:true },
  { k:"checkinout", ic:"🛎️", nm:"Thêm, xoá, chỉnh sửa thông tin khách thuê", en:"Add, remove & edit tenants", ds:"Thêm khách · Xoá khách · Sửa thông tin", url:"checkinout.html", staff:true },
];
// Mã quyền cũ (trước khi gộp) -> mã mới, để nhân viên đã được cấp quyền cũ vẫn thấy mục mới
window.LUX_PERM_ALIAS = { catalog:"quanlycanho", canho:"quanlycanho", bill:"quanlythanhtoan", congno:"quanlythanhtoan", checkin:"checkinout", khach:"checkinout" };
// Khi LƯU quyền: mục gộp được lưu kèm mã cũ để máy chủ (Apps Script) vẫn nhận quyền từng chức năng con
window.LUX_PERM_EXPAND = { quanlycanho:["catalog","canho"], quanlythanhtoan:["bill","congno"], checkinout:["checkin"] };
window.luxPermsSave = function(ps){ var E=window.LUX_PERM_EXPAND, o=[]; (ps||[]).forEach(function(k){ [k].concat(E[k]||[]).forEach(function(x){ if(o.indexOf(x)<0) o.push(x); }); }); return o; };
window.luxPerms = function(ps){ var A=window.LUX_PERM_ALIAS, o=[]; (ps||[]).forEach(function(k){ k=A[k]||k; if(o.indexOf(k)<0) o.push(k); }); return o; };
