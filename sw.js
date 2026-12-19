const CACHE='motojornal-shell-v16';const SHELL=['./','./index.html','./runtime-config.js','./calendar-data.json','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
const IMG_CACHE='motojornal-images-v1';const IMG_MAX=120;
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>(k.startsWith('motojornal-shell-')&&k!==CACHE)||(k.startsWith('motojornal-images-')&&k!==IMG_CACHE)).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
async function trimImages(cache){const keys=await cache.keys();for(const k of keys.slice(0,Math.max(0,keys.length-IMG_MAX)))await cache.delete(k)}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
if(e.request.destination==='image'&&u.origin!==self.location.origin){e.respondWith(caches.open(IMG_CACHE).then(async cache=>{const hit=await cache.match(e.request);if(hit)return hit;const res=await fetch(e.request);if(res.ok||res.type==='opaque'){cache.put(e.request,res.clone()).then(()=>trimImages(cache)).catch(()=>{})}return res}).catch(()=>fetch(e.request)));return}
if(u.origin!==self.location.origin)return;if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.match('./index.html')));return}if(SHELL.some(p=>new URL(p,self.registration.scope).href===u.href))e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));});
