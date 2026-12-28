/* stars2.js: her stars, round 2 (ref_18 to ref_33). One scene per line. Contract: README.md in this folder. */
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

const rays=(cx,cy,f,o,n=14)=>{let r='';for(let i=0;i<n;i++)r+=`<g transform="rotate(${i*360/n} ${cx} ${cy})"><path d="M${cx} ${cy}L${cx-42} ${cy-640}H${cx+42}Z" fill="${f}" opacity="${o}"/></g>`;return g('rays',cx,cy,r)};
const spin=(S,d=30000)=>S.loop('.rays',['rotate(0deg)','rotate(360deg)'],d,0,{alt:false,ease:'linear'});
const pop=(S,sel,t,r=8)=>S.tl(sel,[[0,'scale(0)',0],[t,`scale(0) rotate(${-r*4}deg)`,0],[t+150,`scale(1.3) rotate(${r}deg)`,1],[t+260,`scale(.92) rotate(${-r/2}deg)`,1],[t+340,'scale(1)',1]]);
const shake=(S,t,a=9)=>S.tl(S.svg,[[0,''],[t,''],[t+45,`translate(0px,${a}px)`],[t+110,`translate(0px,${-a*.6}px)`],[t+180,`translate(0px,${a*.3}px)`],[t+260,'']]);
const bubble=(x,y,str,r=0,size=30,f=WH)=>{const w=str.length*size*.52+28;return at(x,y,1,p(`M${-w/2} -${size*.9}H${w/2}L${w/2-4} ${size*.55}H${w*.12}L${-w*.08} ${size*1.3}L${-w*.1} ${size*.55}H${-w/2+4}Z`,f,4)+tx(0,size*.3,str,size),r)};
const tr=(x,y,extra='')=>`translate(${x}px,${y}px) ${extra}`;

/* ---------- pictures (scenes/img/s2_<name>.webp): [left, top, width, height, picture width, picture height] of the figure ---------- */
const BB={taylor:[180,50,447,956,720,1052],chicken:[152,22,414,873,720,926],hamlet:[44,43,787,535,900,616],horse:[37,29,592,819,720,926],king:[119,39,519,854,720,926],punkl:[73,43,596,954,720,1052],punkr:[72,31,573,979,720,1052],skeleton:[57,42,587,869,720,926],suitman:[171,24,375,1002,720,1052],sulkhorse:[81,29,737,844,900,900]};
/* figure centred on cx, standing on bottom, at most maxW x maxH; a glitter star card if the file is missing */
const pic=(name,cx,bottom,maxW,maxH,flip)=>{const [bx,by,bw,bh,iw,ih]=BB[name]||[0,0,720,1050,720,1050],k=Math.min(maxW/bw,maxH/bh),x=cx-(bx+bw/2)*k,y=bottom-(by+bh)*k,s=Math.min(maxW,maxH)*.8;
  const im=`<image href="scenes/img/${name==='taylor'?name:'s2_'+name}.webp" x="${x}" y="${y}" width="${iw*k}" height="${ih*k}"/>`;
  return `<g class="fig"><g class="ph" style="display:none">${rc(cx-s/2,bottom-s,s,s,SV,6,26)}${p(starD(cx,bottom-s/2,s*.36),P,6)}</g>${flip?`<g transform="translate(${2*cx} 0) scale(-1 1)">${im}</g>`:im}</g>`};
const figures=S=>S.q('.fig image').forEach(im=>im.addEventListener('error',()=>{const f=im.closest('.fig');f.querySelector('.ph').style.display='';im.remove()}));
const dur=(S,sel,t,x,y,d=350,extra='')=>S.tl(sel,[[0,tr(x,y,extra),0],[t,tr(x,y,extra),1],[t+d,'',1]],'cubic-bezier(.2,.9,.3,1.2)');
const hide=(S,sel,t)=>S.tl(sel,[[0,'',1],[t,'',1],[t+1,'',0]]);
const show=(S,sel,t)=>S.tl(sel,[[0,'',0],[t,'',0],[t+1,'',1]]);

/* 1. MGK nails: two tattooed hands slam in from the sides, letters land finger by finger */
add('nails',['ref_18'],S=>{
  const cols=[P,SV,P,SV];
  const hand=(cls,cx,letters,flip)=>{let f='';const xs=[-66,-22,22,66],top=[232,196,182,214];
    xs.forEach((x,i)=>{const X=cx+x;f+=rc(X-20,top[i],40,400-top[i],SK,5,20)+p(`M${X-11} ${top[i]+44}V${top[i]+14}Q${X} ${top[i]-8} ${X+11} ${top[i]+14}V${top[i]+44}Q${X} ${top[i]+52} ${X-11} ${top[i]+44}Z`,i%2?P:K,4)+p(`M${X-5} ${top[i]+18}v14`,'none',3,WH)+p(`M${X-13} ${top[i]+70}q13 6 26 0`,'none',2.5)});
    const th=flip?cx-88:cx+88,d=flip?-1:1;
    f=limb(`M${th+d*14} 350Q${th-d*4} 440 ${cx+d*40} 470`,SK,36)+f;
    f+=rc(cx-88,350,176,120,SK,5,46)+rc(cx-74,448,148,260,SK,5,30);
    f+=p(`M${cx-30} 400l30 -26l30 26l-30 38z`,P,4)+p(`M${cx-58} 500q58 40 116 0M${cx-60} 530q60 40 120 0`,'none',5)+star(cx,585,24,SV,4)+rc(cx-76,620,152,26,K,4)+[0,1,2,3,4].map(i=>ci(cx-56+i*28,633,6,SV,2)).join('');
    const l=letters.map((c,i)=>c?g('l'+cls,cx+xs[i],300,ci(cx+xs[i],300,21,WH,4)+tx(cx+xs[i],315,c,42)):'').join('');
    return g(cls,cx,450,stick(f)+l)};
  S.put(rays(195,330,P,.22,18)+hand('hl',98,['Y','O','U',''],false)+hand('hr',292,['','H','O','T'],true)+
    g('bang',195,120,p(starD(195,120,70,44,12),Y,5)+tx(195,136,'!!',48))+
    [[30,140,16],[362,160,13],[196,230,10],[40,60,9],[350,60,12]].map(a=>tw(...a)).join(''));
  spin(S,40000);
  S.tl('.hl',[[0,tr(-260,200,'rotate(-40deg)')],[120,tr(-260,200,'rotate(-40deg)')],[430,tr(8,0,'rotate(5deg)')],[560,tr(-4,0,'rotate(-2deg)')],[650,'']],'ease-out');
  S.tl('.hr',[[0,tr(260,200,'rotate(40deg)')],[380,tr(260,200,'rotate(40deg)')],[690,tr(-8,0,'rotate(-5deg)')],[820,tr(4,0,'rotate(2deg)')],[900,'']],'ease-out');
  [...S.q('.lhl'),...S.q('.lhr')].forEach((e,i)=>pop(S,e,950+i*210,14));
  pop(S,'.bang',2400);
  shake(S,430);shake(S,690);shake(S,2420,12);
  S.after(430,()=>S.sfx('hit'));S.after(2400,()=>{S.sfx('riff');S.glit(195,200,80,1.2)});
  S.twinkle();
},()=>({bg:K,dot:'rgba(255,31,143,.35)',shadow:P,vh:600}));

