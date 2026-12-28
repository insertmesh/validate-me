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
  const A=(node,frames,opt)=>{const a=node.animate(frames,opt);anims.push(a);return a};
  const txt=document.createElement('div');txt.className=pre+'txt';txt.textContent=ctx.text;
  const len=ctx.text.length;txt.style.fontSize=(len<=40?38:len<=65?31:26)*Math.min(1,H/780,W/380)+'px';
  root.appendChild(txt);
  if(o.bottom)txt.style.bottom='max(20px, env(safe-area-inset-bottom))';else txt.style.top='max(20px, env(safe-area-inset-top))';
  const areaTop=o.bottom?8:txt.offsetTop+txt.offsetHeight+16,areaBot=o.bottom?txt.offsetTop-14:H;
  const tin=o.tin||[{transform:'translateY(-40px) scale(1.15)',opacity:0},{transform:'rotate(-1.4deg)',opacity:1}];
  A(txt,rm?[{opacity:0},{opacity:1}]:tin,{duration:340,delay:o.tdelay!=null?o.tdelay:250,fill:'both',easing:'cubic-bezier(.2,1.4,.4,1)'});
  const VH=o.vh||600,s=Math.min(W/390,(areaBot-areaTop)/VH),ox=(W-390*s)/2,oy=o.bottom||o.mid?areaTop+(areaBot-areaTop-VH*s)/2:H-VH*s;
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox',`0 0 390 ${VH}`);
  svg.style.cssText=`position:absolute;left:${ox}px;top:${oy}px;width:${390*s}px;height:${VH*s}px;overflow:visible`;
  root.insertBefore(svg,txt);
  const S={root,svg,pre,rm,A,uid:k=>pre+k+n,
    put(m){svg.innerHTML=m;svg.querySelectorAll('[data-o]').forEach(e=>{const [x,y]=e.dataset.o.split(',');e.style.transformOrigin=`${x}px ${y}px`});
      svg.querySelectorAll('.pic image').forEach(im=>im.addEventListener('error',()=>{im.parentNode.querySelector('.ph').style.display='';im.remove()}))},
    q:sel=>[...svg.querySelectorAll(sel)],
    /* timeline [[ms,transform,opacity],...], holds the last step */
    tl(sel,steps,easing='ease-in-out'){const end=steps[steps.length-1][0]||1;
      const fr=steps.map(([t,tr,op])=>{const f={offset:t/end,easing};if(tr!=null)f.transform=tr||'none';if(op!=null)f.opacity=op;return f});
      if(steps[0][0]>0)fr.unshift({...fr[0],offset:0});
      (typeof sel==='string'?S.q(sel):[sel]).forEach(e=>rm?A(e,[{...fr[fr.length-1],offset:0},{...fr[fr.length-1],offset:1}],{duration:1,fill:'both'}):A(e,fr,{duration:end,fill:'both'}))},
    loop(sel,frames,d,delay=0,opt={}){if(rm)return;S.q(sel).forEach((e,i)=>A(e,frames.map(f=>typeof f==='string'?{transform:f}:f),{duration:d,delay:delay+i*(opt.stag||0),iterations:Infinity,direction:opt.alt===false?'normal':'alternate',easing:opt.ease||'ease-in-out'}))},
    after(ms,fn){timers.push(setTimeout(fn,rm?Math.min(ms,60):ms))},
    every(ms,fn){const t=setInterval(fn,ms);timers.push(t);return t},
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

/* ===== 15: game screen, mission passed ===== */
add('passed','odd_15',{bg:'linear-gradient(#3b1466,#ff1f8f 55%,#ff9a3d)',shadow:Y,vh:570,tbg:K,tfg:WH,tdelay:600},S=>{
  let city='';[[-60,330,70],[10,270,56],[66,350,50],[116,300,60],[176,360,44],[220,250,54],[274,330,62],[336,290,50],[386,340,70]].forEach(([x,y,w])=>{city+=R(x,y,w,520-y,'#2a0d40');for(let i=10;i<w-10;i+=18)for(let j=14;j<130;j+=30)city+=R(x+i,y+j,7,10,'#ffd60a')});
  let hearts='';[[70,330],[190,300],[310,325],[130,290],[260,285]].forEach(([x,y])=>hearts+=g('hh',x,y,heart(x,y,1.1)));
  S.put(g('cam',195,400,ci(195,330,110,Y,0)+city+R(-300,500,990,400,'#1a0a22')+g('gang',195,540,pic('m_grannies',10,262,370,278))+hearts)+
    g('mp',195,90,big(195,100,'MISSION PASSED!',56,Y,10))+g('rs',195,152,big(195,160,'RESPECT +0',42,WH,8).replace('<text','<text class="num"'))+
    g('stars',320,28,[0,1,2,3,4].map(i=>heart(262+i*29,26,.75,WH)).join(''))+
    g('map',48,530,ci(48,530,42,'#40304c',5)+p('M14 520L82 545M40 492L60 570','none',7,GR)+crown(52,522,.4))+
    g('bar1',195,-300,R(-300,-300,990,300,K))+g('bar2',195,900,R(-300,576,990,400,K))+tw(30,200,16)+tw(362,230,20)+tw(206,215,10));
  S.tl('.cam',[[0,'scale(1)'],[4200,'scale(1.16)']],'linear');
  S.tl('.gang',[[0,'translate(0px,320px)'],[150,'translate(0px,320px)'],[800,'']],'ease-out');
  S.tl('.mp',[[0,'scale(3.4)',0],[900,'scale(3.4)',0],[1150,'scale(.95)',1],[1280,'scale(1)',1]],'ease-in');shake(S,1150,11);
  pop(S,'.rs',1700,3);pop(S,'.stars',1500,4);pop(S,'.hh',2100);
  S.loop('.hh',['translateY(0px)','translateY(-26px)'],800,2500,{stag:130});
  const num=S.q('.num')[0];let v=0;
  S.after(1800,()=>{const t=S.every(40,()=>{v=Math.min(1000,v+40);num.textContent='RESPECT +'+v;if(v>=1000){clearInterval(t);S.glit(195,150,80,1.2)}})});
  if(S.rm)num.textContent='RESPECT +1000';
  S.after(1150,()=>S.sfx('hit'));S.after(1800,()=>S.sfx('crowd'));
});

/* ===== 16: the look over the shoulder ===== */
add('walked','odd_16',{bg:'linear-gradient(#6fc8ff,#e8e6ee 60%,#8d8b93)',shadow:RED,vh:540},S=>{
  let st='';[[-40,70,100,SV],[70,130,70,WH],[150,50,90,'#c9b7d8'],[250,110,80,WH],[340,60,90,SV]].forEach(([x,y,w,c])=>{st+=rc(x,y,w,400-y,c,3);for(let i=12;i<w-14;i+=26)for(let j=20;j<190;j+=44)st+=rc(x+i,y+j,14,24,GR,0)});
  const lab=(x,y,str,w)=>rc(x-w/2,y-22,w,34,WH,4,6)+tx(x,y+5,str,23);
  let paper='';for(let i=0;i<9;i++)paper+=rc(262+(i*7%11)-5,455-i*26,100,26,i%3?WH:'#e8e6ee',4,3)+p(`M${280} ${468-i*26}h${60-(i*13%30)}`,'none',3,GR);
  const face=ci(294,292,15,WH,4)+ci(334,292,15,WH,4)+ci(294,292,5,K,0)+ci(334,292,5,K,0)+el(314,337,13,19,K,3)+p('M276 270l30 -8M352 270l-30 -8','none',6);
  S.put(`<g opacity=".75">${st}</g>`+R(-300,400,990,500,'#a9a7b0')+p('M-300 400H690','none',5)+
    g('work',312,500,p('M274 370q-46 -10 -34 -56M350 370q42 -12 32 -62','none',9)+paper+face+p('M290 481v28M338 481v28','none',11)+lab(312,426,'MY RESPONSIBILITIES',150).replace('font-size="23"','font-size="16"'))+
    g('me',180,520,pic('m_guy',52,126,280,400,true)+lab(180,392,'ME',60))+
    g('her',76,530,`<g transform="translate(-18 0)">`+g('walk',76,530,pic('m_her',-42,206,226,330))+lab(76,372,'YOU',74)+'</g>')+
    g('bang',212,110,big(212,128,'!?',70,Y,11))+tw(30,200,18)+tw(128,250,13));
  S.tl('.her',[[0,'translate(330px,0px)'],[1100,'']],'linear');
  S.loop('.walk',['translateY(0px) rotate(-2deg)','translateY(-9px) rotate(2deg)'],320);
  S.tl('.me',[[0,''],[650,''],[950,'rotate(-9deg)'],[1300,'rotate(-6deg)']]);
  S.tl('.work',[[0,''],[1700,''],[1850,'translate(0px,-60px) rotate(8deg)'],[2050,''],[2150,'rotate(-4deg)'],[2300,'']]);
  S.loop('.work',['rotate(-1.5deg)','rotate(1.5deg)'],140,2400);
  pop(S,'.bang',1750,14);
  S.after(1000,()=>S.sfx('pop'));S.after(1800,()=>{S.sfx('hit');S.glit(76,190,60,1)});
});

/* ===== 17: two astronauts ===== */
add('always','odd_17',{bg:'#07040f',shadow:CY,vh:560,tdelay:500},S=>{
  let stars='';for(let i=0;i<60;i++){const x=(i*137)%520-60,y=(i*89)%640-60;stars+=ci(x,y,1+i%3*.7,WH,0)}
  const astro=(flag)=>p('M-44 0Q-52 -84 0 -92Q52 -84 44 0L48 92H14L0 44L-14 92H-48Z',WH,5)+rc(-32,-62,64,62,SV,4,12)+ci(0,-112,42,WH,5)+el(5,-112,27,25,'#241a44',4)+p('M-8 -124q10 -10 24 -4','none',5,CY)+(flag?rc(-40,-84,24,14,P,3):rc(-40,-84,24,14,CY,3));
  S.put(stars+g('earth',195,190,ci(195,190,142,'#1f8fff',7)+p('M80 130q40 -40 82 -22q10 30 -26 44q-6 40 -32 36q-34 -20 -24 -58ZM236 90q50 6 76 56q-22 14 -30 46q-30 8 -36 -26q-30 -18 -10 -76ZM170 260q40 -16 62 8q-8 36 -40 48q-30 -16 -22 -56Z','#e8e6ee',4)+
      p('M145 172q18 -20 38 0M222 172q18 -20 38 0','none',8)+p('M150 164l-12 -10M258 164l12 -10','none',5)+lips(202,228,1.35)+crown(195,42,1.8))+
    g('a1',92,420,at(92,440,1.05,astro(0),8))+
    g('a2',296,430,at(302,450,1.05,astro(1),-10)+g('can',262,400,p('M278 418L192 374L212 338L292 388Z',P,5)+el(202,356,12,23,K,4,K,'transform="rotate(28 202 356)"')+star(248,382,14,Y)))+
    g('b1',92,282,bubble(96,270,170,84,['WAIT. IT\'S','ALL ABOUT HER?'],21,'M80 305l6 30l24 -30Z'))+
    g('b2',300,296,bubble(296,292,160,70,['ALWAYS','HAS BEEN.'],25,'M300 322l12 26l12 -28Z',Y))+tw(40,60,12)+tw(350,330,15)+tw(30,230,9));
  S.tl('.earth',[[0,'translate(0px,480px) rotate(-60deg)'],[900,'']],'ease-out');
  slide(S,'.a1',300,-220,60,600);pop(S,'.b1',950);
  slide(S,'.a2',1350,240,120,600);pop(S,'.b2',2050);
  S.tl('.can',[[0,''],[2350,''],[2460,'translate(26px,16px) rotate(-8deg)'],[2800,'']]);
  S.loop('.a1',['translateY(0px) rotate(0deg)','translateY(-14px) rotate(-4deg)'],1600,1000);
  S.loop('.a2',['translateY(-6px) rotate(2deg)','translateY(10px) rotate(-2deg)'],1900,2900);
  S.loop('.earth',['rotate(-3deg)','rotate(3deg)'],2600,1000);
  S.after(2450,()=>{S.sfx('hit');S.glit(200,356,110,1.3)});S.after(3800,()=>S.glit(200,356,60,1));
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
add('wild','odd_19',{bg:'#eef6ff',bottom:true,shadow:K,vh:470,tin:[{transform:'scaleX(0)',opacity:0},{transform:'none',opacity:1}],tdelay:650},(S,ctx)=>{
  const hp=(x,y,name,cls)=>rc(x,y,180,66,WH,5,10)+tx(x+90,y+28,name,23)+tx(x+28,y+52,'HP',17,P)+rc(x+46,y+40,120,13,'#55505c',3,6)+g(cls,x+48,y+46,rc(x+48,y+42,116,9,'#39b6ff',0,4));
  const url=ctx.img&&(ctx.img('h15')||ctx.img('h18')),c=S.uid('h');
  const icon=p('M250 196L262 132H318L330 196Z',P,5)+p('M262 140q-34 6 -30 36M318 140q36 -6 34 -40','none',11,SK)+
    (url?`<defs><clipPath id="${c}"><circle cx="290" cy="92" r="46"/></clipPath></defs><image href="${url}" x="244" y="46" width="92" height="92" preserveAspectRatio="xMidYMid slice" clip-path="url(#${c})"/>`+ci(290,92,46,'none',6)
      :p('M244 136C226 30 354 30 336 136Z',SV,5)+ci(290,100,32,SK)+p('M274 96q7 -8 14 0','none',4)+ci(303,95,4,K,0)+lips(291,116,.4))+crown(290,38,.9);
  let hearts='';[0,1,2,3].forEach(i=>hearts+=g('shot',130,300,heart(130,300,1.2-i*.12)));
  S.put(R(-300,-300,990,460,'#bfe6ff')+el(290,200,110,30,'#d9a8ff',5)+el(100,438,150,42,'#d9a8ff',5)+
    g('foe',290,196,icon)+
    g('me',104,440,p('M46 440Q40 340 104 336Q168 340 162 440Z',VI,6)+p('M74 348v92M134 348v92','none',7,K)+ci(104,296,48,'#3a2a22',5)+p('M56 290Q62 236 116 250Q156 252 164 282L126 280Z',P,5)+el(58,300,11,17,SK,4)+el(150,300,11,17,SK,4))+
    g('h1',98,57,hp(8,24,'ICON  Lv. 99','f1'))+g('h2',290,333,hp(196,300,'ME  Lv. 2','f2'))+hearts+
    g('flirt',195,250,rc(130,226,130,48,Y,5,10)+tx(195,261,'FLIRT!',32))+
    g('wink',352,70,big(352,84,';)',42,P,7))+
    g('faint',104,250,big(108,252,'x_x',56,WH,9))+
    tw(230,60,14)+tw(362,170,16)+tw(200,120,10)+g('w1',195,0,R(-300,-300,990,536,K))+g('w2',195,470,R(-300,236,990,600,K)));
  S.tl('.w1',[[0,''],[150,''],[550,'translate(0px,-560px)']]);S.tl('.w2',[[0,''],[150,''],[550,'translate(0px,640px)']]);
  slide(S,'.foe',350,260,0,450);slide(S,'.me',350,-260,0,450);slide(S,'.h1',600,-240);slide(S,'.h2',600,240);
  S.tl('.flirt',[[0,'scale(0)'],[950,'scale(0)'],[1100,'scale(1.15)'],[1500,'scale(1)'],[1700,'scale(0)']]);
  S.q('.shot').forEach((e,i)=>S.tl(e,[[0,'',0],[1100+i*130,'',0],[1180+i*130,'translate(20px,-30px)',1],[1650+i*130,'translate(160px,-200px) scale(1.2)',1],[1800+i*130,'translate(170px,-215px) scale(.2)',0]]));
  pop(S,'.wink',2000);
  S.tl('.f2',[[0,''],[2200,''],[2700,'scaleX(.01)']]);
  S.tl('.me',[[0,'translate(-260px,0px)',0],[350,'translate(-260px,0px)',0],[800,'',1],[2650,'',1],[2950,'rotate(-82deg) translate(-20px,0px)',1]],'ease-in');
  pop(S,'.faint',2950);
  S.loop('.foe',['translateY(0px)','translateY(-10px)'],700,900);
  S.after(1100,()=>S.sfx('pop'));S.after(2950,()=>{S.sfx('hit');S.glit(290,90,70,1.1)});
});

/* ===== 20: man, butterfly, big question ===== */
add('goddess','odd_20',{bg:'linear-gradient(#35d6ff,#b8f0ff 70%,#6a2cff 70%)',shadow:Y,vh:540,tdelay:350},S=>{
  let lines='';for(let i=0;i<26;i++){const a=i/26*6.283;lines+=p(`M${195+Math.cos(a)*200} ${260+Math.sin(a)*230}L${195+Math.cos(a)*460} ${260+Math.sin(a)*520}`,'none',i%2?3:7,WH)}
  const wing=s=>g(s<0?'wl':'wr',292,190,`<g transform="translate(292 190) scale(${s} 1)">`+p('M6 -6C40 -86 100 -70 84 -16C76 6 40 6 6 4Z',P,5)+p('M6 6C50 0 80 30 58 56C36 74 14 44 6 14Z',Y,5)+ci(56,-34,11,WH,3)+ci(46,34,8,CY,3)+'</g>');
  S.put(g('lines',195,260,lines)+
    g('man',110,540,pic('m_nerd',-38,140,350,402))+
    g('fly',292,190,wing(-1)+wing(1)+el(292,196,13,40,K,0)+ci(292,148,24,SK)+ci(283,145,4,K,0)+ci(301,145,4,K,0)+p('M282 156q10 10 20 0','none',4)+crown(292,118,.75))+
    g('q',195,500,big(195,492,'IS THIS A GODDESS?',38,Y,9))+
    g('a',250,70,bubble(245,64,252,76,['YES,','BUTTERFLY MAN.'],28,'M276 98l20 30l10 -32Z'))+
    tw(60,120,16)+tw(365,300,14)+tw(200,250,11));
  S.tl('.man',[[0,'scale(1.8)',0],[450,'',1]],'ease-out');
  S.tl('.fly',[[0,'translate(160px,-160px) scale(.3)'],[400,'translate(-150px,-70px) scale(.6)'],[800,'translate(40px,90px) scale(.8)'],[1200,'']]);
  S.loop('.wl',['scaleX(1)','scaleX(.3)'],180);S.loop('.wr',['scaleX(1)','scaleX(.3)'],180);
  S.loop('.fly',['translate(0px,0px)','translate(-16px,-22px)'],800,1300);
  S.loop('.lines',['scale(1)','scale(1.07)'],240,0);
  pop(S,'.q',1150,3);pop(S,'.a',2200);
  S.after(1150,()=>S.sfx('pop'));S.after(2300,()=>{S.sfx('riff');S.glit(292,180,90,1.2)});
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

/* ===== 22: the brain gets bigger ===== */
add('brain','odd_22',{bg:'#0b0714',shadow:VI,vh:570,tdelay:300},S=>{
  const head=(x,y)=>p(`M${x-40} ${y+86}V${y+52}C${x-92} ${y-2} ${x-62} ${y-84} ${x+4} ${y-82}C${x+54} ${y-80} ${x+72} ${y-44} ${x+68} ${y-12}L${x+86} ${y+20}L${x+66} ${y+26}V${y+52}Q${x+58} ${y+66} ${x+30} ${y+60}L${x+30} ${y+86}Z`,'#4a3f63',4,WH);
  const brain=(x,y,s,f,line=K)=>at(x,y,s,p('M-40 16C-60 6 -52 -26 -30 -26C-28 -46 4 -48 12 -34C32 -48 54 -26 42 -10C60 4 44 30 22 22C10 38 -26 36 -40 16Z',f,4/s)+p('M-30 -6q16 -14 26 2t28 -4M-22 16q14 -12 28 0t26 -6M2 -32q-8 14 6 20','none',3.5/s,line));
  const row=(y,fill,label,extra,cls)=>g(cls,195,y+92,rc(-4,y,200,184,fill,0)+R(196,y,198,184,'#160f26')+label+`<g transform="translate(290 ${y+96}) scale(1.05)">${head(0,0)}</g>`+extra+p(`M-4 ${y+184}H394`,'none',5,WH));
  let gal='';for(let i=0;i<70;i++){const a=i*.45,r=8+i*1.35;gal+=ci(290+Math.cos(a)*r,462+Math.sin(a)*r*.62,1.2+i%4*.8,[WH,CY,P,Y][i%4],0)}
  let disco='';for(let i=-4;i<=4;i++)disco+=p(`M${290+i*11} 420q${i*3} 40 0 80M246 ${460+i*10}h88`,'none',2,WH);
  S.put(row(2,WH,tx(96,108,'LIKE HER',38),brain(286,70,.65,'#e59ac0'),'r1')+
    row(190,CY,tx(96,292,'LOVE HER',38),g('glow',292,256,ci(292,256,58,'#ff1f8f',0,K,'opacity=".55"'))+brain(290,256,1,P,WH),'r2')+
    row(378,Y,tx(96,458,'BUILD HER',34)+tx(96,500,'AN APP',38,P),g('gal',290,462,gal)+g('disc',290,460,ci(290,458,44,SV,4)+disco+ci(290,458,44,'none',4))+g('ph',366,520,rc(348,486,38,66,K,4,8,WH)+R(353,494,28,46,P)+heart(367,516,.55,WH)),'r3')+
    tw(214,400,16,Y)+tw(372,410,13,CY)+tw(226,540,11,P));
  slide(S,'.r1',100,-430);slide(S,'.r2',800,430);
  S.tl('.r3',[[0,'scale(2.6)',0],[1700,'scale(2.6)',0],[2000,'scale(.96)',1],[2150,'',1]],'ease-in');shake(S,2000,13);
  S.loop('.glow',['scale(.8)','scale(1.15)'],600);
  S.loop('.gal',['rotate(-25deg) scale(.9)','rotate(25deg) scale(1.12)'],2200,2100);
  S.loop('.disc',['rotate(-10deg) scale(1)','rotate(10deg) scale(1.09)'],450,2100);
  S.loop('.ph',['rotate(-8deg)','rotate(8deg)'],380,2200);
  S.after(250,()=>S.sfx('pop'));S.after(950,()=>S.sfx('pop'));S.after(2000,()=>{S.sfx('hit');S.glit(290,460,120,1.4)});
});

/* ===== 23: the speechless Shiba ===== */
add('doge','odd_23',{bg:'radial-gradient(circle at 50% 65%,#ffe566,#ffb300)',shadow:VI,vh:560,tin:[{transform:'rotate(-180deg) scale(.1)',opacity:0},{transform:'rotate(1deg)',opacity:1}]},S=>{
  const com="'Comic Sans MS','Chalkboard SE','Comic Neue',cursive";
  const word=(x,y,str,f,size=33)=>g('wd',x,y,tx(x,y,str,size,f,`stroke="${K}" stroke-width="7" paint-order="stroke" font-weight="bold"`,com));
  S.put(g('sun',195,330,Array.from({length:10},(_,i)=>`<path transform="rotate(${i*36} 195 330)" d="M195 330L140 -250H250Z" fill="#fff" opacity=".25"/>`).join(''))+
    g('dog',195,520,pic('m_shiba',5,70,380,430))+
    g('jaw',170,292,p('M148 292C148 380 96 440 112 488Q170 550 228 488C244 440 192 380 192 292Q170 306 148 292Z','#5a0f28',6)+el(171,490,40,28,'#ff6fae',4)+p('M171 472v30','none',3)+p('M153 297l6 17l8 -12l8 14l8 -14l7 11l4 -17','none',4,WH))+
    word(92,70,'much wow',P)+word(290,104,'such woman',VI,30)+word(84,478,'very hot',RED,36)+word(318,500,'so crown',CY)+word(328,228,'wow',WH,42)+
    g('el',195,180,big(195,44,'. . .',60,WH,10))+tw(40,200,18)+tw(350,340,14));
  S.tl('.dog',[[0,'translate(420px,0px) rotate(25deg)'],[550,'translate(-18px,0px) rotate(-5deg)'],[750,'']],'ease-out');
  S.q('.wd').forEach((e,i)=>{const t=700+i*300;S.tl(e,[[0,'scale(0)',0],[t,'scale(0) rotate(-20deg)',0],[t+160,'scale(1.2) rotate(6deg)',1],[t+260,`rotate(${i%2?5:-6}deg)`,1]])});
  S.tl('.jaw',[[0,'scale(1,0)',0],[2300,'scale(1,0)',0],[2301,'scale(1,0)',1],[2480,'scale(1.05,1.18)',1],[2620,'scale(1,.92)',1],[2750,'',1]],'ease-in');
  pop(S,'.el',2750,3);shake(S,2480,10);
  S.loop('.sun',['rotate(0deg)','rotate(360deg)'],26000,0,{alt:false,ease:'linear'});
  S.loop('.wd text',['translateY(-5px)','translateY(6px)'],700,0,{stag:120});
  S.after(700,()=>S.sfx('pop'));S.after(2480,()=>{S.sfx('hit');S.glit(195,420,70,1.1)});
});

/* ===== 24: yelling bear, calm cat ===== */
add('yelling','odd_24',{bg:K,shadow:RED,vh:500,tdelay:200},S=>{
  const a=S.uid('a'),b=S.uid('b');
  const bear=pic('bear',10-66*.46,112-64*.46+4,720*.56,1052*.56);
  /* a white cat who is not impressed, paws crossed on the table */
  const cat=p('M232 360Q222 250 293 246Q364 250 354 360Z',WH,5)+p('M231 196L224 122L272 156Q293 150 314 156L362 122L355 196Q372 262 293 266Q214 262 231 196Z',WH,5)+
    p('M234 140l6 36l22 -18ZM352 140l-6 36l-22 -18Z','#ffb3d6',0)+[262,324].map(x=>el(x,205,17,11,Y,4)+el(x,207,4,8,K,0)+p(`M${x-21} 200H${x+21}`,'none',8)).join('')+
    p('M286 226h14l-7 8Z',P,3)+p('M281 247q12 -7 24 0M293 234v8','none',4)+p('M252 228l-44 -6M253 240l-42 10M334 228l44 -6M333 240l42 10','none',2.5)+
    el(272,356,38,15,WH,5)+el(318,358,38,15,WH,5)+p('M300 352v12M312 350v13','none',3);
  let shout='';[[30,70,-40],[96,44,-10],[170,66,35]].forEach(([x,y,r])=>shout+=at(x,y,1,p('M0 -30L10 20L-10 20Z',Y,4),r));
  S.put(`<defs><clipPath id="${a}"><rect x="2" y="6" width="190" height="470"/></clipPath><clipPath id="${b}"><rect x="198" y="6" width="190" height="470"/></clipPath></defs>`+
    g('lf',97,240,`<g clip-path="url(#${a})">`+R(2,6,190,470,'#c4123c')+el(40,90,90,80,'#ff7a1a',0,K,'opacity=".5"')+g('yell',90,470,bear)+g('sh',100,80,shout)+'</g>'+rc(2,6,190,470,'none',6,0,WH))+
    g('rt',293,240,`<g clip-path="url(#${b})">`+R(198,6,190,470,'#e8e6ee')+rc(236,40,114,80,SV,5)+p('M293 40v80','none',5)+g('cat',290,370,cat)+
      R(198,352,190,130,'#8a4a2b')+p('M198 352H388','none',7)+el(292,420,70,22,WH,5)+el(292,418,44,12,SV,3)+crown(292,405,.8)+p('M208 396v60M376 396v60','none',7,SV)+'</g>'+rc(198,6,190,470,'none',6,0,WH))+
    g('me',97,450,big(97,455,'ME',54,WH,9))+g('kn',293,115,bubble(284,82,150,52,['I KNOW.'],29,'M292 106l6 26l16 -28Z'))+
    tw(180,20,13)+tw(372,330,15)+tw(214,150,10));
  slide(S,'.lf',60,0,520,300);slide(S,'.rt',700,0,-520,300);
  S.loop('.yell',['translate(-3px,0px) rotate(-2.5deg) scale(1.02)','translate(4px,-4px) rotate(2.5deg) scale(1.08)'],120,400,{ease:'linear'});
  S.loop('.sh',['scale(.85)','scale(1.18)'],200);
  pop(S,'.me',500);pop(S,'.kn',2200,4);
  S.tl('.cat',[[0,''],[1900,''],[2300,'translate(0px,-10px) scale(1.07)']]);
  S.after(400,()=>S.sfx('crowd'));S.after(2250,()=>{S.sfx('pop');S.glit(292,370,50,.9)});
});

/* ===== 25: breaking news from the harbour ===== */
add('news','odd_25',{bg:'linear-gradient(#0d2a7a,#10164a)',shadow:RED,vh:550,tin:[{transform:'translateX(-110%)',opacity:1},{transform:'none',opacity:1}]},S=>{
  const crane=(x,cls)=>p(`M${x-16} 234L${x-6} 110M${x+16} 234L${x+6} 110M${x-12} 190l22 -30M${x+12} 190l-22 -30`,'none',5,K)+g(cls,x,106,rc(x-12,94,62,16,RED,4)+p(`M${x+38} 110v40`,'none',3)+rc(x+28,148,20,14,Y,3)+rc(x-30,88,26,28,WH,4,4)+ci(x-24,101,5,K,0)+ci(x-11,101,5,K,0)+heart(x-17,78,.55));
  const ship=rc(150,188,44,30,WH,4)+p('M110 214H262L240 250H128Z',K,4)+rc(204,176,18,40,RED,4)+ci(162,203,6,K,0)+ci(181,203,6,K,0)+heart(172,170,.6);
  let smoke='';[0,1,2].forEach(i=>smoke+=g('sm',213,170,ci(213,160-i*20,8+i*3,WH,3)));
  const man=p('M108 470Q112 372 190 368Q268 372 272 470Z','#2b2a33',6)+p('M170 370L190 420L210 370Z',WH,4)+p('M184 376h12l6 46l-12 14l-12 -14Z',P,4)+ci(190,322,52,SK,5)+p('M138 314Q132 252 196 262Q250 258 243 316Q220 284 180 290Q150 292 138 314Z','#6b3b22',5)+
    heart(170,318,.75)+heart(212,318,.75)+el(190,350,12,10,'#5a0f28',4)+el(155,340,11,7,'#ff5aab',0)+el(226,340,11,7,'#ff5aab',0)+p('M226 290q8 12 0 18q-8 -6 0 -18','#9fe4ff',3)+p('M140 282q8 12 0 18q-8 -6 0 -18','#9fe4ff',3);
  const fan=Array.from({length:6},(_,i)=>p(`M292 392L${292+Math.cos(-2.75+i*.36)*84} ${392+Math.sin(-2.75+i*.36)*84}L${292+Math.cos(-2.39+i*.36)*84} ${392+Math.sin(-2.39+i*.36)*84}Z`,i%2?P:Y,4)).join('')+ci(292,394,17,SK,4);
  S.put(g('screen',195,140,rc(30,20,330,244,'#6fc8ff',8,10,SV)+R(36,190,318,68,'#1761b0')+rc(58,140,30,52,'#a4442c',3)+p('M58 140L73 110L88 140Z','#3b8d8a',3)+crane(296,'c1')+crane(104,'c2')+smoke+g('ship',186,240,ship)+p('M36 248q20 -10 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0','none',4,WH))+
    g('man',190,470,man)+g('fan',292,394,fan)+
    rc(-10,466,410,30,K,4)+rc(14,442,180,40,RED,5)+tx(104,474,'BREAKING NEWS',28,WH)+rc(-10,492,410,40,WH,4)+g('tick',195,512,tx(420,522,'HAMBURG STOPS TO LOOK  *  HARBOUR STARES  *  SHIP BLUSHES  *  HAMBURG STOPS TO LOOK  *  HARBOUR STARES',24))+tw(372,300,14)+tw(20,330,11));
  S.tl('.screen',[[0,'scale(0)'],[100,'scale(0)'],[420,'scale(1.07)'],[560,'']]);
  slide(S,'.man',200,0,220);slide(S,'.fan',700,200,0);
  S.tl('.c1',[[0,''],[1300,''],[1650,'scale(-1,1)']],'ease-out');
  S.tl('.c2',[[0,'scale(-1,1)'],[1900,'scale(-1,1)'],[2200,'']],'ease-out');
  S.tl('.ship',[[0,'translate(150px,0px)'],[2300,'translate(-6px,0px)'],[2500,'translate(4px,0px) rotate(-5deg)'],[2800,'']],'linear');
  S.loop('.fan',['rotate(-18deg)','rotate(20deg)'],170,900);
  S.loop('.sm',[{transform:'translate(0px,0px)',opacity:1},{transform:'translate(18px,-22px)',opacity:.2}],900,0,{stag:200});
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

/* ===== 27: arcade fight that is already over ===== */
add('finish','odd_27',{bg:'linear-gradient(#1a0530,#7a0f3c 62%,#1b1218 62%)',shadow:Y,vh:550,tbg:K,tfg:Y,tdelay:650},S=>{
  let pil='';[[-30],[62],[292],[384]].forEach(([x])=>pil+=rc(x,96,40,290,'#3a1d33',5)+rc(x-8,80,56,22,'#55304a',5));
  const bar=(x,name,full,cls)=>rc(x,6,170,30,K,4,0,Y)+(full?g(cls,x+5,21,rc(x+5,11,160,20,Y,0)):g(cls,x+165,21,rc(x+5,11,160,20,RED,0)))+tx(x+85,62,name,24,WH);
  const c=S.uid('c');
  const eye=x=>el(x,0,52,26,WH,5)+ci(x+4,1,21,VI,4)+ci(x+4,1,10,K,0)+ci(x+12,-8,7,WH,0)+p(`M${x-56} -2Q${x} -46 ${x+56} -6l16 -18M${x+40} -26l12 -20M${x+14} -34l6 -20`,'none',9);
  S.put(ci(195,190,100,'#ffe9a8',0)+pil+R(-300,386,990,400,'#2a1a22')+p('M-300 386H690M-40 550L110 386M430 550L280 386M195 550V386','none',4,'#55304a')+
    bar(8,'HIM',false,'hp1')+bar(212,'HER',true,'hp2')+tx(195,30,'VS',24,WH)+
    g('man',195,500,el(195,488,170,20,'rgba(0,0,0,.5)',0)+pic('m_muscle',0,296,390,205))+
    g('birds',92,326,[0,1,2].map(i=>g('bd',60+i*32,326+(i%2)*14,heart(60+i*32,326+(i%2)*14,.85))).join(''))+
    g('fin',195,170,big(195,190,'FINISH HIM!',76,RED,14,Y))+g('oh',195,190,big(195,196,'OH.',88,WH,12))+
    g('eyes',195,185,R(-300,128,990,116,K)+p('M-300 128H690M-300 244H690','none',8,P)+`<g transform="translate(195 186)">`+g('lk',0,0,eye(-84)+eye(84))+'</g>')+
    g('win',195,190,big(195,188,'FLAWLESS',66,Y,12)+big(195,252,'LOOK',66,P,12))+tw(344,110,15)+tw(40,140,12));
  S.tl('.man',[[0,'scale(1.5)'],[900,'']]);
  S.tl('.hp1',[[0,'scaleX(.04)'],[100,'scaleX(.04)']]);S.tl('.hp2',[[0,'scaleX(0)'],[800,'']]);
  S.tl('.fin',[[0,'scale(4)',0],[300,'scale(4)',0],[500,'scale(.95)',1],[600,'scale(1)',1],[1350,'scale(1)',1],[1500,'scale(.2)',0]],'ease-in');shake(S,500,12);
  S.tl('.oh',[[0,'scale(0)',0],[1500,'scale(0)',0],[1650,'scale(1.2)',1],[1750,'',1],[2100,'',1],[2200,'',0]]);
  S.tl('.eyes',[[0,'translate(-700px,0px)'],[2100,'translate(-700px,0px)'],[2350,''],[3300,''],[3550,'translate(700px,0px)']]);
  S.tl('.lk',[[0,''],[2400,''],[2600,'translate(-6px,6px) scale(1,.55)'],[2800,'']]);
  pop(S,'.win',3500,4);
  S.loop('.bd',['translateY(-12px) rotate(-14deg)','translateY(12px) rotate(14deg)'],480,0,{stag:160});
  S.after(500,()=>S.sfx('hit'));S.after(2200,()=>S.sfx('riff'));S.after(3500,()=>{S.sfx('crowd');S.glit(195,200,100,1.3)});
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
  const keys=['h14','h15','h18','h19','h05'],slots={0:'h14',2:'h15',4:'h19',6:'h18',8:'h05'};
  let tiles='';for(let i=0;i<9;i++){const url=slots[i]&&ctx.img&&ctx.img(slots[i]),x=X(i),y=Yt(i);
    tiles+=g('tile',x+56,y+56,`<svg x="${x}" y="${y}" width="112" height="112" viewBox="0 0 112 112">`+R(0,0,112,112,cols[i])+`<circle cx="92" cy="18" r="46" fill="#fff" opacity=".18"/>`+(url?`<image href="${url}" width="112" height="112" preserveAspectRatio="xMidYMid slice"/>`:art[i])+'</svg>'+rc(x,y,112,112,'none',4))}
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
