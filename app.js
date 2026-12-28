/* The app. No names, lines or pictures in here: they all come from private/ (content.json, img, voice). */

/* ---------- content and files ---------- */
const packed=!!document.querySelector('meta[name="vm-packed"]'); /* website: the pictures are encrypted */
let C=null,PACK=null,S=null;
/* how much slower a scene runs so its big moment lands on the punchline of the recording */
const FIT={odd_03:1.2,odd_07:1.3,odd_11:1.9,odd_12:2.2,odd_13:1.29,odd_21:1.2,odd_23:1.7,odd_25:1.2,odd_28:1.12,odd_29:2.3,
  odd_34:2.2,odd_36:1.2,odd_38:1.35,odd_39:1.37,real_06:1.25,ref_01:1.75,ref_02:2.2,ref_03:2.4,ref_04:2.2,ref_05:1.5,ref_13:2.3,
  ref_14:2.2,ref_15:2.3,ref_18:1.65,ref_19:1.3,ref_20:2.2,ref_23:1.6,ref_31:1.18,ref_33:1.27};
/* the animation page (gallery.html) plays in this app: nothing is read from or written to the saved goals */
const GALLERY=!packed&&new URLSearchParams(location.search).has('gallery');
const IMG={},VOICES={};
let PHOTOS=[];

const $=s=>document.querySelector(s);
const phone=$('#phone'),wall=$('#wall'),detail=$('#detail'),fxlay=$('#fxlay'),form=$('#form');
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.random()*a.length|0];
function el(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function anim(node,frames,opt){
  if(RM) frames=[{opacity:0},{opacity:1}];
  return node.animate(frames,Object.assign({fill:'both'},opt,RM?{duration:200,easing:'linear'}:null));
}

/* on a tablet the whole page is scaled up as it is and stays centred (nothing is stretched) */
var Z=1;
function fitScreen(){
  const k=Math.min(innerWidth/390,innerHeight/844),p=document.getElementById('phone');
  Z=innerWidth>=600&&k>1.02?Math.min(k,1.8):1;
  p.style.width=Z>1?'390px':'';p.style.height=Z>1?'844px':'';p.style.transform=Z>1?`scale(${Z})`:'';
}
/* ---------- textures ---------- */
function tile(size,fn){const c=document.createElement('canvas');c.width=c.height=size;fn(c.getContext('2d'),size);return c.toDataURL()}
const grain=tile(160,(g,s)=>{
  for(let i=0;i<2600;i++){g.fillStyle=`rgba(20,15,20,${rnd(.04,.2)})`;g.fillRect(Math.random()*s,Math.random()*s,rnd(.6,1.6),rnd(.6,1.6))}
  for(let i=0;i<14;i++){g.strokeStyle='rgba(20,15,20,.09)';g.beginPath();const x=Math.random()*s,y=Math.random()*s;g.moveTo(x,y);g.lineTo(x+rnd(-12,12),y+rnd(-3,3));g.stroke()}
});
const glitter=tile(120,(g,s)=>{
  g.fillStyle='#8d8b93';g.fillRect(0,0,s,s);
  const cols=['#fff','#d9d9e2','#b9b8c4','#6d6b75','#f2f2ff','#4a4850','#ff9ccb'];
  for(let i=0;i<1100;i++){const x=Math.random()*s,y=Math.random()*s,r=rnd(1,3.6);g.fillStyle=pick(cols);g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*.8,y);g.lineTo(x,y+r);g.lineTo(x-r*.8,y);g.fill()}
});
document.documentElement.style.setProperty('--grain',`url(${grain})`);
document.documentElement.style.setProperty('--glitter',`url(${glitter})`);

function torn(node,amp=1.6,n=14){
  const p=[],j=()=>rnd(0,amp).toFixed(1);
  for(let i=0;i<=n;i++)p.push(`${(i/n*100).toFixed(1)}% ${j()}%`);
  for(let i=1;i<n;i++)p.push(`${(100-j()*.7).toFixed(1)}% ${(i/n*100).toFixed(1)}%`);
  for(let i=n;i>=0;i--)p.push(`${(i/n*100).toFixed(1)}% ${(100-j()).toFixed(1)}%`);
  for(let i=n-1;i>0;i--)p.push(`${(j()*.7).toFixed(1)}% ${(i/n*100).toFixed(1)}%`);
  node.style.clipPath=`polygon(${p.join(',')})`;
  return node;
}

/* ---------- drawn bits ---------- */
const svg=(vb,w,h,inner)=>`<svg viewBox="${vb}" width="${w}" height="${h}" aria-hidden="true">${inner}</svg>`;
const PIN=(w=90)=>svg('0 0 100 40',w,w*.4,'<g fill="none" stroke="#121012" stroke-width="6" stroke-linecap="round"><path d="M10 20C10 6 30 6 30 20S10 34 14 24L86 9"/><path d="M26 27L84 32"/></g><g fill="none" stroke="#c9c8d2" stroke-width="2.5" stroke-linecap="round"><path d="M10 20C10 6 30 6 30 20S10 34 14 24L86 9"/><path d="M26 27L84 32"/></g><path d="M80 3q18 4 14 20l-4 13q-8 2-10-4z" fill="#b9b8c4" stroke="#121012" stroke-width="3"/>');
const STAPLE=svg('0 0 34 10',34,10,'<path d="M3 8V3H31V8" fill="none" stroke="#4a4850" stroke-width="3.5"/><path d="M5 2H29" stroke="#fff" stroke-width="1"/>');
function starPts(cx,cy,R,r,n,j=0){let p=[];for(let i=0;i<n*2;i++){const a=i*Math.PI/n-Math.PI/2,q=(i%2?r:R)+rnd(-j,j);p.push(`${(cx+Math.cos(a)*q).toFixed(1)},${(cy+Math.sin(a)*q).toFixed(1)}`)}return p.join(' ')}
const STAR=(w,fill)=>svg('0 0 100 100',w,w,`<polygon points="${starPts(50,50,48,21,5,5)}" fill="${fill}" stroke="#121012" stroke-width="5" stroke-linejoin="round"/>`);
const BOLT=(w,fill)=>svg('0 0 60 100',w*.6,w,`<polygon points="36,2 6,56 27,56 18,98 56,38 33,40 50,2" fill="${fill}" stroke="#121012" stroke-width="5" stroke-linejoin="round"/>`);
const ARROW=c=>svg('0 0 48 24',42,22,`<path d="M45 13C30 9 18 14 5 12M15 3L4 12L17 21" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`);
function deco(parent,html,style,boil=true){const d=el('div','deco'),i=el('div',boil?'boil':'',html);d.style.cssText=style;d.appendChild(i);parent.appendChild(d);return d}

/* ---------- ransom ---------- */
let rseed=0;
function ransom(node,text,perLetter=true){
  node.textContent='';
  node.classList.add('ransom');
  node.setAttribute('aria-label',text);
  const units=[];
  text.split(' ').forEach(word=>{
    const w=el('span','rw');w.setAttribute('aria-hidden','true');
    (perLetter?[...word]:[word]).forEach(ch=>{
      rseed+=1+(Math.random()*2|0);
      const o=el('span','rl'),i=el('i',`f${rseed%4} c${(rseed*3+(Math.random()*2|0))%5}`);
      i.textContent=ch;
      const t=perLetter?7:3.5;
      i.style.transform=`rotate(${rnd(-t,t).toFixed(1)}deg) translateY(${rnd(-.04,.04).toFixed(2)}em)`;
      if(perLetter)i.style.fontSize=rnd(.88,1.1).toFixed(2)+'em';
      o.appendChild(i);w.appendChild(o);units.push(o);
    });
    node.appendChild(w);
  });
  return units;
}
const slam=(n,delay=0,d=380)=>anim(n,[{opacity:0,transform:'scale(2.6)'},{opacity:1,transform:'scale(.82,.9)',offset:.55},{transform:'scale(1.12,.94)',offset:.75},{opacity:1,transform:'scale(1)'}],{duration:d,delay,easing:'ease-in'});

/* ---------- sound and voice ---------- */
const LOUD=2.15; /* overall volume of the effects */
let ac,master,duckG,voiceBus,dist,noiseBuf,soundOn=true,riffBus=null;
function initAudio(){
  if(ac){wakeAudio();return}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
  ac=new AC();clock={still:0,t:-1};
  /* soft limit without memory: one broken value cannot silence everything after it (a compressor stays silent) */
  const lim=ac.createGain(),clip=ac.createWaveShaper(),cc=new Float32Array(2049);
  for(let i=0;i<2049;i++)cc[i]=.8*Math.tanh((i/1024-1)*4/.8);
  clip.curve=cc;lim.gain.value=LOUD/4;lim.connect(clip);
  master=ac.createGain();duckG=ac.createGain();voiceBus=ac.createGain();
  master.gain.setValueAtTime(0,ac.currentTime);
  master.gain.linearRampToValueAtTime(soundOn?.55:0,ac.currentTime+.25);
  master.connect(duckG);duckG.connect(lim);clip.connect(ac.destination);
  voiceBus.gain.value=.95;voiceBus.connect(ac.destination);
  dist=ac.createWaveShaper();
  const c=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/511.5-1;c[i]=Math.tanh(x*6)}
  dist.curve=c;
  noiseBuf=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
  const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  /* iPhone: a silent blip inside the first tap opens this one audio path for everything later */
  const s=ac.createBufferSource();s.buffer=ac.createBuffer(1,1,22050);s.connect(ac.destination);s.start(0);
  /* inaudible noise that never stops: Safari does not put the sound output to sleep between two effects */
  const k=ac.createBufferSource(),kg=ac.createGain();k.buffer=noiseBuf;k.loop=true;kg.gain.value=.00005;k.connect(kg);kg.connect(ac.destination);k.start(0);
  ac.resume();
}
/* a watch checks twice a second whether the sound clock runs. If it stands still (Safari), the next tap starts
   the sound again from scratch, inside that tap */
let clock={still:0,t:-1};
setInterval(()=>{if(!ac)return;clock.still=ac.currentTime===clock.t?clock.still+1:0;clock.t=ac.currentTime},500);
function wakeAudio(){
  if(!ac)return;
  if(clock.still>1){
    const old=ac;stopVoice();ac=null;riffBus=null;for(const k in buffers)delete buffers[k];
    try{old.close()}catch(e){}
    initAudio();
  }else if(ac.state!=='running')ac.resume();
}
['touchend','click'].forEach(n=>addEventListener(n,wakeAudio,{capture:true,passive:true}));