/* 2. concert for aliens: UFO drops in, beam, the crowd of aliens, one faints */
add('alienshow',['ref_19'],S=>{
  const alien=(x,y,col,cls,extra='')=>g(cls,x,y+90,stick(rc(x-30,y+30,60,66,K,5,18)+el(x,y,38,44,col,5))+el(x-15,y+2,11,17,K,0,K,`transform="rotate(25 ${x-15} ${y+2})"`)+el(x+15,y+2,11,17,K,0,K,`transform="rotate(-25 ${x+15} ${y+2})"`)+ci(x-12,y-5,4,WH,0)+ci(x+18,y-5,4,WH,0)+el(x,y+29,7,6,K,0)+p(`M${x-16} ${y-40}q-10 -22 -22 -24M${x+16} ${y-40}q10 -22 22 -24`,'none',5)+ci(x-38,y-66,6,P,3)+ci(x+38,y-66,6,P,3)+p(starD(x,y+66,16),col==='#7dff6a'?P:WH,0)+extra);
  const lighter=(x,y)=>limb(`M${x} ${y+60}L${x+6} ${y+14}`,K,8)+rc(x-3,y-8,18,28,SV,4,4)+g('fl',x+6,y-10,p(`M${x+6} ${y-38}q16 18 0 28q-16 -10 0 -28z`,Y,3));
  let st='';for(let i=0;i<30;i++)st+=tw((i*97)%410-10,(i*53)%330,3+i%4*2,WH,0);
  S.put(st+g('ufo',195,80,g('beam',195,100,p('M140 110L40 430H350L250 110Z','#ff8cc6',0,K,'opacity=".45"'))+stick(el(195,100,120,34,SV,6)+p('M140 90Q145 30 195 30Q245 30 250 90Z','#bff4ff',6))+[90,135,195,255,300].map(x=>g('lamp',x,106,ci(x,106,8,x%2?P:Y,3))).join('')+el(195,62,14,18,'#7dff6a',4)+ci(190,60,3,K,0)+ci(201,60,3,K,0))+
    g('band',195,420,rc(30,400,330,22,K,4)+stick(limb('M195 400V322',K,9)+ci(195,308,18,SV,5))+tx(195,385,'',10))+
    g('sign',300,420,limb('M300 520V392',SV,10)+rc(242,316,118,80,WH,6,8)+tx(301,378,'YOU',56,P))+
    alien(55,455,'#7dff6a','a a1',lighter(92,440))+alien(140,480,P,'faint')+alien(232,470,'#7dff6a','a a2',lighter(262,450))+alien(330,500,PL,'a a3')+alien(95,545,PL,'a a4')+alien(195,555,'#7dff6a','a a5')+alien(285,565,P,'a a6')+
    g('bub',140,390,bubble(132,398,'IT\u2019S YOU!!',-6,30)));
  S.tl('.ufo',[[0,tr(160,-420,'rotate(30deg)')],[550,tr(-18,6,'rotate(-9deg)')],[720,tr(8,-4,'rotate(5deg)')],[900,'']],'ease-out');
  S.tl('.beam',[[0,'scaleY(0)',0],[850,'scaleY(0)',0],[1100,'scaleY(1)',1]]);
  S.tl('.band',[[0,tr(0,40),0],[850,tr(0,40),0],[1100,'',1]]);
  S.q('.a').forEach((e,i)=>S.tl(e,[[0,tr(0,260)],[250+i*90,tr(0,260)],[620+i*90,tr(0,-14)],[760+i*90,'']],'ease-out'));
  dur(S,'.sign',1100,0,240);
  S.tl('.faint',[[0,tr(0,260)],[500,tr(0,260)],[900,''],[2100,''],[2250,'rotate(9deg)'],[2420,'rotate(-12deg)'],[2900,tr(-34,46,'rotate(-96deg)')]]);
  pop(S,'.bub',2500,6);
  S.loop('.fl',['scale(1,1) skewX(0deg)','scale(.8,1.25) skewX(12deg)'],260,0,{stag:90});
  S.loop('.lamp',['scale(.7)','scale(1.25)'],500,0,{stag:130});
  S.after(1100,()=>{S.sfx('crowd')});S.after(1200,()=>S.every(1400,()=>S.glit(195,330,18,.7)));
  S.after(2900,()=>{S.sfx('hit');S.glit(100,520,50,.8)});
  S.twinkle();
},()=>({bg:'linear-gradient(#0d0b22,#2a1147 60%,#5a1760)',dot:'rgba(255,255,255,.12)',shadow:'#7dff6a'}));

/* 3. bloody valentine: dagger drops into a glitter heart, it beats and sprays glitter */
add('valentine',['ref_20'],S=>{
  const H0='M195 430C30 330 15 220 65 170C115 125 180 150 195 205C210 150 275 125 325 170C375 220 360 330 195 430Z';
  const id=S.uid('g');
  S.put(`<defs>${glitPat(id,P,[PL,WH,PD,'#ff5fae'])}</defs>`+rays(195,280,WH,.35,10)+
    g('heart',195,290,g('beat',195,290,stick(p(H0,`url(#${id})`,8))+p('M80 210Q95 175 130 175','none',11,WH)+p('M186 196l14 20l-9 8l16 22','none',6)))+
    g('knife',196,200,g('wob',196,215,stick(p('M178 90H214L210 190L196 226L182 190Z',SV,6)+rc(140,72,112,22,PD,6,11)+rc(178,6,36,68,K,6,14)+ci(196,4,20,P,6))+p('M196 98V190','none',4,WH)+p('M180 28h32M180 46h32','none',4,SV)))+
    [0,1,2,3,4,5,6,7].map(i=>g('drop',196,220,p(starD(196,220,9+i%3*4,4,4),i%2?WH:PL,2.5))).join('')+
    g('tag',300,330,p('M262 300Q290 320 300 350','none',4)+at(305,400,1,p('M-55 -45L0 -68L55 -45V55H-55Z',CR,5)+ci(0,-44,7,K,0)+p('M-34 0Q-20 -18 -6 -6Q0 -10 6 -6Q20 -18 34 0Q20 2 0 1Q-20 2 -34 0ZM-32 6Q0 8 32 6Q18 30 0 30Q-18 30 -32 6Z',P,3)+tx(0,48,'DECO ONLY',19),9))+
    [[30,110,15],[360,130,18],[40,420,12],[355,500,14],[90,520,10]].map(a=>tw(...a)).join(''));
  spin(S);
  S.tl('.heart',[[0,'scale(0) rotate(-40deg)'],[380,'scale(1.15) rotate(6deg)'],[520,'scale(1)']]);
  S.tl('.knife',[[0,tr(0,-560)],[900,tr(0,-560)],[1150,tr(0,18)],[1250,tr(0,-8)],[1330,'']],'ease-in');
  S.tl('.wob',[[0,''],[1150,''],[1260,'rotate(11deg)'],[1380,'rotate(-8deg)'],[1500,'rotate(5deg)'],[1620,'rotate(-2deg)'],[1700,'']]);
  shake(S,1150,14);
  S.loop('.beat',['scale(1)','scale(1.09)','scale(.99)','scale(1.05)','scale(1)','scale(1)'],950,1500,{alt:false});
  S.q('.drop').forEach((e,i)=>{const a=-Math.PI*(.1+i*.11),dx=Math.cos(a)*(120+i%3*30),dy=Math.sin(a)*(110+i%2*50);
    S.tl(e,[[0,'scale(0)',0],[1150,'scale(.3)',0],[1151,'scale(.6)',1],[1600+i*20,tr(dx,dy,'scale(1.4) rotate(120deg)'),1],[2100,tr(dx*1.1,dy+60,'scale(.9) rotate(200deg)'),0]],'ease-out')});
  S.tl('.tag',[[0,'rotate(-90deg)',0],[2000,'rotate(-90deg)',0],[2200,'rotate(16deg)',1],[2400,'rotate(-9deg)',1],[2600,'rotate(4deg)',1],[2750,'',1]]);
  S.after(1150,()=>{S.sfx('hit');S.glit(196,215,110,1.3)});S.after(1600,()=>S.every(950,()=>S.glit(196,215,22,.8)));
  S.twinkle();
},()=>({bg:'#ff8cc6',shadow:K,textBottom:28,areaTop:0,vh:640,center:true}));

