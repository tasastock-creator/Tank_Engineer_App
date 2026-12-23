const CACHE='tank-engineer-app-60-rev001';
const FILES=['./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./studio.css','./js/engineering.js','./js/studio.js','./js/legacy.js','./js/project59-core.js','./js/project59-ui.js','./js/freecad53-core.js','./js/freecad53-ui.js','./js/storage.js','./js/advanced-core.js','./js/advanced-ui.js','./js/native-download.js','./js/pro-core.js','./js/pro-ui.js','./js/ai38-core.js','./js/ai38-ui.js','./js/ultimate-core.js','./js/ultimate-ui.js','./js/free51-core.js','./js/free51-ui.js','./js/home52-core.js','./js/home52-ui.js','./js/qr-vendor.js','./js/ocr/tesseract.min.js','./js/ocr/worker.min.js','./js/ocr/tesseract-core-lstm.js','./js/ocr/tesseract-core-lstm.wasm','./js/ocr/eng.traineddata.gz'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('tank-engineer-app-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// Network first for navigation and revision-tagged app assets; fall back offline.
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const navigation=e.request.mode==='navigate',canonical=new URL(u.href);canonical.search='';canonical.hash='';
 const asset=FILES.some(f=>new URL(f,location.href).href===canonical.href);
 if(!navigation&&!asset)return;
 const key=navigation?new URL('./index.html',location.href).href:canonical.href;
 e.respondWith(fetch(e.request,{cache:'no-store'}).then(async r=>{if(!r.ok)throw Error('Offline');let c=await caches.open(CACHE);await c.put(key,r.clone());return r}).catch(()=>caches.open(CACHE).then(c=>c.match(key)).then(r=>r||Response.error())));
});