const buffers={};
let voiceSrc=null,voiceTurn=0;
const duck=on=>{if(ac)duckG.gain.setTargetAtTime(on?.22:1,ac.currentTime,on?.05:.25)};
function stopVoice(){
  voiceTurn++;
  if(voiceSrc){const s=voiceSrc;voiceSrc=null;try{s.stop()}catch(e){}duck(false)}
}
function loadVoice(id){
  if(!buffers[id])buffers[id]=readBytes(VOICES[id]).then(b=>new Promise((res,rej)=>ac.decodeAudioData(b.slice().buffer,res,rej))).catch(e=>{delete buffers[id];throw e});
  return buffers[id];
}
/* resolves when the voice has finished (or at once when there is none) */
function playVoice(id,delay=0){
  stopVoice();
  const turn=voiceTurn;
  if(!soundOn||!ac||!id||!VOICES[id])return Promise.resolve();
  return Promise.all([loadVoice(id),new Promise(r=>setTimeout(r,delay))]).then(([buf])=>new Promise(res=>{
    if(turn!==voiceTurn||!soundOn)return res();
    const s=ac.createBufferSource();s.buffer=buf;s.connect(voiceBus);
    s.onended=()=>{if(voiceSrc===s){voiceSrc=null;duck(false)}res()};
    voiceSrc=s;duck(true);s.start();
    setTimeout(res,buf.duration*1000+700);
  })).catch(()=>{});
}
function env(t,peak,att,dur,dest){
  const g=ac.createGain();
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+att);
  g.gain.setValueAtTime(peak,t+att+(dur-att)*.35);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  g.connect(dest||master);return g;
}
function noise(t,dur,type,f0,f1,peak,q=1,dest){
  const s=ac.createBufferSource(),f=ac.createBiquadFilter();
  s.buffer=noiseBuf;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);
  s.connect(f);f.connect(env(t,peak,.008,dur,dest));s.start(t,Math.random());s.stop(t+dur+.02);
}
function tone(t,dur,type,f0,f1,peak,dest){
  const o=ac.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  o.connect(env(t,peak,.01,dur,dest));o.start(t);o.stop(t+dur+.02);
}
function chord(t,root,dur,peak=.14,dest){
  const pre=ac.createGain(),sh=ac.createWaveShaper(),lp=ac.createBiquadFilter();
  pre.gain.value=.5;sh.curve=dist.curve;lp.type='lowpass';lp.frequency.value=2600;
  pre.connect(sh);sh.connect(lp);lp.connect(env(t,peak,.018,dur,dest));
  [1,1.498,2,2.005].forEach((m,i)=>{const o=ac.createOscillator();o.type=i<3?'sawtooth':'square';o.frequency.value=root*m;o.detune.value=rnd(-8,8);o.connect(pre);o.start(t);o.stop(t+dur+.02)});
}
const ok=()=>ac&&soundOn;
/* ---------- sound effects: no songs. Every scene has its own sound (SIG), hits and pops change each time ---------- */
let fxOut=null; /* where a running effect goes, so a tap can cut it off */
const R1=(a,b)=>a+Math.random()*(b-a);
const seq=(n,gap,f)=>{for(let i=0;i<n;i++)f(i*gap,i)};
const T=(t,d,w,a,b,p)=>tone(t,d,w,a,b,p,fxOut),N=(t,d,w,a,b,p,q)=>noise(t,d,w,a,b,p,q||1,fxOut);
const FX={
  /* impacts */
  slam(t){N(t,.22,'lowpass',1400,120,.7);T(t,.32,'sine',R1(120,170),38,.7)},
  boom(t){T(t,.9,'sine',R1(85,115),28,.8);N(t,.3,'lowpass',500,60,.4)},
  crash(t){N(t,1.3,'highpass',R1(3500,5000),7500,.32);N(t,.12,'bandpass',2200,1200,.3);T(t,.18,'sine',150,45,.5)},
  whip(t){N(t,.14,'bandpass',600,5200,.2,2);N(t+.14,.06,'highpass',2500,6500,.75);T(t+.14,.05,'triangle',1900,300,.3)},
  boing(t){const f=R1(150,240);seq(5,.085,(d,i)=>T(t+d,.1,'triangle',f*(i%2?2.1:1.1),f*(i%2?1.1:2.1),.32*Math.pow(.78,i)))},
  gong(t){[1,2.76,4.1,5.4].forEach((m,i)=>T(t,1.7-i*.3,'sine',98*m,96*m,.32/(i+1)));N(t,.09,'lowpass',900,300,.3)},
  staples(t){seq(3,.11,d=>{N(t+d,.05,'highpass',2600,2000,.35);T(t+d,.08,'sine',240,70,.4)})},
  anvil(t){[2130,3310,4870].forEach((f,i)=>T(t,.55-i*.12,'sine',f*R1(.97,1.03),f,.13));N(t,.03,'highpass',3000,3000,.4);T(t,.12,'sine',190,70,.4)},
  zap(t){T(t,.3,'sawtooth',R1(1900,2600),90,.22);N(t,.2,'bandpass',4000,500,.2)},
  tear(t){N(t,.34,'bandpass',900,4400,.4);seq(12,.027,d=>N(t+d,.022,'highpass',R1(1500,4000),3000,.2))},
  door(t){FX.slam(t);seq(4,.05,d=>N(t+.12+d,.03,'bandpass',900,700,.2,3))},
  scratch(t){[[0,500,2600],[.13,2600,450],[.27,600,3100],[.36,3100,400]].forEach(([d,a,b])=>{N(t+d,.12,'bandpass',a,b,.5,3);T(t+d,.12,'sawtooth',a/4,b/4,.09)})},
  /* people */
  cheer(t){N(t,1.7,'bandpass',R1(650,900),1500,.26,.6);N(t+.1,1.4,'bandpass',2000,2700,.12);seq(3,.34,d=>T(t+.25+d+R1(0,.1),.24,'sine',R1(1500,1900),R1(2300,2900),.05))},
  applause(t){seq(46,.034,d=>N(t+d+R1(0,.03),.03,'bandpass',R1(900,2300),1300,R1(.1,.34),1.6))},
  claps(t){seq(4,.24,d=>[0,.012,.025].forEach(k=>N(t+d+k,.07,'bandpass',1500,1100,.4,1.4)))},
  gasp(t){N(t,.42,'bandpass',500,2700,.42,1.8);T(t+.02,.3,'sine',260,540,.06)},
  scream(t){seq(9,.07,(d,i)=>T(t+d,.085,'sawtooth',R1(620,760)+i*42,R1(700,880)+i*42,.13));N(t,.65,'bandpass',1500,2500,.16,2)},
  whistles(t){seq(4,.27,d=>{const k=t+d+R1(0,.1);T(k,.13,'sine',R1(1300,1700),R1(2300,2700),.14);T(k+.13,.16,'sine',2500,R1(1200,1600),.14)})},
  ooh(t){[210,262,330,392].forEach(f=>T(t+R1(0,.08),.95,'triangle',f*.86,f*1.12,.1));N(t,.9,'bandpass',500,1000,.14,1.5)},
  stomp(t){[0,.3,.6].forEach((d,i)=>{T(t+d,.15,'sine',120,45,.6);N(t+d,.1,'lowpass',900,200,.5);if(i===2)[0,.014,.03].forEach(k=>N(t+.9+k,.08,'bandpass',1500,1100,.45,1.4))})},
  boo(t){[190,214,240].forEach(f=>T(t,.75,'sawtooth',f,f*.72,.07));N(t,.7,'lowpass',700,400,.2)},
  kiss(t){N(t,.07,'bandpass',900,2600,.3,3);T(t+.06,.07,'sine',650,1900,.3);N(t+.12,.03,'highpass',3000,3000,.35)},
  kisses(t){seq(6,.17,d=>FX.kiss(t+d+R1(0,.05)))},
  mumble(t){seq(8,.095,d=>T(t+d,.085,'square',R1(140,250),R1(130,230),.08))},
  thud(t){T(t,.2,'sine',110,40,.8);N(t+.02,.16,'lowpass',500,90,.5);T(t+.24,.14,'sine',90,42,.5)},
  fight(t){seq(8,.13,(d,i)=>{const k=t+d+R1(0,.04);N(k,.08,'lowpass',R1(900,2200),200,.6);T(k,.09,'sine',R1(120,210),50,.5);if(i%3===1)T(k,.12,'square',R1(300,520),R1(500,900),.07)})},
  /* animals */
  clop(t){seq(9,.115,(d,i)=>{if(i%3!==2){T(t+d,.05,'triangle',i%3?760:980,420,.42);N(t+d,.03,'bandpass',1600,1200,.3,3)}})},
  neigh(t){seq(13,.055,(d,i)=>T(t+d,.06,'sawtooth',(i%2?1250:980)-i*38,(i%2?980:1250)-i*40,.14));N(t+.72,.24,'lowpass',900,300,.4)},
  bok(t){[0,.17,.34].forEach(d=>T(t+d,.07,'square',430,620,.13));T(t+.53,.32,'sawtooth',560,1080,.16);T(t+.83,.1,'sawtooth',1050,480,.12)},
  coo(t){[[0,.16],[.2,.42],[.72,.16],[.92,.34]].forEach(([d,l])=>{T(t+d,l,'sine',R1(330,350),430,.34);seq(l*24|0,1/24,k=>N(t+d+k,.022,'lowpass',500,400,.16))})},
  snort(t){[0,.42].forEach(d=>{N(t+d,.33,'lowpass',1300,260,.75);T(t+d,.3,'sawtooth',72,48,.2)})},
  bark(t){[0,.24].forEach(d=>{T(t+d,.1,'sawtooth',380,190,.28);N(t+d,.09,'bandpass',1100,600,.4,1.5)})},
  meow(t){T(t,.2,'sawtooth',480,820,.1);T(t+.18,.42,'sawtooth',820,410,.1);T(t,.55,'sine',960,860,.07)},
  buzz(t){seq(7,.12,(d,i)=>T(t+d,.13,'sawtooth',i%2?205:236,i%2?236:205,.14))},
  honk(t){[0,.22].forEach(d=>T(t+d,.17,'sawtooth',310,250,.2))},
  /* machines, objects */
  ufo(t){seq(9,.15,(d,i)=>T(t+d,.17,'sine',i%2?860:520,i%2?520:860,.18))},
  shutter(t){seq(7,.13,d=>{const k=t+d+R1(0,.05);N(k,.018,'highpass',3500,3500,.5);N(k+.035,.022,'bandpass',2200,1500,.4,2);T(k,.09,'sine',R1(4200,5200),6200,.02)})},
  siren(t){seq(4,.3,(d,i)=>T(t+d,.31,'triangle',i%2?960:640,i%2?640:960,.24))},
  horn(t){[[0,.13],[.18,.13],[.36,.6]].forEach(([d,l])=>[466,587,698].forEach(f=>T(t+d,l,'sawtooth',f,f*.985,.075)))},
  truck(t){[233,294].forEach(f=>{T(t,.24,'sawtooth',f,f,.14);T(t+.34,.75,'sawtooth',f,f*.99,.14)});N(t,1,'lowpass',240,120,.35)},
  coin(t){T(t,.08,'square',988,988,.12);T(t+.08,.42,'square',1319,1319,.12)},
  levelup(t){seq(8,.05,(d,i)=>T(t+d,.05,'square',420*(1+i*.24),440*(1+i*.24),.11));N(t+.42,.5,'highpass',6000,8000,.1)},
  faint(t){seq(6,.09,(d,i)=>T(t+d,.09,'square',900-i*125,840-i*125,.12));FX.thud(t+.58)},
  error(t){seq(5,.15,d=>{T(t+d,.05,'square',210,205,.16);T(t+d+.05,.06,'square',155,150,.16)})},
  clicks(t){seq(9,.115,d=>{N(t+d,.014,'highpass',2800,2800,.55);T(t+d,.02,'triangle',1500,900,.22)});T(t+1.1,.2,'sine',1250,1250,.2)},
  type(t){seq(15,.062,d=>N(t+d+R1(0,.025),.016,'bandpass',R1(1900,3400),2000,.6,2));T(t+1.02,.35,'sine',2350,2350,.14)},
  rewind(t){seq(20,.036,(d,i)=>T(t+d,.034,'sawtooth',500+i*85+R1(-90,90),700+i*95,.07));N(t+.76,.04,'bandpass',1400,900,.7,2);T(t+.76,.07,'sine',170,70,.6)},
  feedback(t){N(t,.03,'bandpass',900,900,.5);T(t+.08,.72,'sine',1750,2350,.12);T(t+.12,.66,'sine',1762,2390,.08);N(t+.84,.05,'lowpass',600,200,.6)},
  spark(t){seq(10,.06,d=>{const k=t+d+R1(0,.05);N(k,R1(.01,.05),'highpass',R1(2500,6000),5000,.4);T(k,.03,'square',100,100,.13)})},
  fire(t){N(t,1.5,'lowpass',420,300,.4);seq(26,.055,d=>N(t+d+R1(0,.05),R1(.008,.03),'bandpass',R1(1200,4500),1500,R1(.15,.6),2))},
  roll(t){seq(24,.034,(d,i)=>N(t+d,.034,'bandpass',1900,1500,.1+i*.014,1));FX.crash(t+.83)},
  creak(t){seq(16,.05-.0004,(d,i)=>T(t+d,.03,'sawtooth',160+i*13+R1(-9,9),130+i*13,.13));FX.slam(t+.86)},
  rubber(t){[0,.15,.34,.45].forEach((d,i)=>{T(t+d,.12,'sawtooth',900+i*190,1700+i*130,.08);N(t+d,.11,'bandpass',2100,3700,.24,7)});N(t+.72,.3,'lowpass',2600,700,.35)},
  spray(t){[0,.06,.12].forEach(d=>T(t+d,.03,'triangle',1700,1300,.24));[[.26,.3],[.62,.5]].forEach(([d,l])=>N(t+d,l,'highpass',4200,6500,.32))},
  needle(t){seq(7,.055,(d,i)=>N(t+d,.05,'bandpass',i%2?3000:700,i%2?700:3000,.32,2.5));T(t+.42,.25,'sine',120,45,.6)},
  whoosh(t){N(t,.55,'bandpass',250,3200,.5,1.6);FX.slam(t+.5)},
  spin(t){seq(14,.055,(d,i)=>N(t+d*(1+i*.045),.02,'bandpass',2400-i*70,1500,.55,4));T(t+1.25,.5,'sine',1568,1568,.16)},
  knife(t){N(t,.32,'highpass',3000,9000,.2);T(t+.05,.5,'sine',3100,3400,.08);FX.thud(t+.34)},
  glassy(t){seq(11,.045,d=>T(t+d,R1(.2,.5),'sine',R1(2100,5200),R1(2100,5200),.07))},
  pops(t){seq(9,.085,d=>T(t+d+R1(0,.03),.06,'sine',R1(260,460),R1(850,1500),.24))},
  stamp(t){[0,.34].forEach(d=>{T(t+d,.13,'sine',170,55,.7);N(t+d,.06,'lowpass',1700,500,.6)})},
  heart(t){[0,.62].forEach(d=>{T(t+d,.15,'sine',88,46,.85);T(t+d+.19,.17,'sine',74,42,.6)})},
  brainy(t){[0,.36,.72].forEach((d,i)=>T(t+d,.3,'triangle',160*Math.pow(2,i),240*Math.pow(2,i),.26));seq(8,.045,d=>T(t+1.05+d,.18,'sine',R1(1800,4200),R1(1800,4200),.07))},
  dig(t){[0,.36,.72].forEach(d=>N(t+d,.24,'bandpass',2600,700,.5,1));FX.thud(t+1.02)},
  bones(t){seq(11,.075,d=>T(t+d+R1(0,.03),.05,'triangle',R1(700,1500),R1(500,900),.34))},
  radio(t){N(t,.4,'bandpass',800,2600,.32,4);T(t+.1,.3,'sine',900,2400,.06);T(t+.48,.1,'square',1000,1000,.09);N(t+.62,.5,'bandpass',1500,1400,.14,3)},
  news(t){seq(6,.1,(d,i)=>T(t+d,.05,'square',i%2?830:1040,i%2?830:1040,.12));FX.slam(t+.68)},
  chain(t){seq(16,.05,d=>T(t+d+R1(0,.03),R1(.04,.12),'square',R1(2300,5000),R1(2300,5000),.035));FX.whip(t+.86)}
};
const SIG={mgk:'spray',yungblud:'horn',bibiza:'glassy',koletzki:'scratch',eidinger:'roll',thalia:'applause',comedy:'boing',edition:'coin',
  disco:'pops',council:'gong',tattoo:'buzz',paparazzi:'shutter',security:'siren',kevin:'boo',harness:'whip',tears:'thud',
  boot:'stamp',truck:'truck',cat:'meow',collage:'tear',poster:'staples',
  nails:'crash',alienshow:'ufo',valentine:'knife',emoworld:'whoosh',weirdrecord:'needle',kisses:'kisses',funeral:'bones',haveitall:'boom',front:'scream',
  noyes:'error',fine:'fire',walked:'creak',mind:'mumble',wild:'faint',err404:'type',doge:'bark',news:'news',review:'neigh',captcha:'clicks',
  rope:'door',mixtape:'rewind',brainclub:'zap',fakes:'pops',unicorn:'rubber',
  ref_02:'feedback',ref_03:'kiss',ref_13:'gasp'};
const FXGAIN={slam:.6,boom:.55,door:.65,thud:.6,faint:.5,creak:.55,news:.6,whoosh:.65,dig:.65,heart:.55,stamp:.7,knife:.75,needle:.8,roll:.9,crash:.8,gong:.9,boing:1.8,zap:2.2,tear:1.9,scratch:3,cheer:3,applause:3.6,claps:3,gasp:3.4,scream:3,boo:2.8,kiss:1.8,kisses:1.7,mumble:4,clop:2,neigh:3.4,bok:2.8,bark:2.2,meow:3,buzz:3.4,honk:2.6,ufo:2,siren:1.9,shutter:2,horn:2.8,truck:2,coin:2.2,levelup:3,error:2.4,type:2.2,feedback:1.7,fire:3,rubber:2.8,spin:1.8,glassy:2.2,pops:2.2,brainy:1.6,bones:2,radio:3.4,clicks:1.6,snort:1.7,spark:1.6,whistles:1.8,ooh:1.8,stomp:.75}; /* measured, so all are about equally loud */
const HITS=['slam','boom','crash','whip','boing','gong','staples','anvil','zap','tear','door','scratch'];
let hitDeck=[],lastHit='';
function playFx(name,rate=0){
  if(!ok()||!FX[name])return;
  if(!riffBus){riffBus=ac.createGain();riffBus.gain.value=.9;riffBus.connect(master)}
  const g=ac.createGain();g.gain.value=FXGAIN[name]||1;g.connect(riffBus);fxOut=g;try{FX[name](ac.currentTime+.02+rate)}finally{fxOut=null}
}
const CROWDS=['cheer','applause','whistles','ooh','stomp'];
let crowdDeck=[];
function crowdFx(){if(!crowdDeck.length)crowdDeck=CROWDS.slice().sort(()=>Math.random()-.5);playFx(crowdDeck.shift())}
function hitFx(){
  if(!hitDeck.length){hitDeck=HITS.slice().sort(()=>Math.random()-.5);if(hitDeck[0]===lastHit)hitDeck.push(hitDeck.shift())}
  lastHit=hitDeck.shift();playFx(lastHit);
}
const SFX={
  squeak(){if(!ok())return;const t=ac.currentTime;[0,.09,.18].forEach((d,i)=>{tone(t+d,.08,'sawtooth',1300+i*220,2100+i*150,.05);noise(t+d,.08,'bandpass',2500,4000,.1,6)})},
  rip(len=.35){if(!ok())return;const t=ac.currentTime;noise(t,len,'bandpass',900,4200,.35,.9);for(let i=0;i<len*40;i++)noise(t+i*len/(len*40),.025,'highpass',rnd(1500,4000),3000,rnd(.06,.22))},
  staple(d=0){if(!ok())return;const t=ac.currentTime+d;noise(t,.05,'highpass',2500,2000,.3);tone(t,.12,'sine',220,60,.4)},
  chords(){hitFx()}, /* one changing hit, no tune */
  riff(){playFx('roll');playFx('horn',1.25);playFx('cheer',1.3)}, /* the goal */
  stopRiff(){if(riffBus){riffBus.gain.setTargetAtTime(0,ac.currentTime,.08);riffBus=null}}
};
/* ---------- glitter: tiles and sprites are drawn once, then only copied ---------- */
function flakeTile(base,cols,hi){return tile(240,(g,s)=>{
  g.fillStyle=base;g.fillRect(0,0,s,s);
  for(let i=0;i<2300;i++){const x=Math.random()*s,y=Math.random()*s,r=rnd(2,6.5),a=rnd(0,3);g.fillStyle=pick(cols);g.beginPath();
    for(let k=0;k<4;k++){const q=a+k*1.5708,m=r*(k%2?.7:1);g.lineTo(x+Math.cos(q)*m,y+Math.sin(q)*m)}g.fill()}
  g.fillStyle=hi;for(let i=0;i<42;i++){const x=rnd(8,s-8),y=rnd(8,s-8),r=rnd(3,7);g.beginPath();
    g.moveTo(x,y-r);g.quadraticCurveTo(x,y,x+r,y);g.quadraticCurveTo(x,y,x,y+r);g.quadraticCurveTo(x,y,x-r,y);g.quadraticCurveTo(x,y,x,y-r);g.fill()}
})}
const SILVER=flakeTile('#8d8b93',['#fff','#e6e6ef','#b9b8c4','#6d6b75','#f2f2ff','#4a4850','#cfcedb','#ffb3d6'],'#fff');
const PINK=flakeTile('#d5106f',['#ff1f8f','#ff5aab','#ff9ccb','#a30b55','#ffd3e8','#ff2f9c','#e0e0ea','#7d0941'],'#fff');
document.documentElement.style.setProperty('--glitter',`url(${SILVER})`);
document.documentElement.style.setProperty('--glitterP',`url(${PINK})`);
function glitTape(parent,css,pink){const d=el('div','abs glit gtape'+(pink?' p':''));d.style.cssText=css;torn(d,9,28);parent.appendChild(d);return d}
/* glitter glued behind a torn sheet: shows as a border, never behind the words */
function glitEdge(pink,cls){const d=el('div','gedge glit'+(pink?' p':'')+(cls?' '+cls:''));torn(d,cls?.5:2.4,30);return d}

