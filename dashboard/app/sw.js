// Shell-only cache. API calls are never cached (always live, always authenticated).
const V='empire-app-v1';
const SHELL=['/dashboard/app/','/dashboard/app/manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)));self.skipWaiting();});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(
    k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.pathname.startsWith('/api/'))return;
  if(u.pathname==='/dashboard/app/'||u.pathname==='/dashboard/app/index.html'){
    e.respondWith(fetch(e.request).then(r=>{
      const c=r.clone();
      caches.open(V).then(x=>x.put('/dashboard/app/',c));
      return r;
    }).catch(()=>caches.match('/dashboard/app/')));
  }
});
