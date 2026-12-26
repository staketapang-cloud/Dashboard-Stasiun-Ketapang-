// Service worker sederhana: halaman selalu diambil dari internet dulu (agar pembaruan langsung terlihat),
// salinan tersimpan hanya dipakai kalau sedang tidak ada koneksi. Data (Supabase, cuaca) tidak pernah disimpan.
const VERSI = 'ketapang-v1';
const INTI = ['./', './index.html', './manifest.webmanifest', './ikon-192.png', './ikon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(VERSI).then(c => Promise.all(INTI.map(u => c.add(u).catch(() => {}))))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== VERSI).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin) return;
  e.respondWith(fetch(r, { cache: 'no-cache' }).then(res => {
    if (res.ok) { const salinan = res.clone(); caches.open(VERSI).then(c => c.put(r, salinan)); }
    return res;
  }).catch(() => caches.match(r, { ignoreSearch: true }).then(h => h || caches.match('./index.html'))));
});
