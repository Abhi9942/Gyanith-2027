// Activate immediately. A mobile visit must not wait for large models or images.
const CACHE='gyanith-27-light20'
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
 const immutable=u.pathname.startsWith('/_next/static/')||
   (['?v=book17','?v=light19','?v=light20','?v=summit16'].includes(u.search)&&/^\/[\w-]+\.js$/.test(u.pathname))
 const offlineAsset=!u.search&&(/^\/city-stills\/[\w-]+\.webp$/.test(u.pathname)||
  /^\/(stone\.jpg|rain-normal\.jpg|cloud-bank\.webp|carriage\.bin\.gz|afterhours\.bin\.gz|passes\.webp|register\.webp|manifest\.webmanifest|app192\.png|app512\.png|pulse-stage\.webp|stay\d+\.jpg|art-[\da-f]+\.webp)$/.test(u.pathname))
 const home=u.pathname==='/'&&req.mode==='navigate'
 const feed=u.pathname==='/api/events'&&!u.search
 if(!home&&!feed&&!immutable&&!offlineAsset)return
 e.respondWith((async()=>{
  const cache=await caches.open(CACHE).catch(()=>null)
  if(immutable&&cache){
   const hit=await cache.match(req).catch(()=>null)
   if(hit)return hit
  }
  try{
   const r=await fetch(req,immutable?{}:{cache:'no-cache'})
   if(r.ok&&!r.redirected&&cache&&(!home||!u.search)){
    const save=cache.put(req,r.clone()).catch(()=>{})
    e.waitUntil(save)
   }
   if(r.status<500)return r
   return await cache?.match(req).catch(()=>null)||r
  }catch{
   const hit=await cache?.match(req).catch(()=>null)
   if(!hit)return Response.error()
   if(feed)return new Response(await hit.text(),{headers:{'Content-Type':'application/json','X-Gyanith-Offline':'1'}})
   return hit
  }
 })())
})
