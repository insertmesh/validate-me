/* silly.js: drawn comic scenes. Contract: README.md in this folder. */
(()=>{
const K='#121012',P='#ff1f8f',CR='#ece8dc',WH='#faf8f1',PD='#b8105f',PL='#ff8cc6',SK='#f2b98f',SK2='#c98762',SK3='#8a5238',SV='#c9c8d4',GR='#6d6b75',Y='#ffd84a';
let UID=0;

/* ---------- drawing helpers (all return SVG markup) ---------- */
const p=(d,f='none',w=4,c=K,x='')=>`<path d="${d}" fill="${f}" stroke="${w?c:'none'}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
const el=(cx,cy,rx,ry,f,w=4,c=K,x='')=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${w?c:'none'}" stroke-width="${w}" ${x}/>`;
const ci=(cx,cy,r,f,w=4,c=K,x='')=>el(cx,cy,r,r,f,w,c,x);
const rc=(x,y,w,h,f,sw=4,r=0,x2='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${sw?K:'none'}" stroke-width="${sw}" stroke-linejoin="round" ${x2}/>`;
/* rubber limb: ink line under a colour line */
const limb=(d,f,w,o=5)=>p(d,'none',w+o*2,K,`class="lm" style="--bw:${w+o*2+15}px"`)+p(d,'none',w,f,`class="lm" style="--bw:${w}px"`);
const g=(cls,ox,oy,body)=>`<g class="${cls}" data-o="${ox},${oy}">${body}</g>`;
const at=(x,y,s,body,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`;
const tx=(x,y,str,size,f=K,fam='Anton',x2='')=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="'${fam}',Impact,sans-serif" font-size="${size}" fill="${f}" ${x2}>${str}</text>`;
const starD=(x,y,R,r=R*.45,n=5,rot=-Math.PI/2)=>{let d='';for(let i=0;i<n*2;i++){const a=rot+i*Math.PI/n,q=i%2?r:R;d+=(i?'L':'M')+(x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1)}return d+'Z'};
const star=(x,y,R,f=WH,w=3)=>p(starD(x,y,R),f,w);
const twD=(x,y,r)=>`M${x} ${y-r}Q${x} ${y} ${x+r} ${y}Q${x} ${y} ${x} ${y+r}Q${x} ${y} ${x-r} ${y}Q${x} ${y} ${x} ${y-r}Z`;
const tw=(x,y,r,f=WH,w=2)=>g('tw',x,y,p(twD(x,y,r),f,w));
const heart=(x,y,s,f=P,w=3)=>at(x,y,s,p('M0 14C-30 -6 -18 -26 0 -12C18 -26 30 -6 0 14Z',f,w/s));
/* white sticker border: the same drawing twice, the lower copy all white and fat */
const stick=body=>`<g class="bd">${body}</g>${body}`;
/* silver glitter fill */
const rnd=(a,b)=>a+Math.random()*(b-a);
const glitPat=(id,base,cols)=>{let s=`<pattern id="${id}" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="${base}"/>`;
  for(let i=0;i<110;i++){const x=rnd(0,60),y=rnd(0,60),r=rnd(1.4,3.6);s+=`<path d="M${x} ${y-r}L${x+r} ${y}L${x} ${y+r}L${x-r} ${y}Z" fill="${cols[i%cols.length]}"/>`}
  return s+'</pattern>'};
const leoPat=(id,base)=>{let s=`<pattern id="${id}" width="70" height="70" patternUnits="userSpaceOnUse"><rect width="70" height="70" fill="${base}"/>`;
  [[14,14,1],[48,8,.7],[36,38,1.1],[10,52,.8],[58,56,1]].forEach(([x,y,k],i)=>{s+=`<g transform="translate(${x} ${y}) rotate(${i*67}) scale(${k})"><ellipse rx="6" ry="5" fill="#b8105f"/><path d="M-10 -2Q-9 -11 0 -10M5 -8Q12 -3 9 5M4 10Q-5 12 -9 6" fill="none" stroke="#121012" stroke-width="4.5" stroke-linecap="round"/></g>`});
  return s+'</pattern>'};

/* ---------- stage: background, the text strip, the drawing area, timers ---------- */
function stage(ctx,id,o){
  const L=ctx.layer,W=ctx.W,H=ctx.H,rm=ctx.rm,n=++UID,pre=`sc-${id}-`,anims=[],timers=[];
  const root=document.createElement('div');root.style.cssText=`position:absolute;inset:0;overflow:hidden;background:${o.bg}`;
  const dot=o.dot||'rgba(18,16,18,.16)';
  root.innerHTML=`<style>.${pre}dots{position:absolute;inset:0;background-image:radial-gradient(${dot} 28%,transparent 31%);background-size:11px 11px;-webkit-mask-image:linear-gradient(160deg,#000,transparent 45%,transparent 60%,#000);mask-image:linear-gradient(160deg,#000,transparent 45%,transparent 60%,#000)}
.${pre}txt{position:absolute;left:14px;right:14px;z-index:5;box-sizing:border-box;background:${WH};color:${K};border:4px solid ${K};outline:5px solid #fff;box-shadow:9px 11px 0 ${o.shadow||P};padding:10px 12px;text-align:center;font-family:Anton,Impact,sans-serif;text-transform:uppercase;line-height:1.14;letter-spacing:.3px;overflow-wrap:break-word}
svg .${pre}art .bd *{stroke:#fff!important;stroke-width:17px!important;stroke-linejoin:round}
.${pre}art .bd text{display:none}
svg .${pre}art .bd .lm{stroke-width:var(--bw)!important}</style><div class="${pre}dots"></div>`;
  L.appendChild(root);
  const A=(node,frames,opt)=>{const a=node.animate(frames,opt);anims.push(a);return a};
  let txt=null,textBottom=0;
  if(!o.noText){
    txt=document.createElement('div');txt.className=pre+'txt';txt.textContent=ctx.text;
    const len=ctx.text.length;txt.style.fontSize=(len<=40?38:len<=65?32:27)*Math.min(1,H/780,W/380)+'px';
    root.appendChild(txt);
    const top=o.textTop!=null?o.textTop:22;
    if(o.textBottom!=null)txt.style.bottom=o.textBottom+'px';else txt.style.top=`max(${top}px, env(safe-area-inset-top))`;
    textBottom=txt.offsetTop+txt.offsetHeight;
    A(txt,rm?[{opacity:0},{opacity:1}]:[{transform:'scale(1.7) rotate(-9deg)',opacity:0},{transform:'scale(.93) rotate(.5deg)',opacity:1,offset:.6},{transform:'scale(1.04) rotate(-2.2deg)',offset:.8},{transform:'scale(1) rotate(-1.5deg)',opacity:1}],{duration:380,delay:o.textDelay!=null?o.textDelay:250,fill:'both',easing:'ease-out'});
  }
  const VH=o.vh||600,areaTop=o.areaTop!=null?o.areaTop:textBottom+12,areaH=H-areaTop;
  const s=Math.min(W/390,areaH/VH),ox=(W-390*s)/2,oy=o.center?areaTop+(areaH-VH*s)/2:H-VH*s;
  const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');
  svg.setAttribute('viewBox',`0 0 390 ${VH}`);
  svg.style.cssText=`position:absolute;left:${ox}px;top:${oy}px;width:${390*s}px;height:${VH*s}px;overflow:visible`;
  svg.classList.add(pre+'art');
  root.insertBefore(svg,txt);
  const S={root,svg,txt,s,ox,oy,W,H,rm,pre,uid:k=>pre+k+n,A,
    put(markup){svg.innerHTML=markup;svg.querySelectorAll('[data-o]').forEach(e=>{const [x,y]=e.dataset.o.split(',');e.style.transformOrigin=`${x}px ${y}px`})},
    q:sel=>[...svg.querySelectorAll(sel)],
    /* one-off timeline: [[ms,transform,opacity],...] ; holds the last step */
    tl(sel,steps,easing='ease-in-out'){const end=steps[steps.length-1][0]||1;
      const fr=steps.map(([t,tr,op])=>{const f={offset:t/end,easing};if(tr!=null)f.transform=tr||'none';if(op!=null)f.opacity=op;return f});
      if(steps[0][0]>0)fr.unshift({...fr[0],offset:0});
      (typeof sel==='string'?S.q(sel):[sel]).forEach(e=>rm?A(e,[{...fr[fr.length-1],offset:0},{...fr[fr.length-1],offset:1}],{duration:1,fill:'both'}):A(e,fr,{duration:end,fill:'both'}))},
    /* endless idle; o: d duration, delay, alt, ease, stag (ms per element) */
    loop(sel,frames,d,delay=0,opt={}){if(rm)return;(typeof sel==='string'?S.q(sel):[sel]).forEach((e,i)=>A(e,frames.map(f=>typeof f==='string'?{transform:f}:f),{duration:d,delay:delay+i*(opt.stag||0),iterations:Infinity,direction:opt.alt===false?'normal':'alternate',easing:opt.ease||'ease-in-out'}))},
    after(ms,fn){timers.push(setTimeout(fn,rm?Math.min(ms,60):ms))},
    every(ms,fn){timers.push(setInterval(fn,ms))},
    sfx(n){ctx.sfx&&ctx.sfx(n)},
    glit(x,y,c=60,sp=1){ctx.glitter&&ctx.glitter(ox+x*s,oy+y*s,c,sp)},
    twinkle(){S.loop('.tw',[{transform:'scale(.35) rotate(0deg)',opacity:.4},{transform:'scale(1.15) rotate(25deg)',opacity:1}],900,0,{stag:170})},
    stop(){timers.forEach(t=>{clearTimeout(t);clearInterval(t)});timers.length=0;anims.forEach(a=>a.cancel());anims.length=0;root.remove()}};
  return S;
}
const add=(id,lines,fn,o)=>(window.SCENES=window.SCENES||[]).push({id,lines,play(ctx){const S=stage(ctx,id,o(ctx));fn(S,ctx);return S.stop}});
const T='translate',R='rotate',Sc='scale';

/* ---------- figure pictures (scenes/img/<name>.webp) ----------
   BB: where the figure sits inside its picture [left, top, width, height, picture width, picture height]
   FIG: where it goes on the stage [centre x, bottom y, figure height] */
const BB={horse:[256,37,393,824,900,900],queens:[133,43,626,818,900,900],bouncer:[53,46,618,968,720,1052],kevin:[80,47,558,973,720,1052],bear:[66,64,591,923,720,1052],cat:[142,46,567,766,900,900],
  council:[83,190,731,572,900,900],discoball:[101,44,536,963,720,1052],truck:[11,222,826,453,900,900]};
const FIG={horse:[195,595,580],discoball:[195,592,520],council:[195,560,313],queens:[195,578,525],bouncer:[195,600,575],kevin:[195,560,540],bear:[195,600,520],cat:[195,592,540],truck:[195,396,247]};
/* a figure; if the file is missing, a glitter silhouette card stands in */
const fig=(name,[cx,bottom,vh]=FIG[name])=>{const [bx,by,bw,bh,iw,ih]=BB[name],k=vh/bh,x=cx-(bx+bw/2)*k,y=bottom-(by+bh)*k,w=iw*k,h=ih*k,s=Math.min(bw*k,vh);
  return `<g class="fig"><g class="ph" style="display:none">${rc(cx-s*.4,bottom-s,s*.8,s,SV,6,28)}${p(starD(cx,bottom-s*.5,s*.28),P,6)}</g><image href="scenes/img/${name}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax meet"/></g>`};
const figures=S=>S.q('.fig image').forEach(im=>im.addEventListener('error',()=>{im.parentNode.querySelector('.ph').style.display='';im.remove();S.q('.onpic').forEach(e=>e.remove())}));
const rays=(cx,cy,f,o,n=14)=>{let r='';for(let i=0;i<n;i++)r+=`<g transform="rotate(${i*360/n} ${cx} ${cy})"><path d="M${cx} ${cy}L${cx-42} ${cy-640}H${cx+42}Z" fill="${f}" opacity="${o}"/></g>`;return g('rays',cx,cy,r)};
const spin=(S,d=30000)=>S.loop('.rays',['rotate(0deg)','rotate(360deg)'],d,0,{alt:false,ease:'linear'});
const slam=(S,sel,t,from=620)=>S.tl(sel,[[0,`translate(0px,${from}px)`],[t,`translate(0px,${from}px)`],[t+230,'translate(0px,-24px) scale(.94,1.08)'],[t+340,'translate(0px,8px) scale(1.07,.92)'],[t+430,'translate(0px,-4px) scale(.98,1.02)'],[t+500,'']],'ease-out');
const pop=(S,sel,t,r=8)=>S.tl(sel,[[0,'scale(0)',0],[t,`scale(0) rotate(${-r*4}deg)`,0],[t+150,`scale(1.3) rotate(${r}deg)`,1],[t+260,`scale(.92) rotate(${-r/2}deg)`,1],[t+340,'scale(1)',1]]);
const shake=(S,t,a=9)=>S.tl(S.svg,[[0,''],[t,''],[t+45,`translate(0px,${a}px)`],[t+110,`translate(0px,${-a*.6}px)`],[t+180,`translate(0px,${a*.3}px)`],[t+260,'']]);

/* ===== 1 horse: a sleeping horse suddenly stands up and does not know why ===== */
add('horse',['odd_01'],S=>{
  const pine=(x,y,s)=>at(x,y,s,p('M0 -60L18 -28H8L26 0H14L32 30H-32L-14 0H-26L-8 -28H-18Z','#2d3b34',3));
  let land=`<rect x="-300" y="372" width="990" height="500" fill="#e9dfae" stroke="${K}" stroke-width="5"/>`;
  [-150,-60,30,105,190,285,380,470,560].forEach((x,i)=>land+=p(`M${195+(x-195)*.18} 376Q${195+(x-195)*.5} 470 ${x*1.9-175} 700`,'none',i%2?2:3.5,'#8c7a3a'));
  let trees='';for(let i=-4;i<15;i++)trees+=pine(i*34+((i*7)%11),356,.5+((i*5)%4)*.09);
  const turbine=(x,y,s)=>at(x,y,s,p('M-5 0L-2 -120H2L5 0Z',WH,3)+g('blades',0,-120,[0,120,240].map(a=>`<g transform="rotate(${a} 0 -120)">${p('M-4 -122Q-7 -160 0 -190Q6 -160 4 -122Z',WH,3)}</g>`).join(''))+ci(0,-120,6,P,3));
  const tuft=(x,y,s)=>at(x,y,s,p('M-18 0Q-16 -14 -22 -22Q-8 -16 -6 -4Q-4 -24 2 -32Q4 -18 6 -5Q12 -20 24 -24Q14 -12 17 0','#c9b95f',3.5));
  S.put(land+trees+turbine(352,372,.95)+turbine(30,368,.6)+el(195,578,150,15,'rgba(18,16,18,.25)',0)+
    g('up',195,580,g('idle',195,580,fig('horse')+'<g class="onpic">'+[130.4,196.6].map(x=>g('lid',x,110,el(x,125.5,15,16.5,'#c04a6e',3.5)+p(`M${x-13} 130Q${x} 141 ${x+13} 130`,'none',4.5))).join('')+'</g>'))+
    [[20,600,1.3],[370,590,1.1],[65,590,.8],[325,606,1],[180,608,.9]].map(a=>tuft(...a)).join('')+
    [0,1,2].map(i=>g('zz',80+i*34,440-i*42,g('zf',80+i*34,440-i*42,tx(80+i*34,440-i*42,'Z',34+i*11,K,'Permanent Marker')))).join('')+
    g('burst',195,260,p('M30 130L85 180M360 190L305 232M15 330L75 325M350 80L305 140M195 70V130','none',8))+
    g('q',345,130,tx(345,170,'?',120,P,'Anton',`stroke="${K}" stroke-width="9" paint-order="stroke"`)));
  figures(S);
  S.q('.blades').forEach(b=>S.loop(b,['rotate(0deg)','rotate(360deg)'],7000,0,{alt:false,ease:'linear'}));
  /* flat and asleep, then up in one snap */
  S.tl('.up',[[0,'scale(1.08,.34)'],[700,'scale(1.08,.34)'],[780,'scale(1.18,.24)'],[920,'translate(0px,-44px) scale(.86,1.18)'],[1050,'translate(0px,8px) scale(1.1,.9)'],[1130,'translate(0px,-6px) scale(.97,1.04)'],[1200,'']],'ease-out');
  S.loop('.zf',[{transform:'translate(8px,14px) scale(.6)',opacity:.2},{transform:'translate(-8px,-16px) scale(1.1)',opacity:1}],750,0,{stag:180});
  S.tl('.zz',[[0,null,1],[690,null,1],[710,null,0]]);
  S.tl('.burst',[[0,'scale(.6)',0],[780,'scale(.6)',0],[900,'scale(1)',1],[1350,'scale(1.15)',0]]);
  pop(S,'.q',2900,12);
  S.tl('.lid',[[0,'scale(1,1)'],[780,'scale(1,1)'],[850,'scale(1,0)'],[2200,'scale(1,0)'],[2330,'scale(1,1)'],[2520,'scale(1,1)'],[2620,'scale(1,0)']]);
  /* the stare, then a slow look to each side */
  S.loop('.idle',['rotate(0deg)','rotate(0deg)','rotate(0deg)','rotate(-4deg) translate(-6px,0px)','rotate(-4deg) translate(-6px,0px)','rotate(4deg) translate(6px,0px)','rotate(0deg)'],6000,3600,{alt:false});
  S.after(800,()=>{S.sfx('pop');S.glit(195,420,50,1.1)});S.after(2900,()=>S.sfx('pop'));
},()=>({bg:'linear-gradient(#ff9ccd,#ffd9ea 55%,#f4ead2)'}));

/* ===== 2 disco: a proud pregnant disco ball, then the baby ===== */
add('disco',['odd_02'],S=>{
  let beams='';for(let i=0;i<10;i++)beams+=`<g transform="rotate(${i*36} 195 320)"><path d="M195 320L150 -240H240Z" fill="${i%2?P:'#fff'}" opacity="${i%2?.3:.13}"/></g>`;
  S.put(g('beams',195,320,beams)+el(195,590,170,18,'#2a1622',0)+
    g('mom',195,30,p('M189 -340V84','none',5,SV,'style="stroke-dasharray:10 6"')+g('belly',195,400,g('breathe',195,400,fig('discoball'))))+
    g('poof',195,520,star(195,520,80,Y,6)+tx(195,534,'POP!',40,K,'Rubik Dirt'))+
    g('baby',195,519,g('hop',195,561,stick(ci(195,519,41,SV,5))+`<clipPath id="${S.uid('b')}"><circle cx="360" cy="197" r="116"/></clipPath><svg x="155" y="479" width="80" height="80" viewBox="244 81 232 232" overflow="hidden"><image clip-path="url(#${S.uid('b')})" href="scenes/img/discoball.webp" width="720" height="1052"/></svg>`))+
    g('love',0,0,heart(60,505,1.4))+g('love',0,0,heart(340,458,1.1))+g('love',0,0,heart(312,590,.9))+
    [[30,120,16],[355,150,22],[30,350,12],[362,330,14],[20,470,18],[368,400,10]].map(a=>tw(...a)).join(''));
  figures(S);
  S.loop('.beams',['rotate(0deg)','rotate(360deg)'],24000,0,{alt:false,ease:'linear'});S.twinkle();
  S.tl('.mom',[[0,'translate(0px,-700px)'],[430,'translate(0px,18px)'],[560,'translate(0px,-7px)'],[650,'']],'ease-out');
  /* the belly swells in three pushes, a pause, then the squeeze */
  S.tl('.belly',[[0,'scale(.62,.9)'],[700,'scale(.62,.9)'],[880,'scale(.85,.88)'],[980,'scale(.76,.94)'],[1200,'scale(1,.95)'],[1330,'scale(.92,1)'],[1600,'scale(1.15,1.05)'],[1750,'scale(.97,.99)'],[1850,'scale(1)'],[2600,'scale(1)'],[2850,'scale(1.14,.88)'],[2980,'scale(.88,1.13)'],[3140,'scale(1)']]);
  S.tl('.baby',[[0,'scale(.1)',0],[2950,'scale(.1)',0],[2960,'scale(.3)',1],[3180,'translate(30px,-40px) scale(1.15) rotate(180deg)',1],[3430,'translate(82px,44px) scale(1.2,.72) rotate(360deg)'],[3590,'translate(100px,-4px) scale(.93,1.1) rotate(360deg)'],[3750,'translate(112px,30px) scale(1) rotate(360deg)',1]]);
  S.tl('.poof',[[0,'scale(0)',0],[2900,'scale(.3)',0],[3020,'scale(1.15) rotate(8deg)',1],[3350,'scale(1) rotate(-4deg)',1],[3600,'scale(1.3)',0]]);
  S.tl('.love',[[0,null,0],[3700,null,0],[3900,null,1]]);
  S.loop('.mom',['rotate(-3.5deg)','rotate(3.5deg)'],1500,3200);
  S.loop('.breathe',['scale(1,1)','scale(1.025,.98)'],700,3200);
  S.loop('.hop',['translate(0px,0px) scale(1.1,.9)','translate(0px,-34px) scale(.95,1.07)'],380,3800,{ease:'cubic-bezier(.2,.7,.4,1)'});
  S.loop('.love',['translate(0px,6px)','translate(0px,-14px)'],800,3900,{stag:250});
  S.after(430,()=>S.sfx('hit'));S.after(2980,()=>{S.sfx('pop');S.glit(195,500,90,1.3)});
},()=>({bg:'radial-gradient(circle at 50% 55%,#5a1140,#121012 75%)',dot:'rgba(255,31,143,.28)'}));

/* ===== 3 council: the Council of Hot People votes 10, 10, 11 ===== */
/* the score cards: [x, y, width, height, number size]. Left and right cover the cards in the picture, the 11 is held high */
const CARDS=[[37,315,66,72,44],[195,200,108,88,74],[353,315,66,72,44]];
add('council',['odd_03'],S=>{
  let s=rays(195,330,P,.22)+p('M-200 556H590V900H-200Z','#3a1022',6);
  s+=g('jury',195,560,g('sway',195,560,fig('council')+at(195,485,1,rc(-112,-19,224,38,WH,5,6)+tx(0,9,'HOT PEOPLE COUNCIL',24,K))));
  s+=CARDS.map(([x,y,w,h,z],i)=>g('card c'+i,x,y,g('wave',x,y+h*.5,`<g transform="rotate(${[-6,2,6][i]} ${x} ${y})">${i===1?limb(`M${x} ${y+40}V${y+66}`,SV,9,4):''}${rc(x-w/2,y-h/2,w,h,WH,6,8)}${rc(x-w/2+7,y-h/2+7,w-14,h-14,'none',0,5,`style="stroke:${P};stroke-width:4px"`)}${tx(x,y+z*.36,i===1?'11':'10',z,K)}</g>`))).join('');
  s+=g('boom',300,414,p('M254 398l-24 -16M264 384l-10 -24M336 384l12 -24M346 400l28 -14','none',7)+p(starD(300,412,52,24,9),Y,4))+
    el(300,416,28,8,'#8a5a36',5)+
    g('gavel',400,402,stick(limb('M392 402L306 388',WH,11,4)+`<g transform="rotate(10 300 388)">${rc(276,366,48,42,'#8a5a36',6,9)}${p('M284 368V406M316 368V406','none',5,Y)}</g>`+
      limb('M390 402Q440 420 470 480','#26232a',30)+p('M374 386q24 -8 32 9q4 28 -19 30q-24 0 -13 -39Z',SK,5)));
  s+=[[20,130,14],[372,150,16],[105,120,11],[22,450,9],[375,590,10]].map(a=>tw(...a)).join('');
  S.put(s);figures(S);S.twinkle();spin(S,36000);
  slam(S,'.jury',60);
  [800,1150,1650].forEach((t,i)=>{const k=[0,2,1][i];pop(S,'.c'+k,t,k===1?12:7);S.after(t+120,()=>S.sfx(k===1?'riff':'pop'))});
  shake(S,1780,5);
  S.tl('.gavel',[[0,'rotate(34deg)',0],[2000,'rotate(34deg)',0],[2050,'rotate(34deg)',1],[2350,'rotate(48deg)'],[2450,'rotate(-2deg)'],[2600,'rotate(12deg)'],[2720,'rotate(0deg)',1]],'ease-in');
  S.tl('.boom',[[0,'scale(.3)',0],[2440,'scale(.3)',0],[2500,'scale(1.3)',1],[2900,'scale(1.5)',0]]);
  S.after(2460,()=>{S.sfx('hit');S.glit(300,400,90,1.3)});
  S.loop('.sway',['rotate(-.8deg)','rotate(.8deg)'],1100,700);
  S.loop('.wave',['rotate(-5deg)','rotate(5deg)'],650,2100,{stag:140});
  S.loop('.gavel',['rotate(0deg)','rotate(0deg)','rotate(28deg)','rotate(-2deg)','rotate(0deg)'],2800,3900,{alt:false});
},()=>({bg:'linear-gradient(#2b0d20,#7c1650 60%,#b8105f)',dot:'rgba(0,0,0,.3)'}));

/* ===== 4 drag: three queens strut at the viewer ===== */
add('drag',['odd_04'],S=>{
  let s=rays(195,250,'#fff',.25,16);
  s+=p('M150 330H240L520 760H-130Z',P,6)+p('M170 340L20 760M220 340L370 760','none',5,'#fff','style="stroke-dasharray:26px 22px"')+p('M-200 330H590','none',5);
  s+=el(195,586,180,16,'rgba(18,16,18,.35)',0)+g('walk',195,585,g('bob',195,585,g('hips',195,400,fig('queens'))));
  s+=g('flash f0',30,520,p(starD(30,520,60,12,8),'#fff',0))+g('flash f1',362,470,p(starD(362,470,60,12,8),'#fff',0))+
    g('heel h0',56,570,bubble(52,556,'CLACK',-12,28))+g('heel h1',336,570,bubble(340,560,'CLACK',10,28,P))+
    [[24,120,18],[366,140,14],[20,420,20],[372,330,16],[110,110,9],[290,100,12]].map(a=>tw(...a)).join('');
  S.put(s);figures(S);S.twinkle();spin(S);
  /* four steps toward the viewer */
  const fr=[[0,'translate(0px,-210px) scale(.28)',0],[60,'translate(0px,-210px) scale(.28)',1]];
  for(let n=1;n<=4;n++){const q=1-n/4,t=60+n*260;fr.push([t-130,`translate(0px,${-210*q-26-14}px) scale(${1-.72*q-.09}) rotate(${n%2?-5:5}deg)`,1]);fr.push([t,`translate(0px,${-210*q}px) scale(${1.0-.72*q+(n===4?.06:0)},${1-.72*q-(n===4?.05:0)})`,1]);S.after(t,()=>S.sfx(n===4?'hit':'pop'))}
  fr.push([1220,'',1]);S.tl('.walk',fr);
  S.tl('.flash',[[0,'scale(0)',0],[1150,'scale(0)',0],[1220,'scale(1)',1],[1600,'scale(1.3)',0]]);
  pop(S,'.h0',520,10);S.tl('.h0',[[0,null,0],[510,null,0],[520,null,1],[900,null,1],[1000,null,0]]);
  pop(S,'.h1',780,10);
  S.after(1200,()=>S.glit(195,330,80,1.3));
  S.loop('.bob',['translate(0px,0px) rotate(-1.6deg)','translate(0px,-16px) rotate(0deg)','translate(0px,0px) rotate(1.6deg)'],620,1250);
  S.loop('.hips',['scale(1.015,.99)','scale(.985,1.012)'],310,1250);
  S.loop('.h1',['scale(1) rotate(-4deg)','scale(1.12) rotate(4deg)'],620,1700);
},()=>({bg:'linear-gradient(#ff5aab,#ffc2df 50%,#2b0d20 50%,#121012)',dot:'rgba(18,16,18,.2)'}));

/* ===== 5 neighbours: the whole house wakes up and cheers ===== */
const bubble=(x,y,str,r=0,size=30,f=WH)=>{const w=str.length*size*.52+28;return `<g transform="translate(${x} ${y}) rotate(${r})">`+p(`M${-w/2} -${size*.9}H${w/2}L${w/2-4} ${size*.55}H${w*.12}L${-w*.02} ${size*1.15}L${-w*.05} ${size*.55}H${-w/2+5}Z`,f,4.5)+tx(0,size*.28,str,size,K)+'</g>'};
/* a cheering head with shoulders, local origin = window sill centre */
function neighbour(o){
  const {skin,shirt,extra,hairB='',hairF='',eyes='open',mouth='o'}=o;
  const arm=(d,cls,hold='')=>g(cls,d*30,-38,limb(`M${d*28} -36Q${d*66} -46 ${d*60} -96`,shirt,17)+ci(d*60,-104,12,skin,4)+limb(`M${d*52} -111l${-d*3} -9M${d*60} -115v-10M${d*68} -111l${d*4} -8`,skin,5,2)+hold);
  const e=eyes==='happy'?p('M-18 -82q8 -10 16 0M2 -82q8 -10 16 0','none',4.5):ci(-11,-82,7.5,WH,3)+ci(11,-82,7.5,WH,3)+ci(-10,-81,3.2,K,0)+ci(10,-81,3.2,K,0);
  const m=mouth==='o'?el(0,-59,11,13,K,0)+el(0,-53,7,5,P,0):p('M-17 -66Q0 -62 17 -66Q13 -42 0 -42Q-13 -42 -17 -66Z',K,3)+p('M-9 -49Q0 -56 9 -49Q0 -43 -9 -49Z',P,0)+p('M-13 -64H13','none',5,WH);
  return stick(hairB+p('M-42 30C-44 -26 -30 -46 0 -46C30 -46 44 -26 42 30Z',shirt,5)+el(0,-76,31,36,skin,5)+hairF+e+m+el(-21,-68,7,4,P,0,K,'opacity=".6"')+el(21,-68,7,4,P,0,K,'opacity=".6"')+
    arm(-1,'al',o.holdL||'')+arm(1,'ar',o.holdR||'')+(extra||''));
}
add('neighbours',['odd_05'],S=>{
  const pan=at(-62,-122,1,el(-8,-14,22,11,SV,4)+limb('M10 -10L2 12','#8d8b93',6,3));
  const N=[
   {skin:SK,shirt:'#57d6e0',hairB:[[-30,-96],[-18,-112],[0,-118],[18,-112],[30,-96],[-34,-78],[34,-78]].map(([x,y])=>ci(x,y,13,'#cfcedb',4)).join(''),hairF:[-18,0,18].map(x=>rc(x-9,-118,18,14,P,3.5,6)).join(''),extra:ci(-11,-82,13,'none',3.5)+ci(11,-82,13,'none',3.5),say:'WOO!'},
   {skin:SK2,shirt:P,eyes:'happy',mouth:'d',hairF:p('M-31 -90Q-28 -118 0 -114Q30 -118 31 -90Q10 -104 -31 -90Z',K,4),extra:p('M-32 -68Q-30 -28 0 -26Q30 -28 32 -68Q18 -40 0 -68Q-18 -40 -32 -68Z','#3a2a22',4),say:'YES!!'},
   {skin:SK3,shirt:Y,mouth:'d',hairB:ci(0,-92,48,K,4),holdL:pan,say:'QUEEN!'},
   {skin:SK,shirt:'#7a5cff',eyes:'happy',hairB:p('M-40 -30C-52 -90 -40 -122 0 -120C40 -122 52 -90 40 -30Z','#d8702a',5),hairF:p('M-32 -92Q-10 -122 34 -96Q4 -92 -32 -78Z','#d8702a',4),say:'ICON!'},
   {skin:'#9fd6a8',shirt:WH,hairB:p('M-34 -84C-44 -130 44 -130 34 -84Z',P,5),hairF:p('M-30 -100Q0 -118 30 -100','none',8,PD),extra:el(-12,-83,11,9,'none',5,WH)+el(12,-83,11,9,'none',5,WH),say:'SLAY!'},
   {skin:SK2,shirt:'#ff5aab',mouth:'d',hairF:p('M-30 -94Q-22 -122 10 -112Q36 -110 30 -88Q0 -104 -30 -94Z',SV,4),extra:p('M-16 -68Q-6 -76 0 -68Q6 -76 16 -68Q6 -62 0 -68Q-6 -62 -16 -68Z',SV,3),holdR:at(62,-126,1,heart(0,0,1.6)),say:'HER!'}];
  const pos=[[108,122],[282,122],[108,302],[282,302],[108,482],[282,482]],order=[2,1,4,0,3,5];
  let brick='';for(let r=0,y=36;y<700;y+=26,r++)for(let x=-40+(r%2)*22;x<430;x+=44)if((r*3+Math.round(x/44))%3===0)brick+=rc(x,y,36,16,'#5a2a4a',0,3);
  let s=`<rect x="-60" y="18" width="510" height="760" fill="#43203a" stroke="${K}" stroke-width="7"/>`+brick+p('M-70 22L195 -26L460 22Z',K,6)+rc(-70,10,530,22,'#2a1622',5);
  pos.forEach(([x,y],i)=>{const top=y-68,sill=y+66;
    s+=rc(x-66,top,132,134,'#1c1730',8,4)+g('lit l'+i,x,y,rc(x-62,top+4,124,126,'#ffe27a',0)+p(`M${x-62} ${top+4}Q${x-30} ${top+40} ${x-62} ${top+110}ZM${x+62} ${top+4}Q${x+30} ${top+40} ${x+62} ${top+110}Z`,P,3))+
      p(`M${x} ${top}V${sill}M${x-62} ${y-6}H${x+62}`,'none',7,'#43203a')+p(`M${x-44} ${top+16}l22 -10M${x-46} ${top+34}l40 -20`,'none',4,'#57507a')});
  order.forEach((i,k)=>{const [x,y]=pos[i],sill=y+66,c=S.uid('c'+i);
    s+=`<clipPath id="${c}"><rect x="${x-110}" y="${sill-220}" width="220" height="220"/></clipPath><g clip-path="url(#${c})"><g transform="translate(${x} ${sill-10})">${g('n n'+i,0,0,g('cheer',0,20,neighbour(N[i])))}</g></g>`;});
  pos.forEach(([x,y])=>{const sill=y+66;s+=rc(x-76,sill-4,152,16,P,5,4)+p(`M${x-60} ${sill+16}l8 10M${x+60} ${sill+16}l-8 10`,'none',5)});
  const say=[[2,70,232,-9],[1,322,58,8],[4,66,408,7],[0,70,50,-6],[3,326,238,-8],[5,320,414,6]];
  say.forEach(([i,x,y,r],k)=>{s+=g('say s'+i,x,y,bubble(x,y,N[i].say,r,26,k%2?P:WH))});
  S.put(s);
  order.forEach((i,k)=>{const t=250+k*270;
    S.tl('.l'+i,[[0,null,0],[t,null,0],[t+60,null,1]]);
    S.tl('.n'+i,[[0,'translate(0px,190px)'],[t+40,'translate(0px,190px)'],[t+240,'translate(0px,-14px) scale(.96,1.06)'],[t+350,'translate(0px,4px) scale(1.04,.96)'],[t+430,'']],'ease-out');
    S.tl('.s'+i,[[0,'scale(0)',0],[t+320,'scale(0)',0],[t+440,'scale(1.3)',1],[t+540,'scale(1)',1]]);
    S.after(t+100,()=>S.sfx('pop'));});
  S.loop('.al',['rotate(14deg)','rotate(-16deg)'],280,2000,{stag:90});
  S.loop('.ar',['rotate(-14deg)','rotate(16deg)'],280,2100,{stag:90});
  S.loop('.cheer',['translate(0px,0px)','translate(0px,-9px)'],340,2000,{stag:130});
  S.loop('.say',['scale(1) rotate(-3deg)','scale(1.1) rotate(3deg)'],520,2200,{stag:170});
  S.after(1900,()=>{S.sfx('crowd');S.glit(195,300,90,1.4)});
},()=>({bg:'linear-gradient(#0f0c22,#2a1646 60%,#43203a)',dot:'rgba(255,255,255,.12)',vh:560}));

/* ===== 6 tattoo: a heart with a crown gets tattooed onto a flexed arm ===== */
add('tattoo',['odd_06'],S=>{
  const hx=t=>272+4.1*16*Math.pow(Math.sin(t),3),hy=t=>416-4.1*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t));
  const heartPts=[];for(let i=0;i<=40;i++){const t=i/40*Math.PI*2;heartPts.push([hx(t),hy(t)])}
  const crownPts=[[238,356],[230,312],[254,334],[272,302],[290,334],[314,312],[306,356],[272,350],[238,356]];
  const path=heartPts.concat(crownPts);
  const dOf=a=>a.map((q,i)=>(i?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1)).join('')+'Z';
  let ink='';path.forEach((q,i)=>{if(!i||i===heartPts.length)return;const a=path[i-1];ink+=g('ink',0,0,p(`M${a[0]} ${a[1]}L${q[0]} ${q[1]}`,'none',6.5))});
  const arm=p('M470 300C420 296 390 318 370 318C340 262 270 232 215 262C185 280 172 325 160 355C148 335 146 290 150 232C178 225 196 198 190 170C202 140 186 108 160 104C150 82 120 80 108 94C88 82 64 96 66 116C46 124 44 156 60 168C52 190 62 214 80 228C58 285 22 345 28 420C32 488 80 520 132 508C200 535 290 530 350 505C390 495 430 505 470 515Z',SK,8);
  const lines=p('M80 228Q115 245 150 232','none',5)+p('M108 94Q112 122 134 128M66 116Q82 140 108 136M160 104Q156 128 134 128','none',4.5)+p('M60 168Q90 185 118 170Q135 150 160 160Q178 172 160 190Q140 200 122 192','none',5)+
    p('M160 355Q175 385 200 388M370 318Q352 345 356 368M90 440Q105 470 150 472','none',4.5)+p('M45 400Q45 330 85 265','none',9,'#fbd2b3')+p('M205 285Q240 255 290 268','none',9,'#fbd2b3')+p('M140 505Q230 520 340 496','none',8,SK2)+
    p('M66 372l6 -12M76 392l8 -11M62 398l5 -12M160 500l4 -13M178 505l5 -12','none',3);
  const flex=g('pop',450,420,g('flex',450,420,stick(arm)+lines+g('fill',272,400,p(dOf(heartPts),P,0)+p('M233 385Q232 368 250 366','none',7,'#fff'))+g('crownf',272,330,p(dOf(crownPts),Y,0))+ink+
    g('banner',272,474,p('M200 456L215 476L198 495L236 490H312L350 495L334 476L348 456L312 462Q272 452 236 462Z',WH,4.5)+tx(272,486,'YOU',30,K))));
  /* machine: needle tip at 0,0 */
  const machine=stick(p('M0 0L12 -18','none',5,SV)+`<g transform="rotate(38)">`+rc(-9,-60,18,36,SV,4,4)+rc(-24,-118,48,64,'#3b3942',5,9)+el(-2,-132,22,15,P,4.5)+el(16,-105,13,19,'#8d8b93',4)+ci(16,-105,5,Y,2.5)+p('M-22 -120Q-55 -150 -30 -175','none',6)+'</g>'+
    p('M38 -46C62 -66 92 -60 102 -82C125 -108 165 -100 172 -75C180 -48 150 -26 122 -28C105 -10 72 -6 60 -20C40 -18 28 -34 38 -46Z','#2b2930',6)+p('M62 -44Q80 -52 96 -42M76 -26Q90 -32 104 -28','none',4,'#77717f')+limb('M150 -82Q230 -150 300 -170','#2b2930',50));
  S.put(rays(230,400,P,.22)+flex+g('mach',0,0,g('buzz',0,0,machine))+g('zz',330,190,tx(318,200,'BZZZZ',38,K,'Permanent Marker','transform="rotate(12 318 190)"'))+
    [[55,60,16],[345,120,13],[360,560,18],[30,575,12],[260,190,10]].map(a=>tw(...a,P)).join(''));
  S.twinkle();spin(S,40000);
  S.tl('.pop',[[0,'translate(480px,0px)'],[350,'translate(-18px,0px)'],[470,'translate(6px,0px)'],[560,'']],'ease-out');
  const T0=900,D=2300,step=D/(path.length-1);
  const inks=S.q('.ink');let k=0;path.forEach((q,i)=>{if(!i||i===heartPts.length)return;S.tl(inks[k++],[[0,null,0],[T0+i*step,null,0],[T0+i*step+30,null,1]])});
  const fr=[[0,`translate(${path[0][0]+200}px,${path[0][1]-280}px)`],[500,`translate(${path[0][0]+200}px,${path[0][1]-280}px)`]];
  path.forEach((q,i)=>fr.push([T0+i*step,`translate(${q[0]}px,${q[1]}px)`]));
  fr.push([T0+D+150,`translate(${path[0][0]}px,${path[0][1]}px)`],[T0+D+500,'translate(318px,262px)']);
  S.tl('.mach',fr,'linear');
  S.tl('.fill',[[0,'scale(0)',0],[T0+D+200,'scale(.2)',0],[T0+D+380,'scale(1.2)',1],[T0+D+500,'scale(.95)',1],[T0+D+580,'scale(1)',1]]);
  S.tl('.crownf',[[0,'scale(0)',0],[T0+D+450,'scale(.2)',0],[T0+D+620,'scale(1.3)',1],[T0+D+760,'scale(1)',1]]);
  S.tl('.banner',[[0,'scale(0,1)',0],[T0+D+650,'scale(0,1)',0],[T0+D+850,'scale(1.15,1)',1],[T0+D+960,'scale(1,1)',1]]);
  S.tl('.zz',[[0,'scale(0)',0],[T0-100,'scale(0)',0],[T0+80,'scale(1.2)',1],[T0+D,'scale(1)',1],[T0+D+150,'scale(.6)',0]]);
  S.loop('.zz',['translate(-3px,0px)','translate(3px,2px)'],90,0);
  S.loop('.buzz',['translate(-1.5px,1px)','translate(1.5px,-1px)'],60,0);
  S.loop('.flex',['scale(1,1) rotate(0deg)','scale(1.035,1.05) rotate(1.2deg)'],520,T0+D+1000);
  S.after(T0+D+420,()=>{S.sfx('riff');S.glit(272,390,100,1.3)});
},()=>({bg:'linear-gradient(#ece8dc,#f7d9e6)'}));

/* ===== 7 paparazzi: lenses in the bushes, slow flashes, one foot slips ===== */
const bush=(cx,cy,rx,ry,f,n=13)=>{let d='';for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,x=cx+Math.cos(a)*rx,y=cy+Math.sin(a)*ry;
    if(!i)d=`M${x} ${y}`;else{const m=(i-.5)/n*Math.PI*2;d+=`Q${cx+Math.cos(m)*rx*1.28} ${cy+Math.sin(m)*ry*1.32} ${x} ${y}`}}
  let leaves='';for(let i=0;i<14;i++){const x=cx+((i*73)%100/50-1)*rx*.75,y=cy+((i*47)%100/50-1)*ry*.7;leaves+=p(`M${x} ${y}q9 -12 20 -3q-9 11 -20 3l13 -2`,'none',3,'#0d3325')}
  return p(d+'Z',f,7)+leaves};
/* camera: origin at the grip, lens points up */
const cam=(len,wide,body)=>stick(rc(-34,-6,68,48,body,5,8)+rc(-14,-18,28,14,body,4,3)+ci(23,6,6,P,3)+
  rc(-wide*.7,-len*.55,wide*1.4,len*.5,'#3b3942',5,5)+rc(-wide*.85,-len,wide*1.7,len*.5,K,5,6)+p(`M${-wide*.85} ${-len*.72}H${wide*.85}M${-wide*.85} ${-len*.62}H${wide*.85}`,'none',3,'#77717f')+
  el(0,-len,wide*.85,wide*.42,'#3b3942',5)+el(0,-len,wide*.6,wide*.28,'#5aa9d6',3)+el(-wide*.22,-len-wide*.08,wide*.16,wide*.07,WH,0))+
  el(-34,20,12,17,SK,4)+el(34,20,12,17,SK,4)+p('M-40 14h12M-40 24h12M28 14h12M28 24h12','none',3);
add('paparazzi',['odd_07'],S=>{
  const eyes=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})">${g('eyes',0,0,ci(-14,0,12,WH,4)+ci(14,0,12,WH,4)+ci(-12,1,5,K,0)+ci(12,1,5,K,0))}</g>`;
  const fl=S.uid('fl');
  const lens=(x,y,r,len,wide,i,body='#8d8b93')=>`<g transform="translate(${x} ${y}) rotate(${r})">${g('cam c'+i,0,0,g('aim',0,30,cam(len,wide,body)+g('flash',0,-len,ci(0,-len,105,`url(#${fl})`,0)+p(starD(0,-len,62,9,8),WH,0))))}</g>`;
  const grad=`<radialGradient id="${fl}"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".4" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`;
  const sneaker=(x,y,r,f)=>at(x,y,1.15,p('M-22 -8Q-24 -34 0 -36L14 -30Q22 -52 40 -50Q64 -44 60 -6Q62 10 40 10L-14 12Q-26 8 -22 -8Z',f,5.5)+p('M-24 2Q10 -4 62 0','none',8,WH)+p('M-24 8Q10 4 60 8','none',3)+p('M4 -28l14 10M14 -34l12 10','none',4,WH),r);
  /* the man who slipped: a leg in the air */
  const legs=g('foot',200,420,g('kick',200,420,stick(limb('M178 430Q150 330 118 268','#3d5a80',34)+p('M108 282l8 -30l22 18Z',SK,3)+sneaker(106,256,-112,P)+
    limb('M222 430Q240 320 272 236','#3d5a80',36)+p('M262 246l24 -18l4 26Z',SK,3)+sneaker(280,222,-68,P))));
  S.put(`<defs>${grad}</defs>`+
    bush(40,330,95,90,'#1d5a41')+bush(350,300,95,100,'#1d5a41')+bush(200,360,110,80,'#1d5a41')+
    lens(30,292,-28,100,28,0,'#3b3942')+lens(362,282,28,112,30,1,P)+
    eyes(190,318,1.1)+
    legs+bush(105,440,115,85,'#26724f')+bush(300,455,120,90,'#26724f')+
    eyes(58,420,1)+eyes(338,412,.9)+
    bush(30,560,120,90,'#2f8a5e')+bush(195,575,135,85,'#2f8a5e')+bush(380,560,120,95,'#2f8a5e')+
    p('M-200 560H590V900H-200Z','#2f8a5e',0)+
    lens(74,512,-28,108,30,3,SV)+lens(318,515,20,118,34,2)+
    g('oof',195,215,bubble(195,215,'oof.',-6,34))+
    [[40,70,12],[345,110,15],[195,150,9]].map(a=>tw(...a)).join(''));
  S.twinkle();
  S.q('.flash').forEach(e=>e.style.opacity=0);
  [[0,200,250],[1,220,420],[2,240,600],[3,160,760]].forEach(([i,from,t])=>
    S.tl('.c'+i,[[0,`translate(0px,${from}px)`],[t,`translate(0px,${from}px)`],[t+220,'translate(0px,-14px) scale(.95,1.07)'],[t+340,'']],'ease-out'));
  if(!S.rm)S.q('.flash').forEach((e,i)=>S.A(e,[{opacity:0},{opacity:1,offset:.05},{opacity:0,offset:.3},{opacity:0}],{duration:2800,delay:1100+i*700,iterations:Infinity}));
  S.tl('.foot',[[0,'translate(0px,240px) rotate(8deg)'],[2000,'translate(0px,240px) rotate(8deg)'],[2170,'translate(0px,-44px) rotate(-6deg)'],[2300,'translate(0px,14px) rotate(4deg)'],[2420,'']],'ease-out');
  pop(S,'.oof',2300,10);
  S.loop('.kick',['rotate(0deg)','rotate(0deg)','rotate(-13deg)','rotate(7deg)','rotate(-6deg)','rotate(0deg)','rotate(0deg)'],1800,2500,{alt:false});
  S.loop('.aim',['rotate(-7deg)','rotate(8deg)'],1500,1200,{stag:280});
  S.loop('.eyes',['scale(1,1)','scale(1,1)','scale(1,1)','scale(1,1)','scale(1,.08)','scale(1,1)'],2600,1400,{alt:false,stag:500});
  [1150,1850,2550].forEach(t=>S.after(t,()=>S.sfx('pop')));S.after(2150,()=>S.sfx('hit'));
},()=>({bg:'linear-gradient(#ff7ab9,#ffc2df 45%,#14402e 70%,#14402e)'}));

