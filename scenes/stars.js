/* Animated comic scenes. Contract: README.md in this folder. Performers are cut-out sticker pictures in scenes/img/<name>.webp;
   stage, props and light are drawn here in SVG. A missing picture shows a glitter-star sticker in its place. */
(function(){
'use strict';
const INK='#121012',PINK='#ff1f8f',CREAM='#ece8dc',WHITE='#faf8f1',SKIN='#f5c9a6',SHADE='#dc9c7e',RED='#c41239',DRED='#7d0a26',GOLD='#ffd23e';

/* ---------- shape helpers ---------- */
const f=n=>Math.round(n*10)/10;
/* smooth closed shape through points; "x,y!" is a sharp corner */
function S(str,open){
  const p=str.trim().split(/\s+/).map(s=>{const c=s.endsWith('!'),a=s.replace('!','').split(',').map(Number);return{x:a[0],y:a[1],c}});
  const n=p.length,at=i=>open?p[Math.max(0,Math.min(n-1,i))]:p[(i+n)%n];
  let d='M'+p[0].x+' '+p[0].y;
  for(let i=0;i<(open?n-1:n);i++){
    const a=at(i-1),b=at(i),c=at(i+1),e=at(i+2),k=1/6;
    const c1=b.c?[b.x,b.y]:[b.x+(c.x-a.x)*k,b.y+(c.y-a.y)*k];
    const c2=c.c?[c.x,c.y]:[c.x-(e.x-b.x)*k,c.y-(e.y-b.y)*k];
    d+='C'+f(c1[0])+' '+f(c1[1])+' '+f(c2[0])+' '+f(c2[1])+' '+c.x+' '+c.y;
  }
  return open?d:d+'Z';
}
const P=(d,fill,extra)=>`<path d="${d}" fill="${fill}" ${extra||''}/>`;
const B=(pts,fill,extra)=>P(S(pts),fill,extra);
const Ln=(pts,w,col,extra)=>`<path d="${S(pts,true)}" fill="none" stroke="${col||INK}" stroke-width="${w||3}" ${extra||''}/>`;
const C=(x,y,r,fill,extra)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra||''}/>`;
const E=(x,y,rx,ry,fill,extra)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra||''}/>`;
const R=(x,y,w,h,fill,extra)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra||''}/>`;
/* tapered limb through points with a width at each point */
function limb(pts,ws,fill,extra){
  const sm=[];
  for(let i=0;i<pts.length-1;i++){
    const a=pts[Math.max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[Math.min(pts.length-1,i+2)];
    for(let j=0;j<(i===pts.length-2?9:8);j++){
      const t=j/8,t2=t*t,t3=t2*t;
      const v=k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(3*b[k]-a[k]-3*c[k]+d[k])*t3);
      sm.push([v(0),v(1),ws[i]+(ws[i+1]-ws[i])*t]);
    }
  }
  const L=[],Rr=[];
  sm.forEach((q,i)=>{const a=sm[Math.max(0,i-1)],b=sm[Math.min(sm.length-1,i+1)];let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
    L.push(f(q[0]-dy*q[2]/2)+' '+f(q[1]+dx*q[2]/2));Rr.push(f(q[0]+dy*q[2]/2)+' '+f(q[1]-dx*q[2]/2))});
  const e=sm[sm.length-1][2]/2,s=sm[0][2]/2;
  return P(`M${L.join('L')}A${f(e)} ${f(e)} 0 0 0 ${Rr[Rr.length-1]}L${Rr.reverse().join('L')}A${f(s)} ${f(s)} 0 0 0 ${L[0]}Z`,fill,extra);
}
/* animatable group: name, pivot */
const G=(a,x,y,inner,extra)=>`<g data-a="${a}" style="transform-origin:${x}px ${y}px" ${extra||''}>${inner}</g>`;
const T=(x,y,r,s,inner)=>`<g transform="translate(${x} ${y}) rotate(${r||0}) scale(${s||1})">${inner}</g>`;
function spark(x,y,r,fill,a){const s=`<path d="M${x} ${y-r}Q${x} ${y} ${x+r} ${y}Q${x} ${y} ${x} ${y+r}Q${x} ${y} ${x-r} ${y}Q${x} ${y} ${x} ${y-r}Z" fill="${fill||WHITE}"/>`;return a?G(a,x,y,s):s}
/* hands, drawn with the wrist at 0,0 and the fingers going up (-y) */
function hand(x,y,rot,sc,type,skin,mirror){
  const k=skin||SKIN;let h='';
  if(type==='open') h=B('-12,2 -16,-14 -27,-26 -24,-32 -16,-28 -10,-22 -15,-47 -10,-52 -5,-46 -2,-27 -1,-55 5,-59 9,-54 8,-27 13,-50 19,-51 20,-45 16,-23 24,-37 29,-36 29,-30 20,-10 12,3',k)+Ln('-7,-16 2,-12 11,-15',2);
  else if(type==='fist') h=B('-14,3 -19,-14 -17,-28 -9,-33 -1,-30 5,-34 13,-31 19,-24 18,-6 11,4',k)+Ln('-9,-32 -9,-20',2.5)+Ln('1,-31 2,-19',2.5)+Ln('11,-30 10,-19',2.5)+B('-18,-12 -6,-18 7,-14 9,-8 2,-6 -10,-7',k);
  else h=B('-13,3 -18,-13 -15,-26 -7,-27 -7,-52 -2,-57 4,-53 4,-27 12,-27 18,-20 17,-4 10,4',k)+Ln('4,-27 3,-16',2.5)+Ln('11,-24 10,-14',2.5)+B('-17,-11 -5,-17 6,-12 2,-6 -9,-6',k);
  return T(x,y,rot,sc,(mirror?'<g transform="scale(-1 1)">':'<g>')+h+'</g>');
}
/* sticker: black offset shadow, white border, then the drawing itself */
function sticker(inner){return `<g transform="translate(7 10)"><g class="X-shadow">${inner}</g></g><g class="X-halo">${inner}</g><g class="X-fig">${inner}</g>`}
function rays(x,y,col,a){let d='';for(let i=0;i<14;i++){const u=i/14*6.283,v=u+.2;d+=`M${x} ${y}L${f(x+Math.cos(u)*640)} ${f(y+Math.sin(u)*640)}L${f(x+Math.cos(v)*640)} ${f(y+Math.sin(v)*640)}Z`}
  return G(a||'rays',x,y,P(d,col))}
function ball(x,y,r,a){
  let s=C(x,y,r,'#cfd4dc',`stroke="${INK}" stroke-width="4"`);
  const cols=['#fff','#8e96a6','#e8ecf2','#ff8cc6','#aab2c0'];
  for(let j=-4;j<4;j++){const y0=y+j*r/4,w=Math.sqrt(Math.max(0,r*r-Math.pow((j+.5)*r/4,2)));
    for(let i=0;i<8;i++){const x0=x-w+i*w/4;s+=R(f(x0+1),f(y0+1),f(w/4-2),f(r/4-2),cols[(i*3+j*2+40)%5])}}
  s+=C(x,y,r,'none',`stroke="${INK}" stroke-width="4"`)+spark(x-r*.4,y-r*.45,r*.45);
  return G(a||'ball',x,y-r*3,Ln(`${x},${y-r*4} ${x},${y-r}`,3,'#cfd4dc')+G('spin',x,y,s));
}
const star=(x,y,r,fill,a)=>{let p='';for(let i=0;i<10;i++){const u=i*Math.PI/5-1.57,q=i%2?r*.45:r;p+=f(x+Math.cos(u)*q)+','+f(y+Math.sin(u)*q)+' '}const s=`<polygon points="${p}" fill="${fill}" stroke="${INK}" stroke-width="3"/>`;return a?G(a,x,y,s):s};

/* ---------- runner: layer, text, timers ---------- */
function run(id,ctx,build){
  const L=ctx.layer,W=ctx.W,H=ctx.H,rm=!!ctx.rm,anims=[],timers=[];
  const text=String(ctx.text||'');
  const size=Math.round((text.length>75?25:text.length>48?28:text.length>24?33:44)*Math.min(1,W/390)*(H<720?.88:1));
  const later=(ms,fn)=>timers.push(setTimeout(fn,ms));
  const sc=build(ctx);
  const root=document.createElement('div');
  root.className='sc-'+id+'-root';
  root.innerHTML=`<style>
