/* Lưu app vào máy để chạy khi không có mạng. Mở app lúc có mạng thì tự tải bản mới cho lần sau. */
const C = 'bob-hoc-toi-4';
const HINH = ['bob-mat', 'bob-chao', 'bob-doc', 'bob-nhay', 'bob-sao', 'bob-like', 'i-sach', 'i-vo', 'i-tapviet', 'i-phieu', 'i-sao', 'i-qua',
  'cam-0', 'cam-1', 'cam-2', 'cam-3', 'cam-qua', 'binh-tuoi', 'dau-0', 'dau-1', 'dau-2', 'dau-3', 'dau-qua',
  'cho', 'meo', 'khunglong', 'cho-buon', 'meo-buon', 'khunglong-buon', 'tv', 'xe-dien', 'to-tuong', 'di-an', 'bat-an', 'bong'].map(n => `hinh/${n}.png`);
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'hinh.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', ...HINH];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: true });
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => null);
    return hit || (await net) || c.match('index.html');
  }));
});