const CROWN=w=>`<svg class="crown" viewBox="0 0 120 72" width="${w}" aria-hidden="true"><path d="M14 66L6 16L38 40L60 6L82 40L114 16L106 66Q60 58 14 66Z" fill="#ff1f8f" stroke="#121012" stroke-width="7" stroke-linejoin="round"/><path d="M17 62L11 23L39 45L61 13L81 45L108 22L102 60" fill="none" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/><path d="M20 55Q60 47 100 55" fill="none" stroke="#d9d9e2" stroke-width="5" stroke-linecap="round"/><g fill="#faf8f1" stroke="#121012" stroke-width="3"><circle cx="6" cy="14" r="5"/><circle cx="60" cy="6" r="5"/><circle cx="114" cy="14" r="5"/></g></svg>`;
const HALO=(()=>{const c=document.createElement('canvas');c.width=c.height=420;const g=c.getContext('2d');
  for(let i=0;i<1900;i++){const a=Math.random()*6.283,d=150+(Math.random()+Math.random()+Math.random()-1.5)*42,x=210+Math.cos(a)*d,y=210+Math.sin(a)*d,r=rnd(1.5,6);
    g.fillStyle=pick(['#fff','#d9d9e2','#b9b8c4','#ff1f8f','#ff7ab9','#ff1f8f']);g.beginPath();g.moveTo(x,y-r*1.4);g.lineTo(x+r,y);g.lineTo(x,y+r*1.4);g.lineTo(x-r,y);g.fill()}
  return c.toDataURL()})();
/* a cut-out person. crown sits on the hair, halo stays behind: neither touches the face */
const CROWNAT={}; /* filled from content.json */
function star(key,height,o={}){
  const d=el('div','gstar');
  if(!IMG[key])return d; /* pictures still locked */
  if(o.halo){const h=el('img','halo');h.src=HALO;h.alt='';d.appendChild(h)}
  const im=el('img','cut');im.src=IMG[key];im.alt='';if(height)im.style.height=height+'px';d.appendChild(im);
  if(o.crown){const at=CROWNAT[key]||[52,5];d.insertAdjacentHTML('beforeend',CROWN(100));const c=d.lastElementChild;
    c.style.left=at[0]+'%';c.style.top=at[1]+'%';c.style.width=(key===C.roles.kids[0]?30:54)+'%';c.style.height='auto'}
  return d;
}
const sticker=(parent,key,css,height,o)=>{const d=star(key,height,o);d.style.cssText+=';position:absolute;'+css;parent.appendChild(d);return d};

/* ---------- particles: burst up and out, slow down, fade in place. Nothing falls. ---------- */
const fx=$('#fx'),fg=fx.getContext('2d');
let parts=[],doodle=null,dirty=false;
const MAX=RM?160:750;
const SPR=(()=>{
  const cols=['#ffffff','#d9d9e2','#b9b8c4','#ff1f8f','#ff7ab9','#ff1f8f','#8d8b93'];
  const make=(col,sp)=>{const c=document.createElement('canvas');c.width=c.height=40;const g=c.getContext('2d');g.translate(20,20);g.fillStyle=col;g.beginPath();
    if(sp){g.moveTo(0,-19);g.quadraticCurveTo(2,-2,19,0);g.quadraticCurveTo(2,2,0,19);g.quadraticCurveTo(-2,2,-19,0);g.quadraticCurveTo(-2,-2,0,-19)}
    else{g.moveTo(0,-19);g.lineTo(13,0);g.lineTo(0,19);g.lineTo(-13,0)}
    g.fill();if(sp){g.fillStyle='#fff';g.beginPath();g.arc(0,0,3.5,0,7);g.fill()}else{g.fillStyle='#ffffff88';g.beginPath();g.moveTo(0,-19);g.lineTo(0,0);g.lineTo(-13,0);g.fill()}return c};
  return {flake:cols.map(c=>make(c,false)),spark:cols.map(c=>make(c,true))};
})();
let fxD=1;
function sizeFx(){fitScreen();fxD=Math.min((devicePixelRatio||1)*Z,2.5);fx.width=phone.clientWidth*fxD;fx.height=phone.clientHeight*fxD;fg.setTransform(fxD,0,0,fxD,0,0);drawFrame()}
function burst(x,y,n,power,o={}){
  if(RM)n=n/4|0;
  for(let i=0;i<n;i++){
    const a=o.up?(x<phone.clientWidth/2?rnd(-1.55,-.8):rnd(-2.35,-1.59)):rnd(0,Math.PI*2),v=(o.up?rnd(.35,1):rnd(.15,1))*power,sp=Math.random()<.22;
    const ox=o.ring?x+Math.cos(a)*o.ring[0]:x,oy=o.ring?y+Math.sin(a)*o.ring[1]:y;
    parts.push({x:RM?ox+Math.cos(a)*v*.4:ox,y:RM?oy+Math.sin(a)*v*.4:oy,vx:RM?0:Math.cos(a)*v,vy:RM?0:Math.sin(a)*v-(o.up?0:power*.3),
      r:o.small?rnd(3,8):sp?rnd(7,15):rnd(3,8),img:pick(sp?SPR.spark:SPR.flake),sp,age:0,life:o.small?rnd(.5,1):o.ring||o.short?rnd(.7,1.5):rnd(.9,2.3),rot:rnd(0,6),spin:sp?rnd(-1.2,1.2):rnd(-5,5),ph:rnd(0,6),touch:!!o.touch});
  }
  if(parts.length>MAX)parts.splice(0,parts.length-MAX);
}
function paintFx(now,dt,frame){
  if(!parts.length&&!doodle&&!dirty)return;
  fg.clearRect(0,0,fx.width,fx.height);dirty=false;
  if(doodle&&doodle(now,frame)===false)doodle=null;
  parts=parts.filter(p=>(p.age+=dt)<p.life);
  const k=Math.pow(.06,dt);
  for(const p of parts){
    p.vx*=k;p.vy*=k;p.x+=p.vx*dt*4.2;p.y+=p.vy*dt*4.2;p.rot+=p.spin*dt;
    const fade=Math.min(1,(p.life-p.age)/(p.life*.45)),sq=RM||p.sp?1:.35+.65*Math.abs(Math.sin(p.rot+p.ph));
    const c=Math.cos(p.rot)*fxD,s=Math.sin(p.rot)*fxD,r=p.r*1.25;
    fg.globalAlpha=fade;fg.setTransform(c,s,-s*sq,c*sq,p.x*fxD,p.y*fxD);fg.drawImage(p.img,-r,-r,r*2,r*2);
  }
  fg.globalAlpha=1;fg.setTransform(fxD,0,0,fxD,0,0);
  dirty=!!(parts.length||doodle);
}

/* ---------- glitter frame around every screen + slow twinkles ---------- */
function drawFrame(){
  const cv=$('#frame'),W=phone.clientWidth,H=phone.clientHeight,d=Math.min(devicePixelRatio||1,2);
  cv.width=W*d;cv.height=H*d;const g=cv.getContext('2d');g.setTransform(d,0,0,d,0,0);
  const per=2*(W+H);
  for(let i=0;i<per*1.5;i++){
    let s=Math.random()*per,x,y,nx,ny;
    if(s<W){x=s;y=0;nx=0;ny=1}else if((s-=W)<H){x=W;y=s;nx=-1;ny=0}else if((s-=H)<W){x=W-s;y=H;nx=0;ny=-1}else{s-=W;x=0;y=H-s;nx=1;ny=0}
    const depth=Math.pow(Math.random(),1.7)*10,r=rnd(1.2,3.6),pink=Math.sin((x+y)/55)>.25;
    x+=nx*depth;y+=ny*depth;
    g.fillStyle=pick(pink?['#ff1f8f','#ff7ab9','#ff1f8f','#ffd3e8','#b90d63']:['#fff','#d9d9e2','#b9b8c4','#8d8b93','#f2f2ff']);
    g.beginPath();g.moveTo(x,y-r*1.3);g.lineTo(x+r,y);g.lineTo(x,y+r*1.3);g.lineTo(x-r,y);g.fill();
  }
}
const SPARKSVG='<svg viewBox="-10 -10 20 20" width="100%" height="100%"><path d="M0-10Q1-1 10 0Q1 1 0 10Q-1 1-10 0Q-1-1 0-10Z" fill="#fff" stroke="#ff7ab9" stroke-width=".7"/></svg>';
(function(){
  const box=$('#twinks');
  [[1,6],[97,14],[2,27],[96,37],[1,49],[98,58],[3,69],[96,79],[2,91],[95,96],[22,1],[68,1],[34,99],[77,98]].forEach((p,i)=>{
    const s=el('i','twink',SPARKSVG),z=12+(i*7%13);
    s.style.cssText=`left:${p[0]}%;top:${p[1]}%;width:${z}px;height:${z}px;margin:${-z/2}px;animation-delay:${-(i*.53%2.6)}s;animation-duration:${2.2+(i%4)*.35}s`;
    box.appendChild(s);
  });
})();
addEventListener('resize',sizeFx);sizeFx();
/* glitter answers every touch */
let lastTouch=0;
function touchGlitter(e){
  const now=performance.now();if(now-lastTouch<90)return;lastTouch=now;
  const p=phone.getBoundingClientRect();
  burst((e.clientX-p.left)/Z,(e.clientY-p.top)/Z,26,95,{small:true,touch:true});
}
phone.addEventListener('pointerdown',touchGlitter,{capture:true});
phone.addEventListener('pointermove',e=>{if(e.pressure>0&&performance.now()-lastTouch>130)touchGlitter(e)},{passive:true});
function tickBurst(btn){
  const p=phone.getBoundingClientRect(),b=btn.getBoundingClientRect(),x=(b.left-p.left+b.width/2)/Z,y=(b.top-p.top+b.height/2)/Z;
  burst(x,y,130,220,{short:true});later(()=>burst(x,y,80,180,{short:true}),90);
}

/* ---------- more people ---------- */
function wallFoot(){
  const f=$('#foot');f.querySelectorAll('.gstar,.deco').forEach(n=>n.remove());
  f.style.height='0px';const tall=Math.min(215,wall.clientHeight-f.offsetTop-20);
  if(tall<90)return;f.style.height=tall+'px';
  const R=C.roles;
  sticker(f,pick(R.foot),'left:8px;bottom:0;transform:rotate(-5deg);z-index:2',tall,{crown:true,halo:true});
  if(Math.random()<.4)sticker(f,R.sam[0],'right:10px;bottom:-4px;transform:rotate(7deg);z-index:2',tall*.72);
  else sticker(f,R.side,'right:6px;bottom:0;transform:rotate(5deg);z-index:2',tall*.86);
  deco(f,STAR(58,'#faf8f1'),'left:47%;top:8px');deco(f,STAR(34,'#ff1f8f'),'left:40%;top:70%');
}
function fillFan(t){
  const f=$('#fan');f.textContent='';const R=C.roles;
  if(t.kids){
    sticker(f,R.kids[0],'left:-4px;bottom:0;transform:rotate(-4deg)',172,{crown:true});
    sticker(f,R.kids[1],'right:-6px;bottom:4px;transform:rotate(5deg)',150);
  }else{
    sticker(f,S.tracks.indexOf(t)%2?R.side:R.extra,'left:14px;bottom:0;transform:rotate(-6deg)',160,{crown:true,halo:true});
    deco(f,STAR(76,'#ff1f8f'),'right:40px;top:30px');deco(f,BOLT(110,'#faf8f1'),'right:120px;top:40px;transform:rotate(14deg)');
  }
}
function goalPhotos(g,t,line){
  const W=phone.clientWidth,H=phone.clientHeight,R=C.roles;
  const top=line.offsetTop+line.offsetHeight+22,bottom=H-(H<720?282:310);
  const room=Math.max(130,Math.min(270,bottom-top)),y=Math.min(H-282-room*.4,top+Math.max(0,(bottom-top-room)/2));
  const put=(key,h,css,o)=>{const d=sticker(g,key,css,h,o);slam(d,0,320);SFX.staple();return d};
  if(t.kids){
    put(R.kids[0],room,`left:6px;top:${y}px;rotate:-4deg;z-index:1`,{crown:true,halo:true});
    later(()=>put(R.kids[1],room*.9,`right:2px;top:${y+room*.08}px;rotate:6deg;z-index:1`),350);
  }else{
    const sam=Math.random()<.5;
    put(pick(R.me),room,`left:${Math.max(4,W/2-room*.38-46)}px;top:${y}px;rotate:-3deg;z-index:1`,{crown:true,halo:true});
    later(()=>sam?put(R.sam[0],room*.62,`right:8px;top:${y+room*.36}px;rotate:8deg;z-index:1`)
      :put(R.side,room*.58,`right:6px;top:${y+room*.4}px;rotate:8deg;z-index:1`),350);
  }
  deco(g,STAR(62,'#ff1f8f'),`left:10px;top:${y+room-30}px;z-index:1`);deco(g,BOLT(96,'#faf8f1'),`right:10px;top:${y-6}px;transform:rotate(16deg)`);
}
function giftPhotos(g,t,card){
  g.querySelectorAll('.deco').forEach(d=>{if(d.style.zIndex==='5')d.style.top=(card.offsetTop-34)+'px'});
  const H=phone.clientHeight,R=C.roles,top=card.offsetTop,below=top+card.offsetHeight,room=Math.max(90,Math.min(220,H-below-104));
  if(t.kids){
    if(H-below>150)sticker(g,R.kids[0],`left:14px;top:${below+8}px;rotate:-5deg;z-index:4`,room,{crown:true,halo:true});
    if(H-below>150)sticker(g,R.kids[1],`right:8px;top:${below+14}px;rotate:6deg;z-index:4`,room*.92);
    sticker(g,R.sam[0],`right:22px;top:${Math.max(8,top-128)}px;rotate:8deg;z-index:2`,128);
    sticker(g,R.me[1],`left:24px;top:${Math.max(8,top-138)}px;rotate:-6deg;z-index:2`,138,{crown:true,halo:true});
  }else{
    if(H-below>150)sticker(g,pick(R.me),`left:26px;top:${below+10}px;rotate:-5deg;z-index:4`,room,{crown:true,halo:true});
    if(H-below>150)sticker(g,R.sam[0],`right:24px;top:${below+24}px;rotate:7deg;z-index:4`,room*.82);
  }
  g.querySelectorAll('.gstar').forEach((d,i)=>anim(d,[{opacity:0,transform:'scale(.2)'},{opacity:1,transform:'scale(1.08)',offset:.7},{opacity:1,transform:'none'}],{duration:360,delay:250+i*120}));
}