/* 4. emo world: the Earth zooms in from far away, gets fringe, eyeliner, lip ring, nails, and winks */
add('emoworld',['ref_21'],S=>{
  const id=S.uid('c');let st='';for(let i=0;i<34;i++)st+=tw((i*137)%430-20,(i*89)%640-20,3+i%3*3,i%5?WH:PL,0);
  const eye=(x)=>el(x,292,30,26,WH,5)+ci(x+2,296,14,K,0)+ci(x+7,290,5,WH,0)+p(`M${x-36} 284Q${x} 252 ${x+32} 284L${x+52} 272L${x+36} 298`,'none',10)+p(`M${x-28} 314Q${x} 328 ${x+28} 312`,'none',5);
  const hand=(x,d)=>g(d>0?'h1':'h2',x,440,stick(el(x,430,34,30,'#2d6fd0',5)+[-24,-8,8,24].map((o,i)=>limb(`M${x+o} 425v-${36+(i%3)*5}`,'#2d6fd0',11)).join(''))+[-24,-8,8,24].map((o,i)=>el(x+o,390-(i%3)*5,6,11,K,3)).join('')+p(`M${x-28} 440h56`,'none',12)+[-18,0,18].map(o=>ci(x+o,440,4,SV,0)).join(''));
  S.put(st+g('cam',195,330,`<defs><clipPath id="${id}"><circle cx="195" cy="330" r="160"/></clipPath></defs>`+stick(ci(195,330,160,'#2d6fd0',7))+`<g clip-path="url(#${id})">`+g('land',195,330,[-320,0,320].map(o=>p(`M${60+o} 220q50 -40 90 -5q-5 30 25 45q-10 40 -55 30q-20 40 -45 5q-35 -15 -15 -75zM${240+o} 390q45 -30 85 5q10 45 -30 55q-10 45 -40 20q-35 -40 -15 -80zM${200+o} 190q30 -15 50 10q-20 30 -50 -10zM${140+o} 420q40 -20 75 5q-5 40 -40 50q-35 -15 -35 -55z`,'#57c84d',4)).join(''))+`</g>`+
    g('open',130,292,eye(130))+g('open2',260,292,eye(260))+g('wink',260,292,p('M228 290Q262 318 292 286M290 288l18 -12M262 304l4 16','none',10))+
    p('M150 392Q195 425 244 386','none',9)+g('ring',222,412,ci(222,410,13,'none',9,K)+ci(222,410,13,'none',4,SV))+
    g('fringe',150,170,stick(p('M32 320Q20 160 170 145Q300 135 355 250Q290 215 250 225Q275 260 262 305Q215 240 170 235Q180 275 150 330Q130 275 105 265Q100 330 62 385Q62 340 70 300Q48 325 32 320Z',K,6))+p('M80 230Q150 160 260 180','none',13,P)+p('M62 270Q70 240 92 220','none',7,P)))+hand(52,1)+hand(338,-1));
  S.tl('.cam',[[0,'scale(.03) rotate(-200deg)'],[800,'scale(1.08) rotate(6deg)'],[950,'scale(1)']],'ease-in');
  S.tl('.land',[[0,tr(-320,0)],[950,tr(0,0)]],'ease-out');
  S.tl('.fringe',[[0,tr(0,-500),0],[1000,tr(0,-500),0],[1250,tr(0,14),1],[1380,'',1]],'ease-in');
  pop(S,'.ring',1500,30);
  dur(S,'.h1',1700,-120,160);dur(S,'.h2',1850,120,160);
  S.tl('.open2',[[0,'',1],[2450,'',1],[2451,'',0]]);S.tl('.wink',[[0,'scale(1)',0],[2450,'scale(1)',0],[2451,'scale(1.5)',1],[2650,'scale(1)',1]]);
  shake(S,1250,8);
  S.loop('.fringe',['rotate(0deg)','rotate(2.5deg)'],1100,1500);S.loop('.h1',['rotate(-7deg)','rotate(9deg)'],700,2200);S.loop('.h2',['rotate(7deg)','rotate(-9deg)'],700,2200);
  S.after(1250,()=>S.sfx('riff'));S.after(2460,()=>{S.sfx('pop');S.glit(290,280,60,1)});
  S.twinkle();
},()=>({bg:'radial-gradient(circle at 50% 65%,#3a1250,#0b0910 70%)',dot:'rgba(255,255,255,.08)',shadow:P}));

