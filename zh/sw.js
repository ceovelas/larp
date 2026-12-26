const C='zh-v3';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('zh-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(new URL(self.registration.scope).pathname)||e.request.headers.has('range'))return;
const st=/\/(a|s|c|f)\//.test(u.pathname),net=()=>fetch(e.request.url,st?{}:{cache:'no-cache'}).then(r=>{if(r.status===200){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r});
e.respondWith(st?caches.match(e.request).then(m=>m||net()):net().catch(()=>caches.match(e.request,{ignoreSearch:true})))});
