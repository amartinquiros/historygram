/* Service Worker de Historia Reels. Debe estar en el mismo directorio que historia-reels.html. */
const V='hr-v1', SHELL='hr-shell-'+V, IMG='hr-img-'+V, MAXIMG=120;
const SHELL_FILES=['./historia-reels.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-180.png'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(SHELL).then(c=>Promise.all(SHELL_FILES.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('hr-')&&k!==SHELL&&k!==IMG).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
async function trim(c){const ks=await c.keys();for(let i=0;i<ks.length-MAXIMG;i++)await c.delete(ks[i]);}
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  if(u.origin===location.origin){
    e.respondWith(caches.open(SHELL).then(async c=>{
      const hit=await c.match(r,{ignoreSearch:true});
      const net=fetch(r).then(res=>{if(res&&res.ok)c.put(r,res.clone());return res;}).catch(()=>null);
      return hit||(await net)||(r.mode==='navigate'?c.match('./historia-reels.html'):Response.error());
    }));
    return;
  }
  if(u.hostname==='upload.wikimedia.org'){
    e.respondWith(caches.open(IMG).then(async c=>{
      const hit=await c.match(r);if(hit)return hit;
      try{const res=await fetch(r);if(res&&(res.ok||res.type==='opaque')){c.put(r,res.clone()).then(()=>trim(c));}return res;}
      catch(x){return Response.error();}
    }));
  }
  /* APIs (Wikipedia, Wikidata, Commons): sin intervención, siempre red */
});