/* ===== 8 security: a huge bouncer who cannot cope with the heat ===== */
add('security',['odd_08'],S=>{
  const siren=(x,y,i)=>g('beam b'+i,x,y,`<path d="M${x} ${y}L${x-260} ${y-150}L${x-260} ${y+90}ZM${x} ${y}L${x+260} ${y-150}L${x+260} ${y+90}Z" fill="${i?'#3f7bff':'#ff2a2a'}" opacity=".5"/>`);
  const dome=(x,y,i)=>rc(x-9,y+16,18,340,Y,5,4)+p(`M${x-28} ${y+6}Q${x-28} ${y-36} ${x} ${y-36}Q${x+28} ${y-36} ${x+28} ${y+6}Z`,i?'#3f7bff':'#ff2a2a',6)+p(`M${x-16} ${y-8}Q${x-15} ${y-24} ${x-2} ${y-26}`,'none',6,'#fff')+rc(x-36,y+4,72,18,SV,5,4);
  const drop=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(${r})">${g('drop',0,0,p('M0 -18C11 0 15 6 15 12C15 31 -15 31 -15 12C-15 6 -11 0 0 -18Z','#8fe0ff',4)+p('M-7 11q0 9 7 10','none',3,'#fff'))}</g>`;
  S.put(siren(34,300,0)+siren(356,300,1)+
    g('guard',195,600,g('pant',195,600,fig('bouncer')))+
    g('flick',88,80,p('M40 46Q18 80 40 116M22 32Q-8 80 22 130M136 40q18 12 22 30','none',7,WH))+
    drop(182,46,-40)+drop(318,56,36)+drop(334,146,62)+drop(172,140,-62)+
    g('wave',255,30,p('M222 30q-11 -15 0 -30q11 -15 0 -28M255 24q-11 -15 0 -30q11 -15 0 -28M288 30q-11 -15 0 -30q11 -15 0 -28','none',7,P))+
    dome(30,300,0)+dome(362,300,1)+
    p('M30 470Q195 640 362 470','none',24)+p('M30 470Q195 640 362 470','none',14,P)+
    g('hot',316,240,tx(316,254,'HOT!',56,Y,'Rubik Dirt',`stroke="${K}" stroke-width="8" paint-order="stroke" transform="rotate(12 316 240)"`)));
  figures(S);
  slam(S,'.guard',60,640);shake(S,290,8);
  pop(S,'.hot',1500,12);
  if(!S.rm){S.q('.beam').forEach((e,i)=>S.A(e,[{opacity:.1},{opacity:1},{opacity:.1}],{duration:1600,delay:-i*800,iterations:Infinity}));
    S.q('.drop').forEach((e,i)=>S.A(e,[{transform:'translate(0px,6px) scale(.3)',opacity:0},{transform:'translate(0px,-14px) scale(1.15)',opacity:1,offset:.35},{transform:'translate(0px,-62px) scale(.9)',opacity:0}],{duration:1000,delay:700+i*260,iterations:Infinity,fill:'backwards'}))}
  S.loop('.flick',[{transform:'scale(.85)',opacity:.2},{transform:'scale(1.12)',opacity:1}],240,800);
  S.loop('.pant',['scale(1,1)','scale(1.015,1.025)'],420,700);
  S.loop('.hot',['scale(1) rotate(-3deg)','scale(1.15) rotate(3deg)'],600,2000);
  S.loop('.wave',[{transform:'translate(0px,14px)',opacity:.25},{transform:'translate(0px,-8px)',opacity:1}],700,900);
  S.after(290,()=>S.sfx('hit'));
},()=>({bg:'linear-gradient(#3a0d24,#8a124c 55%,#ff1f8f)',dot:'rgba(0,0,0,.28)'}));