/* ---------- celebrations ---------- */
const ROTA=[0,'tabloid',1,'cert',2,'dog','sam']; /* the text celebrations; 'sam' carries Samuel's own lines */
let samNo=0;
const fit=(n,t,a,b,c)=>n.style.fontSize=(t.length>60?c:t.length>36?b:a)+'px';
/* shrink until the words fit their space */
function shrink(n,maxH,min=15){
  let s=parseFloat(getComputedStyle(n).fontSize);
  while(s>min&&(n.offsetHeight>maxH||n.scrollWidth>n.clientWidth+2)){s-=1;n.style.fontSize=s+'px'}
}
const boom=(ms,x,y,rx,ry,n=190)=>later(()=>{SFX.staple();shake();burst(x,y,n,130,{ring:[rx,ry]})},ms);
const NEW={
  tabloid(c,text,W,H){
    const s=el('div','news');c.appendChild(s);
    s.appendChild(glitEdge(true,'page'));s.appendChild(torn(el('div','paper'),.8,30));
    const i=el('div','in');s.appendChild(i);
    i.innerHTML=`<h4>${esc(C.art.tabloidHead)}</h4><div class="shot"><div class="rays"></div><div class="shock">${esc(C.art.tabloidShock)}</div></div><div class="say"></div>`;
    const sh=i.querySelector('.shot');
    const who=star(pick(C.roles.me),0,{crown:true,halo:true});sh.insertBefore(who,sh.lastChild);
    const say=i.querySelector('.say');ransom(say,text,false);fit(say,text,34,31,26);shrink(say,H*.24);
    anim(s,[{opacity:0,transform:'scale(.1) rotate(-720deg)'},{opacity:1,transform:'scale(1.06) rotate(1deg)',offset:.82},{opacity:1,transform:'rotate(-1.4deg)'}],{duration:520,delay:40,easing:'ease-out'});
    SFX.rip(.3);boom(520,W/2,H*.48,178,H*.31,230);
  },
  cert(c,text,W,H){
    const s=el('div','cert');c.appendChild(s);
    s.appendChild(glitEdge(false,'page'));s.appendChild(el('div','paper'));
    const i=el('div','in');s.appendChild(i);
    i.innerHTML=`<div class="seal">${STAR(74,'#ff1f8f')}</div><div class="say"></div><div class="slot"><div class="bigstamp">${esc(C.art.certStamp)}</div></div>`;
    const say=i.querySelector('.say');say.textContent=text;fit(say,text,40,35,28);shrink(say,H*.34);
    anim(s,[{opacity:0,transform:`translateY(${H*.6}px) rotate(14deg)`},{opacity:1,transform:'translateY(-12px) rotate(-2deg)',offset:.75},{opacity:1,transform:'rotate(.8deg)'}],{duration:420,delay:40,easing:'ease-out'});
    const st=i.querySelector('.bigstamp');
    anim(st,[{opacity:0,transform:'scale(3.4) rotate(-30deg)'},{opacity:1,transform:'scale(.9) rotate(-8deg)',offset:.75},{opacity:1,transform:'scale(1) rotate(-7deg)'}],{duration:300,delay:620,easing:'ease-in'});
    later(()=>{SFX.staple();SFX.chords(1);shake();burst(W/2,H*.5,240,150,{ring:[172,165]});
      if(!RM)s.animate([{translate:'0 0'},{translate:'0 12px'},{translate:'0 -4px'},{translate:'0 0'}],{duration:220})},840);
  },
  dog(c,text,W,H){
    const say=el('div','strip bg dsay');c.appendChild(say);ransom(say,text,false);fit(say,text,36,32,27);shrink(say,H*.4);
    const d=el('div','dogbox');c.appendChild(d);
    const who=star(C.roles.dog,Math.min(360,H*.42),{halo:true});d.appendChild(who);
    const b=el('div','bubble',esc(C.art.bubble).replace('\n','<br>'));d.appendChild(b);
    anim(d,[{opacity:0,transform:'translateY(60%)'},{opacity:1,transform:'translateY(-4%)',offset:.7},{opacity:1,transform:'none'}],{duration:380,delay:80,easing:'ease-out'});
    slam(say,240,340);slam(b,560,300);
    SFX.squeak();boom(420,W*.4,H*.7,135,165);later(()=>SFX.squeak(),700);
  },
  sam(c,text,W,H){
    const b=el('div','samsay');c.appendChild(b);
    b.appendChild(el('div','shape'));const t=el('div','say');b.appendChild(t);t.textContent=text;fit(t,text,42,36,31);shrink(t,H*.3);
    const who=star(C.roles.sam[samNo++%C.roles.sam.length],Math.min(350,H*.4),{halo:true});who.classList.add('sam');c.appendChild(who);
    anim(who,[{opacity:0,transform:'translate(70%,30%) rotate(30deg)'},{opacity:1,transform:'translate(-3%,0) rotate(-3deg)',offset:.72},{opacity:1,transform:'rotate(3deg)'}],{duration:420,delay:60,easing:'ease-out'});
    slam(b,300,360);boom(460,W*.6,H*.74,140,160,220);
  }
};

/* ---------- state ---------- */
const KEY='vm.state';
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const daysSince=day=>Math.round((Date.parse(today())-Date.parse(day))/864e5)||0;
const isObj=o=>o&&typeof o==='object'&&!Array.isArray(o);
const cleanCell=c=>isObj(c)&&(Number.isInteger(c.r)||typeof c.f==='string')?Object.assign({},c,{done:!!c.done}):null;
function cleanTrack(t){
  if(!isObj(t)||typeof t.id!=='string'||!Array.isArray(t.cells))return null;
  const cells=t.cells.map(cleanCell);
  if(!cells.length||cells.includes(null))return null;
  return Object.assign({},t,{cells,bonus:(Array.isArray(t.bonus)?t.bonus:[]).map(cleanCell).filter(Boolean),
    name:String(t.name||''),from:String(t.from||'me'),reward:t.reward?String(t.reward):null,
    milestones:Array.isArray(t.milestones)?t.milestones.map(String):[],
    opened:!!t.opened,claimed:!!t.claimed,finished:!!t.finished,day:typeof t.day==='string'?t.day:today()});
}
const strings=a=>Array.isArray(a)?a.filter(x=>typeof x==='string'):[];
const cleanDeck=d=>({q:strings(d&&d.q),last:strings(d&&d.last),known:strings(d&&d.known)});
function loadState(){
  let raw=null,o=null;
  try{raw=GALLERY?null:localStorage.getItem(KEY);o=JSON.parse(raw)}catch(e){try{localStorage.setItem(KEY+'.broken',raw)}catch(x){}}
  if(!isObj(o))o={};
  S={v:2,tracks:(Array.isArray(o.tracks)?o.tracks:[]).map(cleanTrack).filter(Boolean),
    deleted:Array.isArray(o.deleted)?o.deleted:[],bags:isObj(o.bags)?o.bags:{},last:isObj(o.last)?o.last:{},
    rot:Number.isInteger(o.rot)&&o.rot>=0?o.rot:0,sound:o.sound!==false,
    deck:cleanDeck(o.deck),sceneAt:isObj(o.sceneAt)?o.sceneAt:{},
    lastSeen:typeof o.lastSeen==='string'?o.lastSeen:null};
  soundOn=S.sound;
}
function save(){if(GALLERY)return;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}

function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
/* mixed bag: nothing repeats until everything was used */
function draw(name,ids){
  let bag=(Array.isArray(S.bags[name])?S.bags[name]:[]).filter(id=>ids.includes(id));
  if(!bag.length){
    bag=shuffle(ids.slice());
    if(bag.length>1&&bag[bag.length-1]===S.last[name])bag.unshift(bag.pop());
  }
  const id=bag.pop();S.bags[name]=bag;S.last[name]=id;return id;
}
const byId={},fillById={};
const line=(name,list)=>byId[draw(name,list.map(l=>l.id))];
const samPool=()=>C.pools.step.filter(l=>l.s);
/* lines for the celebrations without their own drawing */
const genericPool=()=>[...C.pools.step.filter(l=>!l.s),...C.pools.you].filter(l=>!sceneFor(l.id));

/* n small steps: none twice, and none that another open track already uses while enough are left */
function pickFillers(n,own){
  const taken=new Set((own||[]));
  const busy=new Set(S.tracks.filter(t=>!t.finished).flatMap(t=>[...t.cells,...t.bonus]).map(c=>c.f).filter(Boolean));
  const all=shuffle(C.fill.map(f=>f.id).filter(id=>!taken.has(id)));
  const out=[...all.filter(id=>!busy.has(id)),...all.filter(id=>busy.has(id))].slice(0,n);
  while(out.length<n)out.push(pick(C.fill).id);
  return shuffle(out);
}
/* the milestones' places: spread evenly, the last number is always the last milestone */
const starAt=(n,m)=>Array.from({length:m},(_,k)=>Math.round(n*(k+1)/m)-1);
/* builds the numbers of a track; ticks that exist already survive an edited track file */
function makeCells(n,m,old=[]){
  const stars=starAt(n,m),kept=old.filter(c=>c.f&&fillById[c.f]).slice(0,n-m);
  const more=pickFillers(n-m-kept.length,kept.map(c=>c.f)).map(f=>({f,done:false}));
  const small=[...kept,...more];
  return Array.from({length:n},(_,k)=>{
    const r=stars.indexOf(k);
    if(r<0)return small.shift();
    const was=old.find(c=>c.r===r);
    return {r,done:!!(was&&was.done)};
  });
}
const nDone=t=>t.cells.filter(c=>c.done).length;
const allDone=t=>t.cells.every(c=>c.done);
const progress=t=>nDone(t)/t.cells.length; /* exactly 1/N per number; bonus steps do not count */
const cellText=(t,c)=>c.r!=null?t.milestones[c.r]:fillById[c.f].step;
const prize=t=>t.gift||t.reward;
const hidden=t=>t.from.trim().toLowerCase()!=='me'; /* from somebody else: stays sealed */
const isSurprise=t=>!!t.surprise;
const toClaim=t=>hidden(t)&&!t.claimed; /* a present from somebody else she has not claimed yet */
const locksText=t=>toClaim(t)&&t.claim==='before'; /* its words only make sense after the message is sent */
const locked_=(t,k)=>k===t.cells.length-1&&!t.cells[k].done&&!t.cells.slice(0,-1).every(c=>c.done);

/* keep tracks in step with content.json (edited LINES.md or track files) */
function syncTracks(){
  for(const c of C.tracks){
    if(S.deleted.includes(c.id))continue;
    const n=c.steps,m=c.milestones.length;
    let t=S.tracks.find(x=>x.id===c.id);
    const fresh=!t;
    if(fresh){t={id:c.id,cells:[],bonus:[],opened:false,finished:false,day:today()}}
    Object.assign(t,{src:'content',name:c.name,from:c.from,gift:c.gift,reward:null,surprise:c.surprise,claim:c.claim,message:c.message,kids:c.kids,compliments:c.compliments,milestones:c.milestones});
    const fits=t.cells.length===n&&t.cells.filter(x=>x.r!=null).length===m&&starAt(n,m).every((k,r)=>t.cells[k].r===r)&&t.cells.every(x=>x.r!=null||fillById[x.f]);
    if(!fits)t.cells=makeCells(n,m,t.cells);
    if(fresh)S.tracks.push(t);
  }
  S.tracks=S.tracks.filter(t=>t.src!=='content'||C.tracks.some(c=>c.id===t.id));
  for(const t of S.tracks){
    if(t.src!=='content'){t.gift=null;t.kids=false;t.compliments=false;t.surprise=hidden(t);t.claim='after';t.message=C.art.claimOwn.replace('{goal}',()=>t.name)}
    t.cells=t.cells.filter(x=>x.r!=null?x.r<t.milestones.length:fillById[x.f]);
    t.bonus=t.bonus.filter(x=>fillById[x.f]);
    t.finished=t.finished&&allDone(t);
  }
  S.tracks=S.tracks.filter(t=>t.cells.length);
}
/* small steps all gone but milestones still open: one bonus number per new day */
function daily(){
  const d=today();let changed=false;
  for(const t of S.tracks){
    if(!(d>t.day))continue;
    t.day=d;changed=true;
    const small=t.cells.filter(c=>c.f),open=t.cells.some(c=>c.r!=null&&!c.done);
    if(open&&small.every(c=>c.done)&&t.bonus.every(c=>c.done)){
      const used=[...small,...t.bonus].map(c=>c.f);
      t.bonus.push({f:pickFillers(1,used.length<C.fill.length?used:[])[0],done:false,day:d});
    }
  }
  return changed;
}

/* ---------- progress scribble ---------- */
const bars=[];
function addBar(cv,t,big){const b={cv,t,big,cur:progress(t)};bars.push(b);drawBar(b,0);return b}
function hash(n){const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)}
function drawBar(b,frame){
  const cv=b.cv,w=cv.clientWidth,h=cv.clientHeight;if(!w)return;
  const d=Math.min(devicePixelRatio||1,2);
  if(cv.width!==(w*d|0)){cv.width=w*d;cv.height=h*d}
  const g=cv.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);
  const mid=h/2,x0=10,x1=w-44,L=x1-x0,amp=h*.24,n=b.t.cells.length;
  g.lineCap=g.lineJoin='round';
  g.strokeStyle='#12101288';g.lineWidth=2;g.setLineDash([6,6]);g.beginPath();g.moveTo(x0,mid);g.lineTo(x1+6,mid);g.stroke();g.setLineDash([]);
  b.t.cells.forEach((c,i)=>{if(c.r==null||i===n-1)return;const x=x0+L*(i+1)/n;g.beginPath();g.moveTo(x-2,mid-9);g.lineTo(x+2,mid+9);g.stroke()});
  if(b.cur>.005){
    for(let pass=0;pass<2;pass++){
      g.strokeStyle=pass?'#ff5aab':'#ff1f8f';g.lineWidth=pass?3:(b.big?12:9);g.beginPath();
      const end=b.cur*L,loops=pass?13:8.5;
      for(let s=0;s<=end;s+=2.5){
        const a=s/loops+pass*2,k=Math.floor(s/9)+pass*99+frame*17;
        const x=x0+s+Math.sin(a)*4+(hash(k)-.5)*3, y=mid+Math.cos(a)*amp*(.7+.3*hash(Math.floor(s/22)+pass))+(hash(k+5)-.5)*3;
        s?g.lineTo(x,y):g.moveTo(x,y);
      }
      g.stroke();
    }
  }
  /* the envelope at the end */
  const ex=w-36,full=b.cur>.995;
  g.save();g.translate(ex+16,mid);g.rotate((frame%3-1)*.03+.08);
  g.fillStyle=full?'#ff1f8f':'#faf8f1';g.strokeStyle='#121012';g.lineWidth=2.5;
  g.fillRect(-15,-11,30,22);g.strokeRect(-15,-11,30,22);
  g.beginPath();g.moveTo(-15,-11);g.lineTo(0,3);g.lineTo(15,-11);g.stroke();
  g.restore();
}
/* ---------- main loop ---------- */
let prev=performance.now(),boilT=0,frame=0;
function loop(now){
  const dt=Math.min(.05,(now-prev)/1000);prev=now;
  boilT+=dt;const boil=!RM&&boilT>.11;if(boil){boilT=0;frame=(frame+1)%3}
  for(const b of bars){
    if(!b.cv.isConnected)continue;
    const tgt=progress(b.t),diff=tgt-b.cur;
    if(Math.abs(diff)>.002){b.cur+=RM?diff:diff*Math.min(1,dt*7);drawBar(b,frame)}
    else if(diff){b.cur=tgt;drawBar(b,frame)}
    else if(boil)drawBar(b,frame);
  }
  paintFx(now,dt,frame);
  requestAnimationFrame(loop);
}

