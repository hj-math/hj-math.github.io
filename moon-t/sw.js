// 화면·그림·글꼴을 휴대폰에 저장해 두고 바로 띄움. 새 버전은 뒤에서 받아 다음에 열 때 반영
// 이 폴더만 맡음. 학생 앱의 저장본(moon-*)과 구글(데이터) 요청은 건드리지 않음
var CACHE = 'moont-0102roster', CORE = ['./', 'wan.woff2', 'g-192.png', 'nm.webp'];
self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE.map(function (u) { return new Request(u, { cache: 'reload' }); })); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('moont-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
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
