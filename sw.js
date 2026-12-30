// LUXHOME app tổng — service worker (shell cache cho cài đặt PWA)
const CACHE = "luxhome-v347";
const SHELL = ["./index.html", "./modules.js", "./luutru.html", "./bill.html", "./nv.html", "./nvadmin.html", "./thongbao.html", "./noibo.html", "./hopdong.html", "./congno.html", "./catalog.html", "./canho.html", "./quanlycanho.html", "./quanlythanhtoan.html", "./lichthu.html", "./checkin.html", "./canhoql.html", "./khach.html", "./checkinout.html", "./nhatky.html", "./phanquyen.html", "./hdkho.html", "./taohd.html", "./taohd-noidung.js", "./taohd-pdf.js", "./taohd-giayto.js", "./taohd-toa.js", "./taopl.html", "./taopl-pdf.js", "./taolich.js", "./taohd-ru.js", "./moigioi.html", "./hoahong.html", "./thanhtoandauvao.html", "./moigioicanho.html", "./dkkd.js", "./lib/pdfmake.min.js", "./lib/jsQR.js", "./lib/pdf-lib.min.js", "./ky.html", "./fonts/LiberationSerif-Regular.ttf", "./fonts/LiberationSerif-Bold.ttf", "./fonts/LiberationSerif-Italic.ttf", "./fonts/LiberationSerif-BoldItalic.ttf", "./canho-api.js", "./luxui.css", "./luxbell.js", "./luxfaceid.js", "./luxdate.js", "./luxdate-o.js", "./saoke-lib.js", "./manifest.webmanifest", "./manifest-nv.webmanifest", "./icon-192.png", "./icon-512.png", "./badge-app.png"];

// Cài đặt: chiếm quyền NGAY, nạp shell từng file (một file lỗi do mạng yếu không làm hỏng cập nhật)
self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))));
});
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== "lx-push").map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
// Luôn lấy bản mới nhất từ mạng (bỏ qua cache HTTP), chỉ dùng cache khi offline
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: "no-store" }).then(r => {
      const cp = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, cp)).catch(() => {});
      return r;
    }).catch(() => caches.match(e.request).then(m => m || caches.match("./index.html")))
  );
});

// ===== THÔNG BÁO ĐẨY (Web Push): máy chủ gửi "cú hích" không nội dung → lấy nội dung theo mã máy (sid) rồi hiện =====
const LX_API = "https://script.google.com/macros/s/AKfycbzaTUFKx22skc9TsRs1dXl8cKMgeBrDCsPBihN3bMtJ9hLvVecgnC7G0925BWYqbQp5gw/exec";
self.addEventListener("push", e => {
  const opt = { icon: "./icon-192.png", badge: "./badge-app.png", vibrate: [200, 100, 200] };
  // iPhone THU HỒI quyền thông báo nếu nhận tin mà không hiện gì → lấy nội dung tối đa 6 giây, quá thì hiện thông báo chung
  const chung = () => self.registration.showNotification("LUXHOME", Object.assign({ body: "Có thông báo mới — mở app để xem", tag: "lx-new", data: { url: "./" } }, opt));
  const layTin = caches.open("lx-push").then(c => c.match("./__sid")).then(r => r ? r.text() : "")
    .then(sid => sid ? fetch(LX_API, { method: "POST", body: JSON.stringify({ a: "pushmsg", sid: sid }), cache: "no-store" })
      .then(r => r.text()).then(t => JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1))) : { items: [] })
    .catch(() => ({ items: [] }));
  const hetGio = new Promise(ok => setTimeout(() => ok(null), 6000));
  e.waitUntil(Promise.race([layTin, hetGio]).then(d => {
    const it = (d && d.items) || [];
    if (!it.length) return chung();
    return Promise.all(it.slice(-4).map(x => self.registration.showNotification(x.title || "LUXHOME",
      Object.assign({ body: x.body || "", tag: "lx" + x.t, data: { url: x.url || "./" } }, opt))));
  }).catch(chung));
});
// Máy tự đổi địa chỉ nhận tin (iPhone/Chrome làm định kỳ) → đăng ký lại ngay và báo máy chủ, để thông báo không tự tắt
self.addEventListener("pushsubscriptionchange", e => {
  e.waitUntil((e.newSubscription ? Promise.resolve(e.newSubscription)
      : self.registration.pushManager.subscribe((e.oldSubscription && e.oldSubscription.options) || { userVisibleOnly: true }))
    .then(sub => caches.open("lx-push").then(c => c.match("./__sid")).then(r => r ? r.text() : "").then(sid => sid && sub
      ? fetch(LX_API, { method: "POST", body: JSON.stringify({ a: "pushrenew", sid: sid, endpoint: sub.endpoint }), cache: "no-store" }) : null))
    .catch(() => {}));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "./", self.registration.scope).href;
  if (new URL(url).origin !== self.location.origin) { e.waitUntil(self.clients.openWindow(url)); return; }   // link ngoài (Drive…) → mở tab mới
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(ws => {
    for (const w of ws) { if ("focus" in w) { try { w.navigate(url); } catch (er) {} return w.focus(); } }
    return self.clients.openWindow(url);
  }));
});
