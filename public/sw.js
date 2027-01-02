// Activate immediately. A mobile visit must not wait for large models or images.
const CACHE='gyanith-27-stage33'
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim()
 const keys=await caches.keys()
 await Promise.all(keys.filter(k=>k.startsWith('gyanith-27-')&&k!==CACHE).map(k=>caches.delete(k)))
})()))
// Always revalidate the document, public feed and mutable assets. Only hashed
// Next chunks and imports carrying this exact release have immutable URLs.
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url)
 if(req.method!=='GET'||u.origin!==location.origin||req.headers.has('rsc')||req.headers.has('range'))return
 const immutable=(u.search==='?v=stage33'&&/^\/(home-1|home-3|home-4|voyage|pulse)\.js$/.test(u.pathname))||
   (u.search==='?v=ops31'&&/^\/(login-0|admin-0|programme)\.js$/.test(u.pathname))||
   (u.search==='?v=cards1'&&/^\/(?:home-1|register|voyage|programme|placeholders)\.(?:js|css)$/.test(u.pathname))||
   (u.search==='?v=fast28'&&/^\/[\w-]+\.(?:js|webp|planes\.gz)$/.test(u.pathname))||
   u.pathname.startsWith('/_next/static/')||
   (['?v=book17','?v=light19','?v=light20','?v=summit16'].includes(u.search)&&/^\/[\w-]+\.js$/.test(u.pathname))
 const offlineAsset=!u.search&&(/^\/city-stills\/[\w-]+\.webp$/.test(u.pathname)||
  /^\/(stone\.jpg|rain-normal\.jpg|cloud-bank\.webp|passes\.webp|register\.webp|manifest\.webmanifest|app192\.png|app512\.png|pulse-stage\.webp|stay\d+\.jpg|art-[\da-f]+\.webp)$/.test(u.pathname))
 const home=u.pathname==='/'&&!u.search&&req.mode==='navigate'
 const feed=u.pathname==='/api/events'&&!u.search
 if(!home&&!feed&&!immutable&&!offlineAsset)return
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE).catch(()=>null)
  if(immutable&&cache){
   const hit=await cache.match(req).catch(()=>null)
   if(hit)return hit
  }
  async function offline(hit){
   if(!feed)return hit
   return new Response(await hit.text(),{headers:{'Content-Type':'application/json','X-Gyanith-Offline':'1'}})
  }
  try{
   const r=await fetch(req,immutable?{}:{cache:'no-cache'})
   if(r.ok&&!r.redirected&&cache&&!/\bprivate\b/i.test(r.headers.get('Cache-Control')||'')&&!r.headers.has('X-Gyanith-Offline')){
    const save=cache.put(req,r.clone()).catch(()=>{})
    e.waitUntil(save)
   }
   if(r.status<500)return r
   const saved=await cache?.match(req).catch(()=>null)
   return saved?offline(saved):r
  }catch{
   const hit=await cache?.match(req).catch(()=>null)
   if(!hit)return Response.error()
   return offline(hit)
  }
 })())
})