/* 5. "Weird!" record: shop crates, the title gets crossed out, HER is sprayed, the vinyl jumps out */
add('weirdrecord',['ref_22'],S=>{
  let shop='';[40,480].forEach(y=>{for(let i=0;i<9;i++)shop+=rc(-20+i*50,y-10-(i*37)%40,44,120,[P,SV,CR,GR,PD][i%5],4,4);shop+=rc(-60,y+50,510,80,'#7a5236',6,6)+p(`M-60 ${y+90}H450`,'none',4)});
  const spray=(d,cls,w=18,c=P)=>`<path class="${cls}" d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  S.put(shop+g('disc',195,330,g('rot',195,330,stick(ci(195,330,128,K,6))+ci(195,330,105,'none',3,GR)+ci(195,330,82,'none',3,GR)+ci(195,330,48,P,4)+tx(195,318,'HER',26,WH)+p(starD(195,350,13),WH,0)+ci(195,330,5,K,0)+p('M110 270Q140 225 190 215','none',7,SV)))+
    g('sleeve',195,330,stick(rc(55,190,280,280,CR,7,6))+rc(70,205,250,250,SV,4)+p('M70 455L190 290L320 455Z',K,0)+ci(250,400,26,P,4)+g('title',195,275,tx(195,300,'WEIRD!',84,K)))+
    g('cross1',195,275,p('M80 250L310 292','none',20,K)+p('M80 250L310 292','none',11,P))+g('cross2',195,275,p('M310 245L80 296','none',20,K)+p('M310 245L80 296','none',11,P))+
    g('her',195,390,tx(195,420,'HER',122,P,'Permanent Marker',`stroke="${WH}" stroke-width="12" paint-order="stroke"`)+p('M120 418v30M245 420v44M285 414v20','none',8,P))+
    g('can',300,300,stick(rc(278,268,62,120,SV,6,12)+rc(294,246,30,24,K,5,4))+rc(278,305,62,40,P,4)+el(352,330,34,24,SK,5)+limb('M372 340Q420 370 460 440',SK,30)+[0,1,2,3,4,5].map(i=>ci(268-i*9,252-(i%3)*11+i*2,6-i*.5,P,0)).join(''))+
    [[30,150,14],[360,170,11],[30,400,12],[365,420,16]].map(a=>tw(...a)).join(''));
  dur(S,'.sleeve',0,-430,0,380,'rotate(-25deg)');S.tl('.disc',[[0,tr(-430,0),0],[380,tr(0,0),1],[2300,tr(0,0),1],[2650,tr(0,-190,'scale(1.12)'),1],[2850,tr(0,-150,'scale(.92)'),1],[3000,tr(0,-165),1]]);
  S.tl('.can',[[0,tr(200,100)],[550,tr(200,100)],[800,tr(20,-10)],[950,tr(-190,6,'rotate(-6deg)')],[1100,tr(10,-10)],[1250,tr(-190,30,'rotate(8deg)')],[1500,tr(-150,120,'rotate(-14deg)')],[1800,tr(30,130,'rotate(10deg)')],[2150,tr(20,110)],[2500,tr(240,140)]]);
  S.tl('.cross1',[[0,'scaleX(0)',0],[849,'scaleX(0)',0],[1000,'scaleX(1)',1]],'linear');S.tl('.cross2',[[0,'scaleX(0)',0],[1149,'scaleX(0)',0],[1300,'scaleX(1)',1]],'linear');
  S.tl('.her',[[0,'scale(.4) rotate(-12deg)',0],[1550,'scale(.4) rotate(-12deg)',0],[1850,'scale(1.15) rotate(-8deg)',1],[2050,'rotate(-8deg)',1]]);
  S.loop('.rot',['rotate(0deg)','rotate(360deg)'],1800,3000,{alt:false,ease:'linear'});
  S.after(900,()=>S.sfx('pop'));S.after(1600,()=>S.sfx('hit'));S.after(2650,()=>{S.sfx('riff');S.glit(195,170,100,1.3)});
  S.twinkle();
},()=>({bg:'#2b2730',dot:'rgba(255,255,255,.1)',shadow:P,vh:580}));

/* 6. strawberry lipstick: mirror gets kissed all over, a lipstick rocket flies through */
add('kisses',['ref_23'],S=>{
  const lips=(c)=>p('M-52 0Q-34 -34 -12 -28Q-4 -26 0 -19Q4 -26 12 -28Q34 -34 52 0Q28 -8 0 -5Q-28 -8 -52 0Z',c,3,PD)+p('M-50 6Q-25 10 0 6Q25 10 50 6Q32 40 0 40Q-32 40 -50 6Z',c,3,PD)+p('M-20 -18l-3 10M20 -18l3 10M-18 16l-4 14M0 14v18M18 16l4 14','none',2.5,WH);
  const K1=[[92,110,1,-22,P],[300,170,.85,24,'#e3124f'],[190,265,1.35,-8,'#e3124f'],[70,330,.8,35,P],[318,350,1,-30,P],[120,455,.95,14,'#e3124f'],[285,490,1.15,-14,P],[195,80,.7,9,P],[190,545,.8,-28,'#e3124f']];
  S.put(g('mirror',195,300,stick(el(195,300,188,292,'#dfe8f4',12,K))+el(195,300,188,292,'none',12,SV)+el(195,300,168,272,'none',3)+p('M70 190L150 90M80 240L200 92M240 510L330 390','none',13,WH))+
    K1.map((k,i)=>g('k',k[0],k[1],at(k[0],k[1],k[2],lips(k[4]),k[3]))).join('')+
    g('rocket',195,300,at(195,300,1,g('fire',0,70,p('M-26 66Q-34 130 0 165Q34 130 26 66Z',Y,5)+p('M-12 68Q-14 105 0 122Q14 105 12 68Z',P,0))+stick(p('M-30 -40Q-30 -90 30 -112V-40Z','#e3124f',5)+rc(-30,-42,60,30,SV,5)+rc(-40,-14,80,82,K,6,8)+p('M-40 40L-68 80H-40ZM40 40L68 80H40Z',P,5))+p(starD(0,27,20),P,0),55))+
    g('wo',300,70,bubble(290,72,'WORTH IT',8,32,Y))+[[40,60,13],[355,90,15],[30,520,16],[360,540,11]].map(a=>tw(...a)).join(''));
  S.tl('.mirror',[[0,'rotate(8deg) scale(.6)',0],[280,'',1]]);
  const T0=[350,620,880,1130,1360,1580,1780,2900,3100];
  S.q('.k').forEach((e,i)=>{S.tl(e,[[0,'scale(3.4) rotate(20deg)',0],[T0[i],'scale(3.4) rotate(20deg)',0],[T0[i]+130,'scale(.85,.9)',1],[T0[i]+230,'scale(1)',1]],'ease-in');S.after(T0[i]+130,()=>S.sfx('pop'))});
  S.tl('.rocket',[[0,tr(-380,330),0],[1900,tr(-380,330),1],[2300,tr(-40,35,'rotate(-6deg)'),1],[2700,tr(380,-330),1]],'linear');
  S.loop('.fire',['scale(1,1)','scale(.8,1.35)'],150);
  pop(S,'.wo',2650,12);
  S.after(2100,()=>{S.sfx('riff');S.glit(195,300,90,1.3)});S.after(2650,()=>S.glit(290,70,50,.9));
  S.loop('.wo',['rotate(-3deg)','rotate(4deg)'],800,3100);
  S.twinkle();
},()=>({bg:'#1a0a12',dot:'rgba(255,31,143,.35)',shadow:'#e3124f',textBottom:24,areaTop:14,vh:740}));

/* 7. the funeral: coffin lid flies off, skeleton dances, mourners throw their hats */
add('funeral',['ref_24'],S=>{
  const mourner=(x,y,k,i)=>at(x,y,k,p('M-38 90Q-38 10 0 10Q38 10 38 90Z',K,0)+g('hd',0,20,ci(0,-10,27,'#3d3846',5)+g('hat',0,-40,rc(-36,-40,72,10,K,3,5)+rc(-22,-72,44,34,K,3,6)+rc(-22,-50,44,8,P,0))));
  let beams='';[[30,P],[120,'#35d8ff'],[270,Y],[360,P]].forEach(([x,c],i)=>beams+=g('beam',x,-20,p(`M${x-6} -20L${x-60} 560H${x+60}L${x+6} -20Z`,c,0,K,'opacity=".3"')));
  S.put(g('party',195,0,beams)+ci(320,70,38,CR,5)+p('M-40 450Q100 405 200 445T430 430V640H-40Z','#241a33',5)+
    [[30,420],[330,405],[370,450]].map(([x,y])=>p(`M${x-24} ${y+50}V${y}Q${x} ${y-34} ${x+24} ${y}V${y+50}Z`,GR,5)+p(`M${x} ${y-6}v28M${x-10} ${y+4}h20`,'none',5)).join('')+
    g('ball',195,0,p('M195 -300V60','none',4,SV)+ci(195,95,36,SV,5)+p('M162 85H228M162 105H228M183 61Q170 95 183 129M207 61Q220 95 207 129','none',2.5)+ci(182,82,6,WH,0))+
    g('skel',195,480,g('dance',195,480,pic('skeleton',195,482,270,330)))+
    g('box',195,500,stick(p('M80 470H310L285 545H105Z','#5a3420',7))+p('M95 490H297M110 525H280','none',4)+[130,195,260].map(x=>rc(x-16,500,32,13,SV,4,4)).join(''))+
    g('lid',195,455,stick(p('M75 455L130 435H265L315 455L305 475H85Z','#7a4a2c',7))+p('M195 440v26M178 450h34','none',7,SV))+
    mourner(45,555,1,0)+mourner(115,585,1.05,1)+mourner(275,585,1.05,2)+mourner(348,555,1,3));
  S.tl('.skel',[[0,tr(0,200,'scale(.5)'),0],[950,tr(0,200,'scale(.5)'),0],[951,tr(0,100,'scale(.7)'),1],[1300,tr(0,-40,'scale(1.08)'),1],[1500,'',1]]);
  S.tl('.lid',[[0,''],[650,''],[720,'rotate(-4deg)'],[800,'rotate(4deg)'],[950,''],[1400,tr(-330,-430,'rotate(-500deg)')]],'ease-in');
  shake(S,950,14);
  S.loop('.dance',['rotate(-9deg) translate(-14px,0px)','rotate(0deg) translate(0px,-26px)','rotate(9deg) translate(14px,0px)'],430,1500);
  S.tl('.party',[[0,'',0],[1400,'',0],[1900,'',1]]);S.loop('.beam',['rotate(-18deg)','rotate(18deg)'],900,1400,{stag:220});
  S.tl('.ball',[[0,tr(0,-260)],[1400,tr(0,-260)],[2000,'']],'ease-out');
  S.loop('.hd',['translate(0px,9px) rotate(9deg)','translate(0px,9px) rotate(9deg)'],500);
  S.q('.hat').forEach((e,i)=>S.tl(e,[[0,''],[2200+i*110,''],[2700+i*110,tr((i<2?1:-1)*(20+i*14),-190-(i%2)*70,`rotate(${i%2?-300:300}deg)`)],[3300+i*110,tr((i<2?1:-1)*(40+i*20),-110,`rotate(${i%2?-420:420}deg)`)]],'ease-out'));
  S.q('.hd').forEach((e,i)=>S.tl(e,[[0,tr(0,9,'rotate(9deg)')],[2100+i*110,tr(0,9,'rotate(9deg)')],[2300+i*110,tr(0,-18,'rotate(-12deg)')]]));
  figures(S);
  S.after(950,()=>S.sfx('hit'));S.after(1400,()=>S.sfx('riff'));S.after(2300,()=>{S.sfx('crowd');S.glit(195,200,110,1.4)});
  S.twinkle();
},()=>({bg:'linear-gradient(#141021,#3b2352 70%)',shadow:P,vh:620}));

/* 8. your microphone: lowered on a velvet cushion like a crown jewel, the crowd sits down in a wave */
add('micthrone',['ref_25'],S=>{
  let cr='';for(let r=0;r<3;r++)for(let i=0;i<7-r%2;i++){const x=(r%2?48:18)+i*60,y=470+r*52;cr+=g('pers',x,y+40,g('p'+i,x,y,stick(p(`M${x-24} ${y+120}V${y+28}Q${x} ${y+6} ${x+24} ${y+28}V${y+120}Z`,[K,PD,'#3a3440'][r],4)+ci(x,y,21,[SK,SK2,SK3,SK][(i+r)%4],4))+p(`M${x-22} ${y-4}Q${x} ${y-42} ${x+22} ${y-4}Q${x} ${y-18} ${x-22} ${y-4}`,[P,K,Y,SV,K][(i*2+r)%5],4)))}
  const col=x=>rc(x-22,-200,44,640,SV,5)+p(`M${x-8} -200V440M${x+8} -200V440`,'none',3,GR)+rc(x-32,420,64,24,WH,5);
  S.put(rays(195,240,Y,.14,12)+col(16)+col(374)+
    g('lower',195,250,p('M90 330L78 -400M300 330L312 -400','none',9,K)+p('M90 330L78 -400M300 330L312 -400','none',4,Y)+
      stick(p('M70 340Q90 315 195 322Q300 315 320 340Q340 372 300 380Q195 395 90 380Q50 372 70 340Z',P,7))+[[72,372],[318,372]].map(([x,y])=>ci(x,y,11,Y,4)+p(`M${x} ${y+10}l-9 30M${x} ${y+10}v32M${x} ${y+10}l9 30`,'none',4,Y)).join('')+
      g('mic',195,330,`<g transform="rotate(24 195 250)">`+stick(p('M163 222H227L212 345H178Z',K,6)+ci(195,160,66,SV,8)+rc(152,205,86,24,P,6,8))+p('M145 130H245M131 160H259M143 190H247M170 100V218M195 94V222M220 100V218','none',3.5,GR)+ci(170,130,12,WH,0)+rc(185,255,20,44,Y,4,8)+p('M195 345q0 30 -30 30','none',9)+`</g>`)+
      g('crn',195,70,p('M165 92L158 45L180 66L195 30L210 66L232 45L225 92Z',Y,5)+ci(195,30,7,P,3)))+
    cr+g('sit',195,425,bubble(195,428,'SIT.',0,40,WH))+[[60,90,14],[335,120,18],[60,300,11],[335,290,12]].map(a=>tw(...a)).join(''));
  spin(S,50000);
  S.tl('.lower',[[0,tr(0,-520)],[1700,'']],'cubic-bezier(.3,.6,.4,1)');
  S.loop('.mic',['rotate(-2deg)','rotate(2deg)'],1300,1700);
  for(let i=0;i<7;i++)S.tl('.p'+i,[[0,''],[1900+i*120,''],[1990+i*120,tr(0,-16)],[2180+i*120,tr(0,66,'scale(1.08,.85)')],[2300+i*120,tr(0,54)]]);
  pop(S,'.crn',1800);pop(S,'.sit',2800,4);
  [0,500,1000].forEach(t=>S.after(t+100,()=>S.sfx('pop')));S.after(1700,()=>{S.sfx('riff');S.glit(195,170,100,1.2)});S.after(2500,()=>S.sfx('hit'));
  S.twinkle();
},()=>({bg:'linear-gradient(#2a0f4a,#5b2a86 75%,#2a0f4a)',dot:'rgba(255,216,74,.22)',shadow:Y,vh:620}));

/* 9. take a number: the washing line runs past over Berlin roofs, the ticket machine prints 48213 */
add('waesche',['ref_26'],S=>{
  let roofs='';[[-20,400,90],[60,440,80],[135,385,75],[205,430,95],[295,395,70],[360,445,70]].forEach(([x,y,w],i)=>{roofs+=rc(x,y,w,300,i%2?'#3a2240':K,4);for(let k=0;k<6;k++)roofs+=rc(x+12+(k%3)*(w-30)/2.5,y+18+Math.floor(k/3)*36,12,18,(k+i)%3?Y:'#6d6b75',0)});
  const peg=x=>rc(x-6,-14,12,28,Y,3,3);
  const bra=(x,c,pat)=>g('item',x,0,stick(p(`M${x-52} 24Q${x-55} 82 ${x-26} 80Q${x-2} 80 ${x-3} 40ZM${x+3} 40Q${x+2} 80 ${x+26} 80Q${x+55} 82 ${x+52} 24Z`,c,5))+p(`M${x-52} 24L${x-42} 0M${x+52} 24L${x+42} 0M${x-3} 40H${x+3}`,'none',6)+(pat?[[-38,45],[-20,60],[-28,70],[20,55],[36,45],[30,70]].map(([a,b])=>tw(x+a,b,7,WH,0)).join(''):p(`M${x-52} 30q8 12 16 2q8 14 16 2q8 12 14 0M${x+6} 34q8 12 14 2q8 12 16 0q8 10 14 -4`,'none',3,WH))+peg(x-42)+peg(x+42));
  const harness=x=>g('item',x,0,stick(p(`M${x-30} 0L${x+24} 118M${x+30} 0L${x-24} 118M${x-40} 66H${x+40}M${x-32} 118H${x+32}`,'none',13))+ci(x,60,15,'none',8,K)+ci(x,60,15,'none',4,SV)+[[-40,66],[40,66],[-32,118],[32,118]].map(([a,b])=>ci(x+a,b,5,SV,2)).join('')+peg(x-30)+peg(x+30));
  const stocking=x=>g('item',x,0,stick(p(`M${x-18} 4H${x+18}L${x+10} 100Q${x+44} 118 ${x+34} 134Q${x} 140 ${x-10} 118Z`,'#57344a',5))+p(`M${x-14} 30L${x+12} 60M${x+14} 30L${x-12} 60M${x-12} 62L${x+8} 92M${x+11} 62L${x-10} 92`,'none',2.5,SV)+rc(x-20,2,40,16,P,4)+peg(x));
  S.put(g('tower',310,500,p('M310 500L303 170H317Z',SV,4)+ci(310,175,26,SV,5)+p('M286 175H334','none',6,P)+p('M310 150V60','none',5))+roofs+
    g('line',195,190,p('M-700 180Q195 235 1100 180','none',5)+at(0,200,1,bra(75,P,0))+at(0,212,1,harness(195))+at(0,204,1,bra(315,SV,1))+at(0,195,1,stocking(420))+at(0,190,1,stocking(-40)))+
    g('mach',300,560,stick(rc(240,430,120,200,'#e3124f',7,16))+rc(256,448,88,44,WH,4,6)+tx(300,480,'PULL',28)+rc(262,510,76,14,K,0,4)+
      g('tick',300,516,p('M255 516H345V640L333 630L322 642L311 630L300 642L289 630L277 642L266 630L255 640Z',CR,4)+tx(300,558,'No.',22)+tx(300,610,'48213',40,P)))+
    [0,1,2,3,4].map(i=>g('q',40,600,at(200-i*48,575-i*6,1-i*.07,p('M-30 90Q-30 22 0 22Q30 22 30 90Z',SV,4)+ci(0,0,24,[SK,SK2,SK3,SK,SK2][i],4)+p(['M-20 -14l-6 -22l16 12l8 -20l8 20l16 -10l-6 22','M-26 0q-8 -40 26 -38q34 -2 26 38','M-18 -18a12 12 0 1 1 0 -2M18 -18a12 12 0 1 1 0 -2','M-24 -10h48v-10h-48z','M-10 -20q10 -40 30 -20'][i],K,7)))).join(''));
  S.tl('.line',[[0,tr(720,0)],[900,tr(-40,0)],[1150,'']],'ease-out');
  S.loop('.item',['rotate(-8deg)','rotate(8deg)'],850,900,{stag:140});
  dur(S,'.mach',900,200,0);
  S.tl('.tick',[[0,'scaleY(0)'],[1500,'scaleY(0)'],[1650,'scaleY(.25)'],[1800,'scaleY(.25)'],[1950,'scaleY(.55)'],[2100,'scaleY(.55)'],[2250,'scaleY(.8)'],[2400,'scaleY(.8)'],[2550,'scaleY(1.05)'],[2650,'scaleY(1)']]);
  S.q('.q').forEach((e,i)=>S.tl(e,[[0,tr(-440,0)],[1700+i*170,tr(-440,0)],[2100+i*170,tr(8,-12)],[2250+i*170,'']],'ease-out'));
  [1500,1800,2100,2400].forEach(t=>S.after(t,()=>S.sfx('pop')));S.after(2650,()=>{S.sfx('crowd');S.glit(300,520,70,1)});
},()=>({bg:'linear-gradient(#ffb0d8,#ff5fae 70%,#b8105f)',dot:'rgba(255,255,255,.35)',shadow:K,vh:640}));

/* 10. Opernring blues cancelled: the horse dances in front of the opera, the statues too */
add('opernring',['ref_27'],S=>{
  const statue=(x,y)=>g('st',x,y+30,p(`M${x-13} ${y+30}L${x-7} ${y-8}H${x+7}L${x+13} ${y+30}Z`,SV,4)+ci(x,y-18,10,SV,4)+p(`M${x-6} ${y-4}L${x-24} ${y-30}M${x+6} ${y-4}L${x+22} ${y+6}`,'none',9)+p(`M${x-6} ${y-4}L${x-24} ${y-30}M${x+6} ${y-4}L${x+22} ${y+6}`,'none',4,SV));
  let arches='';for(let i=0;i<5;i++){const x=45+i*75;arches+=p(`M${x-26} 345V280Q${x} 245 ${x+26} 280V345Z`,K,5)+p(`M${x-14} 345V290Q${x} 270 ${x+14} 290V345Z`,Y,0)+p(`M${x-26} 455V400Q${x} 368 ${x+26} 400V455Z`,PD,5)}
  S.put(g('sun',60,110,p(starD(60,110,62,44,16),WH,4)+p('M38 100q8 -10 16 0M68 100q8 -10 16 0M40 122q20 20 42 0','none',5))+
    g('house',195,460,p('M40 225Q195 130 350 225Z','#7fa89a',6)+rc(5,225,380,240,CR,7)+rc(-10,215,410,20,WH,5)+rc(-10,352,410,18,WH,5)+arches+statue(30,184)+statue(118,150)+statue(195,132)+statue(272,150)+statue(360,184))+
    rc(-60,455,510,220,GR,6)+p('M-60 500H450M-60 560H450','none',5,SV)+
    g('cloud',300,110,p('M255 135q-30 -5 -12 -30q0 -30 32 -24q18 -28 45 -5q34 -4 30 24q26 24 -8 35z','#5b6b9a',5)+tx(300,123,'BLUES',30,WH))+
    g('horse',195,590,g('hop',195,590,g('sway',195,590,pic('horse',195,595,280,330))))+
    g('stamp',290,115,`<g transform="rotate(-14 280 115)">`+rc(172,90,216,52,'none',0)+`<rect x="180" y="90" width="200" height="52" fill="${WH}" stroke="#e3124f" stroke-width="8"/>`+tx(280,130,'CANCELLED',38,'#e3124f')+`</g>`)+
    ['\u266a','\u266b','\u266a','\u266b'].map((n,i)=>g('note',[40,350,70,330][i],[430,400,330,300][i],tx([40,350,70,330][i],[430,400,330,300][i],n,54,i%2?P:K,'Anton',`stroke="#fff" stroke-width="7" paint-order="stroke"`))).join(''));
  S.tl('.horse',[[0,tr(-420,0)],[800,tr(20,0)],[950,'']],'ease-out');
  S.loop('.hop',['translate(0px,0px)','translate(0px,-34px)'],330,0,{ease:'ease-out'});
  S.loop('.sway',['rotate(-8deg)','rotate(8deg)'],660,900);
  S.tl('.cloud',[[0,''],[1600,''],[1800,'scale(1.05,.9)'],[2300,tr(160,-60,'scale(.5) rotate(20deg)')]],'ease-in');
  S.tl('.stamp',[[0,'scale(4)',0],[1500,'scale(4)',0],[1700,'scale(.9)',1],[1850,'scale(1)',1]],'ease-in');
  S.tl('.sun',[[0,tr(0,200)],[1900,tr(0,200)],[2400,'']],'ease-out');
  S.q('.st').forEach((e,i)=>S.loop(e,['rotate(-20deg) translate(0px,0px)','rotate(20deg) translate(0px,-12px)'],330,2000+i*90));
  S.q('.note').forEach((e,i)=>S.loop(e,[{transform:'translate(0px,20px) rotate(-15deg)',opacity:0},{transform:'translate(0px,-30px) rotate(12deg)',opacity:1},{transform:'translate(0px,-90px) rotate(-12deg)',opacity:0}],1400,2100+i*350,{alt:false,ease:'linear'}));
  figures(S);shake(S,1700,10);
  S.after(1700,()=>S.sfx('hit'));S.after(2100,()=>{S.sfx('riff');S.glit(195,180,80,1.3)});
},()=>({bg:'linear-gradient(#ffd84a,#ffb0d8 75%)',dot:'rgba(255,255,255,.4)',shadow:P,vh:610}));

/* 11. hypnotized: spinning spiral, serious man pops into a chicken */
add('chickenman',['ref_28'],S=>{
  let d='M195 300';for(let i=1;i<420;i++){const a=i*.14,r=i*1.05;d+='L'+(195+Math.cos(a)*r).toFixed(0)+' '+(300+Math.sin(a)*r).toFixed(0)}
  S.put(g('spiral',195,300,p(d,'none',20,P))+g('man',195,590,g('stiff',195,590,pic('suitman',195,595,280,440)))+
    g('chick',195,590,g('peck',215,590,pic('chicken',195,595,290,380)))+
    g('poof',195,370,[[195,370,110],[110,330,62],[280,340,66],[130,460,70],[265,465,64],[195,250,66]].map(c=>ci(c[0],c[1],c[2],WH,6)).join('')+ci(195,370,100,WH,0)+tx(195,395,'POOF!',80,P,'Permanent Marker'))+
    [0,1,2,3,4,5,6,7].map(i=>g('fe',195,380,p('M195 355q22 22 0 56q-22 -34 0 -56zM195 362v60',WH,3.5))).join('')+
    g('bok',300,190,bubble(295,195,'BOK?',10,44,Y)));
  S.loop('.spiral',['rotate(0deg)','rotate(-360deg)'],2600,0,{alt:false,ease:'linear'});
  S.tl('.man',[[0,'scale(.2)',0],[600,'scale(1.05)',1],[750,'',1],[1900,'',1],[1901,'',0]]);
  S.tl('.stiff',[[0,''],[1000,''],[1200,'rotate(-2deg)'],[1400,'rotate(3deg)'],[1550,'rotate(-5deg)'],[1700,'rotate(6deg)'],[1850,'scale(1.15,.8)']]);
  S.tl('.poof',[[0,'scale(0)',0],[1780,'scale(0)',0],[1920,'scale(1.15)',1],[2100,'scale(1.05)',1],[2450,'scale(1.6)',0]]);
  S.tl('.chick',[[0,'scale(0)',0],[1900,'scale(.6)',0],[1901,'scale(.6)',1],[2250,'scale(1.1,.95)',1],[2400,'',1]]);
  S.loop('.peck',['rotate(0deg)','rotate(0deg)','rotate(13deg)','rotate(0deg)','rotate(13deg)','rotate(0deg)','rotate(0deg)'],1700,3000,{alt:false});
  S.q('.fe').forEach((e,i)=>{const a=i*Math.PI/4+.3,x=Math.cos(a)*165,y=Math.sin(a)*170;S.tl(e,[[0,'scale(0)',0],[1900,'scale(.5)',0],[1901,'scale(.8)',1],[2400,tr(x,y,`rotate(${i*80}deg)`),1],[4200,tr(x*1.05,y+200,`rotate(${i*80+200}deg)`),0]])});
  pop(S,'.bok',2700,10);
  figures(S);shake(S,1900,14);
  [700,1100,1500].forEach(t=>S.after(t,()=>S.sfx('pop')));S.after(1850,()=>{S.sfx('hit');S.glit(195,370,100,1.3)});
},()=>({bg:K,dot:'rgba(255,255,255,.1)',shadow:P,vh:600}));

/* 12. own dirt: he slides on his belly from the back of the earth stage and shows his bucket */
add('owndirt',['ref_29'],S=>{
  let clods='';for(let i=0;i<46;i++){const x=(i*83)%440-25,y=300+(i*47)%330;clods+=el(x,y,4+i%5*3,3+i%4*2,i%3?'#2c1a10':'#6b4329',0)}
  S.put(p('M-60 280Q195 245 450 280V700H-60Z','#4a2d1b',6)+clods+
    g('spot',195,-100,p('M160 -100L20 500Q195 580 370 500L230 -100Z',CR,0,K,'opacity=".18"'))+
    g('skid',195,480,p('M175 300Q150 400 70 520H320Q240 400 215 300Z','#2c1a10',0,K,'opacity=".8"'))+
    g('ham',195,480,g('breathe',195,480,pic('hamlet',195,480,375,300)))+
    [0,1,2,3,4,5,6,7,8,9,10,11].map(i=>g('clod',195,470,p(starD(195,470,12+i%3*6,7+i%3*3,6),i%2?'#4a2d1b':'#2c1a10',3.5))).join('')+
    g('bucket',195,600,stick(p('M120 455H270L252 590H138Z',SV,7))+el(195,455,75,17,'#4a2d1b',6)+p('M160 448q18 -26 35 -4q22 -20 36 4','#4a2d1b',5)+p('M122 462Q195 400 268 462','none',6)+rc(132,492,126,66,WH,4,5)+tx(195,520,'MY OWN',26)+tx(195,550,'DIRT',31,P))+
    g('sp',195,475,tw(120,470,15)+tw(285,455,19)+tw(255,575,11)));
  S.tl('.ham',[[0,tr(0,-190,'scale(.15)'),0],[200,tr(0,-190,'scale(.15)'),1],[1100,tr(0,30,'scale(1.15) rotate(4deg)'),1],[1300,tr(0,-8,'rotate(-2deg)'),1],[1450,'',1]],'cubic-bezier(.5,0,.8,.6)');
  S.tl('.skid',[[0,'scaleY(0)',0],[250,'scaleY(0)',0],[1100,'scaleY(1)',1]],'ease-in');
  S.loop('.breathe',['scale(1,1)','scale(1.02,.98)'],800,1500);
  S.q('.clod').forEach((e,i)=>{const dx=(i%2?1:-1)*(50+(i*29)%160),dy=-60-(i*41)%190;S.tl(e,[[0,'scale(0)',0],[1050+i%4*40,'scale(.4)',0],[1051+i%4*40,'scale(.6)',1],[1500,tr(dx,dy,`rotate(${i*60}deg) scale(1.2)`),1],[2100,tr(dx*1.4,dy+240,`rotate(${i*120}deg)`),0]],'ease-out')});
  S.tl('.ham',[[0,''],[2150,''],[2400,tr(0,-95,'scale(.82) rotate(-3deg)')]],'ease-out');
  S.q('.ham')[0].getAnimations().slice(-1).forEach(a=>a.effect.composite='add');
  S.tl('.bucket',[[0,tr(0,320)],[2150,tr(0,320)],[2450,tr(0,-30,'rotate(-6deg)')],[2650,tr(0,8,'rotate(3deg)')],[2800,'']],'ease-out');
  show(S,'.sp',2800);
  figures(S);shake(S,1100,15);
  S.after(1100,()=>S.sfx('hit'));S.after(2450,()=>{S.sfx('crowd');S.glit(195,455,80,1.1)});
  S.twinkle();
},()=>({bg:'linear-gradient(#08070a,#241a22 45%,#08070a)',dot:'rgba(255,255,255,.07)',shadow:'#7a4a2c',vh:610}));

/* 13. keep the horse: the king hands the reins back, the horse is deeply offended */
add('horseback',['ref_30'],S=>{
  const flag=(x,c,h)=>limb(`M${x} 470V${h}`,'#7a4a2c',7)+g('flag',x,h+20,p(`M${x} ${h}q35 -14 70 4l-16 22l18 22q-36 -18 -72 -4z`,c,5));
  let arrows='';[[20,500,20],[150,560,-25],[255,520,14],[370,545,30],[120,475,-10]].forEach(([x,y,r])=>arrows+=at(x,y,1,p('M0 0V-55','none',5)+p('M0 -55l-9 -13l9 5l9 -5zM0 -40l-9 -13l9 5l9 -5z',P,3),r));
  S.put(ci(195,330,150,'#ff5a3c',6)+[250,285,320,355].map((y,i)=>rc(30,y+i*4,330,8+i*3,'#ffb04a',0)).join('')+flag(40,PD,190)+flag(300,K,240)+
    p('M-60 455Q60 420 190 450T450 440V700H-60Z','#3a2440',6)+arrows+
    g('horse',100,585,g('nose',120,585,pic('sulkhorse',104,590,215,310)))+
    g('king',290,585,g('bow',290,585,pic('king',292,590,200,320)))+
    g('hmph',110,235,bubble(105,240,'HMPH.',-9,36))+
    g('her',290,215,ci(248,262,7,WH,3)+ci(262,245,11,WH,3)+el(295,205,72,44,WH,5)+tx(280,222,'HER',42,P)+heart(340,205,1)));
  dur(S,'.horse',0,-280,0,500);dur(S,'.king',350,280,0,500);
  S.tl('.bow',[[0,''],[1000,''],[1300,'rotate(-13deg)'],[1650,'rotate(-13deg)'],[1900,'']]);
  S.tl('.nose',[[0,''],[1650,''],[1850,'rotate(-12deg) translate(-14px,-22px) scale(1.04)'],[1950,'rotate(-9deg) translate(-12px,-18px)']]);
  pop(S,'.hmph',1900,10);pop(S,'.her',2550,6);
  S.loop('.flag',['skewY(-7deg) scale(1,1)','skewY(8deg) scale(.88,1)'],520,0,{stag:130});
  S.loop('.her',['translate(0px,0px)','translate(0px,-12px)'],850,3000);
  figures(S);shake(S,1900,7);
  S.after(1900,()=>S.sfx('hit'));S.after(2550,()=>{S.sfx('pop');S.glit(290,205,70,1)});
},()=>({bg:'linear-gradient(#2b0f3f,#c2305a 55%,#ff9a4a)',shadow:K,vh:600}));

/* 14. have it all: curtains open on a game show, the golden arrow swings round and points out of the screen at her */
add('haveitall',['ref_31'],S=>{
  const curt=(x,cls)=>{let s=rc(x,-300,200,960,'#c0134f',6);for(let i=1;i<5;i++)s+=p(`M${x+i*40} -300Q${x+i*40-14} 200 ${x+i*40} 660`,'none',9,'#7d0a33');return g(cls,x+100,300,s)};
  let bulbs='';for(let i=0;i<9;i++)bulbs+=g('bl',75+i*30,28,ci(75+i*30,28,8,Y,3))+g('bl',75+i*30,142,ci(75+i*30,142,8,Y,3));
  S.put(rays(195,330,Y,.2,16)+g('floor',195,540,el(195,540,190,55,SV,6)+el(195,540,120,34,WH,5)+tx(195,556,'YOU',44,P))+
    g('tay',62,520,pic('taylor',62,520,120,250))+
    g('sign',195,0,p('M100 0V-400M290 0V-400','none',6)+rc(55,30,280,110,K,7,18)+tx(195,115,'IT ALL',86,Y)+bulbs)+
    g('aim',195,300,g('throb',195,300,g('arrow',195,300,stick(p('M170 180H220V300H262L195 405L128 300H170Z','#ffc21a',8))+p('M182 192V296','none',9,WH)+p('M208 200V312H232','none',6,'#b9860a'))))+
    curt(-5,'cl')+curt(195,'cr')+[[40,190,16],[350,200,13],[55,420,11],[340,430,17]].map(a=>tw(...a)).join(''));
  S.tl('.cl',[[0,''],[250,''],[850,tr(-215,0,'scaleX(.7)')]]);S.tl('.cr',[[0,''],[250,''],[850,tr(215,0,'scaleX(.7)')]]);
  dur(S,'.sign',600,0,-260,450);dur(S,'.floor',700,0,200);
  S.tl('.arrow',[[0,'rotate(130deg) scale(.6)',0],[900,'rotate(130deg) scale(.6)',1],[1500,'rotate(900deg)',1],[1900,'rotate(1400deg)',1],[2200,'rotate(1452deg)',1],[2400,'rotate(1440deg)',1]],'ease-out');
  S.tl('.aim',[[0,''],[2450,''],[2700,'translate(0px,-60px) scale(1.15)'],[2900,'translate(0px,95px) scale(1.4)'],[3050,'translate(0px,70px) scale(1.3)']],'ease-in');
  dur(S,'.tay',1100,-220,0,400);S.loop('.throb',['translate(0px,0px)','translate(0px,-28px)'],360,3100);
  S.loop('.bl',['scale(.65)','scale(1.15)'],520,900,{stag:60});
  S.after(400,()=>S.sfx('crowd'));[900,1100,1320,1580,1900].forEach(t=>S.after(t,()=>S.sfx('pop')));
  S.after(2950,()=>{S.sfx('hit');S.glit(195,325,130,1.5)});shake(S,2950,14);
  S.twinkle();
},()=>({bg:'radial-gradient(circle at 50% 55%,#7a2a9c,#1c0d33 75%)',dot:'rgba(255,255,255,.14)',shadow:'#ffc21a',textBottom:24,areaTop:10,vh:730}));

/* 15. who plays her: a rolling dust cloud fight, things fly out, one arm comes up with a sign */
add('rolefight',['ref_32'],S=>{
  const items={crown:p('M-30 18L-34 -20L-14 -2L0 -28L14 -2L34 -20L30 18Z',Y,5),
    ruff:p(starD(0,0,38,27,16),WH,4)+ci(0,0,14,PD,4),
    wig:p('M-30 30Q-46 -10 -20 -28Q0 -42 22 -28Q48 -8 30 30Q22 12 18 -2Q0 6 -18 -4Q-22 14 -30 30Z','#e58a2a',5),
    skull:p('M-26 -4Q-28 -34 0 -34Q28 -34 26 -4Q26 8 14 12V26H-14V12Q-26 8 -26 -4Z',CR,5)+ci(-10,-6,7,K,0)+ci(10,-6,7,K,0)+p('M-5 16v9M5 16v9','none',3),
    boot:p('M-14 -34H14V4Q36 6 36 24H-16Z',K,5)+p('M-16 26H38','none',8,P)+p('M-8 -22h16M-8 -10h16','none',4,SV),
    sword:p('M-4 -46L0 -56L4 -46V16H-4Z',SV,4)+rc(-18,14,36,9,Y,4,3)+rc(-5,22,10,22,PD,4,3)};
  const cloud=[[195,330,105],[105,345,66],[285,340,70],[140,265,62],[250,260,68],[135,415,64],[255,410,66],[195,238,50],[198,428,58]];
  let boards='';for(let i=-3;i<12;i++)boards+=p(`M${i*48} 455L${i*48+(i*48-195)*.9} 700`,'none',4);
  const stars=(x,y)=>g('pow',x,y,p(starD(x,y,34,18,9),Y,4));
  S.put(rays(195,330,WH,.55,20)+rc(-60,455,510,260,'#8a5238',6)+boards+
    g('fight',195,330,g('boil',195,330,
      g('limbs',195,330,limb('M140 290Q70 260 52 205',P,24)+ci(50,198,18,SK,5)+limb('M260 390Q330 420 340 475',K,24)+el(345,482,28,16,PD,5)+limb('M265 275Q330 250 345 200',SV,24)+ci(347,192,18,SK2,5)+limb('M130 395Q70 420 45 400',PD,24)+ci(38,398,18,SK3,5))+
      g('puff',195,330,cloud.map(c=>ci(c[0],c[1],c[2]+5,K,0)).join('')+cloud.map(c=>ci(c[0],c[1],c[2],CR,0)).join(''))+
      p('M110 320q30 -40 70 -20M230 385q40 0 55 -35M150 400q30 20 60 5','none',6,GR)+el(160,315,13,17,WH,4)+ci(163,318,6,K,0)+el(230,300,13,17,WH,4)+ci(227,303,6,K,0)+p('M140 290l38 14M252 276l-36 14','none',7))+
      stars(105,290)+stars(285,375)+stars(205,230))+
    Object.keys(items).map(k=>g('it',195,330,g('s',195,330,at(195,330,1.15,items[k])))).join('')+
    g('sign',195,250,limb('M215 290L195 200',SK,20)+rc(92,110,206,90,WH,7,10)+tx(195,152,'MY',38)+tx(195,190,'ROLE!',42,P))+
    g('bite',290,480,bubble(285,488,'CHOMP!',-8,34,P)));
  S.tl('.fight',[[0,tr(-430,0,'rotate(-200deg)')],[600,tr(30,0,'rotate(10deg)')],[850,'']],'ease-out');
  S.loop('.boil',['translate(-18px,4px) scale(1.04,.96)','translate(16px,-10px) scale(.96,1.05)'],260);
  S.loop('.limbs',['rotate(-14deg)','rotate(14deg)'],310);
  S.loop('.pow',['scale(.2) rotate(0deg)','scale(1.15) rotate(60deg)'],420,500,{stag:190});
  const dirs=[[-135,-190],[140,-150],[-150,60],[150,110],[-90,200],[60,-210]];
  S.q('.it').forEach((e,i)=>{const [x,y]=dirs[i];if(S.rm){S.tl(e,[[0,tr(x,y)]]);return}
    S.A(e,[{transform:'translate(0px,0px) scale(.2)',opacity:0},{transform:tr(x*.8,y-40,'scale(1.1)'),opacity:1,offset:.3},{transform:tr(x,y,'scale(1)'),opacity:1,offset:.6},{transform:tr(x*1.3,y+200,'scale(.8)'),opacity:0}],{duration:2100,delay:700+i*350,iterations:Infinity,fill:'backwards'})});
  S.loop('.s',['rotate(-160deg)','rotate(160deg)'],1100);
  S.tl('.sign',[[0,tr(0,120,'scale(.3)'),0],[2400,tr(0,120,'scale(.3)'),0],[2650,tr(0,-30,'rotate(9deg)'),1],[2800,tr(0,0,'rotate(-5deg)'),1],[2950,'',1]]);
  pop(S,'.bite',1900,12);
  S.after(600,()=>{S.sfx('hit');S.every(1050,()=>S.sfx('pop'))});S.after(1900,()=>S.sfx('crowd'));S.after(2650,()=>{S.sfx('hit');S.glit(195,150,80,1.1)});
},()=>({bg:'#ff5a3c',dot:'rgba(18,16,18,.25)',shadow:K,vh:600}));

/* 16. girls to the front: photocopied fanzine, the punks step aside, one empty spot with a star */
add('front',['ref_33'],S=>{
  const tape=(x,y,r,w=110)=>at(x,y,1,p(`M${-w/2} -14L${w/2} -16L${w/2-6} -4L${w/2+2} 14L${-w/2} 16L${-w/2+7} 2Z`,K,0),r);
  const cut=(word,y,size,cls)=>{let x=195-word.length*size*.33;return word.split('').map((c,i)=>{const cx=x+i*size*.66,bg=[K,WH,P,WH,K][(i*3+word.length)%5];return g(cls,cx,y,at(cx,y,1,rc(-size*.31,-size*.55,size*.62,size*1.02,bg,3)+tx(0,size*.33,c,size*.86,bg===WH?K:WH,i%2?'Anton':'Special Elite'),(i*47)%17-8))}).join('')};
  let crowd='';for(let i=0;i<9;i++){const x=i*48+4,y=222+(i%3)*14;crowd+=ci(x,y,22,'#55515a',0)+p(`M${x-32} 320Q${x-30} ${y+20} ${x} ${y+20}Q${x+30} ${y+20} ${x+32} 320Z`,'#55515a',0)+(i%2?limb(`M${x+20} ${y+40}L${x+32} ${y-30}`,'#55515a',11,0):'')}
  S.put(g('crowd',195,300,crowd+rc(-60,305,510,8,K,0))+tape(30,320,-20)+tape(370,300,24)+
    p('M60 320L-40 700M330 320L430 700','none',6)+
    g('spot',195,520,el(195,525,105,36,P,7)+p(starD(195,524,72,32,5),WH,6,K,'transform="translate(0 367) scale(1 .3)"'))+
    g('beam',195,200,p('M165 -100L92 525Q195 570 298 525L225 -100Z',Y,0,K,'opacity=".4"'))+
    g('pl',95,590,g('bopl',95,590,pic('punkl',95,590,205,330)))+g('pr',295,590,g('bopr',295,590,pic('punkr',295,590,205,330)))+
    cut('GIRLS',34,54,'w1')+cut('TO THE',94,46,'w1')+cut('FRONT!',168,70,'w2')+
    g('you',195,400,p('M178 330H212V420H240L195 478L150 420H178Z',K,0)+p('M178 330H212V420H240L195 478L150 420H178Z','none',5,WH)));
  S.q('.w1').forEach((e,i)=>S.tl(e,[[0,'scale(3) rotate(40deg)',0],[100+i*65,'scale(3) rotate(40deg)',0],[220+i*65,'scale(1)',1]],'ease-in'));
  S.q('.w2').forEach((e,i)=>S.tl(e,[[0,'scale(0)',0],[900+i*55,'scale(0)',0],[1050+i*55,'scale(1.35)',1],[1150+i*55,'scale(1)',1]]));
  /* first they block the middle, then they step aside */
  S.tl('.pl',[[0,tr(-300,0)],[450,tr(-300,0)],[800,tr(62,0)],[1800,tr(62,0)],[2200,tr(-16,0,'rotate(-6deg)')],[2350,'']]);
  S.tl('.pr',[[0,tr(300,0)],[550,tr(300,0)],[900,tr(-62,0)],[1800,tr(-62,0)],[2200,tr(16,0,'rotate(6deg)')],[2350,'']]);
  S.loop('.bopl',['translate(0px,0px)','translate(0px,-10px)'],300);S.loop('.bopr',['translate(0px,-10px)','translate(0px,0px)'],300);
  S.tl('.spot',[[0,'scale(0)'],[2000,'scale(0)'],[2250,'scale(1.2)'],[2400,'']]);
  S.tl('.beam',[[0,'',0],[2200,'',0],[2500,'',1]]);
  S.tl('.you',[[0,tr(0,-60),0],[2500,tr(0,-60),0],[2750,'',1]]);S.loop('.you',['translate(0px,0px)','translate(0px,-22px)'],450,2800);
  figures(S);
  S.after(900,()=>S.sfx('riff'));S.after(2000,()=>S.sfx('crowd'));S.after(2500,()=>{S.sfx('hit');S.glit(195,510,100,1.3)});
},()=>({bg:'#ece8dc',dot:'rgba(18,16,18,.3)',shadow:P,vh:610}));
})();
