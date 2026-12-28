/* Offline use. At home (VERSION 'dev'): newest file first, the copy only without network.
   Published (tools/publish.py fills the two lines): the stored copy first. */
const VERSION='01e456a77030';
const FILES=["./", "app.css", "app.js", "fonts/AbrilFatface.woff2", "fonts/Anton.woff2", "fonts/PermanentMarker.woff2", "fonts/RubikDirt.woff2", "fonts/SpecialElite.woff2", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "index.html", "manifest.webmanifest", "meta.json", "pictures.bin", "private/content.json", "private/voice/voices.json", "scenes/img/bear.webp", "scenes/img/bibiza.webp", "scenes/img/bouncer.webp", "scenes/img/cat.webp", "scenes/img/council.webp", "scenes/img/discoball.webp", "scenes/img/djs.webp", "scenes/img/eidinger2.webp", "scenes/img/horse.webp", "scenes/img/kevin.webp", "scenes/img/l_boots.webp", "scenes/img/l_bouncer.webp", "scenes/img/l_unicorn.webp", "scenes/img/lars_disco.webp", "scenes/img/m_dog.webp", "scenes/img/m_girl.webp", "scenes/img/m_guy.webp", "scenes/img/m_her.webp", "scenes/img/m_no.webp", "scenes/img/m_shiba.webp", "scenes/img/m_table.webp", "scenes/img/m_walk.webp", "scenes/img/m_yes.webp", "scenes/img/mgk_blond.webp", "scenes/img/mgk_mic.webp", "scenes/img/mgk_point.webp", "scenes/img/mgk_rose.webp", "scenes/img/o_arm.webp", "scenes/img/o_machine.webp", "scenes/img/s2_punkl.webp", "scenes/img/s2_punkr.webp", "scenes/img/s2_skeleton.webp", "scenes/img/s_boat.webp", "scenes/img/s_singer.webp", "scenes/img/taylor.webp", "scenes/img/truck.webp", "scenes/img/yung_chair.webp", "scenes/img/yungblud.webp", "scenes/life.js", "scenes/memes.js", "scenes/silly.js", "scenes/stars.js", "scenes/stars2.js"];
const NAME='vm-'+VERSION;

async function fill(){
  const cache=await caches.open(NAME);
  const drawing=p=>p.startsWith('scenes/img/');
  await cache.addAll(FILES.filter(p=>!drawing(p)));
  await Promise.allSettled(FILES.filter(drawing).map(p=>cache.add(p))); /* a missing drawing must not stop the install */
  if(VERSION!=='dev')return;
  await Promise.allSettled(['scenes/stars.js','scenes/stars2.js','scenes/memes.js','scenes/silly.js','scenes/life.js'].map(p=>cache.add(p)));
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