/* ===== 9 kevin: everybody claps, the spotlight finds Kevin ===== */
const palm=(skin,f)=>p(`M${f*2} 18C${f*-2} 4 ${f*0} -16 ${f*8} -22Q${f*13} -24 ${f*14} -14L${f*16} -24Q${f*23} -26 ${f*22} -14Q${f*31} -18 ${f*28} -4Q${f*34} -4 ${f*29} 8Q${f*26} 22 ${f*14} 24Z`,skin,4);
add('kevin',['odd_09'],S=>{
  const person=(x,y,sc,skin,shirt,hair)=>`<g transform="translate(${x} ${y}) scale(${sc})">${g('row',0,60,stick(
    p('M-52 120C-56 40 -34 22 0 22C34 22 56 40 52 120Z',shirt,6)+el(0,-10,32,36,skin,6)+hair+
    p('M-17 -14q7 -9 14 0M3 -14q7 -9 14 0','none',4)+p('M-15 3Q0 8 15 3Q10 22 0 22Q-10 22 -15 3Z',K,3))+
    g('pl',-8,60,stick(`<g transform="translate(-30 56)">${limb('M-18 46L2 12',shirt,16)}${palm(skin,1)}</g>`))+
    g('pr',8,60,stick(`<g transform="translate(30 56)">${limb('M18 46L-2 12',shirt,16)}${palm(skin,-1)}</g>`)))}</g>`;
  const hairs=[p('M-32 -16C-40 -62 40 -62 32 -16Q16 -38 -32 -16Z',P,5),ci(0,-42,22,K,5)+p('M-32 -14Q-34 -48 0 -46Q34 -48 32 -14Q16 -32 -32 -14Z',K,4),
    p('M-34 20C-50 -60 50 -60 34 20L24 -22Q0 -34 -24 -22Z','#d8702a',5),p('M-6 -46L0 -74L6 -46M-30 -30Q0 -56 30 -30','none',11,'#57d6e0'),p('M-34 -10C-44 -58 44 -58 34 -10Q0 -30 -34 -10Z',SV,5)];
  const dark=`<path class="dark" d="M-700 -700H1100V1300H-700ZM40 260a155 180 0 1 0 310 0a155 180 0 1 0 -310 0Z" fill="#121012" fill-rule="evenodd" opacity=".78"/>`;
  S.put(rays(195,260,P,.3)+
    g('mood',195,560,g('kev',195,560,g('wild',195,560,fig('kevin'))))+
    g('spot',195,200,dark)+
    g('badge',268,292,`<g transform="rotate(-6 268 292)">${rc(204,258,128,70,WH,5,8)}${rc(204,258,128,22,'#e0115f',5,8)}${tx(268,274,'HELLO my name is',13,WH,'Anton')}${tx(268,319,'KEVIN',37,K,'Permanent Marker')}</g>`)+
    g('dots',326,70,bubble(330,70,'...',4,34))+
    g('claps',182,306,p('M128 270l-26 -16M122 306h-32M130 344l-24 18M236 352l14 24M190 366v30','none',8,Y))+
    g('yeah',72,60,bubble(72,60,'WOOOO!',-8,34,Y))+
    p('M-200 528Q195 500 590 528V900H-200Z','#2a0a1c',6)+
    person(48,548,.95,SK2,P,hairs[0])+person(146,575,.95,SK,'#7a5cff',hairs[4])+person(246,575,.95,SK3,WH,hairs[3])+person(344,548,.95,SK,'#57d6e0',hairs[2]));
  figures(S);spin(S);
  S.loop('.pl',['translate(-9px,0px) rotate(-12deg)','translate(12px,0px) rotate(6deg)'],170,0,{stag:37});
  S.loop('.pr',['translate(9px,0px) rotate(12deg)','translate(-12px,0px) rotate(-6deg)'],170,0,{stag:37});
  S.loop('.row',['translate(0px,0px)','translate(0px,-10px)'],360,0,{stag:80});
  S.after(30,()=>S.sfx('crowd'));
  /* the light wanders in, finds him, stays. He does nothing. Then everything. */
  S.tl('.spot',[[0,'translate(-190px,160px)',0],[500,'translate(-190px,160px)',0],[750,'translate(-150px,140px)',1],[1150,'translate(130px,60px)',1],[1650,'translate(-14px,-4px)',1],[1780,'',1],[3000,'',1],[3200,'scale(1.45)',.8]]);
  S.tl('.mood',[[0,'scale(1,1)'],[1700,'scale(1,1)'],[1950,'translate(0px,14px) scale(1.04,.94)']]);
  S.tl('.badge',[[0,'scale(0)',0],[1780,'scale(0)',0],[1920,'scale(1.25)',1],[2030,'scale(1)',1]]);
  S.tl('.dots',[[0,'scale(0)',0],[2150,'scale(0)',0],[2280,'scale(1.15)',1],[2360,'scale(1)',1],[3000,'scale(1)',1],[3050,'scale(0)',0]]);
  S.tl('.kev',[[0,''],[2900,''],[3050,'translate(0px,26px) scale(1.14,.82)'],[3200,'translate(0px,-52px) scale(.9,1.14)'],[3330,'translate(0px,-6px) scale(1.06,.95)'],[3430,'']]);
  S.tl('.claps',[[0,'scale(.4)',0],[3080,'scale(.4)',0],[3200,'scale(1.15)',1],[3300,'scale(1)',1]]);
  pop(S,'.yeah',3150,8);
  S.loop('.wild',['translate(-8px,0px) rotate(-6deg)','translate(0px,-30px) rotate(0deg)','translate(8px,0px) rotate(6deg)'],260,3430);
  S.loop('.claps',[{transform:'scale(.75)',opacity:.3},{transform:'scale(1.15)',opacity:1}],130,3300);
  S.after(1780,()=>S.sfx('pop'));S.after(3100,()=>{S.sfx('crowd');S.glit(195,200,100,1.5)});
},()=>({bg:'linear-gradient(#4a0d2e,#b8105f)',dot:'rgba(0,0,0,.28)'}));

