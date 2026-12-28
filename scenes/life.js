/* life.js: Berlin, party, the 80s, her brain, and the sincere ones. Contract: README.md in this folder. */
(()=>{
const K='#121012',P='#ff1f8f',CR='#ece8dc',WH='#faf8f1',PD='#b8105f',PL='#ff8cc6',SV='#c9c8d4',GR='#6d6b75',Y='#ffd84a';
const WARM='#ffe6c4',SK='#f2b98f';
let UID=0;

/* ---------- drawing helpers (all return SVG markup) ---------- */
const p=(d,f='none',w=4,c=K,x='')=>`<path d="${d}" fill="${f}" stroke="${w?c:'none'}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
const el=(cx,cy,rx,ry,f,w=4,c=K,x='')=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${w?c:'none'}" stroke-width="${w}" ${x}/>`;
const ci=(cx,cy,r,f,w=4,c=K,x='')=>el(cx,cy,r,r,f,w,c,x);
const rc=(x,y,w,h,f,sw=4,r=0,x2='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${sw?K:'none'}" stroke-width="${sw}" stroke-linejoin="round" ${x2}/>`;
const g=(cls,ox,oy,body)=>`<g class="${cls}" data-o="${ox},${oy}">${body}</g>`;
const at=(x,y,s,body,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`;
const tx=(x,y,str,size,f=K,fam='Anton',x2='')=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="'${fam}',Impact,sans-serif" font-size="${size}" fill="${f}" ${x2}>${str}</text>`;
const outl=(x,y,str,size,f,w=7,fam='Anton',c=K)=>tx(x,y,str,size,f,fam,`stroke="${c}" stroke-width="${w}" paint-order="stroke" stroke-linejoin="round"`);
const starD=(x,y,R,r=R*.45,n=5,rot=-Math.PI/2)=>{let d='';for(let i=0;i<n*2;i++){const a=rot+i*Math.PI/n,q=i%2?r:R;d+=(i?'L':'M')+(x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1)}return d+'Z'};
const star=(x,y,R,f=WH,w=3)=>p(starD(x,y,R),f,w);
const twD=(x,y,r)=>`M${x} ${y-r}Q${x} ${y} ${x+r} ${y}Q${x} ${y} ${x} ${y+r}Q${x} ${y} ${x-r} ${y}Q${x} ${y} ${x} ${y-r}Z`;
const tw=(x,y,r,f=WH,w=2)=>g('tw',x,y,p(twD(x,y,r),f,w));
const heartD='M0 14C-30 -6 -18 -26 0 -12C18 -26 30 -6 0 14Z';
const heart=(x,y,s,f=P,w=3)=>at(x,y,s,p(heartD,f,w/s));
const rnd=(a,b)=>a+Math.random()*(b-a);
const glitPat=(id,base,cols)=>{let s=`<pattern id="${id}" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="${base}"/>`;
  for(let i=0;i<110;i++){const x=rnd(0,60),y=rnd(0,60),r=rnd(1.4,3.6);s+=`<path d="M${x} ${y-r}L${x+r} ${y}L${x} ${y+r}L${x-r} ${y}Z" fill="${cols[i%cols.length]}"/>`}
  return s+'</pattern>'};
const SILVER=['#fff','#8f8d9c','#e8e6f0','#ff8cc6'],PINKG=['#fff','#ff8cc6','#b8105f','#ffd0e8'];
const many=(n,f)=>{let s='';for(let i=0;i<n;i++)s+=f(i);return s};
/* a small star person: face, optional legs */
const starGuy=(x,y,R,f,o={})=>{const e=R*.16,ey=y-R*.02;
  return (o.legs?p(`M${x-R*.28} ${y+R*.5}V${y+R*1.05}h${-R*.18}M${x+R*.28} ${y+R*.5}V${y+R*1.05}h${R*.18}`,'none',Math.max(4,R*.11)):'')+
  p(starD(x,y,R,R*.56),f,Math.max(3.5,R*.07))+
  (o.open?ci(x-e*1.4,ey,e*.55,K,0)+ci(x+e*1.4,ey,e*.55,K,0):p(`M${x-e*2} ${ey}q${e*.7} ${-e} ${e*1.4} 0M${x+e*.6} ${ey}q${e*.7} ${-e} ${e*1.4} 0`,'none',Math.max(2.5,R*.05)))+
  p(`M${x-e} ${y+R*.18}q${e} ${e} ${e*2} 0`,'none',Math.max(2.5,R*.05))+
  ci(x-e*2.4,y+R*.14,e*.6,PL,0)+ci(x+e*2.4,y+R*.14,e*.6,PL,0)};
/* slow sparkles that only rise */
const risers=(n,y0,cls='ris')=>many(n,i=>{const x=15+((i*97)%360),y=y0+((i*53)%140);return g(cls,x,y,p(twD(x,y,4+(i%3)*2.5),i%3?WH:PL,1.5))});
const rise=(S,sel='.ris',h=260,d=5200)=>S.q(sel).forEach((e,i)=>S.loop(e,[{transform:'translate(0px,0px) scale(.4)',opacity:0},{transform:`translate(${(i%2?8:-8)}px,${-h*.4}px) scale(1)`,opacity:.95,offset:.4},{transform:`translate(0px,${-h}px) scale(.7)`,opacity:0}],d+(i%4)*600,-(i*433)%d,{alt:false,ease:'linear'}));

/* ---------- stage: background, the text strip, the drawing area, timers ---------- */
function stage(ctx,id,o){
  const L=ctx.layer,W=ctx.W,H=ctx.H,rm=ctx.rm,n=++UID,pre=`sc-${id}-`,anims=[],timers=[];
  const root=document.createElement('div');root.style.cssText=`position:absolute;inset:0;overflow:hidden;background:${o.bg}`;
  const dot=o.dot||'rgba(18,16,18,.16)',ang=o.ang!=null?o.ang:160;
  root.innerHTML=`<style>.${pre}dots{position:absolute;inset:0;background-image:radial-gradient(${dot} 28%,transparent 31%);background-size:11px 11px;-webkit-mask-image:linear-gradient(${ang}deg,#000,transparent 45%,transparent 60%,#000);mask-image:linear-gradient(${ang}deg,#000,transparent 45%,transparent 60%,#000)}
.${pre}txt{position:absolute;left:14px;right:14px;z-index:5;box-sizing:border-box;background:${WH};color:${K};border:4px solid ${K};outline:5px solid #fff;box-shadow:9px 11px 0 ${o.shadow||P};padding:10px 12px;text-align:center;font-family:Anton,Impact,sans-serif;text-transform:uppercase;line-height:1.14;letter-spacing:.3px;overflow-wrap:break-word}
svg .${pre}art .bd *{stroke:#fff!important;stroke-width:17px!important;stroke-linejoin:round}
.${pre}art .bd text{display:none}</style><div class="${pre}dots"></div>`;
  L.appendChild(root);
  const A=(node,frames,opt)=>{const a=node.animate(frames,opt);if(!rm&&ctx.k)a.playbackRate=1/ctx.k;anims.push(a);return a};
  const txt=document.createElement('div');txt.className=pre+'txt';txt.textContent=ctx.text;
  const len=ctx.text.length;txt.style.fontSize=(len<=40?38:len<=65?32:27)*Math.min(1,H/780,W/380)+'px';
  root.appendChild(txt);
  const below=!!o.textBelow;
  if(below)txt.style.bottom='max(26px, env(safe-area-inset-bottom))';else txt.style.top='max(22px, env(safe-area-inset-top))';
  const tilt=o.tilt!=null?o.tilt:-1.5,end=`rotate(${tilt}deg)`;
  A(txt,rm?[{opacity:0},{opacity:1}]:o.calm?[{transform:'translateY(14px)',opacity:0},{transform:'translateY(0px)',opacity:1}]:
    [{transform:'scale(1.6) rotate(-9deg)',opacity:0},{transform:`scale(.94) ${end}`,opacity:1,offset:.65},{transform:`scale(1) ${end}`,opacity:1}],
    {duration:o.calm?600:360,delay:o.calm?100:250,fill:'both',easing:'ease-out'});
  const VH=o.vh||600,areaTop=below?10:txt.offsetTop+txt.offsetHeight+12,areaBot=below?txt.offsetTop-14:H,areaH=areaBot-areaTop;
  const s=Math.min(W/390,areaH/VH),ox=(W-390*s)/2,oy=below?areaTop+(areaH-VH*s)/2:H-VH*s;
  const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');
  svg.setAttribute('viewBox',`0 0 390 ${VH}`);
  svg.style.cssText=`position:absolute;left:${ox}px;top:${oy}px;width:${390*s}px;height:${VH*s}px;overflow:visible`;
  svg.classList.add(pre+'art');
  root.insertBefore(svg,txt);
  const S={root,svg,s,ox,oy,W,H,rm,pre,uid:k=>pre+k+n,A,
    put(markup){svg.innerHTML=markup;svg.querySelectorAll('[data-o]').forEach(e=>{const [x,y]=e.dataset.o.split(',');e.style.transformOrigin=`${x}px ${y}px`})},
    q:sel=>[...svg.querySelectorAll(sel)],
    /* one-off timeline: [[ms,transform,opacity],...] ; holds the last step */
    tl(sel,steps,easing='ease-in-out'){const last=steps[steps.length-1][0]||1;
      const fr=steps.map(([t,tr,op])=>{const f={offset:t/last,easing};if(tr!=null)f.transform=tr||'none';if(op!=null)f.opacity=op;return f});
      if(steps[0][0]>0)fr.unshift({...fr[0],offset:0});
      (typeof sel==='string'?S.q(sel):[sel]).forEach(e=>rm?A(e,[{...fr[fr.length-1],offset:0},{...fr[fr.length-1],offset:1}],{duration:1,fill:'both'}):A(e,fr,{duration:last,fill:'both'}))},
    loop(sel,frames,d,delay=0,opt={}){if(rm)return;(typeof sel==='string'?S.q(sel):[sel]).forEach((e,i)=>A(e,frames.map(f=>typeof f==='string'?{transform:f}:f),{duration:d,delay:delay+i*(opt.stag||0),iterations:Infinity,direction:opt.alt===false?'normal':'alternate',easing:opt.ease||'ease-in-out'}))},
    after(ms,fn){timers.push(setTimeout(fn,rm?Math.min(ms,60):ms*(ctx.k||1)))},
    sfx(n){ctx.sfx&&ctx.sfx(n)},
    glit(x,y,c=60,sp=1){ctx.glitter&&ctx.glitter(ox+x*s,oy+y*s,c,sp)},
    twinkle(){S.loop('.tw',[{transform:'scale(.35) rotate(0deg)',opacity:.4},{transform:'scale(1.15) rotate(25deg)',opacity:1}],900,0,{stag:170})},
    stop(){timers.forEach(clearTimeout);timers.length=0;anims.forEach(a=>a.cancel());anims.length=0;root.remove()}};
  return S;
}
const add=(id,line,o,fn)=>(window.SCENES=window.SCENES||[]).push({id,lines:[line],play(ctx){const S=stage(ctx,id,o);fn(S,ctx);return S.stop}});

/* ---------- pictures: [left, top, width, height, picture width, picture height] of the figure ---------- */
const BB={
  l_bouncer:[62,43,620,977,720,1052],l_pigeon:[78,79,556,901,720,1052],l_bull:[104,40,694,534,900,616],l_flamingo:[167,48,404,948,720,1052],
  l_unicorn:[195,110,325,910,720,1052],l_stagehand:[113,7,465,1045,720,1052],l_boots:[95,147,723,613,900,900],bear:[66,64,591,923,720,1052]};
/* place a picture: centre x, bottom y, figure height */
const fig=(name,cx,bottom,vh)=>{const b=BB[name],[bx,by,bw,bh]=b,iw=b[4],ih=b[5],k=vh/bh,x=cx-(bx+bw/2)*k,y=bottom-(by+bh)*k,w=iw*k,h=ih*k,s=Math.min(bw*k,vh);
  return `<g class="fig"><g class="ph" style="display:none">${rc(cx-s*.4,bottom-s,s*.8,s,SV,6,28)}${p(starD(cx,bottom-s*.5,s*.28),P,6)}</g><image href="scenes/img/${name}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax meet"/></g>`};
const figures=S=>S.q('.fig image').forEach(im=>im.addEventListener('error',()=>{im.parentNode.querySelector('.ph').style.display='';im.remove();S.q('.onpic').forEach(e=>e.remove())}));
const pop=(S,sel,t,r=8)=>S.tl(sel,[[0,'scale(0)',0],[t,`scale(0) rotate(${-r*4}deg)`,0],[t+150,`scale(1.3) rotate(${r}deg)`,1],[t+260,`scale(.92) rotate(${-r/2}deg)`,1],[t+340,'scale(1)',1]]);
const shake=(S,t,a=9)=>S.tl(S.svg,[[0,''],[t,''],[t+45,`translate(0px,${a}px)`],[t+110,`translate(0px,${-a*.6}px)`],[t+180,`translate(0px,${a*.3}px)`],[t+260,'']]);

/* ================= the sincere ones: slow, warm, glitter only upwards ================= */

/* real_01: a small star walks onto an empty stage, sits down on the edge and shines */
add('spotlight','real_01',{calm:true,bg:'linear-gradient(#120d14,#241522 60%,#120d14)',dot:'rgba(255,230,196,.09)',shadow:P},S=>{
  const gid=S.uid('beam'),gp=S.uid('glit');
  const curtain=(x,dir)=>many(4,i=>p(`M${x+dir*i*17} -200Q${x+dir*(i*17+22)} 180 ${x+dir*i*14} 460L${x+dir*(i*14-24)} 460Q${x+dir*(i*17-4)} 180 ${x+dir*(i*17-20)} -200Z`,i%2?PD:'#8d0c49',4));
  S.put(`<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${WARM}" stop-opacity=".05"/><stop offset="1" stop-color="${WARM}" stop-opacity=".5"/></linearGradient>${glitPat(gp,SV,SILVER)}</defs>`+
    g('lit',195,0,p('M170 -260H220L320 448H70Z',`url(#${gid})`,0))+
    rc(-300,440,990,300,'#1c1218',0)+el(195,440,128,22,'rgba(255,230,196,.55)',0,K,'class="lit"')+
    p('M-300 440H690','none',5,SV)+p('M-300 474H690','none',3,GR)+many(12,i=>p(`M${-70+i*48} 440V474`,'none',2,GR))+
    g('halo',195,400,ci(195,400,118,'rgba(255,230,196,.14)',0)+ci(195,400,82,'rgba(255,230,196,.2)',0)+
      many(12,i=>`<g transform="rotate(${i*30} 195 400)">${p('M195 288V252','none',5,WARM)}</g>`))+
    g('walk',195,440,g('bob',195,440,g('stand',195,440,starGuy(195,385,52,`url(#${gp})`,{legs:true}))+
      g('sit',195,440,p('M178 432V484q0 6 -12 5M212 432V484q0 6 12 5','none',7,SV)+starGuy(195,408,52,`url(#${gp})`))))+
    curtain(8,1)+curtain(382,-1)+risers(14,420));
  S.tl('.lit',[[0,null,0],[200,null,0],[900,null,1]]);
  S.tl('.walk',[[0,'translate(-230px,0px)'],[500,'translate(-230px,0px)'],[2300,'']],'cubic-bezier(.3,.5,.4,1)');
  S.tl('.bob',[[500,''],[800,'translate(0px,-9px) rotate(-7deg)'],[1100,'rotate(0deg)'],[1400,'translate(0px,-9px) rotate(7deg)'],[1700,'rotate(0deg)'],[2000,'translate(0px,-8px) rotate(-6deg)'],[2300,'']]);
  S.tl('.stand',[[2400,null,1],[2650,null,0]]);
  S.tl('.sit',[[0,null,0],[2400,null,0],[2650,null,1]]);
  S.tl('.halo',[[0,'scale(.3)',0],[2500,'scale(.3)',0],[3300,'scale(1)',1]],'ease-out');
  S.after(3300,()=>S.loop('.halo',['scale(1)','scale(1.09)'],1900));
  rise(S,'.ris',300,6000);
});

/* real_02: everybody pulls the wild line straight; it springs back as a star */
add('scribble','real_02',{calm:true,textBelow:true,bg:'linear-gradient(175deg,#fbf3e6,#ece4d6)',dot:'rgba(18,16,18,.13)',ang:20,shadow:SV,tilt:1.2},S=>{
  const gp=S.uid('glit');
  let d='M28 300';for(let i=1;i<=150;i++){const t=i/150,x=28+t*334+Math.sin(i*.55)*34*Math.sin(t*Math.PI),y=300+Math.cos(i*.55)*(52+40*Math.sin(i*.13))*Math.sin(t*Math.PI)+Math.sin(i*.21)*34*Math.sin(t*Math.PI);d+=`L${x.toFixed(1)} ${y.toFixed(1)}`}
  const jit=(R,k)=>{let q='';for(let i=0;i<=10;i++){const a=-Math.PI/2+i*Math.PI/5,r=(i%2?R*.48:R)+Math.sin(i*k)*7;q+=(i?'L':'M')+(195+Math.cos(a)*r+Math.sin(i*k*2)*5).toFixed(1)+' '+(300+Math.sin(a)*r).toFixed(1)}return q};
  const hand=(x,dir)=>at(x,300,1,`<g transform="scale(${dir} 1)">${rc(-150,-24,108,48,K,4,6)+rc(-52,-28,20,56,WH,4,4)+p('M-34 -20Q-6 -34 4 -12Q18 -8 8 4Q16 18 0 20Q-4 34 -34 22Z',SK,4)+p('M-6 -10H6M-6 6H6','none',3)}</g>`);
  S.put(`<defs>${glitPat(gp,P,PINKG)}</defs>`+
    g('starg',195,300,p(starD(195,300,148,72),`url(#${gp})`,6)+p(jit(166,1.7),'none',3.5)+p(jit(132,2.6),'none',3,WH)+
      p('M166 290q10 -14 20 0M204 290q10 -14 20 0M176 322q19 18 38 0','none',6))+
    g('line',195,300,p(d,'none',13,K,'vector-effect="non-scaling-stroke"')+p(d,'none',6,P,'vector-effect="non-scaling-stroke"'))+
    g('hl',0,300,hand(40,1))+g('hr',390,300,hand(350,-1))+risers(16,420));
  S.tl('.line',[[0,'scale(1,1)',1],[800,'scale(1,1)',1],[1650,'scale(1.04,.03)',1],[2000,'scale(1.04,.03)',1],[2200,'scale(.82,1.45)',1],[2380,'scale(1.04,.75)',1],[2560,'scale(.96,1.15)',1],[2800,'scale(.6,.6)',0]]);
  S.tl('.hl',[[0,'translate(-190px,0px)'],[150,'translate(-190px,0px)'],[700,''],[800,''],[1650,'translate(-12px,0px)'],[2000,'translate(-12px,0px)'],[2150,'translate(14px,0px)'],[2700,'translate(-220px,60px) rotate(-18deg)']]);
  S.tl('.hr',[[0,'translate(190px,0px)'],[150,'translate(190px,0px)'],[700,''],[800,''],[1650,'translate(12px,0px)'],[2000,'translate(12px,0px)'],[2150,'translate(-14px,0px)'],[2700,'translate(220px,60px) rotate(18deg)']]);
  S.tl('.starg',[[0,'scale(.2) rotate(-90deg)',0],[2350,'scale(.2) rotate(-90deg)',0],[2800,'scale(1.12) rotate(8deg)',1],[3100,'scale(1) rotate(0deg)',1]],'ease-out');
  S.after(3100,()=>S.loop('.starg',['scale(1) rotate(-3deg)','scale(1.05) rotate(3deg)'],2400));
  S.tl('.ris',[[0,null,0],[2800,null,0]]);
  S.after(2850,()=>rise(S,'.ris',300,4600));
});

/* real_03: a dark room, a neon heart flickers, stays on and warms everything */
add('neonheart','real_03',{calm:true,bg:'linear-gradient(#0d0b14,#17111f 70%,#0d0b14)',dot:'rgba(255,255,255,.07)',ang:200,shadow:PD},S=>{
  const gid=S.uid('warm'),gp=S.uid('glit');
  const hd='M195 268C110 210 100 120 152 112C178 108 192 128 195 144C198 128 212 108 238 112C290 120 280 210 195 268Z';
  S.put(`<defs><radialGradient id="${gid}"><stop offset="0" stop-color="#ff9fca" stop-opacity=".8"/><stop offset=".45" stop-color="#ffb98a" stop-opacity=".34"/><stop offset="1" stop-color="#ffb98a" stop-opacity="0"/></radialGradient>${glitPat(gp,SV,SILVER)}</defs>`+
    rc(24,120,62,130,'#1f2244',4,30)+p('M55 120V250M24 186H86','none',3)+ci(66,152,10,WH,0)+
    g('glow',195,200,ci(195,200,380,`url(#${gid})`,0))+
    rc(-300,520,990,200,'#2a1620',4)+
    /* lamp that stays off */
    p('M338 520V330M318 520H358','none',6,GR)+p('M314 332L324 292H354L364 332Z','#453b50',4)+
    /* sofa with a resting star under a blanket */
    rc(52,398,286,96,'#4a2540',5,34)+rc(34,446,56,84,'#5c2c4d',5,24)+rc(300,446,56,84,'#5c2c4d',5,24)+rc(70,462,250,62,'#5c2c4d',5,16)+
    g('breath',195,488,starGuy(142,440,44,`url(#${gp})`)+p('M142 468Q190 430 262 452Q304 458 310 492Q250 510 190 500Q140 500 128 486Z',P,5)+p('M170 470l12 10M214 456l12 10M250 478l12 10','none',4,PL))+
    p('M195 112V-260','none',2,GR)+
    p(hd,'none',20,'#4b2a40')+p(hd,'none',7,'#6b4660')+
    g('neon',195,190,p(hd,'none',30,'rgba(255,31,143,.3)')+p(hd,'none',15,P)+p(hd,'none',5,'#ffe1f0'))+risers(14,480));
  S.tl('.neon',[[0,null,0],[500,null,0],[580,null,.85],[760,null,.15],[1150,null,.2],[1250,null,.9],[1400,null,.35],[1900,null,.3],[2500,null,1]]);
  S.tl('.glow',[[0,'scale(.1)',0],[1900,'scale(.3)',.15],[3300,'scale(1)',1]],'ease-out');
  S.after(2500,()=>S.loop('.neon',['scale(1)','scale(1.04)'],1800));
  S.after(3300,()=>S.loop('.glow',['scale(1)','scale(1.08)'],2200));
  S.loop('.breath',['scale(1,1)','scale(1,1.035)'],2100);
  S.tl('.ris',[[0,null,0],[2600,null,0]]);
  S.after(2600,()=>rise(S,'.ris',320,6500));
});

/* real_04: worn glitter boots by the door; a hand sets a small crown on them */
add('boots','real_04',{calm:true,bg:'linear-gradient(100deg,#3a2233,#5a3048 55%,#2a1826)',dot:'rgba(255,230,196,.1)',ang:110,shadow:SV,tilt:1},S=>{
  const gid=S.uid('door'),gp=S.uid('glit');
  S.put(`<defs><linearGradient id="${gid}" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="${WARM}" stop-opacity=".9"/><stop offset="1" stop-color="${WARM}" stop-opacity="0"/></linearGradient>${glitPat(gp,SV,SILVER)}</defs>`+
    rc(272,60,150,440,'#140d12',6)+rc(286,74,122,426,WARM,0)+p('M286 74L346 100V488L286 500Z','#6e3a58',5)+ci(336,300,7,SV,3)+
    rc(-300,500,990,300,'#24141f',4)+many(6,i=>p(`M-300 ${520+i*i*7+i*14}H690`,'none',2,'#4a2c3f'))+
    g('light',346,500,p('M286 500H410L330 640H-60Z',`url(#${gid})`,0))+
    /* coat hook with a feather boa */
    p('M46 190h44','none',9,SV)+many(13,i=>ci(58+Math.sin(i*.9)*12,200+i*14,15,i%2?P:PL,3))+
    el(150,556,128,17,'rgba(0,0,0,.45)',0)+
    g('boots',150,560,fig('l_boots',150,562,230))+
    g('down',112,300,g('crownpos',112,340,
      g('cr',112,340,p('M62 362L54 304L86 328L112 290L138 328L170 304L162 362Z',`url(#${gp})`,5)+rc(62,352,100,18,P,4,6)+ci(54,302,7,WH,3)+ci(112,288,8,WH,3)+ci(170,302,7,WH,3))))+
    g('hand',112,340,p('M150 -360L212 -360L168 270L128 262Z','#1b1018',5)+rc(122,252,54,24,WH,4,6)+p('M128 274Q96 290 98 330Q100 346 110 344Q116 342 116 322L128 312Q124 348 134 356Q146 360 148 340L156 312Q158 340 170 336Q184 322 172 274Z',SK,4))+
    tw(60,430,11)+tw(228,410,8)+tw(196,520,9)+risers(10,520));
  figures(S);
  S.tl('.light',[[0,'scale(.2,1)',0],[300,'scale(.2,1)',0],[1500,'scale(1,1)',1]],'ease-out');
  const d='translate(0px,-420px)';
  S.tl('.down',[[0,d],[500,d],[2500,'translate(0px,6px)'],[2750,'']],'cubic-bezier(.25,.6,.35,1)');
  S.tl('.cr',[[2700,'rotate(0deg)'],[2950,'rotate(-7deg)'],[3200,'rotate(4deg)'],[3400,'rotate(-2deg)']]);
  S.tl('.hand',[[0,d],[500,d],[2500,'translate(0px,6px)'],[2900,''],[3900,'translate(40px,-460px)']],'cubic-bezier(.3,.5,.4,1)');
  S.q('.tw').forEach(e=>S.tl(e,[[0,'scale(0)',0],[2700,'scale(0)',0],[3100,'scale(1.3)',1],[3400,'scale(1)',1]]));
  S.after(3450,()=>S.twinkle());
  S.tl('.ris',[[0,null,0],[2900,null,0]]);
  S.after(2900,()=>rise(S,'.ris',250,5600));
});


/* real_06: three stars hold hands and jump on a glitter floor */
add('threestars','real_06',{calm:true,textBelow:true,bg:'linear-gradient(#2b1330,#8d2463 48%,#ff8cc6 70%,#ffe6c4 71%)',dot:'rgba(255,255,255,.13)',ang:0,shadow:SV,tilt:1},(S,ctx)=>{
  /* the real photos, eyes already covered with stars: first the two kids, then the hug with their mum */
  const gp=S.uid('glit'),gf=S.uid('floor'),gk=S.uid('pink'),kids=ctx.img&&ctx.img('kidA'),hug=ctx.img&&ctx.img('kidB');
  const im=(u,x,y,w,h)=>`<image href="${u}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax meet"/>`;
  S.put(`<defs>${glitPat(gp,SV,SILVER)}${glitPat(gf,'#b9b6c8',SILVER)}${glitPat(gk,P,PINKG)}</defs>`+
    many(22,i=>g('tw',(i*89)%390,(i*47)%260-40,p(twD((i*89)%390,(i*47)%260-40,3+(i%3)*2),WH,0)))+
    g('sun',195,330,ci(195,330,190,'rgba(255,230,196,.5)',0)+ci(195,330,140,'rgba(255,230,196,.6)',0))+
    p('M-300 426H690V720H-300Z',`url(#${gf})`,5)+many(9,i=>p(`M195 426L${-485+i*170} 720`,'none',2,WH))+
    (hug?(kids?g('kids',195,520,im(kids,20,140,350,380)):'')+g('fam',195,520,im(hug,15,90,360,440)):g('fam',195,460,g('kid',72,450,starGuy(72,407,46,`url(#${gk})`,{legs:true}))+g('kid',318,450,starGuy(318,407,46,`url(#${gk})`,{legs:true}))+starGuy(195,358,86,`url(#${gp})`,{legs:true})))+
    risers(18,520));
  if(hug&&kids){S.tl('.kids',[[0,'translate(0px,480px)',1],[100,'translate(0px,480px)',1],[900,'translate(0px,-10px) rotate(-2deg)',1],[1100,'rotate(-1deg)',1],[2700,'rotate(2deg)',1],[3100,'scale(.8)',0]],'ease-out');
    S.tl('.fam',[[0,'scale(.6)',0],[2750,'scale(.6)',0],[3250,'scale(1.05)',1],[3500,'',1]],'ease-out')}
  else S.tl('.fam',[[0,'translate(0px,480px)'],[900,'translate(0px,-10px)'],[1100,'']],'ease-out');
  S.after(3600,()=>S.loop('.fam',['rotate(-1.2deg)','rotate(1.6deg) translate(0px,-8px)'],1300));
  S.loop('.sun',['scale(1)','scale(1.1)'],2600);
  S.after(3150,()=>S.glit(195,240,70,1.2));
  S.twinkle();rise(S,'.ris',280,5800);
});

/* ================= the loud ones ================= */

/* odd_29: the bouncer lifts the rope; the queue has to watch her walk in */
add('rope','odd_29',{bg:'#161020',dot:'rgba(255,31,143,.3)',shadow:P},S=>{
  const gp=S.uid('glit');
  const brick=many(17,r=>p(`M-200 ${20+r*28}H590`,'none',2,'#3a2b48')+many(11,i=>p(`M${-190+i*70+(r%2)*35} ${20+r*28}v28`,'none',2,'#3a2b48')));
  const head=(x,y,c,m)=>g('q',x,y+60,p(`M${x-44} ${y+120}Q${x-44} ${y+22} ${x} ${y+22}Q${x+44} ${y+22} ${x+44} ${y+120}Z`,c,5)+ci(x,y,30,c,5)+p(`M${x-16} ${y-6}l11 5M${x+16} ${y-6}l-11 5M${x-9} ${y+14}q9 ${m} 18 0`,'none',3.5,WH));
  S.put(brick+
    g('beat',236,300,p('M160 470V190Q236 130 312 190V470Z',P,0)+many(9,i=>`<g transform="rotate(${-80+i*20} 236 330)">${p('M236 330L218 60H254Z','rgba(255,255,255,.25)',0)}</g>`))+
    g('dl',160,320,rc(160,188,76,282,'#24182e',5)+ci(224,330,6,SV,3))+g('dr',312,320,rc(236,188,76,282,'#24182e',5)+ci(248,330,6,SV,3))+
    p('M160 470V190Q236 130 312 190V470','none',11,SV)+
    rc(160,108,154,46,K,4,8)+outl(237,143,'BERGHAIN',32,P,0)+
    rc(-200,470,790,300,'#241a2e',4)+
    g('bn',90,530,fig('l_bouncer',80,536,370))+
    g('vip',236,520,g('vbob',236,520,ci(236,444,82,'rgba(255,255,255,.75)',0)+starGuy(236,444,66,`url(#${gp})`,{legs:true,open:true})+p('M208 398l12 -26l16 18l16 -18l12 26Z',Y,4)))+
    g('you',300,370,outl(336,336,'YOU!',50,Y,10,'Rubik Dirt')+p('M340 350L318 396M318 396l20 -12M318 396l-4 -23','none',8,Y))+
    head(40,536,'#4d4458',-8)+head(350,540,'#5a5065',-8)+head(128,575,'#3b3346',-6)+head(285,580,'#463d52',-6)+
    g('gr g1',60,480,rc(14,458,90,40,WH,4,14)+tx(59,487,'HÄ?!',26))+g('gr g2',330,480,rc(282,460,92,40,WH,4,14)+tx(328,489,'ICH?',26)));
  figures(S);
  S.loop('.beat',[{opacity:1,transform:'scale(1)'},{opacity:.72,transform:'scale(.985)'}],500);
  S.tl('.bn',[[0,'translate(-260px,0px) rotate(-8deg)'],[550,''],[900,''],[1100,'rotate(-5deg)'],[1400,'rotate(4deg)']]);
  S.tl('.gr',[[0,'scale(0)',0]]);
  pop(S,S.q('.g1')[0],850);pop(S,S.q('.g2')[0],1150);
  S.tl('.dl',[[0,''],[1300,''],[1650,'scale(.08,1)']]);S.tl('.dr',[[0,''],[1300,''],[1650,'scale(.08,1)']]);
  S.tl('.vip',[[0,'translate(280px,90px) scale(1.2)'],[1500,'translate(280px,90px) scale(1.2)'],[2500,'translate(0px,0px) scale(1)'],[3600,'translate(0px,-50px) scale(.9)']]);
  pop(S,S.q('.you')[0],2150);
  S.loop('.vbob',['translate(0px,0px) rotate(-6deg)','translate(0px,-12px) rotate(6deg)'],250);
  S.q('.q').forEach((e,i)=>S.loop(e,['rotate(-2deg)','rotate(3deg) translate(0px,-5px)'],420+i*60,2400));
  S.after(1400,()=>{S.sfx('riff');shake(S,0)});
  S.after(2450,()=>{S.glit(236,350,80,1.2);S.sfx('crowd')});
});



const CL=[[-13,4,12],[13,5,11],[0,-7,15],[0,9,11]];
const stickCloud=c=>CL.map(([x,y,r])=>ci(x,y,r,c,7)).join('')+CL.map(([x,y,r])=>ci(x,y,r,c,0)).join('');


/* odd_34: the mixtape flips itself to side B, then its tape draws a heart */
add('mixtape','odd_34',{textBelow:true,bg:'repeating-linear-gradient(-35deg,#121012 0 38px,#1c1a22 38px 76px)',dot:'rgba(255,255,255,.08)',shadow:'#39d5ff',tilt:2},S=>{
  const reel=(x,y)=>ci(x,y,27,WH,5)+g('reel',x,y,many(6,i=>`<g transform="rotate(${i*60} ${x} ${y})">${p(`M${x} ${y-10}V${y-24}`,'none',7)}</g>`)+ci(x,y,10,K,0));
  const shell=(c,label,face)=>rc(40,180,310,210,c,7,22)+rc(62,198,266,64,WH,4,8)+tx(195,246,label,42,K,'Permanent Marker')+rc(88,274,214,70,K,0,35)+reel(130,309)+reel(260,309)+face+p('M100 390L120 354H270L290 390Z',SV,5)+ci(62,368,5,K,0)+ci(328,368,5,K,0);
  S.put(
    g('deck',195,300,many(5,i=>g('note',195,200,tx(195,200,i%2?'♫':'♪',52,[P,Y,WH,'#39d5ff',PL][i])))+
    g('tape',195,300,
      g('a',195,285,shell(P,'SIDE A: YOU',p('M172 296q8 -10 16 0M202 296q8 -10 16 0M178 320q17 16 34 0','none',5,WH)))+
      g('b',195,285,shell('#39d5ff','SIDE B: YOU!',ci(178,294,8,WH,0)+ci(212,294,8,WH,0)+el(195,324,22,17,P,4,WH)))))+
    g('ribbon',195,390,p('M195 392C195 430 60 440 70 505C80 565 170 520 195 488C220 520 310 565 320 505C330 440 195 430 195 392Z','none',17,K)+p('M195 392C195 430 60 440 70 505C80 565 170 520 195 488C220 520 310 565 320 505C330 440 195 430 195 392Z','none',9,'#8a5238'))+
    g('pencil',260,309,p('M260 309L286 340L255 309Z','#f3d9b0',3)+`<g transform="rotate(48 260 309)">${rc(268,298,130,22,Y,4)+rc(398,298,22,22,P,4,5)+p('M260 309L268 298V320Z','#f3d9b0',3)}</g>`)+
    g('loud',195,120,outl(195,134,'LOUDER!!!',58,Y,11,'Rubik Dirt')));
  S.tl('.deck',[[0,'translate(0px,-640px) rotate(-200deg)'],[700,'translate(0px,20px) rotate(6deg)'],[900,'']],'ease-out');
  S.tl('.tape',[[0,'scale(1,1)'],[1400,'scale(1,1)'],[1650,'scale(0,1.08)'],[1900,'scale(1.1,1.1)'],[2100,'scale(1)']]);
  S.tl('.a',[[0,null,1],[1640,null,1],[1660,null,0]]);
  S.tl('.b',[[0,null,0],[1640,null,0],[1660,null,1]]);
  pop(S,S.q('.loud')[0],2000);
  S.tl('.ribbon',[[0,'scale(0)',0],[2300,'scale(0)',0],[2750,'scale(1.15)',1],[2950,'scale(1)',1]]);
  S.tl('.pencil',[[0,'translate(300px,200px)'],[2500,'translate(300px,200px)'],[2900,'']]);
  S.after(2900,()=>{S.loop('.pencil',['rotate(-10deg)','rotate(14deg)'],260);S.loop('.ribbon',['scale(1)','scale(1.08)'],450)});
  S.loop('.reel',['rotate(0deg)','rotate(360deg)'],1100,0,{alt:false,ease:'linear'});
  S.after(2000,()=>{S.sfx('riff');shake(S,0,14);S.glit(195,200,70,1.3);
    S.q('.tape').forEach(e=>S.loop(e,['scale(1)','scale(1.06)'],260,200));
    S.q('.note').forEach((e,i)=>{const x=[-190,-110,30,130,185][i],y=[-20,-150,-175,-130,10][i];S.loop(e,[{transform:'translate(0px,0px) scale(.4)',opacity:0},{transform:`translate(${x*.6}px,${y*.6}px) scale(1) rotate(${i*9-18}deg)`,opacity:1,offset:.45},{transform:`translate(${x}px,${y}px) scale(1.2)`,opacity:0}],1500,i*240,{alt:false,ease:'linear'})})});
  S.tl('.note',[[0,null,0]]);
});


/* odd_36: the top of the head opens: inside, a club with three DJs */
add('brainclub','odd_36',{bg:'radial-gradient(circle at 50% 60%,#3d1b6b,#150826 75%)',dot:'rgba(57,213,255,.2)',ang:315,shadow:'#39d5ff'},(S,ctx)=>{
  const deck=x=>rc(x-42,0,84,26,K,3,6)+ci(x-18,11,11,SV,3)+ci(x+18,11,11,SV,3)+ci(x-18,11,3,P,0)+ci(x+18,11,3,P,0);
  const octo=g('dj',96,330,many(5,i=>p(`M${74+i*11} 326q${(i-2)*13} 18 ${(i-2)*9} 34`,'none',9,P))+ci(96,310,30,P,4)+ci(86,305,6,WH,2)+ci(106,305,6,WH,2)+p('M86 322q10 8 20 0','none',3.5)+p('M66 306q4 -40 30 -38q26 -2 30 38','none',7,K)+ci(66,310,9,Y,3)+ci(126,310,9,Y,3));
  const bot=g('dj',196,300,rc(170,252,52,44,SV,4,10)+rc(178,262,36,14,K,0,6)+ci(187,269,4,'#39d5ff',0)+ci(205,269,4,'#39d5ff',0)+p('M186 286h20M196 252V236','none',4)+ci(196,234,6,P,3)+rc(176,296,40,30,GR,4,6));
  const cat=g('dj',294,330,p('M268 300L266 264L286 280H304L322 264L322 300Z',Y,4)+ci(295,305,28,Y,4)+p('M282 300l10 3M308 300l-10 3M290 316l5 4l5 -4','none',4)+p('M262 312h22M306 312h22','none',2.5)+rc(281,292,30,10,K,0,5));
  const club=g('inside',195,240,p('M60 240C60 400 130 405 195 405C270 405 338 370 338 240Z','#1d0b36',6)+
      g('floor',195,390,many(7,i=>rc(92+i*30,372,28,22,[P,'#39d5ff',Y,PL][i%4],3)))+
      p('M195 240V250','none',3,SV)+g('ball',195,262,ci(195,262,17,SV,3)+p('M178 262h34M195 245v34','none',2,GR))+
      g('beams',195,262,p('M195 262L90 370L130 385ZM195 262L300 370L262 385Z','rgba(255,255,255,.2)',0))+
      octo+bot+cat+
      at(0,336,1,deck(96))+at(0,320,1,deck(196))+at(0,336,1,deck(294)));
  const url=ctx.img&&(ctx.img('h14')||ctx.img('h15')),up=S.uid('up'),lo=S.uid('lo');
  const photo=`<image href="${url}" x="22" y="196" width="346" height="424" preserveAspectRatio="xMidYMid meet"/>`;
  if(url)S.put(`<defs><clipPath id="${up}"><path d="M-40 100H430V306Q195 282 -40 306Z"/></clipPath><clipPath id="${lo}"><path d="M-40 306Q195 282 430 306V700H-40Z"/></clipPath></defs>`+
    `<g transform="translate(0 -98)">${club}</g>`+`<g clip-path="url(#${lo})">${photo}</g>`+
    g('lid',60,300,`<g clip-path="url(#${up})">${photo}</g>`)+
    `<g transform="translate(0 -92)">`+g('sign',195,128,rc(88,98,214,60,K,5,12)+rc(96,106,198,44,'none',0,8,`style="stroke:#39d5ff;stroke-width:4"`)+outl(195,143,'OPEN 24/7',36,P,4,'Anton',WH))+'</g>'+
    many(6,i=>g('note',195,150,tx(195,150,i%2?'♫':'♪',40,[P,Y,'#39d5ff'][i%3]))));
  else S.put(
    /* head in profile */
    p('M60 240C54 420 96 455 130 470L128 640H260L258 520Q310 530 318 490L314 460L332 448L316 434L330 410Q362 402 358 384L332 330C338 280 340 260 338 240Z',SK,6)+
    ci(318,330,0,K,0)+p('M304 352q12 -10 24 0','none',5)+p('M318 436q-14 12 -30 4','none',5)+ci(286,396,14,PL,0)+
    club+
    g('lid',60,240,p('M60 240C62 90 120 60 200 60C290 62 336 130 338 240Z',SK,6)+p('M60 232C50 130 110 46 200 46C300 48 350 120 344 236C300 190 320 130 230 128C150 130 110 170 60 232Z',P,6))+
    g('sign',195,128,rc(88,98,214,60,K,5,12)+rc(96,106,198,44,'none',0,8,`style="stroke:#39d5ff;stroke-width:4"`)+outl(195,143,'OPEN 24/7',36,P,4,'Anton',WH))+
    many(6,i=>g('note',195,230,tx(195,230,i%2?'♫':'♪',40,[P,Y,'#39d5ff'][i%3]))));
  S.tl(S.svg,[[0,'translate(0px,620px)'],[500,'translate(0px,-14px)'],[650,'']],'ease-out');
  S.tl('.lid',[[0,''],[900,''],[1000,'rotate(5deg)'],[1550,'translate(-460px,-200px) rotate(-150deg)']]);
  S.tl('.sign',[[0,'translate(0px,120px) scale(0)',0],[1500,'translate(0px,120px) scale(0)',0],[1850,'translate(0px,-12px) scale(1.15)',1],[2000,'',1]]);
  S.after(1400,()=>{S.sfx('riff');S.glit(195,230,80,1.3)});
  S.q('.dj').forEach((e,i)=>S.loop(e,['translate(0px,5px) rotate(-8deg)','translate(0px,-9px) rotate(8deg)'],[260,500,340][i],1000));
  S.loop('.beams',['rotate(-30deg)','rotate(30deg)'],900);
  S.loop('.floor',[{opacity:1},{opacity:.55}],600);
  S.loop('.ball',['scale(1,1)','scale(.9,1.05)'],400);
  S.tl('.note',[[0,null,0]]);
  S.after(1600,()=>S.q('.note').forEach((e,i)=>{const x=(i-2.5)*70,y=-70-(i%3)*55;S.loop(e,[{transform:'translate(0px,0px) scale(.3)',opacity:0},{transform:`translate(${x*.6}px,${y*.6}px) scale(1)`,opacity:1,offset:.4},{transform:`translate(${x}px,${y}px) rotate(${x/4}deg)`,opacity:0}],1500,i*230,{alt:false,ease:'linear'})}));
});


/* odd_38: her reel has 41 likes; pull back to the 40 fake accounts */
add('fakes','odd_38',{textBelow:true,bg:'linear-gradient(200deg,#ffe14d,#ffb01f)',dot:'rgba(18,16,18,.22)',ang:240,shadow:P,tilt:1.5},(S,ctx)=>{
  const gp=S.uid('glit'),photo=ctx.img('h14')||ctx.img('h18')||ctx.img('h05');
  const face=(x,y,i)=>{const c=[SK,'#c98762','#8a5238','#ffd7b8'][i%4],m=i%3;
    return g('fake',x,y+20,at(x,y,1,rc(-25,-38,50,76,K,0,9)+rc(-20,-31,40,60,[P,'#39d5ff',SV,'#b06bff',PL][i%5],0,4)+ci(0,-4,14,c,3)+ci(-5,-8,2.2,K,0)+ci(5,-8,2.2,K,0)+
      p(m===0?'M0 1q-8 -6 -18 6q10 2 18 -1q8 3 18 1q-10 -12 -18 -6Z':m===1?'M0 0q-16 -4 -14 14q4 -10 14 -8q10 -2 14 8q2 -18 -14 -14Z':'M-13 2q13 -10 26 0q-13 3 -26 0Z',K,1.5)+
      (i%4===1?p('M-12 -16h24l-6 -12h-12Z',K,2):i%4===3?p('M-13 -8h10M3 -8h10M-3 -8h6','none',3):'')+heart(12,22,.45,WH,2.5)))};
  let wall='';let n=0;for(let r=0;r<7;r++)for(let c=0;c<7;c++){const x=27+c*56,y=44+r*85;if(x>84&&x<306&&y>110&&y<500)continue;wall+=face(x,y,n++)}
  S.put(`<defs>${glitPat(gp,SV,SILVER)}</defs>`+g('cam',195,300,wall+
    rc(105,126,180,350,K,0,26)+rc(114,138,162,320,P,0,16)+
    (photo?`<image href="${photo}" x="114" y="160" width="162" height="240" preserveAspectRatio="xMidYMid slice"/>`:starGuy(195,268,70,`url(#${gp})`,{open:false}))+
    tx(195,164,'REEL',24,WH)+
    rc(130,398,130,48,WH,4,24)+heart(158,422,1,P,3)+g('n40',220,422,tx(220,436,'1',38))+g('n41',220,422,tx(220,436,'41',38))+
    many(9,i=>g('up',250,420,heart(248,420,.8+(i%3)*.25,i%3?P:WH,3)))));
  S.tl('.cam',[[0,'translate(0px,-30px) scale(.4) rotate(12deg)'],[500,'scale(2.05)'],[1700,'scale(2.15)'],[2300,'scale(.96)'],[2450,'scale(1)']],'cubic-bezier(.4,0,.2,1)');
  S.tl('.n40',[[0,null,1],[840,null,1],[860,null,0]]);
  S.tl('.n41',[[0,'scale(1)',0],[840,'scale(1)',0],[960,'scale(2.2)',1],[1150,'scale(1)',1]]);
  S.after(860,()=>S.sfx('pop'));
  S.q('.up').forEach((e,i)=>{S.tl(e,[[0,null,0]]);S.after(900+i*120,()=>S.loop(e,[{transform:'translate(0px,0px) scale(.4)',opacity:0},{transform:`translate(${(i%3-1)*26}px,-130px) scale(1.1)`,opacity:1,offset:.45},{transform:`translate(${(i%3-1)*55}px,-290px) scale(1)`,opacity:0}],1500,0,{alt:false,ease:'linear'}))});
  S.q('.fake').forEach((e,i)=>S.loop(e,['rotate(-9deg) translate(0px,0px)','rotate(9deg) translate(0px,-9px)'],330+(i%4)*60,2300+(i%6)*40));
  S.after(2450,()=>{S.sfx('crowd');S.glit(195,200,60,1.6)});
});

/* odd_39: a powder cloud parts and there stands the walrus in latex */
add('unicorn','odd_39',{bg:'linear-gradient(90deg,#2a0416,#8f0b3f 14%,#4d0624 27%,#a80f4c 45%,#4d0624 62%,#8f0b3f 78%,#2a0416)',dot:'rgba(0,0,0,.3)',ang:90,shadow:SV},S=>{
  const gp=S.uid('glit');
  S.put(`<defs>${glitPat(gp,SV,SILVER)}</defs>`+
    g('spot',195,0,p('M150 -260H240L360 540H30Z','rgba(255,255,255,.13)',0))+
    el(195,556,150,30,K,5)+rc(45,522,300,34,K,0)+el(195,522,150,30,`url(#${gp})`,5)+
    g('wal',195,525,g('sq',195,525,fig('l_unicorn',195,532,450)))+
    g('s s1',60,250,outl(58,262,'SQUEAK',34,WH,8,'Rubik Dirt'))+g('s s2',332,330,outl(328,342,'SQUIIK',34,Y,8,'Rubik Dirt'))+g('s s3',80,440,outl(76,452,'SQUONK',34,PL,8,'Rubik Dirt'))+
    g('bottle',340,150,rc(316,110,50,86,WH,5,14)+rc(328,92,26,22,P,4,5)+tx(341,158,'PUDER',15,K))+
    many(16,i=>{const x=75+((i*67)%240),y=190+((i*83)%320);return g('cloud',x,y,ci(x,y,54+(i%4)*9,i%3?WH:'#ece8dc',4))})+
    tw(96,190,16)+tw(300,200,12)+tw(318,450,14));
  figures(S);
  S.q('.cloud').forEach((e,i)=>{const x=75+((i*67)%240)-195,y=190+((i*83)%320)-350;S.tl(e,[[0,'translate(0px,0px) scale(.3)',1],[280,'scale(1.15)',1],[900,'scale(1.2)',1],[1600,`translate(${x*2.4+(x>0?80:-80)}px,${y*1.3}px) scale(.6)`,0]],'ease-in')});
  S.after(100,()=>S.sfx('pop'));
  S.tl('.sq',[[0,''],[1600,''],[1750,'scale(1.13,.86)'],[1950,'scale(.9,1.09)'],[2150,''],[2400,'scale(-1.08,.93)'],[2550,'scale(-1,1)'],[2900,'scale(-1,1)'],[3050,'scale(1.1,.9)'],[3250,'']]);
  pop(S,S.q('.s1')[0],1750,-14);pop(S,S.q('.s2')[0],2400,14);pop(S,S.q('.s3')[0],3050,-8);
  S.tl('.bottle',[[0,'translate(100px,-60px)'],[1500,'translate(100px,-60px)'],[2000,'rotate(-115deg)'],[2300,'rotate(-100deg)'],[2500,'rotate(-118deg)']]);
  [1750,2400,3050].forEach(t=>S.after(t,()=>S.sfx('pop')));
  S.after(3300,()=>{S.loop('.sq',['scale(1,1)','scale(1.04,.96)'],600);S.q('.s').forEach((e,i)=>S.loop(e,['scale(1) rotate(-5deg)','scale(1.12) rotate(5deg)'],500+i*90))});
  S.after(1650,()=>{S.glit(195,200,70,1.3);S.twinkle()});
  S.tl('.tw',[[0,null,0],[1600,null,0],[1700,null,1]]);
});

})();
