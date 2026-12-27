/* Offline use. At home (VERSION 'dev'): newest file first, the copy only without network.
   Published (tools/publish.py fills the two lines): the stored copy first. */
const VERSION='dc111633a9ea';
const FILES=["./", "app.css", "app.js", "fonts/AbrilFatface.woff2", "fonts/Anton.woff2", "fonts/PermanentMarker.woff2", "fonts/RubikDirt.woff2", "fonts/SpecialElite.woff2", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "index.html", "manifest.webmanifest", "meta.json", "pictures.bin", "private/content.json", "private/voice/placeholder/back_01.m4a", "private/voice/placeholder/back_02.m4a", "private/voice/placeholder/gift_01.m4a", "private/voice/placeholder/gift_02.m4a", "private/voice/placeholder/gift_03.m4a", "private/voice/placeholder/goal_01.m4a", "private/voice/placeholder/goal_02.m4a", "private/voice/placeholder/goal_03.m4a", "private/voice/placeholder/goal_04.m4a", "private/voice/placeholder/goal_05.m4a", "private/voice/placeholder/goal_06.m4a", "private/voice/placeholder/hello_01.m4a", "private/voice/placeholder/hello_02.m4a", "private/voice/placeholder/hello_03.m4a", "private/voice/placeholder/hello_04.m4a", "private/voice/placeholder/hello_05.m4a", "private/voice/placeholder/hello_06.m4a", "private/voice/placeholder/hello_07.m4a", "private/voice/placeholder/hello_08.m4a", "private/voice/placeholder/new_01.m4a", "private/voice/placeholder/new_02.m4a", "private/voice/placeholder/odd_01.m4a", "private/voice/placeholder/odd_02.m4a", "private/voice/placeholder/odd_03.m4a", "private/voice/placeholder/odd_04.m4a", "private/voice/placeholder/odd_05.m4a", "private/voice/placeholder/odd_06.m4a", "private/voice/placeholder/odd_07.m4a", "private/voice/placeholder/odd_08.m4a", "private/voice/placeholder/odd_09.m4a", "private/voice/placeholder/odd_10.m4a", "private/voice/placeholder/odd_11.m4a", "private/voice/placeholder/odd_12.m4a", "private/voice/placeholder/ref_01.m4a", "private/voice/placeholder/ref_02.m4a", "private/voice/placeholder/ref_03.m4a", "private/voice/placeholder/ref_04.m4a", "private/voice/placeholder/ref_05.m4a", "private/voice/placeholder/ref_06.m4a", "private/voice/placeholder/ref_07.m4a", "private/voice/placeholder/ref_08.m4a", "private/voice/placeholder/ref_09.m4a", "private/voice/placeholder/ref_10.m4a", "private/voice/placeholder/ref_11.m4a", "private/voice/placeholder/ref_12.m4a", "private/voice/placeholder/ref_13.m4a", "private/voice/placeholder/ref_14.m4a", "private/voice/placeholder/ref_15.m4a", "private/voice/placeholder/ref_16.m4a", "private/voice/placeholder/ref_17.m4a", "private/voice/placeholder/step_01.m4a", "private/voice/placeholder/step_02.m4a", "private/voice/placeholder/step_03.m4a", "private/voice/placeholder/step_04.m4a", "private/voice/placeholder/step_05.m4a", "private/voice/placeholder/step_06.m4a", "private/voice/placeholder/step_07.m4a", "private/voice/placeholder/step_08.m4a", "private/voice/placeholder/step_09.m4a", "private/voice/placeholder/step_10.m4a", "private/voice/placeholder/step_11.m4a", "private/voice/placeholder/step_12.m4a", "private/voice/placeholder/step_13.m4a", "private/voice/placeholder/step_14.m4a", "private/voice/placeholder/step_15.m4a", "private/voice/placeholder/step_16.m4a", "private/voice/placeholder/step_17.m4a", "private/voice/placeholder/step_18.m4a", "private/voice/placeholder/step_19.m4a", "private/voice/placeholder/step_20.m4a", "private/voice/placeholder/step_21.m4a", "private/voice/placeholder/surprise_01.m4a", "private/voice/placeholder/surprise_02.m4a", "private/voice/placeholder/surprise_03.m4a", "private/voice/placeholder/you_01.m4a", "private/voice/placeholder/you_02.m4a", "private/voice/placeholder/you_03.m4a", "private/voice/placeholder/you_04.m4a", "private/voice/placeholder/you_05.m4a", "private/voice/placeholder/you_06.m4a", "private/voice/placeholder/you_07.m4a", "private/voice/placeholder/you_08.m4a", "private/voice/placeholder/you_09.m4a", "private/voice/placeholder/you_10.m4a", "private/voice/placeholder/you_11.m4a", "private/voice/placeholder/you_12.m4a", "private/voice/placeholder/you_13.m4a", "private/voice/placeholder/you_14.m4a", "private/voice/voices.json", "scenes/img/bear.webp", "scenes/img/bibiza.webp", "scenes/img/bouncer.webp", "scenes/img/cat.webp", "scenes/img/council.webp", "scenes/img/discoball.webp", "scenes/img/djs.webp", "scenes/img/eidinger2.webp", "scenes/img/horse.webp", "scenes/img/kevin.webp", "scenes/img/lars_disco.webp", "scenes/img/mare.webp", "scenes/img/mgk_blond.webp", "scenes/img/mgk_point.webp", "scenes/img/queens.webp", "scenes/img/rostock.webp", "scenes/img/taylor.webp", "scenes/img/truck.webp", "scenes/img/yung_chair.webp", "scenes/img/yungblud.webp", "scenes/silly.js", "scenes/stars.js"];
const NAME='vm-'+VERSION;

async function fill(){
  const cache=await caches.open(NAME);
  const drawing=p=>p.startsWith('scenes/img/');
  await cache.addAll(FILES.filter(p=>!drawing(p)));
  await Promise.allSettled(FILES.filter(drawing).map(p=>cache.add(p))); /* a missing drawing must not stop the install */
  if(VERSION!=='dev')return;
  await Promise.allSettled(['scenes/stars.js','scenes/silly.js'].map(p=>cache.add(p)));
  const get=async p=>{const r=await fetch(p);await cache.put(p,r.clone());return r.json()};
  const content=await get('private/content.json'),voices=await get('private/voice/voices.json');
  await Promise.allSettled([...Object.values(content.images),...Object.values(voices)].map(p=>cache.add('private/'+p)));
  await Promise.allSettled((content.sceneImg||[]).map(p=>cache.add(p)));
}
self.addEventListener('install',e=>e.waitUntil(fill().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys()
  .then(keys=>Promise.all(keys.filter(k=>k.startsWith('vm-')&&k!==NAME).map(k=>caches.delete(k))))
  .then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
  e.respondWith((async()=>{
    const cache=await caches.open(NAME);
    const stored=()=>cache.match(req,{ignoreSearch:true});
    if(VERSION!=='dev'){const hit=await stored();if(hit)return hit}
    try{
      const res=await fetch(req);
      if(res.ok)cache.put(req,res.clone());
      return res;
    }catch(err){
      const hit=await stored();if(hit)return hit;
      throw err;
    }
  })());
});