/* ===== 10 table: slapped table says thank you ===== */
add('table',['odd_10'],S=>{
  const WD='#c9844a',WD2='#9a5c2e';
  const shoe=(x,f)=>`<g transform="translate(${x} 575) scale(${f} 1)">${p('M-20 -20Q4 -26 12 -8Q44 -8 44 10Q44 18 32 18H-20Q-28 0 -20 -20Z',P,6)}${p('M-22 10H42','none',7,WH)}</g>`;
  const table=g('bow',195,575,g('squash',195,575,stick(
    limb('M112 350Q100 300 92 345',WD2,1,0)+limb('M105 420Q70 500 110 562',WD2,30)+limb('M285 420Q320 500 280 562',WD2,30)+shoe(108,-1)+shoe(282,1)+
    p('M42 322L78 272H312L348 322Z',WD,7)+p('M42 322H348V350H42Z',WD2,7)+p('M58 348H332L322 468Q195 488 68 468Z',WD,7))+
    p('M100 284Q180 276 250 290M88 300Q120 296 150 304M250 308Q290 300 312 308','none',3,WD2)+p('M70 360v92M320 360v92','none',4,WD2)+
    g('eyes',195,394,[150,240].map((x,i)=>el(x,394,31,35,WH,6)+ci(x+(i?-6:6),398,14,K,0)+ci(x+(i?-10:2),391,5,WH,0)+ci(x+(i?-2:10),404,2.5,WH,0)+p(`M${x-28} ${352-i*0}Q${x} 336 ${x+28} 350`,'none',7)).join(''))+
    g('happy',195,394,[150,240].map(x=>el(x,394,33,37,WD,0)+p(`M${x-27} 400Q${x} 366 ${x+27} 400`,'none',8)+p(`M${x-28} 352Q${x} 336 ${x+28} 350`,'none',7)).join(''))+
    g('mouth',195,445,p('M150 436Q195 448 240 436Q232 478 195 478Q158 478 150 436Z',K,5)+p('M172 468Q195 452 220 468Q195 482 172 468Z',P,0)+p('M158 442H232','none',9,WH))+
    el(108,436,20,11,P,0,K,'opacity=".65"')+el(282,436,20,11,P,0,K,'opacity=".65"')));
  /* the slapping hand, flat on the table at its rest point */
  const hand=g('hand',195,300,stick(limb('M318 204Q380 150 520 40','#26232a',60)+limb('M296 224L330 196',SK,42)+
    p('M150 292C130 290 130 272 152 270L212 252Q205 232 224 232L262 238Q320 196 340 216Q362 244 314 278Q290 300 244 302L162 312Q140 312 144 298Q126 292 150 292Z',SK,7))+
    p('M150 292L220 282M162 312L232 298M152 270L218 264','none',4)+[[146,282],[141,300],[156,310]].map(([x,y])=>el(x,y,9,5,K,0)).join('')+p('M300 204L346 250','none',13,SV)+p('M300 204L346 250','none',4,K,'style="stroke-dasharray:2px 10px"'));
  S.put(rays(195,400,P,.2)+el(195,590,165,16,'rgba(18,16,18,.25)',0)+table+
    g('impact',195,292,p('M92 282L40 262M104 250L68 208M292 250L332 210M300 284L356 268M150 240L138 196','none',8))+
    g('smack',92,190,p(starD(92,196,76,46,11),Y,5)+tx(92,210,'SLAP!',37,K,'Rubik Dirt','transform="rotate(-10 92 196)"'))+
    hand+g('thanks',190,185,bubble(190,185,'thank you!',-4,44))+
    [[30,120,16],[358,130,13],[30,470,14],[364,480,18]].map(a=>tw(...a,P)).join(''));
  S.twinkle();spin(S,40000);
  S.tl('.hand',[[0,'translate(260px,-330px) rotate(-30deg)',1],[360,'translate(150px,-300px) rotate(-42deg)',1],[500,'translate(0px,8px)',1],[950,'translate(0px,8px)',1],[1250,'translate(300px,-260px) rotate(20deg)',0]],'ease-in');
  S.tl('.squash',[[0,''],[500,''],[570,'scale(1.16,.78)'],[700,'scale(.93,1.09)'],[810,'scale(1.04,.97)'],[900,'']]);
  shake(S,500,10);
  S.tl('.impact',[[0,'scale(.7)',0],[495,'scale(.7)',0],[540,'scale(1)',1],[950,'scale(1.15)',0]]);
  S.tl('.smack',[[0,'scale(0)',0],[500,'scale(.3)',0],[620,'scale(1.2) rotate(6deg)',1],[1100,'scale(1)',1],[1300,'scale(.8)',0]]);
  /* pause. Then the face wakes up */
  S.tl('.eyes',[[0,'scale(1,0)',0],[1500,'scale(1,0)',0],[1620,'scale(1,1.2)',1],[1720,'scale(1,1)',1],[1950,'scale(1,.1)',1],[2030,'scale(1,1)',1]]);
  S.tl('.mouth',[[0,'scale(0)',0],[1800,'scale(0)',0],[1950,'scale(1.2)',1],[2040,'scale(1)',1]]);
  S.tl('.happy',[[0,null,0],[2380,null,0],[2400,null,1]]);
  pop(S,'.thanks',2300,7);
  S.tl('.bow',[[0,''],[2350,''],[2700,'translate(0px,10px) rotate(-9deg) scale(1.03,.86)'],[3150,'translate(0px,10px) rotate(-9deg) scale(1.03,.86)'],[3450,'rotate(2deg) scale(.99,1.02)'],[3600,'']]);
  if(!S.rm)S.q('.happy').forEach(e=>S.A(e,[{opacity:1},{opacity:1,offset:.45},{opacity:0,offset:.5},{opacity:0,offset:.95},{opacity:1}],{duration:3400,delay:3600,iterations:Infinity}));
  S.loop('.bow',['rotate(0deg) scale(1,1)','rotate(0deg) scale(1,1)','rotate(-7deg) scale(1.02,.9)','rotate(0deg) scale(1,1)'],3000,4200,{alt:false});
  S.loop('.thanks',['translate(0px,0px) rotate(-2deg)','translate(0px,-9px) rotate(3deg)'],800,2700);
  S.after(500,()=>{S.sfx('hit');S.glit(195,300,60,1.2)});S.after(2300,()=>S.sfx('pop'));
},()=>({bg:'linear-gradient(#ece8dc,#ffd0e6)'}));