/* ---------- start screen ---------- */
const start=$('#start'),startBtn=start.querySelector('button');
function buildStart(){
  startBtn.appendChild(el('div','paper'));
  const g=el('div','abs glit boil');g.style.cssText='left:-30px;width:460px;top:5%;height:62px;transform-origin:center;';torn(g,14,24);
  const gw=deco(startBtn,'','left:0;right:0;top:0;height:100%',false);gw.firstChild.style.cssText='position:relative;height:100%';gw.firstChild.appendChild(g);
  const d1=el('div','dots');d1.style.cssText='width:300px;height:300px;right:-110px;top:14%;--c:#ff1f8f';startBtn.appendChild(d1);
  const d2=el('div','dots');d2.style.cssText='width:340px;height:340px;left:-150px;bottom:-60px';startBtn.appendChild(d2);
  deco(startBtn,svg('0 0 400 180',420,190,'<path d="M8 120C90 40 150 30 190 60S120 160 100 110 260 20 320 70 260 150 250 100 340 40 395 55M30 140C140 90 260 120 385 96" fill="none" stroke="#ff1f8f" stroke-width="13" stroke-linecap="round"/>'),'left:-14px;top:36%;opacity:.9');
  glitTape(startBtn,'left:-24px;right:-24px;top:-6px;height:44px;transform:rotate(-2.5deg)',true);
  glitTape(startBtn,'left:-24px;right:-24px;bottom:-4px;height:46px;transform:rotate(2deg)');
  const n=el('div');n.id='startName';n.style.zIndex=3;startBtn.appendChild(n);
  ['VALIDATE','ME,','BITCH!'].forEach((t,i)=>{const r=el('div','l'+(i+1));n.appendChild(r);ransom(r,t)});
  const me=star(C.roles.hero,0,{crown:true,halo:true});me.id='startMe';startBtn.appendChild(me);
  deco(startBtn,STAR(70,'#ff1f8f'),'left:16px;top:9%');
  deco(startBtn,STAR(46,'#faf8f1'),'right:30px;bottom:34%;z-index:4');
  deco(startBtn,BOLT(120,'#121012'),'right:12px;bottom:6%;transform:rotate(14deg)');
  deco(startBtn,PIN(130),'left:14px;bottom:9%;transform:rotate(-16deg);z-index:4');
  [['-22px','4%','-38deg'],['318px','1%','34deg']].forEach(a=>{const t=el('div','tape');t.style.cssText=`left:${a[0]};top:${a[1]};transform:rotate(${a[2]})`;startBtn.appendChild(t)});
}

/* split a node into two torn halves */
function halves(src,parent){
  const jag=[];for(let i=0;i<=16;i++)jag.push([50+(i%2?4:-4)+rnd(-3,3),i/16*100]);
  const path=jag.map(p=>`${p[0].toFixed(1)}% ${p[1].toFixed(1)}%`).join(',');
  return [`polygon(0 0,${path},0 100%)`,`polygon(100% 0,${path},100% 100%)`].map(clip=>{
    const h=el('div','half'),c=src.cloneNode(true);
    h.style.clipPath=clip;c.removeAttribute('id');c.classList.remove('hide');
    c.style.cssText+=';position:absolute;inset:0;z-index:auto;overflow:hidden';
    h.appendChild(c);parent.appendChild(h);
    const a=src.querySelectorAll('canvas'),b=c.querySelectorAll('canvas');
    a.forEach((cv,i)=>{if(cv.width&&cv.height){b[i].width=cv.width;b[i].height=cv.height;b[i].getContext('2d').drawImage(cv,0,0)}});
    c.scrollTop=src.scrollTop;
    return h;
  });
}
function tearApart(hs,dur){
  hs.forEach((h,i)=>{const s=i?1:-1;
    if(RM)h.animate([{opacity:1},{opacity:0}],{duration:300,fill:'forwards'});
    else h.animate([{transform:'none'},{transform:`translateX(${s*4}%) rotate(${s*2}deg)`,offset:.2},{transform:`translateX(${s*108}%) translateY(-3%) rotate(${s*19}deg)`}],{duration:dur,easing:'cubic-bezier(.6,0,.6,1)',fill:'forwards'});
  });
}

function greet(delay){
  const away=S.lastSeen?daysSince(S.lastSeen):0;
  const l=away>=2?line('back',C.pools.back):line('hello',C.pools.hello);
  $('#greet span').textContent=l.text;
  slam($('#greet'),delay,500);
  playVoice(l.id,delay+150);
  S.lastSeen=today();save();
}

let started=false,wantStart=false;
const drawings=[]; /* kept, so a scene never starts empty */
function preloadDrawings(){
  for(const src of C.sceneImg||[]){const i=new Image();i.src=src;drawings.push(i)}
}
startBtn.addEventListener('click',()=>{
  if(started)return;
  if(!S){initAudio();wantStart=true;return} /* tapped while still loading: opens as soon as it can */
  started=true;
  initAudio();preloadDrawings();SFX.rip(.55);SFX.chords(2);SFX.staple(.55);
  const hs=halves(start,fxlay);
  start.classList.add('hide');
  tearApart(hs,900);
  burst(phone.clientWidth/2,phone.clientHeight*.5,300,260);
  setTimeout(()=>hs.forEach(h=>h.remove()),950);
  greet(250);
  wall.querySelectorAll('.card').forEach((c,i)=>anim(c,[{opacity:0,transform:`translateY(-30px) scale(1.25) rotate(${i%2?9:-9}deg)`},{opacity:1,transform:`scale(.97) rotate(var(--r))`,offset:.7},{opacity:1,transform:'rotate(var(--r))'}],{duration:330,delay:400+i*140,easing:'ease-in'}).finished.then(a=>a.cancel()));
});

/* ---------- wall ---------- */
function buildWall(){
  const w=$('#wallIn');
  const scraps=[['-30px','90px','190px','150px','#ece8dc',8,.16],['220px','30px','220px','130px','#ff1f8f',-11,.4],['-50px','360px','160px','260px','#8d8b93',-6,.35],['260px','470px','180px','240px','#ece8dc',9,.2],['40px','690px','260px','180px','#ff1f8f',4,.35]];
  scraps.forEach(s=>{const d=el('div','scrap');d.style.cssText=`left:${s[0]};top:${s[1]};width:${s[2]};height:${s[3]};background:${s[4]};transform:rotate(${s[5]}deg);opacity:${s[6]}`;torn(d,7,12);w.prepend(d)});
  [...w.children].filter(c=>!c.classList.contains('scrap')).forEach(c=>{if(!c.style.position)c.style.position='relative'});
  ransom($('#logo'),'VALIDATE ME, BITCH!');
  const f=$('#foot');
  glitTape(f,'left:-30px;right:-30px;top:30px;height:44px;transform:rotate(-4deg)',true);
  glitTape(f,'left:-30px;right:-30px;top:96px;height:30px;transform:rotate(2.5deg)');
}
const PADLOCK=svg('0 0 24 28',20,24,'<path d="M6 13V8a6 6 0 0 1 12 0v5" fill="none" stroke="#121012" stroke-width="3.5"/><rect x="2" y="12" width="20" height="15" fill="#ff1f8f" stroke="#121012" stroke-width="3"/><path d="M12 17v5" stroke="#121012" stroke-width="3"/>');
const rots=[-2.4,1.9,-1.3];
const fromTag=t=>'from '+esc(t.from);
function renderCards(){
  const box=$('#cards');box.textContent='';
  for(let i=bars.length-1;i>=0;i--)if(!bars[i].big)bars.splice(i,1);
  S.tracks.forEach((t,i)=>{
    const c=el('button','card k'+i%3);c.style.setProperty('--r',rots[i%3]+'deg');
    c.appendChild(torn(el('div','paper'),2.6,18));
    const rew=!prize(t)?'<span></span>':hidden(t)||t.opened?`<span class="rew">${t.opened?'opened':PADLOCK+'sealed'}</span>`:`<span class="rew own">${esc(t.reward)}</span>`;
    c.insertAdjacentHTML('beforeend',`<span class="in"><h2>${esc(t.name)}</h2><canvas class="prog"></canvas><span class="meta"><span class="tag">${fromTag(t)}</span><span class="count">${nDone(t)}/${t.cells.length}</span>${rew}</span></span>`);
    if(i%3===0){const tp=el('div','tape');tp.style.cssText='left:-16px;top:-4px;transform:rotate(-40deg)';c.appendChild(tp);const tp2=el('div','tape');tp2.style.cssText='right:-18px;top:0;transform:rotate(38deg)';c.appendChild(tp2)}
    if(i%3===1){const s=el('div','deco',STAPLE);s.style.cssText='left:24px;top:8px;transform:rotate(-8deg)';c.appendChild(s);const s2=el('div','deco',STAPLE);s2.style.cssText='right:26px;top:10px;transform:rotate(12deg)';c.appendChild(s2)}
    if(i%3===2)deco(c,PIN(84),'right:-14px;top:-16px;transform:rotate(24deg)');
    c.addEventListener('click',()=>openTrack(t,c));
    c.prepend(glitEdge(i%2===0));
    box.appendChild(c);
    addBar(c.querySelector('canvas'),t,false);
  });
  wallFoot();
}

/* ---------- track: the numbers ---------- */
let cur=null,curRot=0;
function envelopeSVG(part){
  const body='<rect x="4" y="10" width="242" height="134" fill="#faf8f1" stroke="#121012" stroke-width="4"/><path d="M4 144L96 78M246 144L154 78" stroke="#121012" stroke-width="3" fill="none"/>';
  const flap='<path d="M4 10L125 100L246 10Z" fill="#ff1f8f" stroke="#121012" stroke-width="4" stroke-linejoin="round"/><g transform="rotate(-24 34 22)"><rect x="-6" y="12" width="84" height="22" fill="#d9d2b8" opacity=".85"/></g><g transform="rotate(27 214 24)"><rect x="170" y="14" width="88" height="22" fill="#d9d2b8" opacity=".85"/></g>';
  const pin=`<g transform="translate(76 76) rotate(-7)">${PIN(100)}</g>`;
  return svg('0 0 250 148',250,148,part==='flap'?flap+pin:part==='body'?body:body+flap+pin);
}
const SCRIB='<svg class="scrib" viewBox="0 0 60 60" preserveAspectRatio="none" aria-hidden="true"><path d="M6 44L20 18L26 42L40 14L44 40L56 20" fill="none" stroke="#121012" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 44L20 18L26 42L40 14L44 40L56 20" fill="none" stroke="#ff1f8f" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const STARBG=fill=>`<svg class="shape" viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,2 63,32 97,35 71,58 80,95 50,75 20,95 29,58 3,35 37,32" fill="${fill}" stroke="#121012" stroke-width="5" stroke-linejoin="round"/></svg>`;
function cellButton(t,c,k,label){
  const isStar=c.r!=null,b=el('button','cell'+(isStar?' star':''));
  b.style.setProperty('--r',((hash(k+1)-.5)*9).toFixed(1)+'deg');
  if(isStar)b.innerHTML=STARBG('#ff1f8f');
  else b.appendChild(torn(el('span','bit c'+[1,0,3,1,4,2,1][k%7]),5,6));
  b.insertAdjacentHTML('beforeend',`<span class="n f${k%4}">${label}</span>`);
  paintCell(t,c,b,label==='+'?-1:k);
  b.addEventListener('click',()=>openCell(t,c,b,label,label==='+'?-1:k));
  return b;
}
function paintCell(t,c,b,k){
  const shut=k>=0&&locked_(t,k);
  b.classList.toggle('done',c.done);b.classList.toggle('shut',shut);
  b.setAttribute('aria-pressed',c.done);
  b.querySelectorAll('.scrib,.lock').forEach(n=>n.remove());
  if(c.done)b.insertAdjacentHTML('beforeend',SCRIB);
  if(shut)b.insertAdjacentHTML('beforeend',`<span class="lock">${PADLOCK}</span>`);
}
function paintGrid(){
  const t=cur,all=[...t.cells,...t.bonus];
  document.querySelectorAll('#grid .cell').forEach((b,i)=>paintCell(t,all[i],b,i<t.cells.length?i:-1));
}
function buildReward(){
  const t=cur,r=$('#reward');r.textContent='';
  if(prize(t)){
    if(t.opened){
      const c=el('button','tag won',locksText(t)?'CLAIM YOUR GIFT':esc(prize(t)));c.addEventListener('click',()=>showGift(t));r.appendChild(c);
    }else{
      const open=t.finished;
      const e=el(open?'button':'div','env',envelopeSVG()+`<div class="lab">${hidden(t)?fromTag(t):esc(t.reward)}</div>`);
      if(open){e.setAttribute('aria-label','Open present');e.addEventListener('click',()=>giftMoment(t))}
      r.appendChild(e);
      shrink(e.querySelector('.lab'),46,11);
      if(!open&&hidden(t))r.appendChild(el('div','stamp','sealed'));
    }
  }
  if(t.finished){
    const a=el('button','again','PLAY AGAIN');a.addEventListener('click',()=>goal(t,true));r.appendChild(a);
  }
}
function openTrack(t,card){
  cur=t;curRot=rots[Math.max(0,S.tracks.indexOf(t))%3];
  detail.textContent='';detail.classList.remove('hide');detail.scrollTop=0;
  for(let k=bars.length-1;k>=0;k--)if(bars[k].big)bars.splice(k,1);
  const page=el('div');page.id='page';
  page.appendChild(glitEdge(true,'page'));
  page.appendChild(torn(el('div','paper'),.9,26));
  const d=el('div','dots');d.style.cssText='width:220px;height:220px;right:-30px;top:-20px;--c:#ff1f8f';page.appendChild(d);
  const inn=el('div','in');page.appendChild(inn);
  inn.innerHTML=`<div class="top"><button id="back" aria-label="Back">${ARROW('#faf8f1')}</button><span class="tag">${fromTag(t)}</span></div><div id="title"></div><canvas id="pprog"></canvas><div id="grid"></div><div id="reward"></div><div id="fan"></div><button id="del">DELETE TRACK</button>`;
  detail.appendChild(page);
  ransom($('#title'),t.name.toUpperCase(),false);shrink($('#title'),96,18);
  const tp=el('div','tape');tp.style.cssText='left:50%;margin-left:-40px;top:-6px;transform:rotate(-4deg)';page.appendChild(tp);
  const grid=$('#grid');
  t.cells.forEach((c,k)=>grid.appendChild(cellButton(t,c,k,k+1)));
  t.bonus.forEach((c,k)=>grid.appendChild(cellButton(t,c,t.cells.length+k,'+')));
  addBar($('#pprog'),t,true);
  buildReward();
  fillFan(t);
  glitTape(page,'left:-6px;right:-6px;bottom:-4px;height:26px;transform:rotate(-.8deg)');
  $('#back').addEventListener('click',closeTrack);
  $('#del').addEventListener('click',()=>askDelete(t));
  if(card){
    SFX.rip(.28);
    const a=card.getBoundingClientRect(),p=phone.getBoundingClientRect();
    const dy=(a.top-p.top)/Z;
    anim(page,[{transform:`translateY(${dy}px) scale(.92,.3) rotate(${curRot}deg)`,opacity:.9},{transform:'translateY(-14px) scale(1.04,1.03) rotate(-2deg)',opacity:1,offset:.6},{transform:'translateY(4px) scale(.99) rotate(.6deg)',offset:.82},{transform:'none',opacity:1}],{duration:380,easing:'ease-out'}).finished.then(x=>x.cancel());
    detail.animate([{opacity:.3},{opacity:1}],{duration:200});
  }
}
function closeTrack(){
  clearCele();SFX.staple();
  detail.classList.add('hide');detail.textContent='';cur=null;
  renderCards();
}

