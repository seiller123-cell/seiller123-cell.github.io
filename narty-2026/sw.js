/* Mapa Campiglio: praca bez internetu. Pliki mapy trzymam w pamięci przeglądarki (Cache API). */
const C='narty-2026-v1';
const CORE=['./','index.html','dane.json','wysokosci.txt','miasta.json','propozycje.json','kamery.json','pliki.json','teren/z.jpg',
 'lib/three.min.js','lib/OrbitControls.js','lib/LineSegmentsGeometry.js','lib/LineGeometry.js','lib/LineMaterial.js','lib/LineSegments2.js','lib/Line2.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).catch(()=>{}).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('narty-2026')&&k!=C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const BASE=new URL('./',self.location).pathname;
function put(r,res){if(res&&(res.ok||res.type=='opaque')){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp)).catch(()=>{})}return res}
function fromCache(r){return caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode=='navigate'?caches.match('index.html'):undefined))}
// strona i dane: najpierw internet (świeże), a gdy go nie ma albo jest bardzo słaby: z pamięci
function netFirst(r){return new Promise(ok=>{let done=false;const fin=x=>{if(!done&&x){done=true;ok(x)}};
  const t=setTimeout(()=>fromCache(r).then(fin),4000);
  (r.mode=='navigate'?fetch(r.url,{cache:'no-cache',credentials:'same-origin'}):fetch(r,{cache:'no-cache'})).then(res=>{clearTimeout(t);put(r,res);if(done)return;if(res.ok)fin(res);else fromCache(r).then(m=>fin(m||res))})
   .catch(()=>{clearTimeout(t);fromCache(r).then(m=>{if(!done){done=true;ok(m||Response.error())}})})})}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!='GET')return;const u=new URL(r.url);
  if(u.origin==self.location.origin){if(!u.pathname.startsWith(BASE)||/\/wersja\.json$/.test(u.pathname))return;
    if(/\/(teren|lib)\//.test(u.pathname)){e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(res=>put(r,res))));return}
    e.respondWith(netFirst(r));return}
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>put(r,res))));return}
});
