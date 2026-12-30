// ذاكرة التخزين المؤقت لخريطة فرقة الشادو
// لو غيّرت صور الخرائط في maps غيّر رقم النسخة (v1 إلى v2) عشان يحمّلها الكل من جديد
const V = 'gta-map-v8';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('gta-map-') && k !== V) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  if (u.pathname.includes('/maps/')) {
    // الخرائط: من الجهاز أولاً، وإذا ما كانت محفوظة تنحمّل وتنحفظ
    e.respondWith(caches.open(V).then(async c => {
      const hit = await c.match(r);
      if (hit) return hit;
      const res = await fetch(r);
      if (res.ok) c.put(r, res.clone());
      return res;
    }));
  } else if (r.mode === 'navigate') {
    // الصفحة: من السيرفر أولاً (عشان التحديثات تنزل)، وإذا ما فيه إنترنت من الجهاز
    e.respondWith(fetch(r).then(res => {
      const cp = res.clone();
      caches.open(V).then(c => c.put(r, cp));
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: true }).then(h => h || caches.match('index.html')).then(h => h || caches.match('./'))));
  }
});