/* ===== 11 harness: the bear flicks on the party light and dances ===== */
add('harness',['odd_11'],S=>{
  const note=(x,y,f)=>g('note',x,y,p(`M${x} ${y}v-36l26 -8v36`,'none',6,f)+el(x-8,y,10,8,f,3)+el(x+18,y-8,10,8,f,3));
  let floor='';for(let r=0;r<4;r++)for(let c=-3;c<10;c++)floor+=p(`M${c*56+r*4} ${520+r*34}h56l4 34h-56Z`,(r+c)%2?P:'#3a1030',3);
  let lights='';['#ff1f8f','#ffd84a','#57d6e0','#a86bff'].forEach((f,i)=>lights+=g('cone',195,-20,`<path d="M195 -20L${-90+i*170} 640H${60+i*170}Z" fill="${f}" opacity=".36"/>`));
  S.put(g('party',0,0,rays(195,330,P,.25)+floor+lights+`<g transform="translate(130 0)">${p('M195 -200V34','none',5,SV)+ci(195,62,30,SV,6)+p('M166 62H224M170 48H220M170 76H220M195 32V92M180 36Q172 62 180 88M210 36Q218 62 210 88','none',3,GR)}</g>`)+
    el(195,592,140,14,'rgba(18,16,18,.4)',0)+
    g('switch',78,72,rc(52,28,52,88,WH,6,8)+g('lever',78,72,limb('M78 72V46',P,13,5))+ci(78,98,5,K,0))+
    g('dance',195,590,g('bounce',195,590,fig('bear')))+
    g('night',0,0,`<rect x="-500" y="-500" width="1400" height="1700" fill="#0a0810" opacity=".74"/>`)+
    g('click',172,70,bubble(160,66,'CLICK',-10,30))+
    note(46,300,P)+note(330,210,Y)+note(40,150,'#57d6e0')+
    [[60,90,14],[330,110,18],[25,420,12],[368,470,16]].map(a=>tw(...a,Y)).join(''));
  figures(S);S.twinkle();spin(S,20000);
  S.tl('.dance',[[0,'translate(0px,520px)'],[60,'translate(0px,520px)'],[330,'translate(0px,26px) scale(1.04,.95)'],[640,'translate(0px,30px) scale(1.06,.93)'],[830,'translate(0px,-22px) scale(.97,1.04)'],[980,'translate(0px,8px)'],[1100,'']],'ease-out');
  S.tl('.lever',[[0,''],[810,''],[880,'scale(1,-1)']],'ease-in');
  pop(S,'.click',850,10);S.tl('.click',[[0,null,0],[840,null,0],[850,null,1],[1400,null,1],[1550,null,0]]);
  S.tl('.night',[[0,null,1],[880,null,1],[960,null,0]]);
  S.tl('.party',[[0,null,.35],[880,null,.35],[960,null,1]]);
  S.tl('.switch',[[0,null,1],[1500,null,1],[1900,null,0]]);
  S.loop('.cone',['rotate(-16deg)','rotate(16deg)'],1500,900,{stag:-380});
  S.loop('.bounce',['translate(-22px,0px) rotate(-9deg) scale(1.05,.94)','translate(0px,-38px) rotate(0deg) scale(.97,1.04)','translate(22px,0px) rotate(9deg) scale(1.05,.94)'],440,1250);
  S.loop('.note',[{transform:'translate(0px,10px) rotate(-12deg)',opacity:.4},{transform:'translate(0px,-20px) rotate(12deg)',opacity:1}],600,1100,{stag:200});
  S.after(830,()=>S.sfx('hit'));S.after(1000,()=>{S.sfx('riff');S.glit(195,200,80,1.4)});
},()=>({bg:'linear-gradient(#2b0d3a,#8a124c 70%,#121012)',dot:'rgba(255,255,255,.12)'}));