.sc-${id}-root{position:absolute;inset:0;overflow:hidden;background-color:#171317;color:${INK}}
.sc-${id}-root svg{display:block;overflow:visible}
.sc-${id}-bg{position:absolute;left:0;width:100%}
.sc-${id}-art{position:absolute;left:50%;bottom:0;width:390px;height:580px;margin-left:-195px;transform-origin:50% 100%}
.sc-${id}-stage,.sc-${id}-stage>svg{position:absolute;left:0;top:0;width:390px;height:580px}
.sc-${id}-stage>svg{pointer-events:none}
.sc-${id}-cut,.sc-${id}-cut>div{position:absolute}
.sc-${id}-cut>div{left:0;top:0;width:100%;height:100%;transform-origin:50% 100%}
.sc-${id}-cut img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:contain;object-position:50% 100%;filter:drop-shadow(5px 8px 0 #0008)}
.sc-${id}-cut svg{width:100%;height:100%}
.sc-${id}-bg{top:0;height:100%}
.sc-${id}-art g{stroke-linejoin:round;stroke-linecap:round}
.sc-${id}-fig{stroke:${INK};stroke-width:3.5}
.sc-${id}-halo *{fill:#fff!important;stroke:#fff!important;stroke-width:15px!important}
.sc-${id}-shadow *{fill:#000!important;stroke:#000!important;stroke-width:14px!important;fill-opacity:.55;stroke-opacity:.55}
.sc-${id}-halo text,.sc-${id}-shadow text{display:none}
.sc-${id}-dots{position:absolute;inset:0;background-image:radial-gradient(#ffffff2b 24%,transparent 27%);background-size:11px 11px}
.sc-${id}-txt{position:absolute;left:14px;right:14px;top:calc(env(safe-area-inset-top) + ${H<720?14:30}px);padding:${H<720?'10px 12px':'15px 14px'};text-align:center;font-family:'Permanent Marker',cursive;font-size:${size}px;line-height:1.17;background:${WHITE};border:4px solid ${INK};box-shadow:0 0 0 4px ${PINK},7px 10px 0 4px #000a;transform:rotate(-1.6deg);z-index:2}
.sc-${id}-txt>span{display:inline-block;margin:0 .14em}
</style>
<div class="sc-${id}-bg"></div><div class="sc-${id}-dots"></div>
<div class="sc-${id}-art" aria-hidden="true"><div class="sc-${id}-stage" data-a="stage" style="transform-origin:195px 580px"></div></div>
<div class="sc-${id}-txt"></div>`;
  L.appendChild(root);
  const q=s=>root.querySelector('.sc-'+id+'-'+s);
  const txt=q('txt'),art=q('art');
  text.split(/\s+/).forEach((w,i)=>{if(i)txt.appendChild(document.createTextNode(' '));const s=document.createElement('span');s.textContent=w;txt.appendChild(s)});
  /* drawing units are 390 x 580, standing on the bottom edge */
  const top=txt.offsetTop+txt.offsetHeight+14;
  const fit=Math.min(W/390,(H-top)/580);
  art.style.transform='scale('+fit+')';
  const scoped=s=>s.replace(/X-/g,'sc-'+id+'-');
  q('stage').innerHTML=scoped(sc.art);
  root.querySelectorAll('img').forEach(im=>im.addEventListener('error',function miss(){
    if(im.dataset.alt){im.src='scenes/img/'+im.dataset.alt+'.webp';delete im.dataset.alt;return}
    im.removeEventListener('error',miss);const d=document.createElement('div');d.innerHTML=scoped(noPic);im.replaceWith(d.firstChild)}));
  q('bg').innerHTML=`<svg width="100%" height="100%" viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice"><g>${sc.bg||''}</g></svg>`;

  const A=(name,kf,o)=>{if(rm)return;root.querySelectorAll(`[data-a="${name}"]`).forEach(el=>anims.push(el.animate(kf,Object.assign({fill:'both',easing:'ease-in-out'},typeof o==='number'?{duration:o}:o))))};
  const loop=(name,kf,dur,delay,o)=>A(name,kf,Object.assign({duration:dur,delay:delay||0,iterations:Infinity,fill:'none'},o||{}));
  const sfx=(n,ms)=>later(ms||0,()=>ctx.sfx&&ctx.sfx(n));
  /* x,y in drawing units */
  const glit=(x,y,n,spread,ms)=>later(ms||0,()=>{if(rm||!ctx.glitter)return;const b=art.getBoundingClientRect(),o=L.getBoundingClientRect(),s=b.width/390;
    ctx.glitter(b.left-o.left+x*s,b.top-o.top+y*s,n,spread)});
  /* comic jolt of the whole stage */
  const shake=(ms,a)=>{a=a||1;A('stage',[tr(),tr(-9*a,6*a,-1*a),tr(8*a,-4*a,1*a),tr(-5*a,3*a),tr(3*a,-1*a),tr()],{duration:330,delay:ms,fill:'none',composite:'add'})};

  anims.push(txt.animate(rm?[{opacity:0},{opacity:1}]:[{opacity:0,transform:'scale(1.7) rotate(6deg)'},{opacity:1,transform:'scale(.94) rotate(-3deg)',offset:.7},{opacity:1,transform:'scale(1) rotate(-1.6deg)'}],{duration:300,delay:380,fill:'both'}));
  loop('rays',[{transform:'rotate(0deg)'},{transform:'rotate(25.7deg)'}],5200,0,{easing:'linear'});
  sc.go({A,loop,sfx,glit,shake,later,q,root,txt,anims,rm});
  return function stop(){timers.forEach(clearTimeout);timers.length=0;anims.forEach(a=>a.cancel());anims.length=0};
}
const add=(id,lines,build)=>(window.SCENES=window.SCENES||[]).push({id,lines,play:ctx=>run(id,ctx,build)});
const tr=(x,y,r,sx,sy)=>({transform:`translate(${x||0}px,${y||0}px) rotate(${r||0}deg) scale(${sx==null?1:sx},${sy==null?(sx==null?1:sx):sy})`});
const k=(o,t)=>Object.assign({offset:o},t);
const twinkle=s=>{for(let i=0;i<6;i++)s.loop('tw'+i,[tr(0,0,0,.2),tr(0,0,45,1.15),tr(0,0,90,.2)],1500+i*170,i*230)};
const sparks=pts=>pts.map((p,i)=>spark(p[0],p[1],p[2],i%2?WHITE:'#ffc4e2','tw'+i)).join('');

/* ---------- cut-out pictures and comic extras ---------- */
const V=inner=>`<svg viewBox="0 0 390 580">${inner}</svg>`;
const noPic=`<svg viewBox="0 0 390 580" preserveAspectRatio="xMidYMax meet">${star(195,330,180,PINK)+star(195,330,112,WHITE)+spark(120,220,34,GOLD)+spark(290,420,26,WHITE)}</svg>`;
/* where the drawn part sits inside each picture: width, height, left, top, right, bottom (pixels of the file) */
const BOX={mgk_blond:[720,1052,61,27,708,1027],mgk_point:[720,1052,84,28,661,1022],
  yungblud:[720,1052,153,38,575,1007],yung_chair:[720,1052,25,45,699,987],mare:[720,1052,60,35,698,1031],rostock:[720,1052,54,47,663,1012],
  bibiza:[720,1052,111,45,646,1019],djs:[900,900,85,79,814,809],eidinger:[720,1052,15,38,705,997],eidinger2:[720,1052,37,29,697,1017],
  lars_disco:[720,1052,96,29,600,1019],taylor:[720,1052,180,50,627,1006]};
/* the figure (not the file) is centred on cx, stands on bottom and is as big as maxW x maxH allows. data-a names: a, a-in */
function pic(a,name,cx,bottom,maxW,maxH,extra,fallback){
  const [w,h,x0,y0,x1,y1]=BOX[name],k=Math.min(maxW/(x1-x0),maxH/(y1-y0)),ox=f((x0+x1)/2/w*100),oy=f(y1/h*100),o=`transform-origin:${ox}% ${oy}%`;
  extra=extra?extra.replace('50% 100%',ox+'% '+oy+'%'):`style="${o}"`;
  return `<div class="X-cut" style="left:${f(cx-(x0+x1)/2*k)}px;top:${f(bottom-y1*k)}px;width:${f(w*k)}px;height:${f(h*k)}px"><div data-a="${a}" ${extra}><div data-a="${a}-in" style="${o};position:absolute;left:0;top:0;width:100%;height:100%"><img src="scenes/img/${name}.webp" ${fallback?`data-alt="${fallback}"`:''} alt="" draggable="false"></div></div></div>`;
}
const hero=(a,name,cx,extra,maxH,maxW,fallback)=>pic(a,name,cx||195,576,maxW||386,maxH||576,extra,fallback);
function burst(a,x,y,r,fill,n){let p='';n=n||16;for(let i=0;i<n*2;i++){const u=i*Math.PI/n,q=i%2?r*.68:r*(i%4?1:.86);p+=f(x+Math.cos(u)*q)+','+f(y+Math.sin(u)*q)+' '}
  return G(a,x,y,`<polygon points="${p}" fill="${fill}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`)}
const word=(a,x,y,rot,size,fill,line,t)=>G(a,x,y,T(x,y+size*.35,rot,1,`<text text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="${size}" fill="${fill}" stroke="${line}" stroke-width="${f(size*.2)}" stroke-linejoin="round" paint-order="stroke">${t}</text>`));
const floor=(y,rx)=>E(195,y||566,rx||170,18,'#000','opacity=".5"');
/* slam: falls in big, squashes, settles. side: flies in from left (-1) or right (1) */
function slam(s,name,delay,side){
  s.A(name,side?[k(0,tr(side*430,-90,side*28)),k(.55,tr(-side*14,0,-side*6)),k(.75,tr(side*5,0,side*3)),tr()]
    :[k(0,tr(0,-720,-8)),k(.55,tr(0,0,0)),k(.75,tr(0,-30,3)),tr()],{duration:760,delay:delay||0,easing:'ease-out'});
  s.A(name+'-in',[k(0,tr(0,0,0,.9,1.12)),k(.55,tr(0,0,0,.94,1.08)),k(.66,tr(0,0,0,1.14,.85)),k(.82,tr(0,0,0,.96,1.05)),tr()],{duration:760,delay:delay||0});
}
/* swap one picture for another with a squash */
function swap(s,from,to,at){
  s.A(from,[{opacity:1},{opacity:0}],{duration:1,delay:at,fill:'both'});
  s.A(to,[{opacity:0},{opacity:1}],{duration:1,delay:at,fill:'both'});
  s.A(to+'-in',[tr(0,0,0,1.2,.78),tr(0,0,0,.92,1.1),tr(0,0,0,1.04,.97),tr()],{duration:420,delay:at,fill:'none'});
}
const popIn=(s,name,delay)=>s.A(name,[{opacity:0,transform:'scale(.1) rotate(-30deg)'},{opacity:1,transform:'scale(1.18) rotate(6deg)',offset:.7},{opacity:1,transform:'none'}],{duration:420,delay:delay});
/* the picture that is not yet (or no longer) on stage; with reduced motion only the last one shows */
const hidden='style="opacity:0;transform-origin:50% 100%"';

/* =================== 1. pink punk rocker =================== */
add('mgk',['ref_01','ref_02','ref_03'],ctx=>{
  const dye=ctx.lineId==='ref_01';
  const first=dye?'mgk_blond':'mgk_point',last='mgk_point';
  const art=V(burst('boom',195,330,200,dye?CREAM:PINK)+sparks([[30,60,18],[356,100,20],[26,300,12],[364,420,16],[50,470,11],[330,30,12]])+floor())+
    hero('a',first,195,hidden)+hero('b',last,195)+
    V(word('chord',312,70,14,42,GOLD,INK,'KRRANG!')+
      G('notes',195,300,star(34,230,24,GOLD)+star(358,250,19,WHITE)+B('22,380 50,370! 38,398 60,392! 22,440! 32,406 12,410',GOLD,`stroke="${INK}" stroke-width="4"`)+B('350,350 378,342! 364,368 386,366! 348,416! 358,378 338,380',GOLD,`stroke="${INK}" stroke-width="4"`)));
  return{art,bg:rays(195,520,'#ff1f8f')+C(195,520,190,'#171317'),go(s){
    const at=dye?1150:950;
    s.A('a',[{opacity:1},{opacity:1}],{duration:at});
    slam(s,'a',0,-1);
    swap(s,'a','b',at);
    s.A('boom',[{opacity:0,transform:'scale(.1)'},{opacity:0,transform:'scale(.1)',offset:.6},{opacity:1,transform:'scale(1.25) rotate(12deg)',offset:.82},{opacity:1,transform:'none'}],{duration:at+260});
    popIn(s,'chord',at);s.A('notes',[{opacity:0},{opacity:0,offset:.8},{opacity:1}],{duration:at+150});
    s.shake(at,1.4);
    s.loop('b-in',[tr(),tr(0,0,0,1.035,.965),tr(0,-10,0,.985,1.02),tr()],520,at+450);
    s.loop('b',[tr(0,0,-2.2),tr(0,0,2.2),tr(0,0,-2.2)],2080,at+450);
    s.loop('boom',[tr(0,0,0),tr(0,0,22.5)],2600,at+300,{easing:'linear'});
    s.loop('chord',[tr(0,0,-4),tr(0,0,6,1.12),tr(0,0,-4)],520,at+450);
    s.loop('notes',[tr(),tr(0,-10,0,1.05),tr()],1040,at);
    twinkle(s);s.sfx('riff',150);s.sfx('hit',at);
    s.glit(195,dye?90:540,dye?70:44,1.4,at);if(dye){s.sfx('pop',at);s.glit(195,120,40,1,at+250)}else s.glit(100,300,24,.9,at+500);
  }};
});

/* =================== 2. eyeliner, tongue out, pink socks =================== */
add('yungblud',['ref_04','ref_05'],ctx=>{
  const jelly=ctx.lineId==='ref_05';
  const hearts=[[36,250,1.2],[352,230,1],[44,100,.8],[344,100,1.3],[30,420,.9],[362,400,1]].map((p,i)=>G('heart'+i,p[0],p[1],T(p[0],p[1],i%2?14:-12,p[2],B('0,-8 12,-20 26,-10 22,8 0,28! -22,8 -26,-10 -12,-20',PINK,`stroke="${INK}" stroke-width="4"`)))).join('');
  const art=V(sparks([[30,50,18],[356,60,14],[24,330,12],[368,320,18],[60,500,10]])+floor()+hearts)+
    (jelly?hero('a','yungblud',195,hidden,545)+hero('b','yung_chair',195):hero('b','yungblud',195,'',545))+
    V((jelly?word('oof',318,110,14,46,WHITE,INK,'THUD!'):word('oof',322,110,14,48,GOLD,INK,'BOING!'))+
      G('dust',195,560,[[60,556],[330,556]].map(p=>T(p[0],p[1],0,1,B('-44,12 -36,-12 -16,-8 -6,-28 18,-24 24,-6 46,-10 48,14',CREAM,`stroke="${INK}" stroke-width="3.5"`))).join(''),'opacity="0"'));
  return{art,bg:R(0,0,390,844,'#ff1f8f')+rays(195,500,'#171317')+C(195,500,180,'#171317'),go(s){
    for(let i=0;i<6;i++){popIn(s,'heart'+i,700+i*90);s.loop('heart'+i,[tr(),tr(0,-14,0,1.12),tr()],900+i*130,1200+i*90)}
    twinkle(s);s.sfx('crowd',150);
    if(!jelly){
      s.A('b',[k(0,tr(0,-720,10)),k(.3,tr(0,0,0)),k(.52,tr(0,-120,-9)),k(.74,tr(0,0,0)),k(.87,tr(0,-40,4)),tr()],{duration:1180,easing:'linear'});
      s.A('b-in',[k(0,tr(0,0,0,.88,1.16)),k(.3,tr(0,0,0,1.18,.8)),k(.42,tr(0,0,0,.9,1.1)),k(.52,tr()),k(.74,tr(0,0,0,1.14,.85)),k(.87,tr(0,0,0,.96,1.05)),tr()],1180);
      s.loop('b',[tr(0,0,-3),tr(0,-30,0),tr(0,0,3),tr(0,-30,0),tr(0,0,-3)],1240,1180,{easing:'ease-out'});
      s.loop('b-in',[tr(0,0,0,1.07,.92),tr(0,0,0,.97,1.03),tr(0,0,0,1.07,.92)],620,1180);
      popIn(s,'oof',800);s.loop('oof',[tr(0,0,-5),tr(0,0,6,1.1),tr(0,0,-5)],620,1250);
      s.shake(350);s.shake(870,.7);s.sfx('pop',350);s.sfx('hit',870);s.glit(130,560,30,1,360);s.glit(260,560,30,1,870);
    }else{
      /* bounces in, the legs turn to jelly, down on the chair */
      const at=1750;
      s.A('a',[{opacity:1},{opacity:1}],{duration:at});
      s.A('a',[tr(-430,0,-18),k(.55,tr(0,-60,8)),tr()],{duration:600,fill:'none'});
      s.A('a-in',[tr(),k(.12,tr(0,0,0,1.14,.86)),k(.24,tr()),
        {offset:.34,transform:'skewX(13deg) scale(1.05,.95)'},{offset:.44,transform:'skewX(-14deg) scale(1.08,.9)'},{offset:.54,transform:'skewX(15deg) scale(1.1,.86)'},
        {offset:.66,transform:'skewX(-16deg) scale(1.13,.8)'},{offset:.8,transform:'skewX(17deg) scale(1.18,.72)'},{offset:1,transform:'skewX(-8deg) scale(1.3,.55)'}],{duration:at-450,delay:450,easing:'linear'});
      swap(s,'a','b',at);
      popIn(s,'oof',at);
      s.A('dust',[{opacity:0,transform:'scale(.4)'},{opacity:1,transform:'scale(1.15)',offset:.3},{opacity:0,transform:'translate(0,-20px) scale(1.4)'}],{duration:800,delay:at});
      s.shake(at,1.6);
      s.loop('b',[tr(0,0,-2),tr(0,0,2),tr(0,0,-2)],1800,at+420);
      s.loop('b-in',[tr(),tr(0,0,0,1.03,.96),tr()],900,at+420);
      s.sfx('pop',500);s.sfx('hit',at);s.glit(195,480,56,1.4,at);
    }
  }};
});

/* =================== 3. wild mare / rock singer =================== */
const micStand=(x,top,a)=>G(a||'mic',x,560,limb([[x,top+20],[x,540]],[9,9],'#cfd4dc')+B(`${x-48},560! ${x-6},532 ${x+6},532 ${x+48},560!`,'#8e96a6')+
  T(x,top,-18,1,B('-17,-20 0,-28 17,-20 19,0 10,14 -10,14 -19,0','#cfd4dc')+Ln('-16,-12 16,-12',2)+Ln('-18,-2 18,-2',2)+Ln('-6,-26 -6,12',2)+Ln('7,-26 7,12',2)+R(-9,14,18,30,INK)+R(-11,14,22,7,PINK)));
const spot=(x,y,w,a)=>G(a,x,y,`<polygon points="${x-14},${y} ${x+14},${y} ${x+w},844 ${x-w},844" fill="#fff" opacity=".13"/>`+C(x,y,22,CREAM,`stroke="${INK}" stroke-width="5"`));
add('hengstin',['ref_06','ref_07'],ctx=>ctx.lineId==='ref_07'?singer():(()=>{
  const art=V(E(195,562,185,24,'#f4e9c8','opacity=".3"')+sparks([[36,60,20],[352,90,18],[356,250,12],[26,240,14],[366,470,12],[220,20,14]]))+
    hero('a','mare',214)+
    V(G('dust',220,556,B('150,556 176,536 204,544 224,526 250,546 286,544 304,558 280,570 170,570',CREAM,`stroke="${INK}" stroke-width="3.5"`),'opacity="0"')+
      word('yell',320,60,12,48,PINK,WHITE,'HIIIH!'));
  return{art,bg:rays(195,600,'#4a1036')+spot(60,110,150,'sp1')+spot(330,110,150,'sp2'),go(s){
    s.A('a',[k(0,tr(430,30,24)),k(.45,tr(0,0,16)),k(.72,tr(0,0,-11)),k(.86,tr(0,0,5)),tr()],1100);
    s.loop('a',[tr(),tr(0,-8,-7),tr(),tr(0,0,3),tr()],1900,1150);
    s.loop('a-in',[tr(),tr(0,0,0,.98,1.025),tr()],950,1150);
    s.A('dust',[{opacity:0,transform:'scale(.3)'},{opacity:1,transform:'scale(1.3)',offset:.3},{opacity:0,transform:'scale(1.7)'}],{duration:900,delay:500});
    popIn(s,'yell',900);s.loop('yell',[tr(0,0,-4),tr(0,0,6,1.12),tr(0,0,-4)],700,1350);
    s.loop('sp1',[tr(0,0,-10),tr(0,0,6),tr(0,0,-10)],2600);s.loop('sp2',[tr(0,0,10),tr(0,0,-6),tr(0,0,10)],2600);
    s.shake(500,1.3);twinkle(s);s.sfx('hit',500);s.sfx('crowd',800);s.glit(214,180,56,1.3,900);s.glit(214,555,30,1,520);
  }};
})());
function singer(){
  const waves=[0,1,2].map(i=>G('wave'+i,120,250,Ln(`${96-i*30},${196-i*20} ${76-i*34},${252} ${96-i*30},${308+i*20}`,11-i*2,i===1?PINK:WHITE))+
    G('waveR'+i,270,250,Ln(`${294+i*30},${196-i*20} ${314+i*34},${252} ${294+i*30},${308+i*20}`,11-i*2,i===1?PINK:WHITE))).join('');
  const art=V(burst('boom',195,300,190,'#7c1450',20)+waves+sparks([[30,60,18],[356,70,14],[36,440,12],[362,410,18],[330,510,10]])+floor())+
    hero('a','rostock',195)+
    V(word('yell',96,470,-14,62,PINK,WHITE,'AAAH!'));
  return{art,bg:rays(195,320,'#5c0f3c')+spot(330,0,180,'sp1')+spot(60,0,180,'sp2'),go(s){
    slam(s,'a',0);s.shake(420,1.4);
    s.loop('a',[tr(-3,0,-1.5),tr(3,1,1.5),tr(-3,0,-1.5)],180,900,{easing:'linear'});
    s.loop('a-in',[tr(),tr(0,0,0,1.04,1.06),tr()],520,900);
    [0,1,2].forEach(i=>['wave','waveR'].forEach((n,j)=>s.loop(n+i,[{opacity:0,transform:`translate(${j?-30:30}px,0) scale(.7)`},{opacity:1,transform:'none'},{opacity:0,transform:`translate(${j?34:-34}px,0) scale(1.2)`}],1000,800+i*200)));
    popIn(s,'yell',850);s.loop('yell',[tr(0,0,-4),tr(0,0,5,1.1),tr(0,0,-4)],520,1300);
    s.loop('boom',[tr(),tr(0,0,0,1.09),tr()],520,900);
    s.loop('sp1',[tr(0,0,-8),tr(0,0,8),tr(0,0,-8)],2600);s.loop('sp2',[tr(0,0,8),tr(0,0,-8),tr(0,0,8)],2600);
    /* the sound shakes the letters */
    if(!s.rm)s.txt.querySelectorAll('span').forEach((w,i)=>s.anims.push(w.animate([tr(0,0,0),tr(-2,1.5,-3),tr(2,-2,3),tr(-1,-1,-1),tr(0,0,0)],{duration:460,delay:900+(i%3)*60,iterations:Infinity})));
    twinkle(s);s.sfx('riff',150);s.sfx('crowd',850);s.glit(100,250,36,1,900);s.glit(300,200,30,1,1100);
  }};
}

/* =================== 4. Vienna night =================== */
add('bibiza',['ref_08'],()=>{
  let wheel=C(195,180,158,'none',`stroke="${CREAM}" stroke-width="7"`)+C(195,180,136,'none',`stroke="${CREAM}" stroke-width="3"`),cabins='';
  for(let i=0;i<12;i++){const a=i*Math.PI/6,x=f(195+Math.cos(a)*158),y=f(180+Math.sin(a)*158);
    wheel+=Ln(`195,180 ${x},${y}`,2.5,'#b9b4c8')+C(x,y,5,GOLD);
    cabins+=`<g transform="translate(${x} ${y})">`+G('cabin',0,0,R(-17,2,34,28,RED,`stroke="${INK}" stroke-width="3" rx="4"`)+B('-21,5 0,-6 21,5',CREAM,`stroke="${INK}" stroke-width="3"`)+R(-11,10,9,10,GOLD)+R(3,10,9,10,GOLD))+'</g>'}
  const wheelArt=G('wheel',195,180,wheel+cabins)+C(195,180,16,PINK,`stroke="${INK}" stroke-width="4"`)+limb([[195,190],[120,420]],[10,14],'#8e96a6')+limb([[195,190],[270,420]],[10,14],'#8e96a6');
  /* the elegant row: flat silhouettes in suits; first looking away, then the sunglasses turn to you */
  const rim=`stroke="${PINK}" stroke-width="3.5"`,dark='#0d0a12';
  const glasses=B('-27,-9 -5,-11 -4,3 -15,10 -25,5','#e9f6ff',`stroke="${WHITE}" stroke-width="2"`)+B('5,-11 27,-9 25,5 15,10 4,3','#e9f6ff',`stroke="${WHITE}" stroke-width="2"`)+Ln('-6,-6 6,-6',3,WHITE)+Ln('-21,-3 -14,-6',3,PINK)+Ln('10,-3 17,-6',3,PINK);
  const heads=[['-30,-10 -26,-36 0,-44 28,-36 30,-10 24,18 0,34 -24,18',''],['-44,30 -38,-24 0,-48 38,-24 44,30 22,20 0,34 -22,20',''],['-30,-8 -30,-30! -34,-52! 34,-52! 30,-30! 30,-8 24,18 0,34 -24,18',''],['-30,-10 -28,-30 -6,-58 10,-46 30,-36 30,-10 24,18 0,34 -24,18','']];
  const suits=heads.map((h,i)=>{const x=52+i*95,y=318+(i%2)*16;
    return G('suit'+i,x,y+200,T(x,y,0,1,
      B('-46,78 -20,42 20,42 46,78 52,230 -52,230',dark,rim)+B('-13,42 0,86 13,42',CREAM)+B('-8,44 0,50 8,44 8,56 0,50 -8,56',i%2?PINK:RED)+R(-9,22,18,24,dark)+
      G('turn'+i,0,30,G('face'+i,0,0,B(h[0],dark,rim)+glasses)+G('rear'+i,0,0,B(h[0],dark,rim)+Ln('30,-6 40,4 30,8',3.5,PINK),'opacity="0"'))))}).join('');
  const art=V(G('wheelin',195,180,wheelArt)+
    B('0,430 40,430 40,402 62,402 74,380 86,402 120,402 120,430 270,430 270,406 300,406 318,366 336,406 390,406 390,540 0,540','#0e0b14',`stroke="${PINK}" stroke-width="2"`)+
    suits+sparks([[30,30,13],[362,40,16],[20,200,10],[372,230,11],[90,8,9],[310,6,10]]))+
    hero('a','bibiza',195,'',500)+
    V(word('q',60,150,-12,40,GOLD,INK,'WER?!'));
  return{art,bg:R(0,0,390,844,'#1d1640')+[[40,300],[330,330],[70,200],[350,190],[200,260],[20,420],[370,440]].map(p=>spark(p[0],p[1],7)).join('')+C(330,250,34,'#fff3c4')+C(344,240,30,'#1d1640'),go(s){
    s.A('wheelin',[{opacity:0,transform:'scale(.6) rotate(-60deg)'},{opacity:1,transform:'none'}],900);
    s.loop('wheel',[tr(0,0,0),tr(0,0,360)],16000,0,{easing:'linear'});
    s.loop('cabin',[tr(0,0,0),tr(0,0,-360)],16000,0,{easing:'linear'});
    slam(s,'a',200);s.shake(620,.7);
    for(let i=0;i<4;i++){const d=800+i*380;
      s.A('suit'+i,[tr(0,360),tr(0,-14),tr()],{duration:500,delay:i*90});
      s.A('face'+i,[{opacity:0},{opacity:0,offset:.49},{opacity:1,offset:.5},{opacity:1}],{duration:320,delay:d});
      s.A('rear'+i,[{opacity:1},{opacity:1,offset:.49},{opacity:0,offset:.5},{opacity:0}],{duration:320,delay:d});
      s.A('turn'+i,[tr(0,0,0),tr(0,0,0,.12,1),tr(0,-8,i%2?8:-8,1.18),tr(0,0,i%2?5:-5)],{duration:420,delay:d});
      s.sfx('pop',d+150);s.glit(52+i*95,310,10,.5,d+200)}
    popIn(s,'q',2300);s.loop('q',[tr(0,0,-4),tr(0,0,5,1.1),tr(0,0,-4)],1200,2750);
    s.loop('a',[tr(0,0,-2.5),tr(0,0,2.5),tr(0,0,-2.5)],2400,1000);
    s.loop('a-in',[tr(),tr(0,5,0,1.02,.98),tr()],600,1000);
    twinkle(s);
  }};
});

/* =================== 5. two DJs =================== */
add('koletzki',['ref_09'],()=>{
  const armHand=(x,y,a,i)=>G(a,x,y+90,sticker(limb([[x,y+110],[x,y]],[30,18],i%2?PINK:'#8e96a6')+hand(x,y+4,(i%3-1)*10,1.05,i%3===1?'point':i%3?'fist':'open')));
  const crowd=[[22,552],[78,574],[134,558],[256,558],[312,574],[368,550]].map((p,i)=>armHand(p[0],p[1],'h'+(i%2),i)).join('');
  const art=V(ball(195,56,44)+sparks([[56,50,18],[326,60,14],[24,180,12],[370,190,16],[120,110,9],[270,30,10]]))+
    pic('a','djs',195,540,420,440)+
    V(crowd+word('drop',320,88,14,44,GOLD,INK,'DROP!'));
  return{art,bg:rays(195,200,'#3d1453')+spot(20,60,130,'sp1')+spot(370,60,130,'sp2')+[[60,620],[340,560],[30,360],[360,300],[130,300],[260,330]].map((p,i)=>G('dot'+i%3,p[0],p[1],C(p[0],p[1],13,i%2?PINK:'#7ce0ff','opacity=".7"'))).join(''),go(s){
    const beat=500;
    s.A('ball',[tr(0,-420),tr(0,26),tr(0,-8),tr()],900);
    slam(s,'a',150);
    s.loop('a',[tr(0,0,-2),tr(0,-12,0),tr(0,0,2),tr(0,-12,0),tr(0,0,-2)],beat*2,1000);
    s.loop('a-in',[tr(0,0,0,1.04,.95),tr(0,0,0,.99,1.01),tr(0,0,0,1.04,.95)],beat,1000);
    s.loop('ball',[tr(0,0,-3),tr(0,0,3),tr(0,0,-3)],2000,900);
    s.loop('spin',[tr(),tr(0,0,0,.93,1),tr()],1000,900);
    s.loop('h0',[tr(0,44,-7),tr(0,0,4),tr(0,44,-7)],beat*2,500);s.loop('h1',[tr(0,0,6),tr(0,44,-5),tr(0,0,6)],beat*2,500);
    for(let i=0;i<3;i++)s.loop('dot'+i,[{opacity:.15},{opacity:1},{opacity:.15}],1000,i*330);
    popIn(s,'drop',900);s.loop('drop',[tr(0,0,-4),tr(0,0,5,1.15),tr(0,0,-4)],beat*2,1350);
    s.shake(580,1.2);twinkle(s);for(let t=0;t<4;t++)s.sfx('hit',350+t*beat);s.sfx('crowd',900);s.glit(195,56,50,1.4,800);s.glit(195,500,30,1.2,1800);
  }};
});

/* =================== 6. actor with ruff and paper crown =================== */
add('eidinger',['ref_10','ref_11'],ctx=>{
  const disco=ctx.lineId==='ref_11',at=1750;
  const curtain=(x,w)=>{let s=R(x,0,w,844,DRED);for(let i=x+8;i<x+w;i+=26)s+=R(i,0,11,844,RED);return s};
  const stageBg=R(0,0,390,844,'#1a1014')+spot(195,-10,230,'sp1')+G('curL',0,0,curtain(-20,62))+G('curR',390,0,curtain(348,62));
  const clubBg=R(0,0,390,844,'#171030')+rays(195,430,'#3b2378')+[[40,400],[350,330],[60,640],[340,620],[200,270],[370,520],[24,520],[120,740],[300,200]].map((p,i)=>G('dot'+i%3,p[0],p[1],C(p[0],p[1],18,['#ff1f8f','#7ce0ff','#ffd23e'][i%3],'opacity=".8"'))).join('');
  const actor=extra=>hero('a','eidinger2',195,extra,0,0,'eidinger');
  const art=V((disco?G('boom0',195,300,burst('spin0',195,300,196,GOLD,22))+burst('boom',195,300,210,PINK,22)+ball(48,70,42):burst('boom',195,300,196,GOLD,22))+
      floor()+sparks([[34,150,16],[360,56,18],[26,430,12],[366,420,14],[330,500,10],[150,20,12]]))+
    (disco?actor(hidden)+hero('b','lars_disco',195,'',545):actor())+
    (disco?V(G('crown',195,110,crownShape(195,110,1.5),'opacity="0"')+word('w1',318,128,12,46,PINK,WHITE,'DISCO!')):
      V(word('w1',330,120,14,46,WHITE,INK,'SEIN!')));
  return{art,bg:disco?G('club',0,0,clubBg)+G('theatre',0,0,stageBg,'opacity="0"'):stageBg,go(s){
    slam(s,'a',150);s.shake(570,1.2);s.A('curL',[tr(150),tr()],800);s.A('curR',[tr(-150),tr()],800);
    s.sfx('hit',570);
    if(!disco){
      popIn(s,'boom',560);s.loop('boom',[tr(0,0,0),tr(0,0,16.4)],2400,1000,{easing:'linear'});
      popIn(s,'w1',900);s.loop('w1',[tr(0,0,-5),tr(0,0,6,1.1),tr(0,0,-5)],1300,1350);
      /* one huge theatrical gesture after the other: lean back, throw forward, hold */
      s.loop('a',[tr(),k(.16,tr(-14,0,-7)),k(.3,tr(16,-6,8)),k(.62,tr(14,-4,7)),k(.8,tr(-3,0,-2)),tr()],2600,1100);
      s.loop('a-in',[tr(),k(.16,tr(0,0,0,1.05,.94)),k(.3,tr(0,0,0,.95,1.07)),k(.4,tr(0,0,0,1.02,.98)),k(.5,tr()),tr()],2600,1100);
      s.sfx('crowd',950);s.glit(330,110,40,1.1,900);s.glit(70,200,24,1,1900);
      s.loop('sp1',[tr(0,0,-5),tr(0,0,5),tr(0,0,-5)],2800);
    }else{
      const beat=520;
      /* theatre first ... */
      s.A('theatre',[{opacity:1},{opacity:0}],{duration:160,delay:at});
      popIn(s,'boom0',560);
      s.A('boom0',[{opacity:1},{opacity:0}],{duration:1,delay:at,composite:'replace',fill:'forwards'});
      /* ... he winds up, spins like a top ... */
      s.A('a',[tr(),k(.14,tr(0,26,0,1.12,.86)),k(.3,tr(0,-20,0,-1,1.05)),k(.48,tr(0,-40,0,1,1.05)),k(.62,tr(0,-55,0,-1,1.08)),k(.76,tr(0,-60,0,1,1.08)),k(.88,tr(0,-60,0,-.6,1.12)),tr(0,-60,0,.05,1.2)],{duration:800,delay:at-800,easing:'linear',fill:'forwards'});
      /* ... and comes out of the spin as the disco */
      s.A('a',[{opacity:1},{opacity:0}],{duration:1,delay:at});
      s.A('b',[{opacity:0},{opacity:1}],{duration:1,delay:at});
      s.A('b',[tr(0,-60,0,.05,1.2),k(.25,tr(0,-70,0,-1.12,1.1)),k(.45,tr(0,-40,0,1.15,1.05)),k(.68,tr(0,20,0,1.2,.82)),k(.85,tr(0,-20,0,.96,1.05)),tr()],{duration:700,delay:at,fill:'none'});
      popIn(s,'boom',at);s.loop('boom',[tr(0,0,0),tr(0,0,16.4)],1500,at+420,{easing:'linear'});
      s.A('crown',[{opacity:0,transform:'none'},{opacity:1,transform:'none',offset:.01},{opacity:1,transform:'translate(-150px,-60px) rotate(-260deg) scale(1.2)',offset:.3},{opacity:1,transform:'translate(-280px,540px) rotate(-700deg)'}],{duration:1000,delay:at,easing:'ease-in'});
      s.A('ball',[tr(0,-460),tr(0,-460),k(.6,tr(0,24)),tr()],{duration:600,delay:at-200});
      s.loop('ball',[tr(0,0,-5),tr(0,0,5),tr(0,0,-5)],2100,at+500);s.loop('spin',[tr(),tr(0,0,0,.93,1),tr()],1000);
      popIn(s,'w1',at+200);s.loop('w1',[tr(0,0,-6),tr(0,0,7,1.18),tr(0,0,-6)],beat*2,at+650);
      s.loop('b',[tr(-14,0,-7),tr(0,-24,0),tr(14,0,7),tr(0,-24,0),tr(-14,0,-7)],beat*4,at+700);
      s.loop('b-in',[tr(0,0,0,1.06,.93),tr(0,0,0,.97,1.04),tr(0,0,0,1.06,.93)],beat,at+700);
      for(let i=0;i<3;i++)s.loop('dot'+i,[{opacity:.1,transform:'scale(.5)'},{opacity:1,transform:'scale(1.3)'},{opacity:.1,transform:'scale(.5)'}],beat*2,i*340);
      s.shake(at,2);s.sfx('pop',at-700);s.sfx('riff',at);s.sfx('crowd',at+200);for(let t=1;t<4;t++)s.sfx('hit',at+t*beat);
      s.glit(195,300,80,1.8,at);s.glit(48,70,40,1.2,at+350);
    }
    twinkle(s);
  }};
});

/* ---------- her picture or a glitter silhouette with a crown ---------- */
const herPic=ctx=>{for(const key of ['h14','h15','h18','h19','h05']){const u=ctx.img&&ctx.img(key);if(u)return u}return null};
const crownShape=(x,y,sc)=>T(x,y,0,sc,B('-34,14! -40,-22! -20,-4! 0,-30! 20,-4! 40,-22! 34,14!',GOLD)+Ln('-32,4 32,4',3,'#c08a10')+C(-40,-22,6,PINK)+C(0,-30,7,PINK)+C(40,-22,6,PINK));

/* =================== 7. theatre =================== */
add('thalia',['ref_12','ref_13'],ctx=>{
  const throne=ctx.lineId==='ref_13',pic=herPic(ctx);
  const fold=(x,w,dir)=>{let s=B(`${x},-10! ${x+w},-10! ${x+w},560! ${x},560!`,RED);for(let i=1;i<w/22;i++)s+=Ln(`${x+i*22},0 ${x+i*22+dir*5},250 ${x+i*22},548`,9,DRED);return s};
  const frame=fold(-60,100,-1)+fold(350,100,1);
  const valance=()=>{let p='-60,-30! 450,-30!';for(let x=450;x>-60;x-=64)p+=` ${x},30! ${x-32},62`;return B(p+' -60,30!',DRED,`stroke="${GOLD}" stroke-width="5"`)};
  const curtains=G('curL',0,0,fold(-60,260,-1),'transform="translate(0 0)"')+G('curR',390,0,fold(190,260,1));
  let stage;
  if(!throne){
    const clapHands=(a,x,y)=>G(a+'l',x-6,y+56,hand(x-13,y+62,30,.6,'open',WHITE,1))+G(a+'r',x+6,y+56,hand(x+13,y+62,-30,.6,'open',WHITE));
    const seat=(x,y,i,row)=>G('seat'+i,x,y+90,sticker(
      limb([[x-22,y+66],[x-30,y+96]],[15,11],GOLD)+limb([[x+22,y+66],[x+30,y+96]],[15,11],GOLD)+
      B(`${x-42},${y-20} ${x-28},${y-50} ${x},${y-58} ${x+28},${y-50} ${x+42},${y-20} ${x+36},${y+52} ${x-36},${y+52}`,row%2?'#d8163f':RED)+
      B(`${x-44},${y+48} ${x+44},${y+48} ${x+40},${y+72} ${x-40},${y+72}`,DRED)+
      C(x-13,y-18,5.5,INK)+C(x+13,y-18,5.5,INK)+Ln(`${x-20},${y-30} ${x-9},${y-33}`,3.5)+Ln(`${x+9},${y-33} ${x+20},${y-30}`,3.5)+
      B(`${x-16},${y-3} ${x},${y} ${x+16},${y-3} ${x+8},${y+14} ${x-8},${y+14}`,'#4a0a1e')+
      Ln(`${x-40},${y+8} ${x-52},${y+22}`,8,DRED)+Ln(`${x+40},${y+8} ${x+52},${y+22}`,8,DRED))+
      G('clap'+i,x,y+30,clapHands('c'+(i%3),x,y+30)));
    let rows='';
    [[210,[98,195,292],0],[326,[70,195,320],1],[450,[62,195,328],2]].forEach((r,ri)=>r[1].forEach((x,j)=>rows+=seat(x,r[0],ri*3+j,ri)));
    stage=rows;
  }else{
    const chair=
      B('108,220 124,150 160,118 195,86 230,118 266,150 282,220 286,420 104,420',GOLD)+B('136,226 150,170 195,136 240,170 254,226 254,392 136,392',RED)+
      [[195,82],[112,210],[278,210]].map(p=>C(p[0],p[1],15,GOLD)+C(p[0],p[1],6,PINK)).join('')+[[165,220],[225,220],[195,260],[165,300],[225,300],[195,340]].map(p=>C(p[0],p[1],5,GOLD,'stroke="none"')).join('')+
      B('96,388 294,388 306,424 84,424',GOLD)+B('110,372 280,372 286,398 104,398','#d8163f')+limb([[112,420],[96,520]],[28,18],GOLD)+limb([[278,420],[294,520]],[28,18],GOLD)+
      limb([[60,330],[72,372],[112,386]],[24,22,20],GOLD)+limb([[330,330],[318,372],[278,386]],[24,22,20],GOLD)+C(60,326,19,GOLD)+C(330,326,19,GOLD)+B('78,516 312,516 334,552 56,552','#8b5a18');
    const sitter=pic?
      `<clipPath id="sc-thalia-clip"><path d="M115 170Q195 130 275 170L268 380Q195 398 122 380Z"/></clipPath>`+
      P('M115 170Q195 130 275 170L268 380Q195 398 122 380Z',WHITE)+`<image href="${pic}" x="112" y="142" width="166" height="250" preserveAspectRatio="xMidYMid slice" clip-path="url(#sc-thalia-clip)"/>`+
      P('M115 170Q195 130 275 170L268 380Q195 398 122 380Z','none','stroke-width="6"')+crownShape(195,128,1.45)
      :E(195,372,74,20,'#7d0a26')+G('crownbob',195,350,crownShape(195,322,2.2));
    stage=G('throne',195,552,sticker(chair)+G('sitter',195,390,'<g class="X-fig">'+sitter+'</g>'));
  }
  const light=throne?G('beam',195,0,'<polygon points="160,0 230,0 372,552 18,552" fill="#fff6cf" opacity=".2"/>')+E(195,548,176,30,'#fff6cf','opacity=".45"'):'';
  const art=V(R(-60,-20,510,620,'#1a0d14')+(throne?R(-60,530,510,70,'#6b3a1c')+[0,1,2,3].map(i=>Ln(`-60,${540+i*16} 450,${540+i*16}`,2,'#4a2410')).join(''):'')+light+stage+
    (throne?'':frame)+curtains+valance()+sparks([[56,90,16],[330,96,18],[44,300,10],[346,330,12],[195,70,14],[52,500,11]]));
  return{art,bg:R(0,0,390,844,'#3a0716')+rays(195,500,'#5a0b22'),go(s){
    /* curtains: cover everything, then pull aside */
    s.A('curL',[tr(0,0,0,1),k(.25,tr()),{offset:1,transform:'translate(-100px,0) scale(.3,1)'}],{duration:1150});
    s.A('curR',[tr(0,0,0,1),k(.25,tr()),{offset:1,transform:'translate(100px,0) scale(.3,1)'}],{duration:1150});
    if(s.rm)s.root.querySelectorAll('[data-a="curL"],[data-a="curR"]').forEach(e=>e.style.display='none');
    s.sfx('hit',300);
    if(!throne){
      for(let i=0;i<9;i++){const d=650+(2-Math.floor(i/3))*260+(i%3)*90;
        s.A('seat'+i,[tr(0,70,0,1,.55),tr(0,-30,0,.92,1.16),tr(0,6,0,1.05,.95),tr()],{duration:520,delay:d});
        s.loop('seat'+i,[tr(),tr(0,-11,i%2?3:-3),tr()],560,d+540+(i%3)*90)}
      for(let j=0;j<3;j++){s.loop('c'+j+'l',[tr(-10,0,-14),tr(9,0,8),tr(-10,0,-14)],330,900+j*100);s.loop('c'+j+'r',[tr(10,0,14),tr(-9,0,-8),tr(10,0,14)],330,900+j*100)}
      s.sfx('crowd',850);s.glit(195,150,44,1.4,1300);s.glit(70,330,20,1,1600);s.glit(320,330,20,1,1800);
    }else{
      s.A('beam',[{opacity:0,transform:'scaleX(.1)'},{opacity:0,transform:'scaleX(.1)',offset:.4},{opacity:1,transform:'scaleX(1)'}],1100);
      s.A('throne',[tr(0,60,0,.85),tr(0,60,0,.85),tr(0,0,0,1.04),tr()],1200);
      s.A('sitter',[tr(0,-420,-12),k(.5,tr(0,-420,-12)),k(.8,tr(0,10,0,1.1,.9)),tr()],1200);
      s.loop('sitter',[tr(),tr(0,-7,1.5),tr()],1800,1250);
      s.loop('beam',[tr(0,0,-2),tr(0,0,2),tr(0,0,-2)],2800,1200);
      s.sfx('crowd',1000);s.glit(195,160,60,1.4,1100);
    }
    twinkle(s);
  }};
});

/* =================== 8. comedy =================== */
add('comedy',['ref_14','ref_15'],ctx=>{
  const front=ctx.lineId==='ref_15';
  let bricks=R(-20,-20,430,900,'#5a241c');
  for(let y=0;y<860;y+=34)for(let x=(y/34%2?-36:0);x<390;x+=74)bricks+=R(x+3,y+3,68,28,(x+y)%5?'#8e3a2a':'#a14a33','rx="3"');
  const stool=limb([[322,432],[302,556]],[13,11],'#c98a4b')+limb([[358,432],[378,556]],[13,11],'#c98a4b')+limb([[310,510],[372,510]],[8,8],'#c98a4b')+E(340,428,40,13,'#d9a066')+
    R(326,378,28,44,'#bfe8ff','rx="6"')+Ln('326,398 354,398',3,'#4aa8d8');
  /* front row, seen from behind: heads, shoulders, arms up, pink rim light */
  const rim=`stroke="${PINK}" stroke-width="4"`;
  const fan=(x,y,i)=>{const top=['#5b2a78','#a3195b','#1d5266'][i],hc=['#2a1620','#e0b45a','#a4451f'][i],
      hair=[B('-54,30 -58,-26 -34,-58 4,-66 42,-52 60,-16 54,30 72,74 30,62 0,70 -30,62 -70,76',hc,rim)+Ln('-30,-30 -34,20 -44,60',4,PINK)+Ln('24,-36 36,16 50,60',4,PINK),
        C(0,-62,27,hc,rim)+B('-46,10 -44,-32 0,-52 44,-32 46,10 28,40 -28,40',hc,rim)+Ln('-14,-42 14,-42',8,PINK),
        B('-50,26 -64,-6 -48,-20 -58,-48 -26,-48 -16,-72 8,-52 36,-68 40,-40 64,-34 50,-12 66,14 48,24 26,44 -26,44',hc,rim)+Ln('-24,-20 -10,-40 14,-28',4,'#e06a3a')][i],
      arm=m=>{const hx=x+m*92,hy=y-(i===1?86:66);return G('arm'+i+(m<0?'l':'r'),x+m*44,y+86,
        limb([[x+m*44,y+96],[x+m*100,y+34],[hx,hy]],[36,24,18],top,rim)+hand(hx,hy+4,m*16,1.15,m>0&&i===2?'point':'open',SKIN,m<0))};
    return G('fan'+i,x,y+140,arm(-1)+arm(1)+T(x,y,0,1,E(-44,6,11,15,SKIN)+E(44,6,11,15,SKIN)+R(-18,28,36,40,SKIN))+
      B(`${x-84},${y+240} ${x-70},${y+84} ${x-26},${y+52} ${x+26},${y+52} ${x+70},${y+84} ${x+84},${y+240}`,top,rim)+T(x,y,0,1,hair))};
  const platform=R(-60,404,510,30,'#c98a4b',`stroke="${INK}" stroke-width="4"`)+R(-60,434,510,160,'#3b1c12')+[0,1,2,3,4,5,6,7].map(i=>Ln(`${-40+i*66},434 ${-40+i*66},580`,4,'#27110b')).join('')+
    E(195,412,150,16,'#fff3c4','opacity=".75"');
  const empty=G('spotlit',195,0,'<polygon points="160,-260 230,-260 344,412 46,412" fill="#fff3c4" opacity=".24"/>')+platform+
    sticker(G('stool',264,410,T(-76,-4,0,1,limb([[322,300],[304,412]],[13,11],'#c98a4b')+limb([[358,300],[376,412]],[13,11],'#c98a4b')+limb([[312,372],[368,372]],[8,8],'#c98a4b')+E(340,296,40,13,'#d9a066')))+
      G('mic',150,410,limb([[150,190],[150,402]],[10,10],'#cfd4dc')+E(150,408,40,11,'#8e96a6')+T(150,176,-16,1,E(0,0,21,25,'#cfd4dc')+Ln('-19,-8 19,-8',2)+Ln('-19,6 19,6',2)+Ln('-7,-23 -7,23',2)+R(-10,20,20,28,INK)+R(-12,20,24,8,PINK))));
  const laughs=word('ha1',54,110,-18,48,GOLD,INK,'HA!')+word('ha2',342,150,16,56,PINK,WHITE,'HA!')+word('ha3',338,286,-10,40,WHITE,INK,'HA!');
  const art=front?
    V('<g transform="translate(0 -46)">'+empty+'</g>'+sparks([[34,200,12],[360,60,16],[30,330,10],[364,300,12],[110,40,11],[290,24,10]])+word('aah',196,40,-6,66,PINK,WHITE,'AAAAH!')+
      [[62,466,0],[328,470,2],[195,496,1]].map(p=>fan(p[0],p[1],p[2])).join('')):
    V(G('stool0',340,556,sticker(stool))+sparks([[34,200,12],[360,60,16],[30,400,10],[364,340,12],[110,20,11],[290,24,10]])+floor(570))+
      hero('a','taylor',180)+V(laughs);
  return{art,bg:bricks+(front?'':G('light',195,0,'<polygon points="150,0 240,0 420,844 -30,844" fill="#fff3c4" opacity=".16"/>')+E(195,640,190,190,'#fff3c4','opacity=".14"')),go(s){
    if(!front){
      slam(s,'a',0,-1);s.A('stool0',[tr(200),tr()],{duration:500,delay:200});s.shake(420);
      /* doubles over laughing */
      s.loop('a-in',[tr(),k(.28,tr(8,6,9,1.05,.88)),k(.36,tr(6,4,7,1.01,.95)),k(.44,tr(8,8,10,1.06,.86)),k(.52,tr(6,4,7,1.01,.95)),k(.8,tr(-4,-2,-4,.97,1.04)),tr()],2000,900);
      [1,2,3].forEach(i=>s.loop('ha'+i,[{opacity:0,transform:'scale(.3)'},{opacity:1,transform:'scale(1.15) rotate(-6deg)',offset:.25},{opacity:1,transform:'scale(1) rotate(4deg)',offset:.7},{opacity:0,transform:'translate(0,-26px) scale(1)'}],1700,500+i*430,{fill:'backwards'}));
      s.sfx('pop',420);s.sfx('crowd',950);s.glit(195,200,30,1,900);
    }else{
      s.A('spotlit',[{opacity:0},{opacity:1}],{duration:500,delay:200});s.A('mic',[tr(0,-500),tr(0,14),tr()],600);s.A('stool',[tr(300),tr()],{duration:500,delay:150});
      s.loop('spotlit',[tr(0,0,-2),tr(0,0,2),tr(0,0,-2)],2800,800);s.loop('mic',[tr(0,0,-3),tr(0,0,3),tr(0,0,-3)],1040,900);
      for(let i=0;i<3;i++){s.A('fan'+i,[tr(0,300),tr(0,-30),tr()],{duration:500,delay:250+i*110});s.loop('fan'+i,[tr(0,0,-3),tr(0,-20,3),tr(0,0,-3)],520,800+i*130);
        s.loop('arm'+i+'l',[tr(0,0,-13),tr(0,0,11),tr(0,0,-13)],520,i*170);s.loop('arm'+i+'r',[tr(0,0,13),tr(0,0,-11),tr(0,0,13)],520,i*170)}
      popIn(s,'aah',800);s.loop('aah',[tr(0,0,-3),tr(0,0,3,1.12),tr(0,0,-3)],520,1300);
      s.shake(800);s.sfx('crowd',500);s.sfx('crowd',1800);s.glit(195,420,50,1.5,900);s.glit(70,200,20,1,1300);s.glit(320,200,20,1,1550);
    }
    twinkle(s);
  }};
});

/* =================== 9. glitter palace flattens the house of failure =================== */
add('palace',['ref_16'],()=>{
  let br='';for(let y=392;y<540;y+=24)for(let x=(y%48?108:122);x<270;x+=34)br+=R(x,y,24,12,'#7a3426','stroke="none"');
  const house=B('104,380! 288,380! 290,548! 102,548!','#b4573c')+br+B('80,386! 186,306! 216,330! 308,388!','#5b5560')+Ln('150,336 166,352 158,366',3)+R(236,300,30,56,'#8e3a2a')+
    R(120,408,46,46,'#2a2230','transform="rotate(-6 143 431)"')+Ln('122,416 164,446',8,'#c98a4b')+R(228,410,44,44,'#2a2230','transform="rotate(5 250 432)"')+Ln('250,408 250,456',4,'#c98a4b')+Ln('226,432 274,432',4,'#c98a4b')+
    /* a sad face on the door */
    R(174,452,44,96,'#4a2a18','rx="20"')+C(186,486,4,WHITE,'stroke="none"')+C(206,486,4,WHITE,'stroke="none"')+Ln('186,508 196,500 208,508',3,WHITE)+
    T(196,388,-5,1,R(-86,-22,172,44,CREAM)+C(-76,-12,3,INK)+C(76,-12,3,INK)+`<text text-anchor="middle" y="8" font-family="'Special Elite',monospace" font-weight="bold" font-size="18" fill="${INK}" stroke="none">House of Failure</text>`);
  const tower=(x,y,w,h)=>R(x-w/2,y,w,h,'#ff5fae')+R(x-w/2,y,w,h,'url(#sc-palace-gl)','stroke="none"')+
    B(`${x-w/2-10},${y} ${x-w/2-8},${y-26} ${x-6},${y-54} ${x},${y-74}! ${x+6},${y-54} ${x+w/2+8},${y-26} ${x+w/2+10},${y}`,PINK)+B(`${x-w/2-10},${y} ${x+w/2+10},${y}`,GOLD)+C(x,y-78,6,GOLD)+
    Ln(`${x-10},${y-40} ${x-18},${y-18}`,4,WHITE)+B(`${x-11},${y+56} ${x-11},${y+28} ${x},${y+18} ${x+11},${y+28} ${x+11},${y+56}`,'#fff3a8');
  const pole=limb([[195,88],[195,330]],[13,13],'#dfe4ee')+Ln('192,100 192,320',3,WHITE)+E(195,330,34,9,'#dfe4ee');
  const palace=
    tower(70,316,66,222)+tower(320,316,66,222)+
    B('98,344! 292,344! 298,540! 92,540!','#ff8cc6')+R(98,344,194,194,'url(#sc-palace-gl)','stroke="none"')+
    [104,140,176,212,248].map(x=>R(x,328,30,18,'#ff5fae')).join('')+B('92,358 298,358',GOLD)+R(92,346,206,14,GOLD)+
    B('156,540! 156,452 174,424 195,414 216,424 234,452 234,540!','#3a0f2a')+Ln('162,534 162,456 195,424 228,456 228,534',6,GOLD)+
    C(195,388,20,'#fff3a8')+Ln('195,368 195,408',3)+Ln('175,388 215,388',3)+
    [[124,388],[266,388],[124,462],[266,462]].map(p=>B(`${p[0]-14},${p[1]+40} ${p[0]-14},${p[1]+8} ${p[0]},${p[1]-6} ${p[0]+14},${p[1]+8} ${p[0]+14},${p[1]+40}`,'#fff3a8')).join('')+
    R(46,536,298,22,'#cfd4dc','rx="4"')+R(30,556,330,18,'#dfe4ee','rx="4"')+pole+ball(195,58,46);
  const rubble=[[40,544,-20],[356,540,28],[18,516,40],[372,510,-35],[66,566,12],[326,568,-8]].map((p,i)=>G('brick'+i,p[0],p[1],T(p[0],p[1],p[2],1,R(-19,-10,38,20,'#b4573c',`stroke="${INK}" stroke-width="3.5"`)))).join('');
  const puffs=[[52,540,1.2],[338,540,1.3],[120,562,.9],[272,562,1]].map((p,i)=>G('puff'+i,p[0],p[1],T(p[0],p[1],0,p[2],B('-44,12 -36,-12 -16,-8 -6,-28 18,-24 24,-6 46,-10 48,14',CREAM,`stroke="${INK}" stroke-width="3.5"`)),'opacity="0"')).join('');
  const art=`<svg viewBox="0 0 390 580"><defs><pattern id="sc-palace-gl" width="30" height="30" patternUnits="userSpaceOnUse">${spark(8,8,7)+spark(22,22,5,'#ffe0f0')+C(22,6,2,'#fff')+C(7,23,2,GOLD)+C(16,16,1.5,'#cfd4dc')}</pattern></defs>`+
    G('house',195,558,sticker(house),'opacity="0"')+G('shade',195,556,E(195,556,150,16,'#000','opacity=".5"'))+
    G('palace',195,574,sticker(palace))+rubble+puffs+
    sparks([[30,70,18],[356,84,16],[40,220,12],[352,218,13],[130,150,10],[262,160,11]])+'</svg>';
  return{art,bg:R(0,0,390,844,'#2a1248')+rays(195,520,'#48186a'),go(s){
    const D=1200;
    s.A('house',[{opacity:1,transform:'none'},{opacity:1,offset:.6,transform:'none'},{opacity:1,offset:.66,transform:'scale(1.5,.12)'},{opacity:0,offset:.72,transform:'scale(1.6,.08)'},{opacity:0,transform:'scale(1.6,.08)'}],D);
    s.A('house',[tr(0,0,-1.5),tr(0,0,1.5),tr(0,0,-1.5)],{duration:120,iterations:4,delay:420,fill:'none',composite:'add'});
    s.A('palace',[k(0,tr(0,-800)),k(.35,tr(0,-800)),k(.62,tr(0,0,0,1,1)),k(.68,tr(0,0,0,1.12,.86)),k(.8,tr(0,-26,0,.96,1.05)),k(.9,tr(0,0,0,1.03,.97)),tr()],{duration:D,easing:'ease-in'});
    s.A('shade',[tr(0,0,0,.1),k(.62,tr()),tr()],D);
    s.A('palace',[tr(0,8),tr(0,-6),tr(0,3),tr()],{duration:240,delay:D*.64,fill:'none',composite:'add'});
    for(let i=0;i<4;i++)s.A('puff'+i,[{opacity:0,transform:'scale(.2)'},{opacity:1,transform:'scale(1.3)',offset:.35},{opacity:0,transform:'translate('+(i%2?40:-40)+'px,-24px) scale(1.9)'}],{duration:900,delay:D*.62});
    for(let i=0;i<6;i++)s.A('brick'+i,[{opacity:0,transform:'translate('+(195-[40,356,18,372,66,326][i])+'px,-20px) rotate(0deg)'},{opacity:1,offset:.1},{offset:.55,opacity:1,transform:'translate('+((195-[40,356,18,372,66,326][i])*.4)+'px,-'+(150+i*20)+'px) rotate('+(i%2?200:-200)+'deg)'},{opacity:1,transform:'none'}],{duration:800,delay:D*.62});
    s.A('ball',[tr(0,0,0,.2),k(.75,tr(0,0,0,.2)),k(.9,tr(0,0,0,1.25)),tr()],1600);
    s.loop('spin',[tr(),tr(0,0,0,.93,1),tr()],900);
    s.loop('palace',[tr(),tr(0,0,0,1.012,.99),tr()],1000,1900);
    twinkle(s);s.sfx('hit',760);s.sfx('riff',1150);s.glit(195,540,60,1.6,780);s.glit(195,60,40,1,1350);s.glit(70,260,18,.8,1700);s.glit(320,260,18,.8,1900);
  }};
});

/* =================== 10. limited special edition box =================== */
add('edition',['ref_17'],ctx=>{
  const pic=herPic(ctx),win='M82 122Q195 96 308 122L304 430Q195 444 86 430Z';
  const inside=pic?
    `<image href="${pic}" x="82" y="100" width="226" height="346" preserveAspectRatio="xMidYMid slice" clip-path="url(#sc-edition-clip)"/>`
    :`<g clip-path="url(#sc-edition-clip)">`+rays(195,250,'#7b2a86','inrays')+
      /* glitter silhouette, long hair, hand on hip */
      (()=>{const sil=S('164,222 146,188 148,150 170,126 196,120 224,128 244,154 246,196 262,232 236,228 222,238 214,244 242,256 274,288 264,330 236,356 226,344 248,318 250,300 230,284 226,330 254,436 214,440 196,372 180,440 138,436 164,330 160,286 134,304 108,268 104,220 122,214 128,258 144,276 176,246 182,238 170,232 132,236');
        return P(sil,'url(#sc-edition-gl)',`stroke="${WHITE}" stroke-width="7"`)+P(sil,'none','stroke-width="2.5"')})()+
      crownShape(197,122,1.05)+'</g>';
  const box=
    /* hang tab */
    B('148,44! 160,8 230,8 242,44!','#ff8cc6')+R(174,18,42,12,'#171317','rx="6"')+
    B('52,54 68,40 322,40 338,54 344,548 330,562 60,562 46,548',PINK)+B('322,40 338,54 344,548 330,562','#c4106b')+
    R(46,40,298,522,'url(#sc-edition-gl)','stroke="none" opacity=".35"')+
    P(win,'#f6d6ee')+inside+P(win,'none',`stroke="${WHITE}" stroke-width="10"`)+P(win,'none','stroke-width="3.5"')+
    Ln('104,146 100,240',9,'#ffffffaa')+Ln('120,142 118,184',5,'#ffffffaa')+Ln('290,330 286,412',7,'#ffffff88')+
    R(62,52,266,52,INK,'rx="6"')+`<text x="195" y="89" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="32" letter-spacing="3" fill="${GOLD}" stroke="none">LIMITED</text>`+
    T(195,488,-3,1,R(-146,-40,292,80,WHITE,'rx="8"')+`<text text-anchor="middle" y="-6" font-family="'Permanent Marker',cursive" font-size="33" fill="${PINK}" stroke="none">SPECIAL</text><text text-anchor="middle" y="28" font-family="'Permanent Marker',cursive" font-size="33" fill="${INK}" stroke="none">EDITION</text>`)+
    star(68,536,15,GOLD)+star(322,536,15,GOLD);
  const art=`<svg viewBox="0 0 390 580"><defs><clipPath id="sc-edition-clip"><path d="${win}"/></clipPath><pattern id="sc-edition-gl" width="22" height="22" patternUnits="userSpaceOnUse">${R(0,0,22,22,'#d63fa0')+spark(6,6,6)+spark(16,16,5,'#ffd23e')+C(17,5,2,'#cfd4dc')+C(5,17,2,'#7ce0ff')}</pattern></defs>`+
    G('box',195,300,sticker(box))+
    G('badge',326,130,star(326,130,50,GOLD)+`<text x="326" y="128" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="21" fill="${INK}" transform="rotate(-12 326 130)">ONLY</text><text x="329" y="150" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="21" fill="${INK}" transform="rotate(-12 326 130)">1</text>`)+
    G('shine',195,300,`<polygon points="100,108 138,104 96,434 88,430 88,300" fill="#fff" opacity=".35"/>`,'opacity="0"')+
    sparks([[26,80,18],[366,44,15],[22,300,13],[372,330,18],[28,500,12],[362,520,11]])+'</svg>';
  return{art,bg:R(0,0,390,844,'#171317')+rays(195,520,'#ff1f8f')+C(195,520,230,'#171317','opacity=".55"'),go(s){
    s.A('box',[{transform:'translate(0,-60px) rotate(-30deg) scale(.05,.05)'},{transform:'translate(0,0) rotate(8deg) scale(-.7,.8)',offset:.3},{transform:'translate(0,0) rotate(-5deg) scale(.9,.95)',offset:.52},{transform:'translate(0,0) rotate(3deg) scale(-1,1.02)',offset:.68},{transform:'translate(0,0) rotate(0deg) scale(1.08,1.06)',offset:.86},{transform:'none'}],{duration:1150,easing:'linear'});
    s.loop('box',[{transform:'rotate(-2.5deg) scale(1,1)'},{transform:'rotate(2.5deg) scale(.93,1)'},{transform:'rotate(-2.5deg) scale(1,1)'}],2600,1150);
    s.A('badge',[{transform:'scale(0)',opacity:0},{transform:'scale(0)',opacity:0,offset:.65},{transform:'scale(1.3) rotate(20deg)',opacity:1,offset:.85},{transform:'none',opacity:1}],1500);
    s.loop('badge',[tr(0,0,-9),tr(0,0,9,1.07),tr(0,0,-9)],1300,1500);
    s.loop('shine',[{opacity:0,transform:'translate(-30px,0)'},{opacity:1,transform:'translate(40px,0)',offset:.2},{opacity:0,transform:'translate(150px,0)',offset:.4},{opacity:0,transform:'translate(150px,0)'}],2600,1300);
    s.loop('inrays',[tr(),tr(0,0,25.7)],4200,0,{easing:'linear'});
    twinkle(s);s.sfx('pop',120);s.sfx('hit',1000);s.glit(195,200,60,1.5,1050);s.glit(326,130,20,.8,1400);
  }};
});
})();
