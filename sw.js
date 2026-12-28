/* Offline use. At home (VERSION 'dev'): newest file first, the copy only without network.
   Published (tools/publish.py fills the two lines): the stored copy first. */
const VERSION='4c4206b528fa';
const FILES=["./", "app.css", "app.js", "fonts/AbrilFatface.woff2", "fonts/Anton.woff2", "fonts/PermanentMarker.woff2", "fonts/RubikDirt.woff2", "fonts/SpecialElite.woff2", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "index.html", "manifest.webmanifest", "meta.json", "pictures.bin", "private/content.json", "private/voice/back_01.m4a", "private/voice/back_02.m4a", "private/voice/gift_01.m4a", "private/voice/gift_02.m4a", "private/voice/gift_03.m4a", "private/voice/goal_01.m4a", "private/voice/goal_02.m4a", "private/voice/goal_03.m4a", "private/voice/goal_04.m4a", "private/voice/goal_05.m4a", "private/voice/goal_06.m4a", "private/voice/hello_01.m4a", "private/voice/hello_02.m4a", "private/voice/hello_03.m4a", "private/voice/hello_04.m4a", "private/voice/hello_05.m4a", "private/voice/hello_06.m4a", "private/voice/hello_07.m4a", "private/voice/hello_08.m4a", "private/voice/hello_09.m4a", "private/voice/hello_10.m4a", "private/voice/hello_11.m4a", "private/voice/hello_12.m4a", "private/voice/hello_13.m4a", "private/voice/hello_14.m4a", "private/voice/hello_15.m4a", "private/voice/hello_16.m4a", "private/voice/hello_17.m4a", "private/voice/hello_18.m4a", "private/voice/hello_19.m4a", "private/voice/hello_20.m4a", "private/voice/hello_22.m4a", "private/voice/hello_23.m4a", "private/voice/hello_24.m4a", "private/voice/hello_25.m4a", "private/voice/hello_26.m4a", "private/voice/hello_27.m4a", "private/voice/hello_28.m4a", "private/voice/hello_29.m4a", "private/voice/hello_30.m4a", "private/voice/hello_32.m4a", "private/voice/new_01.m4a", "private/voice/new_02.m4a", "private/voice/odd_02.m4a", "private/voice/odd_03.m4a", "private/voice/odd_06.m4a", "private/voice/odd_07.m4a", "private/voice/odd_08.m4a", "private/voice/odd_09.m4a", "private/voice/odd_11.m4a", "private/voice/odd_12.m4a", "private/voice/odd_13.m4a", "private/voice/odd_14.m4a", "private/voice/odd_18.m4a", "private/voice/odd_19.m4a", "private/voice/odd_21.m4a", "private/voice/odd_23.m4a", "private/voice/odd_25.m4a", "private/voice/odd_26.m4a", "private/voice/odd_28.m4a", "private/voice/odd_29.m4a", "private/voice/odd_34.m4a", "private/voice/odd_36.m4a", "private/voice/odd_38.m4a", "private/voice/odd_39.m4a", "private/voice/real_01.m4a", "private/voice/real_02.m4a", "private/voice/real_03.m4a", "private/voice/real_04.m4a", "private/voice/real_06.m4a", "private/voice/ref_01.m4a", "private/voice/ref_02.m4a", "private/voice/ref_03.m4a", "private/voice/ref_04.m4a", "private/voice/ref_05.m4a", "private/voice/ref_13.m4a", "private/voice/ref_14.m4a", "private/voice/ref_15.m4a", "private/voice/ref_17.m4a", "private/voice/ref_18.m4a", "private/voice/ref_19.m4a", "private/voice/ref_20.m4a", "private/voice/ref_21.m4a", "private/voice/ref_23.m4a", "private/voice/ref_24.m4a", "private/voice/ref_31.m4a", "private/voice/ref_33.m4a", "private/voice/step_01.m4a", "private/voice/step_02.m4a", "private/voice/step_03.m4a", "private/voice/step_04.m4a", "private/voice/step_05.m4a", "private/voice/step_06.m4a", "private/voice/step_07.m4a", "private/voice/step_08.m4a", "private/voice/step_09.m4a", "private/voice/step_10.m4a", "private/voice/step_11.m4a", "private/voice/step_12.m4a", "private/voice/step_13.m4a", "private/voice/step_14.m4a", "private/voice/step_15.m4a", "private/voice/step_16.m4a", "private/voice/step_17.m4a", "private/voice/step_18.m4a", "private/voice/step_19.m4a", "private/voice/step_20.m4a", "private/voice/step_21.m4a", "private/voice/surprise_01.m4a", "private/voice/surprise_02.m4a", "private/voice/surprise_03.m4a", "private/voice/voices.json", "private/voice/you_01.m4a", "private/voice/you_02.m4a", "private/voice/you_03.m4a", "private/voice/you_04.m4a", "private/voice/you_05.m4a", "private/voice/you_06.m4a", "private/voice/you_07.m4a", "private/voice/you_08.m4a", "private/voice/you_09.m4a", "private/voice/you_10.m4a", "private/voice/you_11.m4a", "private/voice/you_12.m4a", "private/voice/you_13.m4a", "private/voice/you_14.m4a", "scenes/img/bear.webp", "scenes/img/bibiza.webp", "scenes/img/bouncer.webp", "scenes/img/cat.webp", "scenes/img/council.webp", "scenes/img/discoball.webp", "scenes/img/djs.webp", "scenes/img/eidinger2.webp", "scenes/img/horse.webp", "scenes/img/kevin.webp", "scenes/img/l_boots.webp", "scenes/img/l_bouncer.webp", "scenes/img/l_unicorn.webp", "scenes/img/lars_disco.webp", "scenes/img/m_dog.webp", "scenes/img/m_girl.webp", "scenes/img/m_guy.webp", "scenes/img/m_her.webp", "scenes/img/m_no.webp", "scenes/img/m_shiba.webp", "scenes/img/m_table.webp", "scenes/img/m_walk.webp", "scenes/img/m_yes.webp", "scenes/img/mgk_blond.webp", "scenes/img/mgk_mic.webp", "scenes/img/mgk_point.webp", "scenes/img/mgk_rose.webp", "scenes/img/o_arm.webp", "scenes/img/o_machine.webp", "scenes/img/s2_punkl.webp", "scenes/img/s2_punkr.webp", "scenes/img/s2_skeleton.webp", "scenes/img/s_boat.webp", "scenes/img/s_singer.webp", "scenes/img/taylor.webp", "scenes/img/truck.webp", "scenes/img/yung_chair.webp", "scenes/img/yungblud.webp", "scenes/life.js", "scenes/memes.js", "scenes/silly.js", "scenes/stars.js", "scenes/stars2.js"];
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