/* ===== 12 tears: laughing and crying glitter upwards ===== */
add('tears',['odd_12'],S=>{
  const eye=(x,d)=>{const lashes=[...Array(7)].map((_,i)=>{const a=(-165+i*25)*Math.PI/180,x0=x+Math.cos(a)*78,y0=228+Math.sin(a)*78;return p(`M${x0-7} ${y0+4}Q${x0+Math.cos(a)*30+d*6} ${y0+Math.sin(a)*30} ${x0+Math.cos(a)*44+d*18} ${y0+Math.sin(a)*40-4}Q${x0+Math.cos(a)*20+8} ${y0+Math.sin(a)*14} ${x0+8} ${y0+4}Z`,K,4)}).join('');
    return g('brow',x,110,p(`M${x-d*70} 116Q${x} 92 ${x+d*68} 138Q${x} 118 ${x-d*66} 136Z`,K,6))+
    g('eye',x,240,lashes+p(`M${x-80} 248C${x-82} 130 ${x+82} 130 ${x+80} 248Q${x} 318 ${x-80} 248Z`,WH,9)+p(`M${x-76} 214Q${x} 140 ${x+76} 214`,P,0,K,'opacity=".6"')+
      g('iris',x,246,ci(x,240,46,'#57b8d6',6)+ci(x,242,26,K,0)+ci(x-15,224,13,WH,0)+ci(x+17,257,6,WH,0)+p(starD(x+16,225,11,4,4),WH,0))+
      p(`M${x-80} 248Q${x} 318 ${x+80} 248`,'none',10)+g('wet',x,268,p(`M${x-66} 263Q${x} 297 ${x+66} 263Q${x} 318 ${x-66} 263Z`,'#bfefff',4)+p(`M${x-30} 290q20 8 44 0`,'none',4,'#fff')))};
  const smear=(x,d,i)=>g('run r'+i,x,272,p(`M${x-70} 262Q${x-40} 298 ${x-6} 291C${x-12} 330 ${x+2} 350 ${x-6} 390C${x-12} 420 ${x-24} 432 ${x-30} 420C${x-34} 408 ${x-22} 398 ${x-28} 370C${x-34} 340 ${x-44} 350 ${x-48} 330C${x-52} 310 ${x-60} 300 ${x-70} 262ZM${x+34} 286Q${x+56} 278 ${x+68} 262C${x+66} 300 ${x+48} 310 ${x+52} 348C${x+54} 372 ${x+34} 374 ${x+34} 354C${x+36} 320 ${x+30} 312 ${x+34} 286Z`,'#3a3440',0)+ci(x-27,446,8,'#3a3440',0));
  const gcol=[WH,P,SV,'#8fe0ff',Y];let drops='';
  for(let i=0;i<36;i++){const d=i%2?1:-1,x=195+d*170,shape=i%3;
    drops+=g('gl g'+i,x,262,shape===0?p(twD(x,262,13),gcol[i%5],2.5):shape===1?p(`M${x} 250C${x+8} 262 ${x+10} 266 ${x+10} 269C${x+10} 281 ${x-10} 281 ${x-10} 269C${x-10} 266 ${x-8} 262 ${x} 250Z`,'#8fe0ff',3):p(`M${x} 252l9 10l-9 10l-9 -10Z`,gcol[(i>>1)%5],2.5))}
  const mouth=g('jaw',195,452,p('M82 452Q195 478 308 452C302 540 256 588 195 588C134 588 88 540 82 452Z',K,9)+p('M94 460Q195 482 296 460L290 488Q195 506 100 488Z',WH,4)+p('M132 560Q150 520 195 536Q240 520 258 560Q230 584 195 584Q160 584 132 560Z',P,5)+p('M195 540V568','none',4,PD)+
    p('M70 462Q70 446 88 448M320 462Q320 446 302 448','none',7)+p('M82 452Q195 478 308 452','none',12,'#e0115f'));
  S.put(g('laugh',195,330,g('head',195,330,eye(102,1)+eye(288,-1)+smear(102,1,0)+smear(288,-1,1)+mouth+p('M183 340Q176 392 195 396Q214 392 207 340','none',5)+
    el(52,400,30,18,P,0,K,'opacity=".55"')+el(338,400,30,18,P,0,K,'opacity=".55"')))+drops+
    g('ha h0',56,500,tx(50,510,'HA!',42,K,'Rubik Dirt','transform="rotate(-18 50 500)"'))+g('ha h1',344,520,tx(342,530,'HA!',50,P,'Rubik Dirt',`transform="rotate(16 342 520)" stroke="${K}" stroke-width="7" paint-order="stroke"`)));
  slam(S,'.laugh',40,560);
  S.tl('.run',[[0,'scale(1,0)'],[900,'scale(1,0)'],[2600,'scale(1,1)']],'ease-in');
  S.q('.gl').forEach((e,i)=>{const d=i%2?1:-1,vx=d*(5+((i*13)%11)*4)-d*((i%4===0)?60:0),up=110+((i*37)%17)*12;
    e.style.opacity=0;if(!S.rm)S.A(e,[{transform:'translate(0px,0px) scale(.4)',opacity:0},{opacity:1,offset:.08},{transform:`translate(${vx*.6}px,${-up*.75}px) scale(1.3) rotate(120deg)`,opacity:1,offset:.55},{transform:`translate(${vx}px,${-up}px) scale(.8) rotate(220deg)`,opacity:0}],{duration:1300,delay:700+((i*5)%36)*36,iterations:Infinity,easing:'ease-out'});else{e.style.opacity=1;e.style.transform=`translate(${vx}px,${-up}px)`}});
  pop(S,'.ha',800,14);
  S.loop('.head',['translate(0px,0px) rotate(-1.5deg)','translate(0px,-13px) rotate(1.5deg)'],190,600);
  S.loop('.jaw',['scale(1,.86)','scale(1.03,1.06)'],190,600);
  S.loop('.brow',['translate(0px,0px)','translate(0px,-10px)'],380,900,{stag:120});
  S.loop('.iris',['scale(1)','scale(1.09)'],700,900);
  S.loop('.wet',['scale(1,.8)','scale(1.04,1.25)'],420,900,{stag:90});
  S.loop('.ha',['scale(.85) rotate(-6deg)','scale(1.18) rotate(6deg)'],300,1200,{stag:150});
  S.after(400,()=>S.sfx('pop'));S.after(800,()=>{S.sfx('crowd');S.glit(40,330,40,1);S.glit(350,330,40,1)});
},()=>({bg:'radial-gradient(circle at 50% 60%,#ffd9ea,#ff5aab 70%,#ff1f8f)'}));

