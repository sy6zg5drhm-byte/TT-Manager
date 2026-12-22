// Service Worker V9.4 - cache-first cho file tĩnh; version.json luôn lấy từ mạng.
// Khi phát hành bản mới: đổi CACHE (dùng tools/release.js) để trình duyệt cài bản mới.
const CACHE = 'tt-mobile-v942';
const V = '?v=942';
const FILES = ['./', 'index.html', 'style.css' + V, 'ui3d.css' + V, 'db.js' + V, 'app.js' + V, 'rev.js' + V, 'storage92.js' + V, 'sync.js' + V,
  'v6.js' + V, 'v8.js' + V, 'v81.js' + V, 'v84.js' + V, 'v91.js' + V, 'v93.js' + V,
  'lib/jsbarcode.min.js' + V, 'lib/qrcode.js' + V,
  'perm.js' + V, 'nav.js' + V, 'secret.js' + V, 'intake.js' + V, 'stock.js' + V, 'print.js' + V, 'update.js' + V,
  'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'logo.png'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(FILES.map(u => new Request(u, { cache: 'reload' })));   // thiếu 1 file thì cả lần cài thất bại, bản cũ vẫn chạy
    // Cầu nối một lần: bản cũ (9.0-9.3) không có hộp thoại cập nhật, nên kích hoạt ngay bản này.
    // Từ 9.4 trở đi, bản mới chờ người dùng bấm "Cập nhật ngay" (nhận tin nhắn SKIP_WAITING).
    const keys = await caches.keys();
    if (keys.some(k => /^tt-mobile-v9[0-3]/.test(k))) self.skipWaiting();
  })());
});
self.addEventListener('message', e => { if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('tt-mobile-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;       // Supabase và máy chủ ngoài: đi thẳng mạng
  if (u.pathname.endsWith('/version.json')) return;                      // luôn lấy mới
  e.respondWith(caches.match(r, { ignoreSearch: false }).then(hit => hit || caches.match(r, { ignoreSearch: true })).then(hit => hit || fetch(r)).catch(() => caches.match('index.html')));
});