/* ---------- one number, opened ---------- */
const CHECK=`<svg viewBox="0 0 90 80" width="96" height="86" aria-hidden="true"><path d="M8 14L70 10L68 72L6 68L12 12" fill="#faf8f1" stroke="#121012" stroke-width="6" stroke-linejoin="round"/><path class="tick" d="M18 38L38 58L86 4" fill="none" stroke="#ff1f8f" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function openCell(t,c,btn,label,k){
  if(cur!==t)return;
  if(k>=0&&locked_(t,k)){ /* the last star waits for all the others */
    SFX.staple();
    if(!RM)btn.animate([{translate:'0 0'},{translate:'-7px 0'},{translate:'6px 0'},{translate:'-4px 0'},{translate:'0 0'}],{duration:320});
    return;
  }
  clearCele();
  const box=el('div');box.id='card';box.appendChild(el('div','dim'));
  const slip=el('div','slip');box.appendChild(slip);
  slip.appendChild(glitEdge(c.r!=null,'page'));
  slip.appendChild(torn(el('div','paper'),1.6,22));
  slip.insertAdjacentHTML('beforeend',`<div class="in"><div class="top"><span class="num${c.r!=null?' star':''}">${c.r!=null?STARBG('#ff1f8f'):''}<b>${label}</b></span><button class="shutit" aria-label="Close">×</button></div><div class="task"></div><button class="bigbox" aria-pressed="${c.done}" aria-label="Done">${CHECK}</button></div>`);
  phone.appendChild(box);
  const task=slip.querySelector('.task');task.textContent=cellText(t,c);
  if(task.textContent.length>60)task.style.fontSize='26px';
  shrink(task,phone.clientHeight*.4,18);
  const p=phone.getBoundingClientRect(),a=btn.getBoundingClientRect(),s=slip.getBoundingClientRect();
  anim(slip,[{transform:`translate(${(a.left+a.width/2-s.left-s.width/2)/Z}px,${(a.top+a.height/2-s.top-s.height/2)/Z}px) scale(.12) rotate(-12deg)`,opacity:.6},{transform:'scale(1.04) rotate(1.5deg)',opacity:1,offset:.75},{transform:'rotate(-.6deg)',opacity:1}],{duration:300,easing:'ease-out'});
  SFX.rip(.2);
  const close=()=>{clearCele();SFX.staple()};
  box.querySelector('.dim').addEventListener('click',close);
  slip.querySelector('.shutit').addEventListener('click',close);
  const check=slip.querySelector('.bigbox');
  if(!c.done&&k===t.cells.length-1&&isSurprise(t)){
    let sprung=false;
    const spring=()=>{if(!sprung){sprung=true;surprise(t,c,box,check)}};
    check.addEventListener('click',spring);
    later(spring,2500); /* time to read the task */
    return;
  }
  check.addEventListener('click',()=>{
    if(!box.isConnected||box.dataset.busy)return;box.dataset.busy=1;
    c.done=!c.done;check.setAttribute('aria-pressed',c.done);
    if(!c.done){ /* quiet undo */
      t.finished=false;save();paintGrid();buildReward();later(close,220);return;
    }
    save();SFX.squeak();
    later(()=>{
      const go=()=>{box.remove();ticked(t,c,btn)};
      if(c.r!=null)go();else fillerReply(box,slip,fillById[c.f].reply,go);
    },260);
  });
}
/* the last star with a present: it does not wait for her */
function surprise(t,c,box,check){
  c.done=true;t.finished=true;save();
  check.setAttribute('aria-pressed','true');
  box.querySelector('.shutit').remove();box.dataset.sprung=1;
  const dim=box.querySelector('.dim');dim.replaceWith(dim.cloneNode()); /* no way out now */
  const l=line('surprise',C.pools.surprise),W=phone.clientWidth,H=phone.clientHeight;
  const s=el('div','strip bg boo');box.appendChild(s);ransom(s,l.text,false);shrink(s,H*.45,20);
  slam(s,0,380);SFX.rip(.6);SFX.chords(2);SFX.staple(.15);SFX.squeak();
  burst(W/2,H*.4,420,380);later(()=>{burst(20,H-20,160,420,{up:1});burst(W-20,H-20,160,420,{up:1})},350);
  paintGrid();buildReward();
  const hold=new Promise(r=>later(r,Math.max(2600,1600+l.text.length*55)));
  Promise.all([playVoice(l.id,200),hold]).then(()=>{if(box.isConnected)goal(t)});
}

/* are the children's pictures visible right now? then no flirty lines */
function kidsOnScreen(){
  const f=$('#fan');if(!cur||!cur.kids||!f)return false;
  const a=f.getBoundingClientRect(),p=phone.getBoundingClientRect();
  return a.top<p.bottom&&a.bottom>p.top;
}
/* ---------- the deck: every tick takes the next moment, none returns before all were used ----------
   A moment is a scene with its own line(s), a sincere line, one of Samuel's lines, or a "generic" one
   (a text celebration or a scene for any line). One shuffled deck for all goals, kept in the state. */
const SECTION={stars:'stars',stars2:'stars',memes:'memes',silly:'silly',life:'life'};
const GAP=20; /* what was played last does not open the next deck */
function moments(){
  const m=new Map();
  for(const s of scenes()){
    const sec=SECTION[sceneFile[s.id]]||null,kind='scene:'+s.id;
    if(!(s.lines||[]).length){m.set('g:'+kind,{kind,sec,generic:true});continue}
    const own=s.lines.filter(id=>byId[id]),rest=own.filter(id=>!id.startsWith('real_'));
    own.filter(id=>id.startsWith('real_')).forEach(id=>m.set('r:'+id,{kind,sec,line:id,real:true}));
    if(rest.length)m.set('s:'+s.id,{kind,sec,lines:rest});
  }
  ROTA.filter(k=>k!=='sam').forEach(k=>m.set('g:'+k,{kind:k,generic:true}));
  samPool().forEach(l=>m.set('sam:'+l.id,{kind:'sam',line:l.id}));
  return m;
}
/* rules while dealing: no two generic in a row, no two from one scene section in a row, sincere ones spread
   evenly, the last GAP played not among the first GAP. The best of up to 200 deals wins (normally perfect). */
function dealDeck(m,last){
  const keys=[...m.keys()],n=keys.length,gap=Math.min(GAP,n>>1);
  const late=new Set(last.slice(-gap)),before=m.get(last[last.length-1]);
  const group=k=>{const x=m.get(k);return x.generic?'generic':x.sec||k};
  let best=null,bestBad=Infinity;
  for(let turn=0;turn<200&&bestBad;turn++){
    const real=shuffle(keys.filter(k=>m.get(k).real)),rest=shuffle(keys.filter(k=>!m.get(k).real));
    const slots=new Set(real.map((_,i)=>Math.floor((i+.3+Math.random()*.4)*n/real.length)));
    const realSecs=new Set(real.map(k=>m.get(k).sec).filter(Boolean));
    const out=[];let prev=before,bad=0;
    while(out.length<n){
      const i=out.length,from=(slots.has(i)&&real.length)||!rest.length?real:rest;
      const fits=k=>{const x=m.get(k);
        return !(prev&&prev.generic&&x.generic)&&!(prev&&x.sec&&x.sec===prev.sec)&&!(i<gap&&late.has(k))
          &&!(from===rest&&slots.has(i+1)&&realSecs.has(x.sec))};
      let ok=from.filter(fits),src=from;
      if(!ok.length){src=from===real?rest:real;ok=src.filter(fits)}
      if(!ok.length){src=from;ok=from;bad++}
      /* the fuller a section still is, the sooner it gets its turn: nothing piles up at the end */
      const left={};src.forEach(k=>left[group(k)]=(left[group(k)]||0)+1);
      const weight=ok.map(k=>left[group(k)]);
      let r=Math.random()*weight.reduce((a,b)=>a+b,0),j=0;
      while(j<ok.length-1&&(r-=weight[j])>0)j++;
      const k=ok[j];src.splice(src.indexOf(k),1);out.push(k);prev=m.get(k);
    }
    if(bad<bestBad){best=out;bestBad=bad}
  }
  return best;
}
/* a generic moment's words: all used once before one returns; a compliments goal prefers the ones about her */
function genericLine(compliments){
  const ids=genericPool().map(l=>l.id);
  if(compliments){
    const you=new Set(C.pools.you.map(l=>l.id)),bag=strings(S.bags.gen).filter(id=>ids.includes(id));
    const i=bag.map(id=>you.has(id)).lastIndexOf(true);
    if(i>=0){bag.push(...bag.splice(i,1));S.bags.gen=bag}
  }
  return byId[draw('gen',ids)];
}
function nextMoment(t){
  const m=moments(),D=S.deck;
  D.q=D.q.filter(k=>m.has(k));
  if(!D.q.length){D.q=dealDeck(m,D.last);D.known=[...m.keys()]}
  else{ /* moments added by an update slip into the running deck */
    for(const k of m.keys())if(!D.known.includes(k)){D.known.push(k);D.q.splice(Math.random()*(D.q.length+1)|0,0,k)}
  }
  const kids=kidsOnScreen(),free=k=>!(kids&&m.get(k).kind==='sam');
  let i=D.q.findIndex(free);
  if(i<0){ /* only Samuel's lines left, and the children are on screen: they wait, the next deck starts */
    D.q.push(...dealDeck(m,D.last).filter(k=>!D.q.includes(k)));D.known=[...m.keys()];i=D.q.findIndex(free);
  }
  const key=D.q.splice(i,1)[0],x=m.get(key);
  D.last=[...D.last,key].slice(-GAP);
  let entry;
  if(x.line)entry=byId[x.line];
  else if(x.lines){const n=S.sceneAt[key]|0;entry=byId[x.lines[n%x.lines.length]];S.sceneAt[key]=n+1}
  else entry=genericLine(t.compliments);
  return {key,kind:x.kind,entry};
}
function ticked(t,c,btn){
  if(cur!==t)return;
  paintGrid();
  clearCele();
  tickBurst(btn);
  if(allDone(t)&&!t.finished){
    t.finished=true;save();buildReward();
    detail.style.pointerEvents='none';
    later(()=>goal(t),520);
    return;
  }
  buildReward();
  const {kind,entry}=nextMoment(t);
  S.rot++;
  save();
  celebrate(kind,entry);
}
/* a small step answers on its own card first; a tap skips */
function fillerReply(box,slip,text,go){
  let gone=false;
  const end=()=>{if(!gone&&box.isConnected){gone=true;go()}};
  const r=el('div','freply');r.textContent=text;slip.querySelector('.in').appendChild(r);
  slam(r,0,300);
  box.addEventListener('click',e=>{e.stopPropagation();end()},{capture:true});
  later(end,1600);
}

/* ---------- animated scenes (scenes/*.js, see scenes/README.md) ---------- */
const SCENE_FILES=['scenes/stars.js','scenes/stars2.js','scenes/memes.js','scenes/silly.js','scenes/life.js'];
const sceneFile={}; /* scene id -> name of the file it came from */
const loadScript=src=>new Promise(res=>{const s=document.createElement('script');s.src=src;s.onload=s.onerror=()=>res();document.head.appendChild(s)});
const scenes=()=>(window.SCENES||[]).filter(s=>s&&s.id&&typeof s.play==='function');
const sceneFor=id=>id?scenes().find(s=>Array.isArray(s.lines)&&s.lines.includes(id)):null;
let stopScene=null;
function endScene(){
  const stop=stopScene;stopScene=null;
  if(stop){try{stop()}catch(e){console.warn(e)}}
  const f=$('#fan');if(f)f.style.visibility='';
}
const SCENE_SFX={
  hit(){hitFx()},
  riff(){crowdFx()},
  crowd(){crowdFx()},
  pop(){if(!ok())return;const t=ac.currentTime;tone(t,.09,'sine',R1(230,480),R1(700,1400),.25)}
};
/* false when the scene broke: the caller then shows a text celebration */
function runScene(scene,c,entry){
  const layer=el('div','abs scene');layer.style.cssText='inset:0;overflow:hidden';c.appendChild(layer);
  const sig=SIG[(entry||{}).id]||SIG[scene.id];let own=false;const signature=()=>{if(sig&&!own&&layer.isConnected){own=true;playFx(sig);return true}return false};
  if(sig)later(signature,2600*(FIT[(entry||{}).id]||1)); /* a scene without a hit still gets its own sound */
  const f=$('#fan');if(f)f.style.visibility='hidden'; /* children's pictures are not behind a scene */
  try{
    stopScene=scene.play({k:FIT[entry.id]||1,layer,W:phone.clientWidth,H:phone.clientHeight,lineId:entry.id||null,text:entry.text,rm:RM,
      img:k=>IMG[k]||null,glitter:(x,y,count,spread)=>burst(x,y,count||60,spread>10?spread:220*(spread||1),{short:true}), /* spread: factor, or pixels */
      sfx:name=>{if((name==='hit'||name==='riff')&&signature())return;if(SCENE_SFX[name])SCENE_SFX[name]()}});
    return true;
  }catch(e){console.warn(e);layer.remove();endScene();return false}
}
window.playScene=(id,lineId)=>{
  const s=scenes().find(x=>x.id===id);
  if(!s||!C)return 'no such scene: '+scenes().map(x=>x.id).join(', ');
  const l=byId[lineId||(s.lines||[])[0]]||pick(genericPool());
  initAudio();clearCele();celebrate('scene:'+id,l);
  return l.text;
};

/* ---------- step celebrations ---------- */
let timers=[],closeCele=null,swallow=false;
/* a tap closes the validation early, and only that: it never ticks what is underneath */
phone.addEventListener('pointerdown',()=>{swallow=!!closeCele;if(closeCele)closeCele()},{capture:true});
phone.addEventListener('click',e=>{if(swallow){swallow=false;e.stopPropagation();e.preventDefault()}},{capture:true});
const later=(f,ms)=>timers.push(setTimeout(f,ms));
function clearCele(){
  timers.forEach(clearTimeout);timers=[];closeCele=null;stopVoice();endScene();
  fxlay.textContent='';parts=parts.filter(p=>p.touch);doodle=null;detail.style.pointerEvents='';
  ['#goal','#card'].forEach(s=>{const g=$(s);if(g)g.remove()});
  SFX.stopRiff();
}
function shake(){
  const p=$('#page');if(!p||RM)return;
  p.animate([{transform:'none'},{transform:'translate(-7px,5px) rotate(-.8deg)'},{transform:'translate(6px,-3px) rotate(.6deg)'},{transform:'translate(-3px,1px)'},{transform:'none'}],{duration:260,easing:'steps(5)'});
}
function collage(parent,n,delay=0){
  const W=phone.clientWidth,H=phone.clientHeight,spots=[[.02,.08],[.66,.12],[.04,.68],[.66,.7],[.36,.02]];
  for(let i=0;i<n;i++){
    const [sx,sy]=spots[i%spots.length],o=el('div','abs');
    o.style.cssText=`left:${sx*W}px;top:${sy*H}px`;
    const inner=el('div','boil');
    if(PHOTOS.length&&i===0){const im=el('img','cut');im.src=pick(PHOTOS);im.alt='';im.style.height=Math.min(170,H*.2)+'px';inner.appendChild(im)}
    else inner.innerHTML=[STAR(rnd(70,110),'#ff1f8f'),BOLT(rnd(100,140),'#faf8f1'),PIN(120),STAR(rnd(56,80),'#faf8f1'),BOLT(100,'#ff1f8f')][(i+S.rot)%5];
    inner.firstElementChild.style.transform=`rotate(${rnd(-22,22)}deg)`;
    o.appendChild(inner);parent.appendChild(o);slam(o,delay+i*90,300);
  }
}
function celebrate(kind,entry){
  const text=entry.text,W=phone.clientWidth,H=phone.clientHeight,c=el('div','abs');
  const own=sceneFor(entry.id);
  if(own&&kind!=='sam'){ /* a line with its own scene always plays with it */
    const planned=scenes().find(s=>'scene:'+s.id===kind);
    if(!planned||!(planned.lines||[]).length)kind='scene:'+own.id;
  }
  let scene=String(kind).indexOf('scene:')===0?scenes().find(s=>'scene:'+s.id===kind):null;
  if(!scene&&String(kind).indexOf('scene:')===0)kind=0;
  const extra={tabloid:C.art.tabloidHead+' '+C.art.tabloidShock,cert:C.art.certStamp,dog:C.art.bubble}[kind]||'';
  const HOLD=3000+(text.length+extra.length)*55; /* ms on screen: every word counts, longer stays longer */
  c.id='cele';c.dataset.kind=kind;c.dataset.hold=HOLD;c.dataset.line=entry.id||'';
  c.style.cssText='inset:0';fxlay.appendChild(c);
  if(scene&&!runScene(scene,c,entry)){scene=null;kind=0;c.dataset.kind=0}
  if(!scene)SFX.chords(typeof kind==='number'?kind:ROTA.indexOf(kind));
  if(scene){ /* drawn by the scene itself */ }
  else
  if(kind===0){ /* slapped sticker */
    const s=el('div','sticker',svg('0 0 370 350',370,350,`<polygon points="${starPts(185,175,184,150,17,6)}" fill="#ff1f8f" stroke="#121012" stroke-width="6" stroke-linejoin="round"/><polygon points="${starPts(185,175,147,138,23,3)}" fill="#ece8dc" stroke="#121012" stroke-width="3"/>`));
    const r=el('div');s.appendChild(r);c.appendChild(s);
    ransom(r,text,false);if(text.length>40)r.style.fontSize='25px';
    slam(s,120,420);
    later(()=>{SFX.staple();shake();burst(W/2,H*.44,170,150,{ring:[160,135]});collage(c,2)},340);
  }else if(kind===1){ /* rip through the page, glitter behind */
    const hole=el('div','abs'),pts=[],flaps=[];
    const cx=W/2,cy=H*.42;
    for(let i=0;i<22;i++){const a=i/22*Math.PI*2,q=i%2?rnd(.66,.8):rnd(.93,1.08);pts.push([cx+Math.cos(a)*170*q,cy+Math.sin(a)*150*q])}
    hole.style.cssText='inset:0';
    const back=el('div','abs glit');back.style.cssText=`inset:0;clip-path:polygon(${pts.map(p=>p[0].toFixed(0)+'px '+p[1].toFixed(0)+'px').join(',')})`;
    hole.appendChild(back);
    for(let i=1;i<22;i+=2){ /* curled flaps */
      const a=pts[i-1],m=pts[i],b=pts[(i+1)%22],tx=cx+(m[0]-cx)*1.55,ty=cy+(m[1]-cy)*1.55;
      flaps.push(`<polygon points="${a} ${tx.toFixed(0)},${ty.toFixed(0)} ${m}" fill="#faf8f1" stroke="#121012" stroke-width="2.5" stroke-linejoin="round"/><polygon points="${m} ${tx.toFixed(0)},${ty.toFixed(0)} ${b}" fill="#cfcabc" stroke="#121012" stroke-width="2.5" stroke-linejoin="round"/>`);
    }
    hole.insertAdjacentHTML('beforeend',`<svg class="abs" width="${W}" height="${H}" style="left:0;top:0">${flaps.join('')}</svg>`);
    hole.style.transformOrigin=`${cx}px ${cy}px`;
    c.appendChild(hole);
    anim(hole,[{opacity:0,transform:'scale(.1) rotate(-20deg)'},{opacity:1,transform:'scale(1.12) rotate(3deg)',offset:.7},{opacity:1,transform:'none'}],{duration:300,delay:60,easing:'ease-out'});
    const r=el('div','strip');r.style.top=(cy-60)+'px';c.appendChild(r);
    ransom(r,text,false);if(text.length>40)r.style.fontSize='27px';shrink(r,H*.4);
    slam(r,240,360);
    SFX.rip(.4);shake();
    later(()=>{burst(cx,cy,240,160,{ring:[165,135]});collage(c,2)},150);
  }else if(kind===2){ /* scribbled crown and stars, on her */
    const r=el('div','strip bg');r.style.bottom='9%';c.appendChild(r);
    ransom(r,text,false);if(text.length>40)r.style.fontSize='27px';shrink(r,H*.3);
    slam(r,420,360);
    const cy=Math.max(150,H*.28),w=W/390;
    const who=star(pick(C.roles.me),Math.min(330,H*.37),{halo:true});who.classList.add('mid');who.style.top=(cy+46*w)+'px';c.prepend(who);slam(who,60,360);
    const crown=[[72,70],[55,-80],[128,-5],[195,-118],[262,-5],[338,-84],[318,72],[72,70],[84,42],[310,44]].map(p=>[p[0]*w,cy+p[1]]);
    const stars=[[52,-112],[346,-120],[196,-150],[40,108],[352,112]].map(p=>[p[0]*w,cy+p[1]]);
    const t0=performance.now();
    const scrib=(pts,q,frame,width,col)=>{
      const n=(pts.length-1)*q;if(n<=0)return;
      fg.strokeStyle=col;fg.lineWidth=width;fg.lineCap=fg.lineJoin='round';fg.beginPath();
      const j=(i,a)=>(hash(i*3+a+frame*11)-.5)*7;
      fg.moveTo(pts[0][0]+j(0,0),pts[0][1]+j(0,1));
      for(let i=1;i<=Math.ceil(n);i++){const f=Math.min(1,n-i+1),a=pts[i-1],b=pts[i];fg.lineTo(a[0]+(b[0]-a[0])*f+j(i,0),a[1]+(b[1]-a[1])*f+j(i,1))}
      fg.stroke();
    };
    doodle=(now,frame)=>{
      const e=(now-t0)/1000;if(!c.isConnected)return false;
      fg.globalAlpha=1;
      const q=RM?1:Math.min(1,e/.55);
      scrib(crown,q,frame,22,'#121012');scrib(crown,q,frame,13,'#ff1f8f');scrib(crown,q,frame+1,3,'#fff');
      stars.forEach((s,i)=>{if(!RM&&e<.45+i*.09)return;const R=24+(i%2)*9,p=[0,2,4,1,3,0].map(k=>[s[0]+Math.cos(k*1.2566-1.57)*R,s[1]+Math.sin(k*1.2566-1.57)*R]);scrib(p,1,frame+i,10,'#121012');scrib(p,1,frame+i,5,i%2?'#ff1f8f':'#d9d9e2')});
    };
    later(()=>{SFX.staple();shake();burst(W/2,cy+150,200,150,{ring:[145,175]})},560);
  }else NEW[kind](c,text,W,H);

  const born=performance.now();
  let gone=false;
  const finish=fade=>{
    if(gone||!c.isConnected)return;gone=true;closeCele=null;
    if(fade){c.animate([{opacity:1},{opacity:0}],{duration:250,fill:'forwards'});later(()=>{endScene();c.remove();SFX.stopRiff()},250)}
    else{endScene();c.remove();stopVoice();SFX.stopRiff()}
  };
  closeCele=()=>{if(performance.now()-born>500)finish(false)};
  Promise.all([playVoice(entry.id,300).then(()=>new Promise(r=>later(r,900))),new Promise(r=>later(r,HOLD-250))]).then(()=>finish(true));
}

/* ---------- end goal and presents ---------- */
function moment(){
  const g=el('div');g.id='goal';
  const bg=el('div','glitbg');g.appendChild(bg);
  const src=IMG[cur.kids?C.roles.kidsCrowd:pick(C.roles.crowd)];
  if(src){const cr=el('img','crowd');cr.src=src;cr.alt='';bg.appendChild(cr)}
  bg.appendChild(el('div','shade'));
  glitTape(g,'left:-30px;right:-30px;top:-8px;height:48px;transform:rotate(-2deg)',true);
  glitTape(g,'left:-30px;right:-30px;bottom:-6px;height:50px;transform:rotate(2.5deg)');
  return {g,bg};
}
function headline(g,text,at){
  const r=el('div');r.id='gline';g.appendChild(r);
  if(text.length>45)r.classList.add('long');
  const units=ransom(r,text);
  shrink(r,phone.clientHeight*.4,18);
  const step=Math.min(100,3800/units.length);
  units.forEach((u,i)=>slam(u,at+i*step,260));
  return {r,landed:at+units.length*step+300};
}
function showEnvelope(g,t){
  const wrap=el('div');wrap.id='gwrap';
  const e=el('button','env',`<div class="envhalf">${envelopeSVG('body')}</div><div class="envhalf">${envelopeSVG('flap')}</div><div class="lab">${hidden(t)?fromTag(t):esc(t.reward)}</div>`);
  e.setAttribute('aria-label','Open present');
  wrap.appendChild(e);g.appendChild(wrap);
  shrink(e.querySelector('.lab'),46,11);
  slam(wrap,0,450);SFX.staple(.25);
  if(!RM)later(()=>{e.animate([{transform:'scale(1.2)'},{transform:'scale(1.3) rotate(-3deg)'},{transform:'scale(1.2) rotate(3deg)'},{transform:'scale(1.2)'}],{duration:500,iterations:Infinity,easing:'steps(5)'})},500);
  e.addEventListener('click',()=>openGift(g,e,t),{once:true});
}
function closeButton(g,done){
  const c=el('button','',ARROW('#121012'));c.id='close';c.setAttribute('aria-label','Back');
  c.addEventListener('click',done);g.appendChild(c);
}
const backToTrack=()=>{clearCele();SFX.staple();if(cur)buildReward()};
function giftMoment(t){
  if(!cur||cur!==t)return;
  clearCele();
  const {g,bg}=moment();
  phone.insertBefore(g,fx);
  bg.animate([{opacity:0},{opacity:1}],{duration:200,fill:'forwards'});
  const l=C.pools.gift[0];
  headline(g,l.text,150);playVoice(l.id,300);
  SFX.rip(.4);burst(phone.clientWidth/2,phone.clientHeight*.45,240,300);
  showEnvelope(g,t);
}
function goal(t,replay){
  if(!cur||cur!==t)return;
  const W=phone.clientWidth,H=phone.clientHeight;
  clearCele();
  const {g,bg}=moment();
  const hs=halves(detail,g);
  phone.insertBefore(g,fx);
  bg.animate([{opacity:0},{opacity:1}],{duration:120,fill:'forwards'});
  later(()=>{
    SFX.rip(.7);tearApart(hs,1000);
    burst(W/2,H*.45,420,430);
  },140);
  later(()=>{hs.forEach(h=>h.remove());SFX.riff()},1200);
  later(()=>{burst(20,H-20,160,420,{up:1});burst(W-20,H-20,160,420,{up:1})},900);
  later(()=>burst(W*.2,H*.62,170,280),1700);
  later(()=>burst(W*.82,H*.46,170,280),2400);
  later(()=>burst(W*.5,H*.3,220,330),3200);
  const l=line('goal',C.pools.goal);save();
  const {r,landed}=headline(g,l.text,1100);
  later(()=>playVoice(l.id),1500);
  later(()=>goalPhotos(g,t,r),1500);
  later(()=>{
    burst(W/2,H*.7,320,380);burst(20,H-20,140,430,{up:1});burst(W-20,H-20,140,430,{up:1});
    if(prize(t)&&(replay||!t.opened))showEnvelope(g,t);else closeButton(g,closeTrack);
  },Math.max(5400,landed));
}
function giftCard(g,t,entry,done){
  const W=phone.clientWidth,H=phone.clientHeight;
  g.querySelectorAll('#gline,.deco,.gstar').forEach(n=>n.remove());
  const card=el('div');card.id='giftcard';
  card.appendChild(torn(el('div','paper'),2,20));
  if(t.kids)card.classList.add('kids');
  card.insertAdjacentHTML('beforeend',`<div class="in"><p>${esc(entry.text)}</p>${locksText(t)?'':`<h3>${esc(prize(t))}</h3>`}</div>`);
  if(toClaim(t))claimButton(g,t,card);
  const tp=el('div','tape');tp.style.cssText='left:50%;margin-left:-38px;top:-10px;transform:rotate(5deg)';card.appendChild(tp);
  g.appendChild(card);
  closeButton(g,done);
  fitCard(card);
  anim(card,[{opacity:0,transform:`translateY(${H*.5}px) scale(.3) rotate(-12deg)`},{opacity:1,transform:'translateY(-14px) scale(1.05) rotate(2deg)',offset:.7},{opacity:1,transform:'rotate(-1deg)'}],{duration:600,easing:'ease-out'});
  deco(g,PIN(120),`right:26px;top:${H*.22-20}px;transform:rotate(18deg);z-index:5`);
  deco(g,STAR(90,'#ff1f8f'),`left:22px;top:${H*.66}px`);deco(g,BOLT(130,'#faf8f1'),`right:30px;top:${H*.62}px;transform:rotate(18deg)`);deco(g,STAR(54,'#faf8f1'),`left:48%;top:${H*.1}px`);
  giftPhotos(g,t,card);
  burst(W/2,H*.35,300,330);later(()=>{burst(W*.15,H*.75,140,300);burst(W*.85,H*.75,140,300)},450);SFX.staple(.4);
  playVoice(entry.id,350);
}
/* the whole card stays above the back button, however long the words are */
function fitCard(card){
  const h=card.querySelector('h3'),limit=phone.clientHeight-96;
  if(!h)return;
  h.style.fontSize='';
  let s=parseFloat(getComputedStyle(h).fontSize);
  while(s>16&&card.offsetTop+card.offsetHeight>limit){s-=1;h.style.fontSize=s+'px'}
}
function claimButton(g,t,card){
  const box=el('div','claim');
  const b=el('button','claimb','CLAIM YOUR GIFT');
  const hint=el('small','',esc(C.art.claimHint.replace('{from}',()=>t.from)));
  box.appendChild(b);box.appendChild(hint);card.querySelector('.in').appendChild(box);
  const claimed=label=>{ /* label: she has to send it herself */
    if(!card.isConnected||t.claimed)return;
    const hadNoText=locksText(t);
    t.claimed=true;save();
    if(label){b.textContent=label;b.disabled=true;hint.remove()}else box.remove();
    if(hadNoText){
      const h=el('h3','',esc(prize(t)));card.querySelector('.in').insertBefore(h,box.isConnected?box:null);
      anim(h,[{opacity:0,transform:'scale(2.2) rotate(8deg)'},{opacity:1,transform:'scale(.92) rotate(-3deg)',offset:.7},{opacity:1,transform:'rotate(-2deg)'}],{duration:420,easing:'ease-in'});
    }
    fitCard(card);
    g.querySelectorAll('.gstar').forEach(n=>n.remove());giftPhotos(g,t,card);
    const W=phone.clientWidth,H=phone.clientHeight;
    burst(W/2,H*.45,380,380);later(()=>{burst(20,H-20,140,400,{up:1});burst(W-20,H-20,140,400,{up:1})},250);
    SFX.chords(1);SFX.staple(.2);
    if(cur)buildReward();
  };
  const copy=()=>{
    const old=()=>{const a=el('textarea');a.value=t.message;a.style.cssText='position:absolute;opacity:0';phone.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();return ok};
    const done=()=>claimed('Copied! Send it to '+t.from);
    const failed=()=>{ /* nothing can copy: show the words so she can send them */
      if(old())return done();
      const m=el('div','msgtext',esc(t.message));box.appendChild(m);claimed('Send it to '+t.from);
    };
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t.message).then(done,failed);else failed();
  };
  b.addEventListener('click',()=>{
    if(!navigator.share)return copy();
    let sent;
    try{sent=navigator.share({text:t.message})}catch(e){sent=Promise.reject(e)} /* directly inside her tap */
    sent.then(()=>claimed(),e=>{if(!e||e.name!=='AbortError')copy()});
  });
}
/* the words on the card. Own rewards get no "from me" line from somebody else. */
function giftLine(t){
  const gift=C.pools.gift;
  if(t.opened&&t.giftLineText)return {id:t.giftLineId,text:t.giftLineText};
  if(t.gift)return line('gift',gift.slice(1));
  if(hidden(t))return gift[1]||gift[0];
  return {text:gift[0].text.replace(' Open it!','')};
}
function openGift(g,e,t){
  const W=phone.clientWidth,H=phone.clientHeight;
  const entry=giftLine(t);
  t.opened=true;
  t.giftLineId=entry.id||null;t.giftLineText=entry.text;
  save();buildReward();
  stopVoice();SFX.stopRiff();SFX.rip(.45);SFX.chords(1);
  e.getAnimations().forEach(a=>a.cancel());
  const [body,flap]=e.querySelectorAll('.envhalf');
  anim(flap,[{transform:'none',opacity:1},{transform:'translate(60px,-190px) rotate(38deg)',opacity:0}],{duration:520,easing:'ease-out'});
  if(RM)flap.style.visibility='hidden';
  e.querySelector('.lab').style.visibility='hidden';
  burst(W/2,H-220,380,380);
  later(()=>{
    $('#gwrap').animate([{opacity:1},{opacity:0}],{duration:300,fill:'forwards'}).finished.then(()=>{const w=$('#gwrap');if(w)w.remove()});
    giftCard(g,t,entry,closeTrack);
  },420);
}
function showGift(t){ /* look at it again */
  clearCele();
  const {g,bg}=moment();
  phone.insertBefore(g,fx);
  bg.animate([{opacity:0},{opacity:1}],{duration:200,fill:'forwards'});
  SFX.rip(.3);
  giftCard(g,t,{id:t.giftLineId,text:t.giftLineText||C.pools.gift[1].text},backToTrack);
}

/* ---------- delete ---------- */
function askDelete(t){
  const box=el('div');box.id='confirm';
  const c=el('div','ask');c.appendChild(torn(el('div','paper'),2,20));
  c.insertAdjacentHTML('beforeend','<div class="in"><h3>Delete this track?</h3><div class="row"><button class="yes">DELETE</button><button class="no">KEEP IT</button></div></div>');
  box.appendChild(c);phone.appendChild(box);
  c.querySelector('.no').addEventListener('click',()=>box.remove());
  c.querySelector('.yes').addEventListener('click',()=>{
    box.remove();
    S.tracks=S.tracks.filter(x=>x!==t);
    if(t.src==='content')S.deleted.push(t.id);
    save();closeTrack();
  });
}

/* ---------- making a goal: one thing per screen ---------- */
const LENGTHS=[['1 week',7],['2 weeks',14],['1 month',30]];
const MAXSTARS=27;
let draft=null;
function openForm(){
  clearCele();SFX.rip(.28);
  draft={name:'',milestones:[''],reward:'',mine:null,who:'',n:30};
  form.classList.remove('hide');
  screenName();
}
function closeForm(){clearCele();form.classList.add('hide');form.textContent='';draft=null}
function sheet(title,back){
  form.textContent='';form.scrollTop=0;
  const page=el('div','sheet');
  page.appendChild(glitEdge(false,'page'));
  page.appendChild(torn(el('div','paper'),.9,26));
  const inn=el('div','in',`<div class="top"><button type="button" class="leave" aria-label="Back">${ARROW('#faf8f1')}</button></div><div class="head"></div>`);
  page.appendChild(inn);form.appendChild(page);
  ransom(inn.querySelector('.head'),title,false);
  inn.querySelector('.leave').addEventListener('click',()=>{SFX.staple();back()});
  return inn;
}
function button(parent,cls,label,fn){
  const b=el('button',cls,label);b.type='button';b.addEventListener('click',fn);parent.appendChild(b);return b;
}
function field(parent,tag,max,value,label){
  const i=el(tag,'');i.maxLength=max;i.value=value;i.autocomplete='off';i.setAttribute('aria-label',label);parent.appendChild(i);return i;
}
function miss(i){
  i.classList.add('miss');i.focus();i.scrollIntoView({block:'center'});
  i.addEventListener('input',()=>i.classList.remove('miss'),{once:true});
}
function screenName(){
  const inn=sheet('YOUR GOAL',closeForm);
  const i=field(inn,'input',80,draft.name,'Goal');
  const next=()=>{draft.name=i.value.trim();if(!draft.name)return miss(i);SFX.rip(.2);screenStars()};
  i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();next()}});
  button(inn,'go','NEXT',next);
}
function screenStars(){
  const keep=()=>draft.milestones=[...form.querySelectorAll('textarea')].map(i=>i.value);
  const inn=sheet('MILESTONES',()=>{keep();screenName()});
  const list=el('div','stars');inn.appendChild(list);
  const add=(text,focus)=>{
    const card=el('div','starcard');
    card.appendChild(torn(el('div','paper'),2,14));
    card.insertAdjacentHTML('beforeend',`<span class="num star">${STARBG('#ff1f8f')}<b>${list.children.length+1}</b></span>`);
    const i=field(card,'textarea',120,text,'Milestone '+(list.children.length+1));i.rows=3;
    list.appendChild(card);if(focus){i.focus();card.scrollIntoView({block:'center'})}
  };
  draft.milestones.forEach(m=>add(m));
  const more=button(inn,'more','+ MILESTONE',()=>{if(list.children.length<MAXSTARS)add('',true)});
  button(inn,'go','NEXT',()=>{
    keep();
    const filled=draft.milestones.map(s=>s.trim()).filter(Boolean);
    if(!filled.length)return miss(list.querySelector('textarea'));
    draft.milestones=filled;SFX.rip(.2);screenGift();
  });
}
function screenGift(){
  let who,gift;
  const keep=()=>{draft.who=who.value;draft.reward=gift.value};
  const inn=sheet('THE GIFT',()=>{keep();screenStars()});
  const row=el('div','choice');inn.appendChild(row);
  const choose=mine=>{
    draft.mine=mine;
    [...row.children].forEach((b,i)=>{b.setAttribute('aria-pressed',(i===0)===mine);b.classList.remove('miss')});
    whoLabel.classList.toggle('hide',mine);SFX.staple();
  };
  button(row,'pickbtn','FROM ME',()=>choose(true));
  button(row,'pickbtn','SOMEONE ELSE',()=>choose(false));
  const whoLabel=el('label','hide','NAME');inn.appendChild(whoLabel);who=field(whoLabel,'input',30,draft.who,'Name');
  const giftLabel=el('label','','GIFT');inn.appendChild(giftLabel);gift=field(giftLabel,'textarea',140,draft.reward,'Gift');gift.rows=3;
  if(draft.mine!==null)choose(draft.mine);
  button(inn,'go','NEXT',()=>{
    keep();
    if(draft.mine===null){[...row.children].forEach(b=>b.classList.add('miss'));return}
    if(!draft.mine&&!who.value.trim())return miss(who);
    if(!gift.value.trim())return miss(gift);
    SFX.rip(.2);screenLength();
  });
}
function screenLength(){
  const inn=sheet('HOW LONG?',screenGift);
  LENGTHS.forEach(([label,n])=>{
    const b=button(inn,'long',label.toUpperCase(),()=>{draft.n=n;screenAI()});
    b.disabled=n<draft.milestones.length+3;
  });
}
/* the extremely advanced AI */
function screenAI(){
  form.textContent='';form.scrollTop=0;
  const box=el('div','ai');form.appendChild(box);
  const spin=el('div','spin',STAR(230,'#ff1f8f'));box.appendChild(spin);
  const spin2=el('div','spin back',STAR(150,'#ece8dc'));box.appendChild(spin2);
  const words=el('div','strip bg');box.appendChild(words);
  let i=-1,timer=0;
  const W=()=>phone.clientWidth,H=()=>phone.clientHeight;
  const step=()=>{
    clearTimeout(timer);
    if(!box.isConnected)return;
    if(++i>=C.ai.length)return create();
    words.style.fontSize='';
    ransom(words,C.ai[i].replace('{n}',draft.n),false);shrink(words,H()*.36,18);
    slam(words,0,340);SFX.staple();SFX.chords(i);
    burst(rnd(.15,.85)*W(),rnd(.15,.85)*H(),170,300,{short:true});
    if(i%2)SFX.rip(.25);else SFX.squeak();
    timer=setTimeout(step,1600);
  };
  let born=performance.now();
  box.addEventListener('click',()=>{if(performance.now()-born>350){born=performance.now();step()}});
  step();
}
function create(){
  const {name,milestones,n}=draft,reward=draft.reward.trim(),from=draft.mine?'me':draft.who.trim();
  const t={id:'own'+Date.now().toString(36),src:'own',name,from,reward,gift:null,milestones,kids:false,compliments:false,
    cells:makeCells(n,milestones.length),bonus:[],opened:false,finished:false,day:today()};
  t.surprise=hidden(t);t.claim='after';t.message=C.art.claimOwn.replace('{goal}',()=>name);
  S.tracks.push(t);
  const l=line('new',C.pools.new);save();
  closeForm();renderCards();openTrack(t);
  const cells=[...document.querySelectorAll('#grid .cell')];
  cells.forEach((b,i)=>anim(b,[{opacity:0,transform:'scale(2.4) rotate(40deg)'},{opacity:1,transform:'scale(.85)',offset:.7},{opacity:1,transform:'rotate(var(--r))'}],{duration:260,delay:150+i*70,easing:'ease-in'}).finished.then(a=>a.cancel()));
  burst(phone.clientWidth/2,phone.clientHeight*.4,300,330);
  cells.forEach((_,i)=>{if(i%3===0)later(()=>SFX.staple(),150+i*70)});
  later(()=>celebrate(0,l),600+cells.length*70);
}

/* ---------- sound switch ---------- */
function showSound(){
  const b=$('#snd');b.setAttribute('aria-pressed',soundOn);b.innerHTML='SOUND<br>'+(soundOn?'ON':'OFF');
}
$('#snd').addEventListener('click',()=>{
  soundOn=!soundOn;S.sound=soundOn;save();showSound();
  initAudio();
  if(ac){master.gain.cancelScheduledValues(ac.currentTime);master.gain.setTargetAtTime(soundOn?.55:0,ac.currentTime,.05)}
  if(soundOn)SFX.staple();else{SFX.stopRiff();stopVoice()}
});
$('#add').addEventListener('click',openForm);

/* ---------- loading. On the website the pictures are locked behind a code word; all else is plain ---------- */
async function readBytes(path){
  if(PACK&&PACK[path])return PACK[path];
  const r=await fetch('private/'+path);
  if(!r.ok)throw new Error(path);
  return new Uint8Array(await r.arrayBuffer());
}
const b64=u=>btoa(String.fromCharCode(...u));
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const unhex=s=>Uint8Array.from(s.match(/../g),h=>parseInt(h,16));
let locked=null; /* {meta,blob} while pictures are encrypted */
async function openPack(bits){
  const blob=locked.blob,key=await crypto.subtle.importKey('raw',bits,'AES-GCM',false,['decrypt']);
  const plain=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:blob.subarray(0,12)},key,blob.subarray(12)));
  const n=new DataView(plain.buffer).getUint32(0,true),index=JSON.parse(new TextDecoder().decode(plain.subarray(4,4+n)));
  const files={};
  for(const [path,[at,len]] of Object.entries(index))files[path]=plain.subarray(4+n+at,4+n+at+len);
  return files;
}
async function loadPack(){
  const meta=await (await fetch('meta.json')).json();
  locked={meta,blob:new Uint8Array(await (await fetch(meta.pack)).arrayBuffer())};
  try{
    const kept=JSON.parse(localStorage.getItem('vm.key'));
    if(kept&&kept.salt===meta.salt)return await openPack(unb64(kept.key));
  }catch(e){}
  return null;
}
/* lower case, no spaces: the iPhone keyboard capitalises and adds spaces (publish.py does the same) */
const plainWord=s=>s.normalize('NFC').toLowerCase().replace(/\s+/g,'');
function askCode(){
  return new Promise(resolve=>{
    const gate=$('#gate'),go=gate.querySelector('form'),input=go.querySelector('input'),msg=go.querySelector('.msg');
    gate.classList.remove('hide');go.classList.remove('busy');msg.textContent='';input.value='';
    ransom(gate.querySelector('.head'),'VALIDATE ME, BITCH!');
    const done=files=>{input.blur();gate.classList.add('hide');go.onsubmit=null;resolve(files)};
    go.querySelector('.skip').onclick=()=>{try{localStorage.setItem('vm.skip','1')}catch(e){}done(null)};
    go.onsubmit=async e=>{
      e.preventDefault();
      if(!plainWord(input.value))return;
      msg.textContent='';go.classList.add('busy');
      try{
        const {meta}=locked;
        const base=await crypto.subtle.importKey('raw',new TextEncoder().encode(plainWord(input.value)),'PBKDF2',false,['deriveBits']);
        const bits=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:unhex(meta.salt),iterations:meta.iterations},base,256));
        const files=await openPack(bits);
        try{localStorage.setItem('vm.key',JSON.stringify({salt:meta.salt,key:b64(bits)}))}catch(x){}
        done(files);
      }catch(x){msg.textContent='Wrong code word';go.classList.remove('busy')}
    };
  });
}
const MIME={webp:'image/webp',jpeg:'image/jpeg',jpg:'image/jpeg',png:'image/png'};
/* ---------- what gallery.js drives: one row per animation and line ---------- */
function openGallery(){
  start.classList.add('hide');started=true;preloadDrawings();
  const t=S.tracks.find(x=>!x.kids)||S.tracks[0];if(t)openTrack(t);
  const names={0:'sticker',1:'rip',2:'crown',tabloid:'tabloid',cert:'certificate',dog:'dog'};
  const sample=i=>{const p=genericPool();return p[i%p.length].id};
  const rows=[];let n=0;
  for(const s of scenes()){
    const file=sceneFile[s.id],kind='scene:'+s.id;
    if((s.lines||[]).length)s.lines.filter(id=>byId[id]).forEach(id=>rows.push({id,line:id,kind,file}));
    else rows.push({id:kind,line:sample(n++),kind,file});
  }
  ROTA.filter(k=>k!=='sam').forEach(k=>rows.push({id:'format:'+names[k],line:sample(n++),kind:k}));
  samPool().forEach(l=>rows.push({id:l.id,line:l.id,kind:'sam'}));
  window.vmGallery={
    rows:rows.map(r=>Object.assign({text:byId[r.line].text},r)),
    play(row){initAudio();clearCele();celebrate(row.kind,byId[row.line])},
    stop(){clearCele()},
    speaking:()=>!!voiceSrc
  };
}
async function boot(){
  if('serviceWorker' in navigator&&!GALLERY)navigator.serviceWorker.register('sw.js').catch(()=>{});
  if(packed){
    PACK=await loadPack().catch(()=>null);
    if(!PACK&&locked&&!localStorage.getItem('vm.skip'))PACK=await askCode();
  }
  const json=async p=>JSON.parse(new TextDecoder().decode(await readBytes(p)));
  C=await json('content.json');
  Object.assign(VOICES,await json('voice/voices.json').catch(()=>({})));
  for(const [k,path] of Object.entries(C.images)){
    if(!packed)IMG[k]='private/'+path;
    else if(PACK&&PACK[path])IMG[k]=URL.createObjectURL(new Blob([PACK[path]],{type:MIME[path.split('.').pop()]}));
  }
  await Promise.all(Object.values(IMG).map(src=>{const i=new Image();i.src=src;return i.decode().catch(()=>{})}));
  await Promise.all(['Abril Fatface','Anton','Permanent Marker','Rubik Dirt','Special Elite'].map(f=>document.fonts.load(`20px "${f}"`).catch(()=>{})));
  Object.assign(CROWNAT,C.roles.crownAt);
  PHOTOS=[...C.roles.foot,...C.roles.me,C.roles.side].filter((k,i,a)=>a.indexOf(k)===i).map(k=>IMG[k]).filter(Boolean);
  Object.values(C.pools).forEach(p=>p.forEach(l=>byId[l.id]=l));
  C.fill.forEach(f=>fillById[f.id]=f);
  for(const src of SCENE_FILES){
    await loadScript(src);
    scenes().forEach(s=>{if(!sceneFile[s.id])sceneFile[s.id]=src.slice(7,-3)});
  }
  loadState();syncTracks();daily();save();
  if(packed&&!PACK&&locked){
    const b=$('#pics');b.classList.remove('hide');
    b.addEventListener('click',async()=>{if(await askCode())location.reload()});
  }
  showSound();buildWall();renderCards();buildStart();
  requestAnimationFrame(loop);
  if(GALLERY)openGallery();
  else if(wantStart)startBtn.click();
}
/* the app can stay open for days on a phone: a new day brings its new small step */
document.addEventListener('visibilitychange',()=>{
  if(GALLERY||document.visibilityState!=='visible'||!C||!daily())return;
  save();clearCele();
  if(cur)openTrack(cur);else renderCards();
  if(started&&S.lastSeen!==today())greet(0);
});
boot();
