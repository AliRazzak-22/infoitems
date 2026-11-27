const CACHE='infoitem-shell-v1';
const SHELL=['./','./index.html','./logo-180.png','./logo.webp'];
const EXTERNAL=['https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js','https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js','https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js','https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap'];
const isStatic=u=>(u.origin===self.location.origin&&u.pathname!=='/firebase-mock.js'&&u.pathname!=='/__seed.json')||
  (u.origin==='https://www.gstatic.com'&&u.pathname.startsWith('/firebasejs/10.12.2/'))||
  u.origin==='https://fonts.googleapis.com'||u.origin==='https://fonts.gstatic.com';
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled([...SHELL.map(u=>new Request(u,{cache:'reload'})),...EXTERNAL.map(u=>new Request(u))].map(r=>c.add(r)))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const req=e.request,u=new URL(req.url);
  if(req.method!=='GET')return;
  if(req.mode==='navigate'){e.respondWith(fetch(req).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp))}return r}).catch(()=>caches.match(req).then(m=>m||caches.match('./index.html'))));return}
  if(!isStatic(u))return;
  e.respondWith(caches.match(req).then(m=>{
    const fresh=fetch(req).then(r=>{if(r.ok||r.type==='opaque')caches.open(CACHE).then(c=>c.put(req,r.clone())).catch(()=>{});return r}).catch(()=>m);
    return m||fresh;
  }));
});
