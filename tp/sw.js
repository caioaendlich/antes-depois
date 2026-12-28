// Guarda a página para abrir sem internet. Com internet, busca sempre a mais nova
var C='tp-4',F=['./','icone.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(F)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x.indexOf('tp-')===0&&x!==C}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){if(e.request.method!=='GET')return;e.respondWith(fetch(e.request).then(function(r){if(r.ok){var q=r.clone();caches.open(C).then(function(c){c.put(e.request.mode==='navigate'?'./':e.request,q)})}return r}).catch(function(){return caches.match(e.request.mode==='navigate'?'./':e.request)}))});
