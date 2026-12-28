/* Meme formats, drawn new in our look (odd_13 to odd_28). One line per scene. */
(function(){
const K='#121012',P='#ff1f8f',PD='#b8105f',WH='#ffffff',Y='#ffd60a',SV='#cfcedb',GR='#8d8b93',SK='#f6c4a4',SK2='#c98a63',SK3='#7d4f37',CY='#35d6ff',VI='#6a2cff',OR='#ff7a1a',RED='#e8163c';
let UID=0;

/* ---------- shape helpers ---------- */
const p=(d,f=WH,w=4,s=K,x='')=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
const el=(x,y,rx,ry,f=WH,w=4,s=K,x2='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${s}" stroke-width="${w}" ${x2}/>`;
const ci=(x,y,r,f=WH,w=4,s=K,x2='')=>el(x,y,r,r,f,w,s,x2);
const rc=(x,y,w,h,f=WH,sw=4,r=0,s=K,x2='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${sw}" ${x2}/>`;
const g=(cls,ox,oy,body)=>`<g class="${cls}" data-o="${ox},${oy}">${body}</g>`;
const at=(x,y,s,body,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`;
const tx=(x,y,str,size,f=K,x2='',fam="'Anton',Impact,sans-serif")=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="${fam}" font-size="${size}" fill="${f}" ${x2}>${str}</text>`;
const big=(x,y,str,size,f=WH,w=7,s=K)=>tx(x,y,str,size,f,`stroke="${s}" stroke-width="${w}" paint-order="stroke" stroke-linejoin="round"`);
const starD=(x,y,R,r=R*.45,n=5,rot=-Math.PI/2)=>{let d='';for(let i=0;i<n*2;i++){const a=rot+i*Math.PI/n,q=i%2?r:R;d+=(i?'L':'M')+(x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1)}return d+'Z'};
const star=(x,y,R,f=WH,w=3)=>p(starD(x,y,R),f,w);
const tw=(x,y,r,f=WH)=>g('tw',x,y,p(`M${x} ${y-r}Q${x} ${y} ${x+r} ${y}Q${x} ${y} ${x} ${y+r}Q${x} ${y} ${x-r} ${y}Q${x} ${y} ${x} ${y-r}Z`,f,2));
const heart=(x,y,s,f=P,w=3)=>at(x,y,s,p('M0 14C-30 -6 -18 -26 0 -12C18 -26 30 -6 0 14Z',f,w/s));
const crown=(x,y,s,f=Y)=>at(x,y,s,p('M-34 16L-40 -24L-18 -6L0 -34L18 -6L40 -24L34 16Z',f,4/s)+ci(-40,-26,5,P,3/s)+ci(0,-36,5,P,3/s)+ci(40,-26,5,P,3/s)+ci(0,3,5,CY,3/s));
const lips=(x,y,s,f=RED)=>at(x,y,s,p('M-30 0Q-16 -18 0 -8Q16 -18 30 0Q0 26 -30 0Z',f,4/s)+p('M-28 0Q0 8 28 0','none',3/s));
const bubble=(x,y,w,h,lines,size,tail,fill=WH)=>p(tail,fill,4)+rc(x-w/2,y-h/2,w,h,fill,4,Math.min(h/2,24))+lines.map((l,i)=>tx(x,y+size*.36+(i-(lines.length-1)/2)*size*1.1,l,size)).join('');
const flame=(x,y,s,f)=>at(x,y,s,p('M0 0C-40 -5 -46 -50 -20 -80C-18 -56 -6 -56 -6 -68C-10 -100 8 -118 20 -140C14 -100 48 -86 40 -44C36 -12 20 0 0 0Z',f,4/s));
const dots=(f,o)=>{let s='';for(let y=0;y<12;y++)for(let x=0;x<14;x++)s+=`<circle cx="${x*30+(y%2)*15}" cy="${y*30}" r="${1+y*.45}" fill="${f}" opacity="${o}"/>`;return s};
const R=(x,y,w,h,f)=>rc(x,y,w,h,f,0);
/* picture from scenes/img; a silver card with a star stands in if it is missing */
const pic=(name,x,y,w,h,flip)=>`<g class="pic"${flip?` transform="translate(${2*x+w} 0) scale(-1 1)"`:''}><g class="ph" style="display:none">${rc(x+w*.18,y+h*.12,w*.64,h*.88,SV,6,28)}${star(x+w/2,y+h/2,w*.2,P,6)}</g><image href="scenes/img/${name}.webp" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMax meet"/></g>`;

/* ---------- stage ---------- */
function stage(ctx,id,o){
  const L=ctx.layer,W=ctx.W,H=ctx.H,rm=ctx.rm,n=++UID,pre=`sc-${id}-`,anims=[],timers=[];
  const root=document.createElement('div');root.style.cssText=`position:absolute;inset:0;overflow:hidden;background:${o.bg}`;
  root.innerHTML=`<style>.${pre}txt{position:absolute;left:14px;right:14px;z-index:5;box-sizing:border-box;background:${o.tbg||WH};color:${o.tfg||K};border:4px solid ${K};outline:5px solid #fff;box-shadow:9px 11px 0 ${o.shadow||P};padding:10px 12px;text-align:center;font-family:Anton,Impact,sans-serif;text-transform:uppercase;line-height:1.16;letter-spacing:.3px;overflow-wrap:break-word}</style>`;
  L.appendChild(root);
  const A=(node,frames,opt)=>{const a=node.animate(frames,opt);if(!rm&&ctx.k)a.playbackRate=1/ctx.k;anims.push(a);return a};
  const txt=document.createElement('div');txt.className=pre+'txt';txt.textContent=ctx.text;
  const len=ctx.text.length;txt.style.fontSize=(len<=40?38:len<=65?31:26)*Math.min(1,H/780,W/380)+'px';
  root.appendChild(txt);if(o.noText)txt.style.display='none';
  if(o.bottom)txt.style.bottom='max(20px, env(safe-area-inset-bottom))';else txt.style.top='max(20px, env(safe-area-inset-top))';
  const areaTop=o.bottom?8:txt.offsetTop+txt.offsetHeight+16,areaBot=o.bottom?txt.offsetTop-14:H;
  const tin=o.tin||[{transform:'translateY(-40px) scale(1.15)',opacity:0},{transform:'rotate(-1.4deg)',opacity:1}];
  A(txt,rm?[{opacity:0},{opacity:1}]:tin,{duration:340,delay:o.tdelay!=null?o.tdelay:250,fill:'both',easing:'cubic-bezier(.2,1.4,.4,1)'});
  const VH=o.vh||600,s=Math.min(W/390,(areaBot-areaTop)/VH),ox=(W-390*s)/2,oy=o.bottom||o.mid?areaTop+(areaBot-areaTop-VH*s)/2:H-VH*s;
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox',`0 0 390 ${VH}`);
  svg.style.cssText=`position:absolute;left:${ox}px;top:${oy}px;width:${390*s}px;height:${VH*s}px;overflow:visible`;
  root.insertBefore(svg,txt);
  const S={root,svg,txt,pre,rm,A,uid:k=>pre+k+n,
    put(m){svg.innerHTML=m;svg.querySelectorAll('[data-o]').forEach(e=>{const [x,y]=e.dataset.o.split(',');e.style.transformOrigin=`${x}px ${y}px`});
      svg.querySelectorAll('.pic image').forEach(im=>im.addEventListener('error',()=>{im.parentNode.querySelector('.ph').style.display='';im.remove()}))},
    q:sel=>[...svg.querySelectorAll(sel)],
    /* timeline [[ms,transform,opacity],...], holds the last step */
    tl(sel,steps,easing='ease-in-out'){const end=steps[steps.length-1][0]||1;
      const fr=steps.map(([t,tr,op])=>{const f={offset:t/end,easing};if(tr!=null)f.transform=tr||'none';if(op!=null)f.opacity=op;return f});
      if(steps[0][0]>0)fr.unshift({...fr[0],offset:0});
      (typeof sel==='string'?S.q(sel):[sel]).forEach(e=>rm?A(e,[{...fr[fr.length-1],offset:0},{...fr[fr.length-1],offset:1}],{duration:1,fill:'both'}):A(e,fr,{duration:end,fill:'both'}))},
    loop(sel,frames,d,delay=0,opt={}){if(rm)return;S.q(sel).forEach((e,i)=>A(e,frames.map(f=>typeof f==='string'?{transform:f}:f),{duration:d,delay:delay+i*(opt.stag||0),iterations:Infinity,direction:opt.alt===false?'normal':'alternate',easing:opt.ease||'ease-in-out'}))},
    after(ms,fn){timers.push(setTimeout(fn,rm?Math.min(ms,60):ms*(ctx.k||1)))},
    every(ms,fn){const t=setInterval(fn,ms*(ctx.k||1));timers.push(t);return t},
    sfx(n){ctx.sfx&&ctx.sfx(n)},
    glit(x,y,c=60,sp=1){ctx.glitter&&ctx.glitter(ox+x*s,oy+y*s,c,sp)},
    twinkle(){S.loop('.tw',['scale(.35) rotate(0deg)','scale(1.15) rotate(25deg)'],900,0,{stag:170})},
    stop(){timers.forEach(t=>{clearTimeout(t);clearInterval(t)});timers.length=0;anims.forEach(a=>a.cancel());anims.length=0;root.remove()}};
  return S;
}
const add=(id,line,o,fn)=>(window.SCENES=window.SCENES||[]).push({id,lines:[line],play(ctx){const S=stage(ctx,id,o);fn(S,ctx);S.twinkle();return S.stop}});
const pop=(S,sel,t,r=8)=>S.tl(sel,[[0,'scale(0)',0],[t,`scale(0) rotate(${-r*3}deg)`,0],[t+160,`scale(1.25) rotate(${r}deg)`,1],[t+270,`scale(.93) rotate(${-r/2}deg)`,1],[t+360,'scale(1)',1]]);
const shake=(S,t,a=9)=>S.tl(S.svg,[[0,''],[t,''],[t+45,`translate(0px,${a}px)`],[t+110,`translate(0px,${-a*.6}px)`],[t+180,`translate(0px,${a*.3}px)`],[t+260,'']]);
const slide=(S,sel,t,dx,dy=0,d=380)=>S.tl(sel,[[0,`translate(${dx}px,${dy}px)`,0],[t,`translate(${dx}px,${dy}px)`,0],[t+d*.7,`translate(${-dx*.04}px,${-dy*.04}px)`,1],[t+d,'',1]],'ease-out');

/* ===== 13: two panels, no / yes ===== */
add('noyes','odd_13',{bg:'radial-gradient(#4a4452 25%,#2b2730 27%) 0 0/16px 16px',vh:540,mid:true},S=>{
  const c=S.uid('c'),c2=S.uid('d');
  let xs='';[[232,52],[350,90],[240,226],[345,214]].forEach(([x,y])=>xs+=p(`M${x-13} ${y-13}l26 26M${x+13} ${y-13}l-26 26`,'none',9,SV));
  S.put(`<defs><clipPath id="${c}"><rect x="6" y="6" width="189" height="260"/></clipPath><clipPath id="${c2}"><rect x="6" y="274" width="189" height="260"/></clipPath></defs>`+
    g('top',195,136,rc(2,2,386,268,WH,0)+R(6,6,189,260,'#8d8b93')+`<g clip-path="url(#${c})">`+g('no',100,266,pic('m_no',-6,44,214,224))+'</g>'+xs+tx(292,132,'EVERYBODY',38,GR)+tx(292,176,'ELSE',38,GR)+rc(2,2,386,268,'none',7)+p('M197 2V270','none',6))+
    g('bot',195,404,rc(2,270,386,268,P,0)+`<g clip-path="url(#${c2}r)">`+g('rays',292,404,Array.from({length:12},(_,i)=>`<path transform="rotate(${i*30} 292 404)" d="M292 404L272 180H312Z" fill="#fff" opacity=".22"/>`).join(''))+'</g>'+`<defs><clipPath id="${c2}r"><rect x="197" y="272" width="189" height="264"/></clipPath></defs>`+R(6,274,189,260,Y)+`<g clip-path="url(#${c2})">`+g('yes',100,534,pic('m_yes',-4,312,214,224))+'</g>'+
      g('you',292,430,big(292,456,'YOU',84,WH,12))+g('cr',292,350,crown(292,352,1.3))+rc(2,270,386,268,'none',7)+p('M197 270V538','none',6))+
    tw(222,300,14)+tw(370,490,18)+tw(212,500,11));
  slide(S,'.top',80,-420);S.tl('.no',[[0,''],[500,''],[800,'rotate(-7deg)'],[1200,'rotate(-3deg)']]);
  slide(S,'.bot',1250,420);pop(S,'.you',1800,10);S.tl('.cr',[[0,'translate(0px,-200px)',0],[2100,'translate(0px,-200px)',0],[2400,'translate(0px,10px) rotate(12deg)',1],[2600,'rotate(8deg)',1]],'ease-in');
  S.loop('.rays',['rotate(0deg)','rotate(360deg)'],16000,0,{alt:false,ease:'linear'});
  S.loop('.yes',['scale(1)','scale(1.06) rotate(2deg)'],420,1900);
  S.after(400,()=>S.sfx('pop'));S.after(2400,()=>{S.sfx('hit');S.glit(292,360,80,1.2)});
});

/* ===== 14: the dog in the burning room ===== */
add('fine','odd_14',{bg:'#4a0f3e',shadow:OR,vh:560,tdelay:450},S=>{
  let wall=R(-300,-300,990,760,'#4a0f3e');for(let x=-300;x<700;x+=56)wall+=R(x,-300,22,760,'#5c1650');
  let fl='';[[-10,470,1.5],[55,430,1],[330,445,1.3],[400,480,1.6],[270,400,.8],[120,400,.7],[20,330,.6],[372,300,.7]].forEach(([x,y,s],i)=>fl+=g('fl',x,y,flame(x,y,s,i%2?P:OR)+flame(x,y,s*.55,Y)));
  let fr='';[[30,556,1],[90,575,1.25],[320,570,1.2],[370,555,.9]].forEach(([x,y,s])=>fr+=g('fl',x,y,flame(x,y,s,P)+flame(x,y,s*.55,Y)));
  S.put(g('cam',195,230,wall+R(-300,470,990,500,'#241020')+rc(34,60,94,110,Y,6)+crown(81,122,1,P)+
    rc(268,76,102,394,K,0)+R(276,84,86,386,'#ffe9a8')+g('her',319,470,at(319,330,1,p('M-30 140L-16 40Q-40 10 -20 -12L20 -12Q40 10 16 40L30 140Z',K)+ci(0,-38,24,K)+crown(0,-70,.7)))+g('door',276,277,rc(276,84,86,386,'#7a2b60',5)+ci(346,280,7,Y,3))+
    fl+g('dog',160,500,pic('m_dog',42,180,236,320)+g('drip',158,297,p('M136 296q1 16 5 16t5 -13ZM166 294q1 26 6 26t5 -22Z',K,2.5,WH))+p('M131 283q13 -5 27 1q-1 17 -13 15q-13 -2 -14 -16ZM160 283q13 -7 26 -3q0 17 -12 18q-13 1 -14 -15ZM157 285h5M131 283l-12 -5',K,3,WH)+p('M137 288l7 -2M166 287l7 -2','none',3,P))+rc(20,438,300,20,'#c46a2b',5,6)+p('M44 458L34 560M296 458L306 560','none',14)+
    g('steam',136,300,p('M128 292q-10 -16 2 -28M144 292q-10 -18 4 -34','none',5,SV)))+fr+
    g('bub',108,232,bubble(108,216,150,56,['MMM. HOT.'],27,'M130 240l34 34l-4 -40Z')));
  S.tl('.cam',[[0,'scale(2.3)'],[500,'scale(2.3)'],[1250,'']]);
  pop(S,'.bub',1350);
  S.tl('.drip',[[0,'scale(1,0)'],[1500,'scale(1,0)'],[3200,'']],'ease-in');
  S.tl('.door',[[0,''],[1900,''],[2350,'scaleX(.12)']]);
  S.tl('.her',[[0,'',0],[2100,'translate(0px,20px)',0],[2500,'',1]]);
  S.loop('.fl',['scale(1,.82) rotate(-4deg)','scale(1.06,1.18) rotate(4deg)'],330,0,{stag:70});
  S.loop('.dog',['rotate(-1.5deg)','rotate(1.5deg)'],1300,1200);
  S.loop('.steam',[{transform:'translateY(6px)',opacity:.3},{transform:'translateY(-12px)',opacity:1}],900);
  S.after(1350,()=>S.sfx('pop'));S.after(2300,()=>{S.sfx('riff');S.glit(319,200,70,1)});
});


/* ===== 16: the look over the shoulder ===== */
add('walked',[],{bg:'linear-gradient(#6fc8ff,#e8e6ee 60%,#8d8b93)',vh:560,mid:true,noText:true},(S,ctx)=>{
  /* the man, the woman walking past, the angry girlfriend: both women have her face. No words. */
  let st='';[[-90,60,110,'#c9b7d8'],[-20,110,90,SV],[70,40,100,WH],[165,120,90,'#c9b7d8'],[250,60,90,WH],[335,100,110,SV]].forEach(([x,y,w,c])=>{st+=rc(x,y,w,470-y,c,3);for(let i=12;i<w-14;i+=26)for(let j=20;j<300;j+=44)st+=rc(x+i,y+j,14,24,GR,0)});
  const face=(keys,cx,cy,w,rot=0,flip)=>{const u=ctx.img&&keys.map(k=>ctx.img(k)).find(Boolean),h=w*1.25;return u?`<g transform="translate(${cx} ${cy}) rotate(${rot})${flip?' scale(-1 1)':''}"><image href="${u}" x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/></g>`:''};
  S.put(`<g opacity=".75">${st}</g>`+R(-300,450,990,700,'#a9a7b0')+p('M-300 450H690','none',5)+
    g('girl',322,540,pic('m_girl',212,150,220,390)+g('gh',322,216,face(['h14','h18'],320,204,106,4)))+
    g('me',200,545,pic('m_guy',72,140,280,410,true))+
    g('her',76,550,g('walk',76,550,pic('m_walk',-60,166,240,388)+face(['h05'],60,206,100)))+
    g('hs',170,190,heart(172,170,.7)+heart(196,140,.5)+heart(160,128,.4))+
    g('mad',346,112,'<g transform="translate(-26 -6)">'+p('M352 112q14 -4 12 -18M390 112q-14 -4 -12 -18M352 124q14 4 12 18M390 124q-14 4 -12 18','none',7,RED)+'</g>')+tw(30,90,18)+tw(140,60,13)+tw(250,40,12));
  S.tl('.her',[[0,'translate(-300px,0px)'],[1500,'']],'linear');
  S.loop('.walk',['translateY(0px) rotate(-1.5deg)','translateY(-9px) rotate(1.5deg)'],320);
  S.tl('.me',[[0,'scale(-1,1)'],[1000,'scale(-1,1)'],[1160,'scale(.1,1)'],[1300,'rotate(-7deg)'],[1500,'rotate(-4deg)']]);
  S.tl('.gh',[[0,''],[1700,''],[1800,'scale(1.3)'],[2000,'scale(1.12)']]);
  S.tl('.girl',[[0,''],[1700,''],[1850,'translate(0px,-34px)'],[2000,''],[2100,'rotate(-3deg)'],[2250,'']]);
  S.loop('.girl',['rotate(-1deg)','rotate(1deg)'],110,2300);
  pop(S,'.hs',1450,10);pop(S,'.mad',1850,14);S.loop('.mad',['scale(.9)','scale(1.2)'],240,2250);
  S.twinkle();
  S.after(1000,()=>S.sfx('pop'));S.after(1850,()=>{S.sfx('hit');S.glit(76,190,60,1)});
});


/* ===== 18: the folding table, change my mind ===== */
add('mind','odd_18',{bg:'linear-gradient(#ff9a3d,#ffd6a0 50%,#b9b6c4 50%)',shadow:VI,vh:540},S=>{
  let trees='';[[10,190],[95,215],[300,200],[385,175]].forEach(([x,y])=>trees+=R(x-6,y,12,90,'#5a3b4e')+ci(x,y,44,'#8a3f78',4)+ci(x-26,y+20,28,'#8a3f78',0));
  let weed='';for(let i=0;i<14;i++)weed+=`<ellipse rx="38" ry="${14+i%4*6}" fill="none" stroke="${[SV,P,WH,Y][i%4]}" stroke-width="3" transform="rotate(${i*26})"/>`;
  S.put(trees+rc(-300,270,990,26,'#8d8b93',4)+
    g('man',195,440,pic('m_table',30,44,330,372))+
    g('table',195,520,p('M46 390L60 520M344 390L330 520M60 500L340 420','none',8)+rc(20,362,350,30,WH,5,4)+rc(34,392,322,92,WH,5,4)+
      tx(195,430,'SHE IS THE HOTTEST.',29)+tx(195,471,'CHANGE MY MIND.',33,P))+
    g('mug',300,362,rc(284,320,34,42,P,4,5)+p('M318 328q18 6 0 24','none',5)+heart(301,341,.45,WH))+
    g('chair',330,540,p('M330 450v90M370 470v70M330 492h40','none',8)+rc(324,400,48,52,'none',7,8))+
    g('dots',290,200,[0,1,2].map(i=>ci(262+i*28,218,8,K,0)).join(''))+
    g('weed',195,500,g('roll',195,500,`<g transform="translate(195 500)">${weed}</g>`+tw(170,480,12)+tw(218,512,10)))+tw(30,90,14));
  S.tl('.table',[[0,'scale(1,0)'],[150,'scale(1,0)'],[420,'scale(1,1.12)'],[560,'']]);
  slide(S,'.man',450,0,-300);pop(S,'.mug',800);
  S.tl('.weed',[[0,'translate(330px,0px)'],[1200,'translate(260px,0px)'],[3900,'translate(-260px,0px)']],'linear');
  S.after(3900,()=>S.loop('.weed',['translate(330px,0px)','translate(-330px,0px)'],4200,0,{alt:false,ease:'linear'}));
  S.loop('.roll',['translate(0px,0px)','translate(0px,-26px)'],360);
  S.loop('.dots circle',[{opacity:0},{opacity:1}],600,1300,{stag:200});
  S.loop('.man',['rotate(0deg)','rotate(-1.5deg)'],1500,1300);
  S.after(420,()=>S.sfx('hit'));S.after(2400,()=>{S.sfx('pop');S.glit(195,490,50,.9)});
});

/* ===== 19: monster battle screen ===== */
add('wild','odd_19',{bg:'#f4fbe9',bottom:true,shadow:'#5b6b8c',vh:470,tdelay:500,tin:[{opacity:0},{opacity:1}]},(S,ctx)=>{
  /* a handheld-game battle: pixel figures, two HP boxes, a menu, the text typed page by page */
  const F="'Courier New',Courier,monospace",px=(x,y,s,size,anchor='start',f='#3a3f4c')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="${F}" font-weight="bold" font-size="${size}" fill="${f}">${s}</text>`;
  const box=(x,y,w,h)=>R(x+5,y+5,w,h,'rgba(40,50,70,.35)')+rc(x,y,w,h,'#fbfbef',4,6,'#4a5168')+rc(x+5,y+5,w-10,h-10,'none',2,3,'#b8bccb');
  const hp=(x,y,name,lv,cls)=>box(x,y,184,66)+px(x+14,y+28,name,20)+px(x+170,y+28,lv,17,'end')+rc(x+14,y+38,156,16,'#4a5168',0,8)+px(x+20,y+51,'HP',13,'start','#ffd60a')+R(x+44,y+42,120,8,'#fbfbef')+g(cls,x+44,y+46,R(x+44,y+42,120,8,'#38c95c'));
  let grass='';for(let i=0;i<16;i++)grass+=R(-300,232+i*18,990,8,i%2?'#d9f0b4':'#e6f7c9');
  const base=(cx,cy,rx,ry)=>el(cx,cy,rx,ry,'#a6d878',5,'#6fae4f')+el(cx,cy-3,rx*.78,ry*.66,'#c3e89a',0);
  const c1=S.uid('a'),c2=S.uid('b');
  S.put(R(-300,-300,990,530,'#dff3ff')+R(-300,150,990,80,'#eef9ff')+grass+base(288,210,96,24)+base(98,446,128,30)+
    `<defs><clipPath id="${c1}"><rect x="150" y="-60" width="240" height="280"/></clipPath><clipPath id="${c2}"><rect x="-60" y="150" width="280" height="296"/></clipPath></defs>`+
    `<g clip-path="url(#${c1})">`+g('foe',288,214,`<image class="px1" x="208" y="34" width="160" height="182" preserveAspectRatio="xMidYMax meet" style="image-rendering:pixelated"/>`)+'</g>'+
    `<g clip-path="url(#${c2})">`+g('me',98,446,`<image class="px2" x="8" y="226" width="180" height="300" preserveAspectRatio="xMidYMin meet" style="image-rendering:pixelated"/>`)+'</g>'+
    [0,1,2,3].map(i=>g('shot',130,300,at(130,300,1.3-i*.12,R(-12,-12,8,8,P)+R(4,-12,8,8,P)+R(-16,-8,32,8,P)+R(-12,0,24,6,P)+R(-6,6,12,5,P)+R(-3,11,6,4,P)))).join('')+
    g('h1',98,57,hp(6,26,'ICON','Lv99','f1'))+g('h2',290,333,hp(200,300,'ME','Lv2','f2'))+
    g('menu',290,425,box(196,380,188,84)+px(222,412,'FLIRT',19)+px(306,412,'BAG',19)+px(222,446,'STARE',19)+px(306,446,'RUN',19)+p('M206 399l11 7l-11 7Z','#3a3f4c',0))+
    g('w1',195,0,R(-300,-300,990,536,K))+g('w2',195,470,R(-300,236,990,900,K)));
  /* turn a picture into a chunky pixel figure */
  const pix=(src,cls,cols,flip)=>{if(!src)return;const im=new Image();im.onload=()=>{try{const c=document.createElement('canvas');c.width=cols;c.height=Math.round(cols*im.naturalHeight/im.naturalWidth);const q=c.getContext('2d',{willReadFrequently:true});if(flip){q.translate(cols,0);q.scale(-1,1)}q.imageSmoothingQuality='high';q.drawImage(im,0,0,c.width,c.height);
    const d=q.getImageData(0,0,c.width,c.height),a=d.data;for(let i=0;i<a.length;i+=4){a[i+3]=a[i+3]>120?255:0;for(let k=0;k<3;k++)a[i+k]=Math.round(a[i+k]/42.5)*42.5}q.putImageData(d,0,0);S.q('.'+cls).forEach(e=>e.setAttribute('href',c.toDataURL()))}catch(e){}};im.src=src};
  pix((ctx.img&&(ctx.img('h15')||ctx.img('h18')))||'scenes/img/m_her.webp','px1',64);pix('scenes/img/m_guy.webp','px2',58);
  const t=S.txt;t.style.fontFamily=F;t.style.fontWeight='bold';t.style.textAlign='left';t.style.textTransform='none';t.style.borderRadius='8px';t.style.minHeight='84px';t.style.fontSize='22px';
  const parts=ctx.text.split(/(?<=[.!?])\s+/),pages=parts.length>3?[parts[0],parts.slice(1,3).join(' '),parts.slice(3).join(' ')]:[ctx.text];
  const T=[600,2000,4000];if(!S.rm){t.textContent='';pages.forEach((s,k)=>{for(let i=1;i<=s.length;i++)S.after(T[k]+i*26,()=>{t.textContent=s.slice(0,i)})})}
  S.tl('.w1',[[0,''],[150,''],[250,'translate(0px,-90px)'],[330,'translate(0px,-90px)'],[600,'translate(0px,-560px)']]);S.tl('.w2',[[0,''],[150,''],[250,'translate(0px,90px)'],[330,'translate(0px,90px)'],[600,'translate(0px,940px)']]);
  slide(S,'.foe',350,-420,0,700);slide(S,'.me',350,420,0,700);slide(S,'.h1',1000,-240);slide(S,'.h2',1000,240);
  S.tl('.menu',[[0,'',0],[1500,'',0],[1501,'',1],[2150,'',1],[2151,'',0]],'linear');
  S.q('.shot').forEach((e,i)=>S.tl(e,[[0,'',0],[2350+i*130,'',0],[2430+i*130,'translate(20px,-30px)',1],[2900+i*130,'translate(150px,-180px) scale(1.2)',1],[3000+i*130,'translate(155px,-190px) scale(.2)',0]]));
  [3050,3180,3310].forEach(ms=>S.after(ms,()=>S.q('.foe').forEach(e=>S.A(e,[{opacity:1},{opacity:.1},{opacity:1}],{duration:110}))));
  S.tl('.f2',[[0,''],[3500,''],[4200,'scaleX(.01)']],'linear');
  S.after(3850,()=>S.q('.f2 path').forEach(e=>e.setAttribute('fill','#e8163c')));
  S.after(4450,()=>S.q('.me').forEach(e=>S.A(e,[{transform:'none'},{transform:'translate(0px,260px)'}],{duration:420,fill:'forwards',easing:'ease-in'})));
  S.after(2400,()=>S.sfx('pop'));S.after(4600,()=>{S.sfx('hit');S.glit(290,110,70,1.1)});
});


/* ===== 21: error windows everywhere ===== */
add('err404','odd_21',{bg:'#2e1a66',shadow:K,vh:560,tbg:SV,tdelay:200},S=>{
  const win=(x,y,i)=>g('win',x+125,y+66,rc(x+6,y+8,250,132,'rgba(0,0,0,.45)',0)+rc(x,y,250,132,SV,4)+R(x+5,y+5,240,26,P)+`<text x="${x+12}" y="${y+25}" font-family="Anton,Impact,sans-serif" font-size="18" fill="#fff">ERROR 404</text>`+rc(x+219,y+8,22,20,SV,3)+tx(x+230,y+25,'x',20)+
    ci(x+36,y+63,19,RED,4)+p(`M${x+28} ${y+55}l16 16M${x+44} ${y+55}l-16 16`,'none',5,WH)+tx(x+150,y+56,'BORING',24)+tx(x+150,y+82,'NOT FOUND',24)+
    rc(x+18,y+94,96,30,WH,3)+tx(x+66,y+117,'YES',21)+rc(x+128,y+94,106,30,Y,3)+tx(x+181,y+117,'HELL YES',21));
  const spots=[[14,22],[118,70],[30,128],[132,176],[8,222],[104,268],[40,300]];
  const sofa=rc(46,450,230,70,PD,6,24)+rc(30,488,262,56,P,6,18)+rc(22,470,44,86,P,6,20)+rc(258,470,44,86,P,6,20)+p('M52 556v16M270 556v16','none',11);
  S.put(dots('#fff',.12)+spots.map(([x,y],i)=>win(x,y,i)).join('')+g('sofa',160,556,sofa)+
    g('mag',335,520,ci(322,496,36,'rgba(207,240,255,.7)',8)+p('M346 524l30 34','none',14)+tx(322,512,'?',42))+
    g('cur',210,400,p('M210 400v44l12 -11l9 21l12 -5l-9 -20h17Z',WH,4))+tw(350,60,14)+tw(20,420,12));
  const d=[120,520,850,1100,1300,1470,1620];
  S.q('.win').forEach((e,i)=>S.tl(e,[[0,'scale(0)',0],[d[i],'scale(.2)',0],[d[i]+130,'scale(1.08)',1],[d[i]+200,'scale(1)',1]]));
  slide(S,'.sofa',200,0,200);
  S.tl('.cur',[[0,'translate(140px,200px)'],[900,'translate(140px,200px)'],[1600,'translate(-20px,-30px)'],[2000,'translate(-20px,-30px)'],[2350,'translate(52px,-2px)'],[2450,'translate(52px,-2px) scale(.8)'],[2560,'translate(52px,-2px)']]);
  S.tl('.mag',[[0,'translate(120px,0px)',0],[1800,'translate(120px,0px)',0],[2300,'translate(-90px,20px) rotate(-20deg)',1],[2900,'translate(-40px,20px)',1]]);
  S.after(2460,()=>{S.sfx('hit');S.glit(230,398,100,1.4)});shake(S,2460,8);
  S.loop('.mag',['translate(-40px,20px)','translate(-180px,26px) rotate(-14deg)'],1100,2950);
  S.loop('.win',['translateY(0px)','translateY(-5px)'],700,2700,{stag:110});
  d.forEach((t,i)=>i%2==0&&S.after(t,()=>S.sfx('pop')));
});


/* ===== 23: the speechless Shiba ===== */
add('doge','odd_23',{bg:'radial-gradient(circle at 50% 65%,#ffe566,#ffb300)',shadow:VI,vh:560,tin:[{transform:'rotate(-180deg) scale(.1)',opacity:0},{transform:'rotate(1deg)',opacity:1}]},S=>{
  const com="'Comic Sans MS','Chalkboard SE','Comic Neue',cursive";
  const word=(x,y,str,f,size=33)=>g('wd',x,y,tx(x,y,str,size,f,`stroke="${K}" stroke-width="7" paint-order="stroke" font-weight="bold"`,com));
  S.put(g('sun',195,330,Array.from({length:10},(_,i)=>`<path transform="rotate(${i*36} 195 330)" d="M195 330L140 -250H250Z" fill="#fff" opacity=".25"/>`).join(''))+
    g('dog',195,520,pic('m_shiba',5,70,380,430))+
    word(92,70,'much wow',P)+word(290,104,'such woman',VI,30)+word(84,478,'very hot',RED,36)+word(318,500,'so sexy',CY)+word(328,228,'wow',WH,42)+
    g('el',195,180,big(195,44,'. . .',60,WH,10))+tw(40,200,18)+tw(350,340,14));
  S.tl('.dog',[[0,'translate(420px,0px) rotate(25deg)'],[550,'translate(-18px,0px) rotate(-5deg)'],[750,'']],'ease-out');
  S.q('.wd').forEach((e,i)=>{const t=700+i*300;S.tl(e,[[0,'scale(0)',0],[t,'scale(0) rotate(-20deg)',0],[t+160,'scale(1.2) rotate(6deg)',1],[t+260,`rotate(${i%2?5:-6}deg)`,1]])});
  pop(S,'.el',2750,3);shake(S,2480,10);
  S.loop('.sun',['rotate(0deg)','rotate(360deg)'],26000,0,{alt:false,ease:'linear'});
  S.loop('.wd text',['translateY(-5px)','translateY(6px)'],700,0,{stag:120});
  S.after(700,()=>S.sfx('pop'));S.after(2480,()=>{S.sfx('hit');S.glit(195,420,70,1.1)});
});


/* ===== 25: breaking news from the harbour ===== */
add('news','odd_25',{bg:'linear-gradient(#0d2a7a,#10164a)',shadow:RED,vh:550,tin:[{transform:'translateX(-110%)',opacity:1},{transform:'none',opacity:1}]},(S,ctx)=>{
  const crane=(x,cls)=>p(`M${x-16} 234L${x-6} 110M${x+16} 234L${x+6} 110M${x-12} 190l22 -30M${x+12} 190l-22 -30`,'none',5,K)+g(cls,x,106,rc(x-12,94,62,16,RED,4)+p(`M${x+38} 110v40`,'none',3)+rc(x+28,148,20,14,Y,3)+rc(x-30,88,26,28,WH,4,4)+ci(x-24,101,5,K,0)+ci(x-11,101,5,K,0)+heart(x-17,78,.55));
  const u=ctx.img&&(ctx.img('h14')||ctx.img('h15'));
  const ship=pic('s_boat',70,46,232,200)+(u?`<image href="${u}" x="146" y="40" width="80" height="98" preserveAspectRatio="xMidYMid meet"/>`:'');
  const man=p('M108 470Q112 372 190 368Q268 372 272 470Z','#2b2a33',6)+p('M170 370L190 420L210 370Z',WH,4)+p('M184 376h12l6 46l-12 14l-12 -14Z',P,4)+ci(190,322,52,SK,5)+p('M138 314Q132 252 196 262Q250 258 243 316Q220 284 180 290Q150 292 138 314Z','#6b3b22',5)+
    heart(170,318,.75)+heart(212,318,.75)+el(190,350,12,10,'#5a0f28',4)+el(155,340,11,7,'#ff5aab',0)+el(226,340,11,7,'#ff5aab',0)+p('M226 290q8 12 0 18q-8 -6 0 -18','#9fe4ff',3)+p('M140 282q8 12 0 18q-8 -6 0 -18','#9fe4ff',3);
  const fan=Array.from({length:6},(_,i)=>p(`M292 392L${292+Math.cos(-2.75+i*.36)*84} ${392+Math.sin(-2.75+i*.36)*84}L${292+Math.cos(-2.39+i*.36)*84} ${392+Math.sin(-2.39+i*.36)*84}Z`,i%2?P:Y,4)).join('')+ci(292,394,17,SK,4);
  S.put(g('screen',195,140,rc(30,20,330,244,'#6fc8ff',8,10,SV)+R(36,190,318,68,'#1761b0')+rc(58,140,30,52,'#a4442c',3)+p('M58 140L73 110L88 140Z','#3b8d8a',3)+crane(296,'c1')+crane(104,'c2')+g('ship',186,240,ship)+p('M36 248q20 -10 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0','none',4,WH))+
    g('man',190,470,man)+g('fan',292,394,fan)+
    rc(-10,466,410,30,K,4)+rc(14,442,180,40,RED,5)+tx(104,474,'BREAKING NEWS',28,WH)+rc(-10,492,410,40,WH,4)+g('tick',195,512,tx(420,522,'HAMBURG STOPS TO LOOK  *  HARBOUR STARES  *  SHIP BLUSHES  *  HAMBURG STOPS TO LOOK  *  HARBOUR STARES',24))+tw(372,300,14)+tw(20,330,11));
  S.tl('.screen',[[0,'scale(0)'],[100,'scale(0)'],[420,'scale(1.07)'],[560,'']]);
  slide(S,'.man',200,0,220);slide(S,'.fan',700,200,0);
  S.tl('.c1',[[0,''],[1300,''],[1650,'scale(-1,1)']],'ease-out');
  S.tl('.c2',[[0,'scale(-1,1)'],[1900,'scale(-1,1)'],[2200,'']],'ease-out');
  S.tl('.ship',[[0,'translate(150px,0px)'],[2300,'translate(-6px,0px)'],[2500,'translate(4px,0px) rotate(-5deg)'],[2800,'']],'linear');
  S.loop('.fan',['rotate(-18deg)','rotate(20deg)'],170,900);
  S.loop('.tick',['translateX(0px)','translateX(-640px)'],9000,0,{alt:false,ease:'linear'});
  S.after(150,()=>S.sfx('hit'));S.after(2500,()=>{S.sfx('pop');S.glit(186,180,70,1)});
});

/* ===== 26: five star review ===== */
add('review','odd_26',{bg:'linear-gradient(135deg,#d9d8e4,#8d8b93)',shadow:Y,vh:500,tdelay:550},S=>{
  const c=S.uid('c');
  const stars=[0,1,2,3,4].map(i=>{const x=59+i*68,y=272;return g('s'+i+' st',x,y,p(starD(x,y,36,18),Y,5)+(i>2?g('f'+i,x,y,ci(x-9,y-4,3.5,K,0)+ci(x+9,y-4,3.5,K,0)+(i>3?p(`M${x-7} ${y+9}q-9 4 0 7q-9 4 0 7`,'none',3.5):p(`M${x-8} ${y+9}q8 8 16 0`,'none',3.5))):''))}).join('');
  let bars='';[300,270,215].forEach((w,i)=>bars+=rc(45,352+i*30,w,14,SV,0,7));
  S.put(dots(K,.14)+g('card',195,250,rc(27,59,356,412,'rgba(18,16,18,.4)',0,24)+rc(17,47,356,412,WH,6,24)+
      `<defs><clipPath id="${c}"><circle cx="100" cy="142" r="62"/></clipPath></defs>`+ci(100,142,62,P,0)+`<g clip-path="url(#${c})">`+pic('horse',-52,75,300,300)+'</g>'+ci(100,142,62,'none',6)+
      tx(262,132,'A HORSE',40)+tx(262,170,'VERIFIED FAN',23,P)+rc(35,226,320,94,'#2b2730',5,16)+bars+
      g('help',195,434,rc(95,414,200,38,CY,4,19)+tx(195,441,'HELPFUL: 9999',23)))+
    stars+g('smack',335,210,big(330,214,'MWAH!',34,P,8,WH))+g('hf',304,230,heart(304,234,1.1))+tw(30,40,17)+tw(372,30,13)+tw(196,480,12));
  S.tl('.card',[[0,'translate(0px,520px) rotate(14deg)'],[380,'translate(0px,-14px) rotate(-3deg)'],[520,'']],'ease-out');
  S.q('.st').forEach((e,i)=>{const t=650+i*240,fr=[[0,'translate(0px,-420px) scale(3)',0],[t,'translate(0px,-420px) scale(3)',0],[t+170,'scale(.8)',1],[t+260,'scale(1.1)',1],[t+340,'',1]];
    if(i==4)fr.push([2250,'',1],[2500,'translate(14px,-6px) rotate(14deg)',1],[2720,'translate(-34px,0px) rotate(-22deg)',1]);
    if(i==3)fr.push([2720,'',1],[2850,'translate(-5px,0px) rotate(-16deg)',1]);
    S.tl(e,fr,'ease-in');S.after(t+170,()=>S.sfx('pop'))});
  shake(S,1780,10);
  pop(S,'.smack',2720,10);S.tl('.hf',[[0,'scale(0)',0],[2720,'scale(0)',0],[2900,'translate(0px,-20px) scale(1.4)',1],[3600,'translate(0px,-90px) scale(1)',0]]);
  pop(S,'.help',3100,4);
  S.after(2720,()=>{S.sfx('riff');S.glit(312,265,80,1.1)});
});


/* ===== 28: robot check, pick the legend ===== */
add('captcha','odd_28',{bg:'#e8e6ee',shadow:'#1f6fff',vh:540,tdelay:150,tin:[{transform:'scale(.6)',opacity:0},{transform:'none',opacity:1}]},(S,ctx)=>{
  const X=i=>24+(i%3)*116,Yt=i=>96+Math.floor(i/3)*116,cols=[P,CY,Y,VI,SV,OR,K,RED,'#2b2730'];
  const art=[
    crown(56,62,1.1),
    lips(56,56,1.5),
    p('M36 18H70V66L96 78Q102 98 84 100H60V86L52 100H36Z',K,4)+p('M36 34H70M36 50H70','none',4,SV),
    ci(56,62,32,SV)+p('M24 62H88M56 30Q30 62 56 94Q82 62 56 30M30 44H82M30 80H82M56 8V30','none',3),
    heart(56,58,2),
    p('M62 8L28 62H52L44 104L88 44H62L76 8Z',Y,5),
    star(56,58,42,WH,5),
    p('M10 46Q30 34 50 48H62Q82 34 102 46Q100 78 76 76Q62 74 58 58H54Q50 74 36 76Q12 78 10 46Z',P,5),
    flame(56,98,.62,OR)+flame(56,98,.34,Y)];
  /* every square is her: photo, zoom, left/right shift, up/down shift, mirrored */
  const shots=[['h14',1,0,0],['h05',1.05,0,4],['h15',1.75,0,14],['h19',1.6,-4,16,1],['h18',1,0,0],['h14',2.1,2,20,1],['h05',1.8,-18,18,1],['h15',1,0,0],['h19',1,0,0]];
  let tiles='';for(let i=0;i<9;i++){const [k,z,dx,dy,fl]=shots[i],url=ctx.img&&ctx.img(k),x=X(i),y=Yt(i),w=112*z;
    tiles+=g('tile',x+56,y+56,`<svg x="${x}" y="${y}" width="112" height="112" viewBox="0 0 112 112">`+R(0,0,112,112,cols[i])+`<circle cx="92" cy="18" r="46" fill="#fff" opacity=".18"/>`+(url?`<g${fl?' transform="translate(112 0) scale(-1 1)"':''}><image href="${url}" x="${(112-w)/2+dx}" y="${(112-w)/2+dy}" width="${w}" height="${w}" preserveAspectRatio="xMidYMid meet"/></g>`:art[i])+'</svg>'+rc(x,y,112,112,'none',4))}
  const order=[4,0,8,2,6,1,5,7,3];
  let checks='';for(let i=0;i<9;i++){const x=X(i)+86,y=Yt(i)+86;checks+=g('ck'+order.indexOf(i),x,y,ci(x,y,22,'#1f6fff',5,WH)+p(`M${x-11} ${y}l8 9l15 -18`,'none',7,WH))}
  S.put(g('card',195,270,rc(20,18,366,528,'rgba(18,16,18,.3)',0)+rc(12,8,366,528,WH,5)+R(24,20,342,66,'#1f6fff')+
      `<text x="38" y="46" font-family="Anton,Impact,sans-serif" font-size="19" fill="#fff">SELECT ALL SQUARES WITH</text><text x="38" y="76" font-family="Anton,Impact,sans-serif" font-size="30" fill="${Y}">A LEGEND</text>`+
      tiles+ci(48,488,17,'none',5,GR,'stroke-dasharray="76 30"')+tx(118,497,"I'M NOT A ROBOT",19,GR)+g('btn',312,489,rc(262,466,100,46,'#1f6fff',4,6)+tx(312,499,'VERIFY',26,WH)))+checks+
    g('all',195,268,at(195,268,1,rc(-166,-46,332,92,P,7,12,WH)+rc(-156,-36,312,72,'none',3,8,WH)+tx(0,19,'ALL OF THEM.',53,WH),-9))+
    g('cur',312,492,p('M312 488v44l12 -11l9 21l12 -5l-9 -20h17Z',WH,4))+tw(374,20,17,Y)+tw(16,300,14,P)+tw(384,440,12,CY));
  slide(S,'.card',60,0,120);
  S.q('.tile').forEach((e,i)=>S.tl(e,[[0,'scale(0)'],[250+i*55,'scale(0)'],[410+i*55,'scale(1.1)'],[480+i*55,'']]));
  const T=[850,1100,1300,1470,1620,1750,1860,1960,2050];
  T.forEach((t,k)=>{S.tl('.ck'+k,[[0,'scale(0)',0],[t,'scale(2.6)',0],[t+110,'scale(.85)',1],[t+180,'',1]]);S.after(t,()=>S.sfx('pop'))});
  S.tl('.cur',[[0,'translate(60px,120px)'],[1900,'translate(60px,120px)'],[2300,''],[2380,'scale(.75)'],[2480,''],[3100,'translate(70px,130px)']]);
  S.tl('.btn',[[0,''],[2350,''],[2430,'scale(.85)'],[2550,'']]);
  S.tl('.all',[[0,'scale(3.5)',0],[2500,'scale(3.5)',0],[2680,'scale(.92)',1],[2800,'',1]],'ease-in');shake(S,2680,14);
  S.loop('.all',['scale(1)','scale(1.05) rotate(2deg)'],600,2850);
  S.after(2680,()=>{S.sfx('hit');S.glit(195,268,130,1.5)});
});
})();
