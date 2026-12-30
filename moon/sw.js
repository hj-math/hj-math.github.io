// 화면·그림·글꼴을 휴대폰에 저장해 두고 바로 띄움. 새 버전은 뒤에서 받아 다음에 열 때 반영
// 이 폴더(moon/)만 맡음. 예전 앱의 저장본(h5-*)은 건드리지 않음. 구글(데이터) 요청도 건드리지 않음
var CACHE = 'moon-2061e3bf', CORE = ['./', 'wan.woff2', 'qs.woff2', 'moon_n.webp', 'moon_d.webp', 'w_otter.webp', 'w_rabbit.webp', 'icon-192.png'];
var MORE = ['w_hedgehog.webp', 'w_raccoon.webp', 'w_owl.webp', 'w_frog.webp', 'p_otter_thumb.webp', 'p_rabbit_hi.webp', 'p_hedgehog.webp', 'p_owl.webp', 'p_frog.webp', 'p_raccoon.webp', 'p_otter_cheer.webp', 'p_firefly.webp', 'p_rabbit_cheer.webp'];
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE.map(function (u) { return new Request(u, { cache: 'reload' }); })).then(function () { c.addAll(MORE).catch(function () {}); }); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('moon-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin) return;
  var key = r.mode === 'navigate' ? self.registration.scope : r.url.split('?')[0];
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(key).then(function (hit) {
      if (hit && r.mode !== 'navigate') return hit;   // 그림·글꼴은 버전이 바뀔 때만 새로 받음
      var net = fetch(r).then(function (res) { if (res && res.ok) c.put(key, res.clone()); return res; });
      if (hit) { e.waitUntil(net.catch(function () {})); return hit; }
      return net;
    });
  }));
});