/* ===== 13 boot: a giant silver platform boot stomps down ===== */
add('boot',[],S=>{
  const gl=S.uid('gl'),fill=`url(#${gl})`;
  const sole='M26 486Q26 462 60 460L352 446V578Q352 590 340 590H276V546Q232 528 204 558V590H42Q26 590 26 574Z';
  const upper='M150 -420H346L338 90C336 250 348 380 352 446L60 462C24 456 20 420 44 396C76 362 128 356 160 330C178 270 160 170 160 100Z';
  let laces='';for(let i=0;i<8;i++){const y=40+i*40,x=178-(i>5?(i-5)*9:0);laces+=p(`M${x} ${y}L${x+52} ${y+34}M${x+52} ${y}L${x} ${y+34}`,'none',11)+p(`M${x} ${y}L${x+52} ${y+34}M${x+52} ${y}L${x} ${y+34}`,'none',5,P)+ci(x,y,7,SV,3.5)+ci(x+52,y,7,SV,3.5)}
  const buckle=(y)=>p(`M168 ${y}Q255 ${y+16} 344 ${y-4}L343 ${y+30}Q255 ${y+50} 168 ${y+34}Z`,K,4)+rc(276,y+1,42,44,SV,5,5)+rc(286,y+11,22,24,'none',4,3)+p(`M286 ${y+22}H320`,'none',5,SV)+[200,224,248].map(x=>ci(x,y+23,4,SV,0)).join('');
  const boot=stick(p(upper,fill,9)+p(sole,fill,9))+p('M42 510L352 498M34 548L204 546M276 540L352 538','none',18,P)+p('M26 486Q180 486 352 470','none',7)+p('M30 578H204M276 578H350','none',9)+
    p('M236 100C244 240 250 340 232 445M60 455C110 430 130 390 168 372','none',5)+laces+buckle(96)+buckle(250)+p('M318 -300C322 -100 316 20 320 60M58 420Q80 390 120 380','none',11,'#fff')+
    [[80,520,9],[320,200,11],[60,565,6],[300,410,8]].map(a=>tw(...a)).join('');
  const crack=(d)=>p(d,'none',7)+p(d,'none',2.5,WH);
  let shards='';[[-10,520,-30],[390,540,25],[30,610,10],[362,615,-15],[-20,440,40],[405,450,-35]].forEach(([x,y,r])=>shards+=g('shard',x,y,p(`M${x-14} ${y}L${x+4} ${y-18}L${x+16} ${y+8}Z`,SV,4,K,`transform="rotate(${r} ${x} ${y})"`)));
  S.put(`<defs>${glitPat(gl,'#8d8b93',['#fff','#e6e6ef','#b9b8c4','#6d6b75','#cfcedb','#ffb3d6'])}</defs>`+
    rays(195,590,P,.22)+
    g('cracks',195,592,crack('M120 592L86 606L60 598L14 622L-30 616M86 606L74 632L40 646M200 594L188 620L206 634L196 672M300 592L322 612L350 604L420 632M322 612L316 640L338 664M60 598L40 580L-20 584M340 598L372 578L430 586'))+
    g('dust',40,590,[[20,572,26],[52,588,20],[-8,590,18]].map(a=>ci(a[0],a[1],a[2],WH,4)).join(''))+g('dust',350,590,[[370,570,26],[338,588,19],[398,590,17]].map(a=>ci(a[0],a[1],a[2],WH,4)).join(''))+
    g('stomp',195,590,g('tap',340,588,boot))+shards+
    g('word',80,290,tx(80,296,'STOMP!',42,P,'Rubik Dirt',`transform="rotate(-20 80 290)" stroke="${K}" stroke-width="8" paint-order="stroke"`))+
    [[40,140,18],[100,230,10],[372,300,13],[40,380,14]].map(a=>tw(...a)).join(''));
  S.twinkle();spin(S,36000);
  S.tl('.stomp',[[0,'translate(0px,-960px) scale(.92,1.08)'],[120,'translate(0px,-960px) scale(.92,1.08)'],[450,'translate(0px,0px) scale(.92,1.1)'],[520,'scale(1.14,.84)'],[650,'translate(0px,-34px) scale(.96,1.05)'],[780,'scale(1.04,.96)'],[880,'']],'ease-in');
  shake(S,460,14);
  S.tl('.cracks',[[0,'scale(.1)',0],[455,'scale(.1)',0],[520,'scale(1.08)',1],[600,'scale(1)',1]]);
  S.tl('.dust',[[0,'scale(0)',0],[450,'scale(.2)',0],[600,'scale(1.3)',1],[1100,'scale(1.8) translate(0px,-14px)',0]]);
  S.q('.shard').forEach((e,i)=>S.tl(e,[[0,'translate(0px,0px) scale(0)',0],[455,'translate(0px,0px) scale(0)',0],[700,`translate(${(i%2?1:-1)*14}px,${-70-i*8}px) scale(1.2) rotate(160deg)`,1],[1000,`translate(${(i%2?1:-1)*22}px,-12px) scale(1) rotate(280deg)`,1]],'ease-out'));
  pop(S,'.word',540,10);
  S.loop('.tap',['rotate(0deg)','rotate(0deg)','rotate(0deg)','rotate(6deg)','rotate(0deg)','rotate(6deg)','rotate(0deg)'],2400,1500,{alt:false});
  S.loop('.word',['scale(1) rotate(-3deg)','scale(1.1) rotate(3deg)'],600,1100);
  S.after(460,()=>{S.sfx('hit');S.glit(60,580,70,1.4);S.glit(340,580,70,1.4)});
},()=>({bg:'linear-gradient(#ff7ab9,#ffc2df 60%,#ece8dc)',vh:660}));

/* ===== 14 truck: a pink monster truck jumps over the text ===== */
add('truck',[],S=>{
  const leo=S.uid('leo');
  const ramp=(x,f)=>`<g transform="translate(${x} 844) scale(${f} 1)">${p('M-20 0L-20 -20Q70 -30 118 -150V0Z','#8a5a36',6)}${p('M30 -48V0M76 -82V0','none',6)}${p('M-20 -20Q70 -30 118 -150','none',11,Y)}</g>`;
  const car=stick(p('M96 800L104 776Q130 776 138 762L170 748L230 752L256 776Q292 776 296 802Z','#57d6e0',6))+p('M150 762L172 754L192 758L186 776L146 776ZM200 758L228 760L244 776L198 776Z','#cdeefc',4)+p('M180 752l-8 16l14 8M220 764l10 10','none',3)+ci(132,806,19,K,5)+ci(132,806,7,SV,0)+ci(262,808,19,K,5)+ci(262,808,7,SV,0);
  const speed=g('speed',0,300,p('M-40 150H60M-60 230H30M-30 400H80M340 130H420M350 420H430','none',8,WH)+p('M-20 190H40M360 180H430','none',5));
  S.put(`<defs>${leoPat(leo,'#ff5aab')}</defs>`+rays(195,280,'#fff',.2)+
    p('M-200 836H590V950H-200Z','#6d4a36',6)+ramp(0,1)+ramp(390,-1)+car+
    g('shadow',195,826,el(195,826,110,13,'rgba(18,16,18,.3)',0))+
    g('dust',60,720,[[50,724,30],[90,740,22],[26,752,20]].map(a=>ci(a[0],a[1],a[2],WH,4)).join(''))+
    speed+g('jump',195,270,g('bob',195,270,g('rattle',195,396,fig('truck'))))+
    g('vroom',116,70,tx(118,76,'VROOOM!',46,Y,'Rubik Dirt',`transform="rotate(-9 116 70)" stroke="${K}" stroke-width="9" paint-order="stroke"`))+
    [[30,60,16],[360,90,20],[24,470,13],[368,480,15]].map(a=>tw(...a)).join(''));
  figures(S);S.twinkle();spin(S,28000);
  S.tl('.jump',[[0,'translate(-470px,170px) rotate(-32deg)'],[120,'translate(-470px,170px) rotate(-32deg)'],[420,'translate(-230px,-40px) rotate(-22deg)'],[700,'translate(-20px,-60px) rotate(2deg)'],[900,'translate(18px,-14px) rotate(9deg) scale(1.04,.95)'],[1060,'translate(-4px,4px) rotate(-6deg)'],[1200,'rotate(-4deg)']],'linear');
  S.tl('.shadow',[[0,'scale(.1)',0],[700,'scale(.55)',1],[1200,'scale(1)',1]]);
  S.tl('.dust',[[0,'scale(0)',0],[180,'scale(.3)',0],[350,'scale(1.3)',1],[900,'scale(2)',0]]);
  pop(S,'.vroom',760,10);shake(S,1000,6);
  S.loop('.bob',['translate(0px,0px) rotate(0deg)','translate(0px,-30px) rotate(5deg)'],900,1200);
  S.loop('.rattle',['translate(-1.5px,1px)','translate(1.5px,-1px)'],60,0);
  S.loop('.speed',[{transform:'translate(30px,0px)',opacity:1},{transform:'translate(-40px,0px)',opacity:0}],420,900,{alt:false,ease:'linear'});
  S.loop('.vroom',['scale(1) rotate(-2deg)','scale(1.1) rotate(3deg)'],420,1300);
  S.after(150,()=>S.sfx('riff'));S.after(700,()=>S.glit(195,240,80,1.5));
},ctx=>({bg:'linear-gradient(#ff1f8f,#ff7ab9 45%,#ffd9ea)',vh:844,areaTop:0,textBottom:Math.round(ctx.H*.2)}));

/* ===== 15 cat: a cool cat glides through with a boombox ===== */
add('cat',[],S=>{
  const note=(x,y,f)=>g('note',x,y,p(`M${x} ${y}v-36l26 -8v36`,'none',6,f)+el(x-8,y,10,8,f,3)+el(x+18,y-8,10,8,f,3));
  let city='';[[-60,90,200],[20,70,130],[80,100,240],[170,60,160],[220,90,110],[300,70,220],[360,100,150]].forEach(([x,w,h],i)=>{city+=rc(x,440-h,w,h,i%2?'#5a1140':'#43203a',5);for(let a=0;a<3;a++)for(let b=0;b<2;b++)if((i+a+b)%3)city+=rc(x+12+b*(w/2-8),455-h+a*34,16,18,Y,0)});
  let road='';for(let i=-2;i<6;i++)road+=rc(i*130,530,70,14,WH,0,4);
  S.put(rays(195,330,P,.2)+city+rc(-200,440,790,300,'#6d6b75',6)+g('road',0,0,road)+el(195,588,150,15,'rgba(18,16,18,.35)',0)+
    g('glide',195,585,g('lean',195,585,fig('cat')))+
    g('speed',340,420,p('M340 330H420M356 390H450M336 470H410M360 540H440','none',8,WH))+
    note(36,250,WH)+note(70,130,Y)+note(330,190,WH)+note(352,100,P)+
    g('word',305,140,'')+[[30,70,14],[360,260,18],[30,420,12]].map(a=>tw(...a)).join(''));
  figures(S);S.twinkle();spin(S,34000);
  S.tl('.glide',[[0,'translate(480px,0px)'],[100,'translate(480px,0px)'],[700,'translate(-42px,0px)'],[900,'translate(14px,0px)'],[1100,'']],'ease-out');
  S.tl('.lean',[[0,'rotate(-12deg)'],[550,'rotate(-10deg)'],[800,'rotate(13deg)'],[950,'rotate(-5deg)'],[1100,'rotate(2deg)'],[1200,'']]);
  S.tl('.speed',[[0,null,1],[800,null,1],[1150,null,0]]);
  S.loop('.road',['translate(0px,0px)','translate(130px,0px)'],520,0,{alt:false,ease:'linear'});
  S.loop('.glide',['translate(0px,0px)','translate(-34px,0px)','translate(0px,0px)','translate(34px,0px)','translate(0px,0px)'],3200,1200,{alt:false});
  S.loop('.lean',['rotate(-5deg) scale(1.02,.98)','rotate(5deg) scale(.98,1.02)'],400,1200);
  S.loop('.note',[{transform:'translate(14px,10px) rotate(-12deg) scale(.7)',opacity:.3},{transform:'translate(-10px,-24px) rotate(12deg) scale(1.15)',opacity:1}],600,500,{stag:210});
  S.after(200,()=>S.sfx('riff'));S.after(900,()=>S.glit(195,560,50,1.3));
},()=>({bg:'linear-gradient(#ff5aab,#ffb3d6 55%,#ece8dc)'}));

