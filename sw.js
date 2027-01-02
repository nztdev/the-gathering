// Change VERSION on every release so players are offered the update.
const VERSION='gathering-app-1';
const FILES=['./','index.html','style.css','shell.css','stories.js','app.js','shell.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('gathering')&&x!=VERSION).map(x=>caches.delete(x))))));
self.addEventListener('message',e=>e.data=='update'&&self.skipWaiting());
self.addEventListener('fetch',e=>{if(e.request.method=='GET')e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
