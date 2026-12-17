/**
 * LUXHOME — CẢNH BÁO HẰNG NGÀY (hiện ở chuông 🔔 của Admin và nhân viên)
 *  ① Khách sắp hết / đã hết hạn lưu trú – visa (cột N file QUAN LY KHACH HANG): còn ≤ 5 ngày hoặc đã quá hạn (≤ 60 ngày)
 *  ② Hợp đồng đã cho check-in BƯỚC 1 nhưng CHƯA kiểm tra thanh toán (chưa điền cột O–U)
 *   cbngay : { tok | pw | ckpw, moi? } → { ok, ngay, luutru:[{ma,ten,lt,con,row}], chuaTT:[{room,file,vao,nap,by,ngay}] }
 * Tính 1 lần / ngày (nhớ trong bộ đệm); lần đầu mỗi ngày ghi 1 dòng vào bảng tin nhân viên.
 */
const CB_NGAY = 5;
function cbAuth_(p) {
  if (p.tok) return !!nvWho_(p.tok, p.dev, p.devname) || (typeof blStaffOk_ === 'function' && blStaffOk_(p));
  return !!(roleOf_(p.pw) || hdAuth_(p, []));
}
function cbTinh_() {
  const tz = 'Asia/Ho_Chi_Minh', hom = Utilities.formatDate(new Date(), tz, 'dd/MM/yyyy');
  const d0 = (s => { const m = String(s || '').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); return m ? Date.UTC(+m[3], +m[2] - 1, +m[1]) : null; });
  const today = d0(hom), luutru = [], chuaTT = [];
  try {
    const L = khList_();
    (L.rows || []).forEach(r => {
      if (!r.ten) return;
      const t = d0(r.lt);
      if (t == null) {                                      // khách NƯỚC NGOÀI chưa nhập hạn lưu trú (cột N trống) → coi là QUÁ HẠN
        if (String(r.qt || '').trim().toUpperCase() === 'NN' && String(r.lt || '').trim() !== '-') luutru.push({ ma: r.ma, ten: r.ten, lt: 'CHƯA CÓ HẠN LƯU TRÚ', con: -9999, chuaCo: 1, row: r.row, qt: r.qt });
        return;
      }
      const con = Math.round((t - today) / 864e5);
      if (con <= CB_NGAY && con >= -60) luutru.push({ ma: r.ma, ten: r.ten, lt: r.lt, con: con, row: r.row, qt: r.qt });
    });
    luutru.sort((a, b) => a.con - b.con);
  } catch (e) { luutru.push({ ma: '', ten: 'Không đọc được file QUAN LY KHACH HANG: ' + (e.message || e), lt: '', con: 0 }); }
  try {
    const sh = tdSheet_(), n = sh.getLastRow();
    if (n > 1) sh.getRange(2, 1, n - 1, 11).getDisplayValues().forEach(r => {
      if (!/^BƯỚC 1/.test(r[10])) return;
      const vao = d0(r[4]);
      chuaTT.push({ room: r[1], file: r[0], vao: r[4], nap: r[5], by: r[6], tt: r[7], ngay: vao != null ? Math.round((today - vao) / 864e5) : null });
    });
    chuaTT.sort((a, b) => (b.ngay || 0) - (a.ngay || 0));
  } catch (e) {}
  return { ngay: hom, luutru: luutru, chuaTT: chuaTT, at: Utilities.formatDate(new Date(), tz, 'HH:mm dd/MM/yyyy') };
}
function cbNgay_(p) {
  if (!cbAuth_(p)) return { ok: false, err: 'noperm' };
  const cache = CacheService.getScriptCache(), hom = Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy');
  let d = null;
  if (!p.moi) { const c = cache.get('cb_ngay'); if (c) { try { d = JSON.parse(c); } catch (e) {} } if (d && d.ngay !== hom) d = null; }
  if (!d) {
    d = cbTinh_();
    try { cache.put('cb_ngay', JSON.stringify(d), 3 * 3600); } catch (e) {}
    const P = PropertiesService.getScriptProperties();
    if (P.getProperty('cb_feed_day') !== hom) {
      P.setProperty('cb_feed_day', hom);
      try {
        const het = d.luutru.filter(x => x.con < 0).length, sap = d.luutru.length - het;
        feedAdd_('canhbao', '⚠️ Cảnh báo ngày ' + hom + ': ' + sap + ' khách sắp hết hạn lưu trú (≤ ' + CB_NGAY + ' ngày), ' + het + ' khách ĐÃ QUÁ HẠN · ' + d.chuaTT.length + ' hợp đồng đã check-in nhưng CHƯA kiểm tra thanh toán', 'Hệ thống');
      } catch (e) {}
    }
  }
  return Object.assign({ ok: true }, d);
}