/* ===== 16 collage: her as rock star, queen, boxer and chorus line ===== */
add('collage',[],(S,ctx)=>{
  const sil=S.uid('gl');
  /* head box: bottom centre (x, neck y), width w. The photo's lower edge is hidden by the collar drawn after it */
  const head=(key,x,y,w)=>{const h=w*1.25,url=ctx.img(key);
    if(url)return `<image href="${url}" x="${x-w/2}" y="${y-h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax meet"/>`;
    const k=w/130;return `<g transform="translate(${x} ${y}) scale(${k})">${p('M-58 0C-44 -18 -62 -40 -54 -80C-64 -134 -26 -158 2 -154C44 -160 66 -126 54 -84C64 -40 44 -20 60 0Q30 -12 20 -16H-20Q-32 -12 -58 0Z',WH,0)}${p('M-50 -5C-38 -20 -55 -42 -47 -80C-56 -128 -22 -148 2 -145C38 -150 57 -120 47 -82C56 -40 38 -20 50 -5L18 -20H-18Z',`url(#${sil})`,5)}${el(0,-70,28,36,WH,5)}${p('M-22 -80H-3L-6 -68Q-14 -62 -20 -70ZM22 -80H3L6 -68Q14 -62 20 -70ZM-4 -77H4',K,3)+p('M-9 -55Q-4 -60 0 -56Q4 -60 9 -55Q0 -45 -9 -55Z',P,2.5)}${star(30,-128,17,P,4)}</g>`};
  const guitar=(()=>stick(limb('M118 268L196 216','#d8b08a',11,5)+rc(188,200,26,18,K,4,3,'transform="rotate(-34 200 210)"')+p('M40 292C30 262 62 250 82 268Q100 270 112 250Q134 250 126 272Q122 284 138 290Q158 322 126 332Q108 320 92 334Q70 356 48 334Q28 318 40 292Z',P,6))+p(starD(72,304,17),WH,3)+rc(96,268,14,34,SV,3,2,'transform="rotate(54 103 285)"')+p('M60 320L196 214M66 326L198 218','none',1.5,WH))();
  const rock=stick(limb('M72 330Q52 350 46 390','#26232a',24)+limb('M128 330Q150 350 156 390','#26232a',24)+p('M52 208Q100 188 148 208L140 336H60Z','#26232a',6))+
    head('h14',100,210,150)+p('M62 204L100 252L138 204L122 196L100 224L78 196Z','#26232a',5)+p('M70 215l14 18M130 215l-14 18','none',4,SV)+guitar+
    g('strum',138,238,stick(limb('M140 232Q178 280 108 298','#26232a',20)+ci(104,299,13,SK,5)))+g('fret',62,232,stick(limb('M62 232Q30 270 134 258','#26232a',20)+ci(140,254,12,SK,5)));
  const queen=stick(p('M236 214Q296 190 354 214L386 380H206Z',P,6))+p('M206 380q15 -18 30 0q15 -18 30 0q15 -18 30 0q15 -18 30 0q15 -18 30 0q15 -18 30 0','none',11,WH)+stick(p('M258 208H334L344 380H248Z','#7a5cff',5))+
    head('h15',295,212,148)+p('M244 206Q296 250 348 206Q356 232 334 244Q296 272 258 244Q236 232 244 206Z',WH,6)+[260,280,300,320,338].map((x,i)=>p(`M${x} ${232+(i===2?14:i%2?10:0)}l3 9`,'none',5)).join('')+
    g('crown',295,70,stick(at(236,22,1,p('M14 66L6 12L38 36L60 0L82 36L114 12L106 66Q60 56 14 66Z',Y,6)+ci(60,44,7,P,3.5)+ci(32,50,5,'#57d6e0',3)+ci(88,50,5,'#57d6e0',3)+ci(6,12,6,Y,3)+ci(60,0,6,Y,3)+ci(114,12,6,Y,3))))+
    g('wand',356,320,stick(limb('M356 340L372 212',Y,8,4)+ci(373,200,17,P,5)+p(starD(373,200,10),WH,0)+ci(358,318,14,SK,5)));
  const glove=(x,y,f)=>`<g transform="translate(${x} ${y}) scale(${f} 1)">${stick(p('M-26 -4C-34 -36 2 -46 24 -34C44 -24 40 10 22 18L20 34H-18L-20 18Q-28 12 -26 -4Z',P,6)+p('M-18 22H20','none',10,WH))}${p('M-6 2Q-2 -16 18 -14M-16 -20q8 -12 24 -10','none',4,'#fff')}</g>`;
  const boxer=stick(limb('M68 548L52 602',SK,24)+limb('M128 548L146 602',SK,24)+p('M54 462Q96 446 140 462L136 524H58Z',SK,6)+p('M56 518H138L154 566L106 570L98 544L88 570L40 566Z',Y,6)+rc(54,508,86,18,K,4,4))+tx(97,522,'CHAMP',15,WH)+
    p('M97 478V504M78 488q12 8 36 0','none',3)+head('h18',97,474,140)+p('M54 462Q97 488 140 462L138 480Q97 504 56 480Z',P,5)+
    g('jabL',62,482,stick(limb('M62 482Q22 512 42 474',SK,20))+glove(44,462,1))+g('jabR',134,482,stick(limb('M134 482Q178 508 158 470',SK,20))+glove(156,456,-1));
  const dancer=(x,key,i,f)=>g('dancer d'+i,x,590,stick(g('kick',x,532,limb(`M${x+8} 532Q${x+34} 544 ${x+40} 514`,SK,11)+p(`M${x+34} 516l20 -16l8 10l-18 16Z`,K,4))+limb(`M${x-8} 532L${x-10} 586`,SK,11)+rc(x-22,582,22,13,K,4,5)+
    limb(`M${x-44} 486Q${x} 500 ${x+44} 486`,SK,8,4)+p(`M${x-18} 480Q${x} 470 ${x+18} 480L${x+14} 504L${x+28} 536H${x-28}L${x-14} 504Z`,f,5))+head(key,x,482,70)+p(`M${x-19} 478Q${x} 494 ${x+19} 478`,'none',8,f));
  S.put(`<defs>${glitPat(sil,'#9a98a6',['#fff','#e6e6ef','#ff7ab9','#6d6b75','#cfcedb','#ff1f8f'])}</defs>`+rays(195,300,P,.2)+
    p('M-200 396Q195 372 590 396','none',9)+p('M-200 697H590V900H-200Z','#3a2a22',5)+
    g('f0',100,390,g('s0',100,390,rock))+g('f1',295,390,g('s1',295,390,queen))+'<g transform="translate(0 96)">'+g('f2',97,600,g('s2',97,600,boxer))+
    g('f3',290,600,dancer(222,'h19',0,P)+dancer(290,'h05',1,'#57d6e0')+dancer(358,'h19',2,Y))+'</g>'+
    [[20,30,15],[196,44,13],[378,40,11],[196,370,20],[20,416,10],[372,420,13]].map(a=>tw(...a)).join(''));
  S.twinkle();spin(S,40000);
  [0,1,2,3].forEach(i=>S.tl('.f'+i,[[0,'scale(0) rotate(-30deg)',0],[60+i*260,'scale(0) rotate(-30deg)',0],[260+i*260,'scale(1.14) rotate(5deg)',1],[360+i*260,'scale(.95) rotate(-2deg)',1],[430+i*260,'scale(1)',1]],'ease-out'));
  [0,1,2,3].forEach(i=>S.after(200+i*260,()=>S.sfx('pop')));
  S.loop('.s0',['rotate(-4deg)','rotate(4deg)'],340,900);S.loop('.strum',['rotate(-14deg)','rotate(12deg)'],170,900);
  S.loop('.s1',['rotate(2deg)','rotate(-2deg)'],900,900);S.loop('.wand',['rotate(-14deg)','rotate(12deg)'],600,900);S.loop('.crown',['translate(0px,0px) rotate(-4deg)','translate(0px,-7px) rotate(4deg)'],700,900);
  S.loop('.jabL',['translate(0px,0px) scale(1)','translate(0px,0px) scale(1)','translate(34px,-10px) scale(1.25)'],380,900);S.loop('.jabR',['translate(-34px,-8px) scale(1.25)','translate(0px,0px) scale(1)','translate(0px,0px) scale(1)'],380,900);
  S.loop('.dancer',['translate(0px,0px) rotate(-3deg)','translate(0px,-14px) rotate(3deg)'],320,1200,{stag:110});
  S.loop('.kick',['rotate(34deg)','rotate(-52deg)'],320,1200,{stag:110});
  S.after(900,()=>S.glit(195,400,90,1.5));
},()=>({bg:'linear-gradient(#ffd9ea,#ff7ab9)',vh:700}));

/* ===== 17 poster: a gig poster slapped on a wall ===== */
add('poster',[],(S,ctx)=>{
  const W=S.W,H=S.H,pre=S.pre,m=22,top=Math.round(H*.055),ph=H-top-Math.round(H*.085),len=ctx.text.length,k=Math.min(1,H/800,W/380);
  const css=document.createElement('style');
  css.textContent=`.${pre}pin{position:absolute;left:${m}px;right:${m}px;top:${top}px;height:${ph}px;box-sizing:border-box;background:${WH};border:5px solid ${K};outline:6px solid #fff;box-shadow:12px 14px 0 rgba(0,0,0,.45);display:flex;flex-direction:column;align-items:center;text-align:center;padding:${12*k}px 10px;font-family:Anton,Impact,sans-serif;text-transform:uppercase;color:${K}}
.${pre}top{font-size:${34*k}px;line-height:1.1;letter-spacing:2px;background:${K};color:${WH};align-self:stretch}
.${pre}you{font-family:'Rubik Dirt',Impact,sans-serif;font-size:${92*k}px;line-height:1.02;color:${P};-webkit-text-stroke:2px ${K};text-shadow:5px 5px 0 ${K}}
.${pre}pic{flex:1 1 0;min-height:0;align-self:stretch;margin:6px 0 10px;background:${P};border:4px solid ${K};position:relative;overflow:hidden}
.${pre}pic svg,.${pre}pic img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:contain;object-position:50% 100%}
.${pre}head{font-size:${(len<=40?36:len<=65?30:25)*k}px;line-height:1.14;align-self:stretch;overflow-wrap:break-word}
.${pre}tape{position:absolute;width:92px;height:30px;background:rgba(255,216,74,.88);border:2px solid ${K}}`;
  S.root.appendChild(css);
  let brick='';const bw=W/5;for(let y=0,r=0;y<H;y+=34,r++)for(let x=-(r%2)*bw/2;x<W;x+=bw)brick+=rc(x+3,y+3,bw-6,28,(r*3+Math.round(x/bw))%4?'#8a3050':'#a03c5e',2,3);
  S.put(brick+`<g transform="rotate(-9 40 ${H-90})">${rc(-30,H-150,150,190,'#57d6e0',4)}${tx(45,H-110,'BINGO',34)}</g><g transform="rotate(8 ${W-40} ${H-80})">${rc(W-110,H-140,160,190,Y,4)}${tx(W-52,H-100,'FLOHMARKT',22)}</g>`);
  S.svg.setAttribute('viewBox',`0 0 ${W} ${H}`);S.svg.style.cssText=`position:absolute;left:0;top:0;width:${W}px;height:${H}px`;
  const d=(c,str)=>{const e=document.createElement('div');e.className=pre+c;if(str)e.textContent=str;return e};
  const poster=d('pin'),pic=d('pic');
  const url=ctx.img('h14')||ctx.img('h19');
  const sil=S.uid('gl');
  pic.innerHTML=`<svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice">${[...Array(16)].map((_,i)=>`<path transform="rotate(${i*22.5} 100 110)" d="M100 110L76 -90H124Z" fill="#fff" opacity=".3"/>`).join('')}</svg>`+
    (url?`<img alt="" src="${url}">`:`<svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMax meet"><defs>${glitPat(sil,'#9a98a6',['#fff','#e6e6ef','#ff7ab9','#6d6b75','#cfcedb','#ff1f8f'])}</defs>${p('M20 200C24 160 60 150 80 146C50 150 36 126 48 96C34 40 70 14 102 18C142 12 168 46 154 98C166 128 148 150 120 146C142 150 176 162 180 200Z',`url(#${sil})`,5,K,'style="paint-order:stroke"')}${el(100,86,34,44,WH,5)}${at(100,166,1.25,p('M-22 -80H-3L-6 -68Q-14 -62 -20 -70ZM22 -80H3L6 -68Q14 -62 20 -70ZM-4 -77H4',K,3)+p('M-9 -55Q-4 -60 0 -56Q4 -60 9 -55Q0 -45 -9 -55Z',P,2.5))}${star(144,44,22,P,4)}</svg>`);
  poster.append(d('top','One night only:'),d('you','YOU'),pic,d('head',ctx.text));
  [['left:-30px;top:-10px',-38],['right:-30px;top:-10px',38],['left:-30px;bottom:-10px',35],['right:-30px;bottom:-10px',-35]].forEach(([c,r])=>{const t=d('tape');t.style.cssText=c+`;transform:rotate(${r}deg)`;poster.appendChild(t)});
  S.root.appendChild(poster);
  S.A(poster,S.rm?[{opacity:0},{opacity:1}]:[{transform:'scale(1.9) rotate(-16deg)',opacity:0},{opacity:1,offset:.35},{transform:'scale(.93,.95) rotate(1deg)',offset:.65},{transform:'scale(1.04,1.02) rotate(-3deg)',offset:.82},{transform:'scale(1) rotate(-1.8deg)',opacity:1}],{duration:500,delay:150,fill:'both',easing:'ease-in'});
  if(!S.rm){S.A(poster,[{transform:'rotate(-1.8deg)'},{transform:'rotate(1deg)'}],{duration:1900,delay:900,iterations:Infinity,direction:'alternate',easing:'ease-in-out'});
    S.A(pic.lastElementChild,[{transform:'scale(1)'},{transform:'scale(1.06)'}],{duration:1100,delay:900,iterations:Infinity,direction:'alternate',easing:'ease-in-out'});
    S.A(pic.firstElementChild,[{transform:'scale(1.5) rotate(0deg)'},{transform:'scale(1.5) rotate(360deg)'}],{duration:26000,iterations:Infinity});
    S.A(poster.querySelector('.'+pre+'you'),[{transform:'scale(1) rotate(-3deg)'},{transform:'scale(1.09) rotate(3deg)'}],{duration:520,delay:900,iterations:Infinity,direction:'alternate',easing:'ease-in-out'})}
  S.A(S.svg,S.rm?[{opacity:1},{opacity:1}]:[{transform:'translate(0px,0px)'},{transform:'translate(0px,0px)',offset:.7},{transform:'translate(0px,8px)',offset:.8},{transform:'translate(0px,-4px)',offset:.9},{transform:'translate(0px,0px)'}],{duration:620});
  S.after(470,()=>{S.sfx('hit');ctx.glitter&&(ctx.glitter(m+10,top+20,50,1.2),ctx.glitter(W-m-10,top+20,50,1.2))});
},()=>({bg:'#43203a',noText:true}));
})();
