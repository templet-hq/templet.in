{
const $=s=>document.querySelector(s),still=matchMedia('(prefers-reduced-motion:reduce)');
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t;
const seg=(p,a,b)=>clamp((p-a)/(b-a)),ease=t=>t*t*(3-2*t);
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const hex=a=>'#'+a.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
const blend=(a,b,t)=>{a=rgb(a);b=rgb(b);return hex(a.map((v,i)=>mix(v,b[i],t)))};

/* The logo's quarter circle in its tile, set as Templet sets it. Turning it 90 degrees at a time gives every setting. */
const Q='M0 26.8L26.8 26.8A26.8 26.8 0 0 0 0 0Z',AT=[[0,0],[29.2,0],[0,29.2],[29.2,29.2]],SUN=[-90,0,180,90];

/* ---------- The story ---------- */
const story=$('#story'),stage=$('#stage'),mark=$('#mark'),roof=$('#roof'),says=[...document.querySelectorAll('.say')],flood=$('#flood'),bar=$('#bar'),heads=[...bar.children];
/* each piece in the opening is two colours, one quarter inside another */
const TWO=[['#1d4fd7','#b4c8ff'],['#ffc13d','#ff7352'],['#ff7352','#ffc13d'],['#152450','#1d4fd7']];
mark.innerHTML=AT.map(()=>`<g><path d="${Q}"/><path d="${Q}" transform="translate(0 12.06) scale(.55)"/><path d="${Q}" fill="#ffc13d"/></g>`).join('');
const parts=[...mark.children];parts.forEach((g,i)=>TWO[i].forEach((c,k)=>g.children[k].style.fill=c));
const own=[0,0,0,0],now=still.matches?[0,0,0,0]:[-180,90,270,-90];

/* The roof: metres, seen from the south. x is east, y is north, z is up. */
const R=Math.PI/180,S=30,ct=Math.cos(-31*R),st=Math.sin(-31*R),se=Math.sin(40*R),ce=Math.cos(40*R),W=13,D=10,H=6.6,PH=.9,pw=.22;
const P=([x,y,z])=>[(x*ct-y*st)*S,(-(x*st+y*ct)*se-z*ce)*S],f1=n=>n.toFixed(1);
const path=a=>'M'+a.map(q=>P(q).map(f1).join(' ')).join('L')+'Z';
const poly=(a,c)=>`<path class="${c}" d="${path(a)}"/>`,line=(a,b)=>'M'+P(a).map(f1)+'L'+P(b).map(f1);
const box=(x0,y0,x1,y1,z0,z1,c)=>poly([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],c+'s')+poly([[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]],c+'e')+poly([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],c+'t');
const corners=(x0,y0,x1,y1,z0,z1)=>[x0,x1].flatMap(x=>[y0,y1].flatMap(y=>[[x,y,z0],[x,y,z1]]));
const cyl=(cx,cy,r,z0,z1)=>Array.from({length:20},(_,i)=>i*18*R).flatMap(t=>[z0,z1].map(z=>[cx+r*Math.cos(t),cy+r*Math.sin(t),z]));
const hull=p=>{p=p.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const half=q=>{const o=[];for(const c of q){while(o.length>1){const a=o[o.length-2],b=o[o.length-1];if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])<=0)o.pop();else break}o.push(c)}o.pop();return o};return half(p).concat(half(p.reverse()))};
/* Sun direction at 11 degrees north on 21 June: all day it stays in the northern sky, which is the sky you see here. */
const sunAt=h=>{const t=(h-12)*15*R,a=11*R,d=23.4*R;return[-Math.cos(d)*Math.sin(t),Math.sin(d)*Math.cos(a)-Math.cos(d)*Math.cos(t)*Math.sin(a),Math.sin(d)*Math.sin(a)+Math.cos(d)*Math.cos(t)*Math.cos(a)]};
const shade=(v,z,s)=>path(hull(v.map(q=>{const k=(q[2]-z)/s[2];return[q[0]-s[0]*k,q[1]-s[1]*k,z]})));
const stair=[.5,6.6,3.7,9.6,H,H+2.5],tank=[2.1,8.1,.85,H+2.75,H+4.15];

/* Four places, cut from the logo's quarter circle: a home, an office, a factory and a solar field.
   Ground is y = 0 and up is negative. Every quarter turns into place the way the logo's pieces do. */
const INK='#152450',SKY='#b4c8ff',BLUE='#1d4fd7',SUNNY='#ffc13d',CORAL='#ff7352',PALE='#dfe7fd';
const bits=[[],[],[],[]];let at=0;
const GRID=[1,2,3].map(i=>{const a=i*6.7,b=Math.sqrt(26.8*26.8-a*a);return `M${a} 26.8V${(26.8-b).toFixed(2)}M0 ${26.8-a}H${b.toFixed(2)}`}).join('');
/* turn: 0 has its square corner at the bottom left, 90 top left, 180 top right, -90 bottom right */
const quarter=(x,y,s,turn,fill,o={})=>bits[at].push({x,y,s,turn,o:o.at??0,v:`<path d="${Q}" fill="${fill}"/>${o.in?`<path d="${Q}" fill="${o.in}" transform="translate(0 12.06) scale(.55)"/>`:''}${o.pv?`<path class="pv" d="${GRID}"/>`:''}`,c:o.c});
const slab=(x,y,w,h,fill,r=0,o={})=>{const [a,b]=Array.isArray(r)?r:[r,r];bits[at].push({rise:1,o:o.at??0,v:`<path fill="${fill}" d="M${x} ${y+h}V${y+a}a${a} ${a} 0 0 1 ${a} ${-a}H${x+w-b}a${b} ${b} 0 0 1 ${b} ${b}V${y+h}Z"/>`})};
const arch=(x,w,h,fill,o)=>{const r=w/2;slab(x,-h,w,h,fill,r,o)};
const tree=(x,s,c,o)=>{slab(x+s-4,-s*1.1,8,s*1.1,'#8fa6e8',0,o);quarter(x,-s*2.5,s,-90,c,o);quarter(x+s+3,-s*2.5,s,0,c,o);quarter(x+s+3,-s*1.5+3,s,90,c,o);quarter(x,-s*1.5+3,s,180,c,o)};

at=0; /* a home */
slab(20,-170,300,170,'#fff',0);slab(328,-112,150,112,PALE,0,{at:.1});
quarter(0,-338,164,-90,CORAL,{at:.3});quarter(172,-338,164,0,BLUE,{pv:1,at:.4});
quarter(344,-256,138,0,BLUE,{pv:1,at:.5});
arch(132,64,112,INK,{at:.3});slab(180,-54,8,8,SUNNY,4,{at:.6});
for(const [i,x] of[[0,46],[1,226]]){const s=29;[[0,0,-90],[s+4,0,0],[0,s+4,180],[s+4,s+4,90]].forEach(([a,b,t],k)=>quarter(x+a,-124+b,s,t,SUNNY,{at:.45+i*.1+k*.03}))}
slab(366,-78,74,46,BLUE,[23,23],{at:.5});
tree(-118,44,SKY,{at:.2});quarter(496,-44,44,-90,SKY,{at:.5});quarter(543,-44,44,0,SKY,{at:.55});

at=1; /* an office */
slab(0,-330,206,330,SKY,[70,0]);slab(214,-620,390,620,'#fff',[0,190],{at:.05});
for(let r=0;r<3;r++)for(let c=0;c<2;c++)quarter(24+c*84,-300+r*84+(r||c?0:0),76,[0,90,180,-90][(r+c*2)%4],r===1&&c===0?CORAL:BLUE,{at:.25+(2-r)*.06+c*.02});
for(let r=0;r<6;r++)for(let c=0;c<4;c++){if(r===0&&c===3)continue;const k=(r*3+c*5)%7;quarter(238+c*88,-590+r*88,80,r===0&&c===2?0:[0,90,180,-90][(r+c)%4],k===2?SUNNY:k===5?CORAL:k%2?BLUE:INK,{at:.2+(5-r)*.06+c*.02,in:k===3?SKY:k===0?BLUE:''})}
slab(372,-56,74,56,INK,[37,37],{at:.3});
[226,300,374].forEach((x,i)=>{slab(x+50,-640,6,20,'#8fa6e8',0,{at:.6});quarter(x,-696,58,-90,BLUE,{pv:1,at:.65+i*.06})});
tree(640,40,SKY,{at:.3});

at=2; /* a factory: its saw-tooth roof is the logo's own piece, five times */
slab(0,-190,862,190,'#fff');
for(let i=0;i<5;i++)quarter(i*174,-364,166,-90,BLUE,{pv:1,at:.25+i*.08});
for(let i=0;i<10;i++)quarter(30+i*81,-164,38,i%2?0:-90,SUNNY,{at:.4+i*.025});
for(const [i,x] of[[0,60],[1,250],[2,440]])slab(x,-96,140,96,i===1?CORAL:INK,[30,30],{at:.3+i*.06});
arch(650,70,96,INK,{at:.45});
slab(884,-330,120,330,SKY,0,{at:.1});quarter(884,-393,58,-90,CORAL,{at:.5});quarter(946,-393,58,0,CORAL,{at:.55});
slab(1018,-210,92,210,PALE,0,{at:.15});quarter(1018,-257,44,-90,CORAL,{at:.55});quarter(1066,-257,44,0,CORAL,{at:.6});

at=3; /* a solar field, back row first */
for(const [s,y,x0,n,k] of[[58,-300,-1560,40,0],[92,-178,-1600,27,1],[140,0,-1640,19,2]]){
 slab(-4000,y-6,9000,y?400:900,['#1b2d63','#182858','#0f1c44'][k],0);
 for(let i=0;i<n;i++){const x=x0+i*(s+(k===2?16:10));slab(x+s*.55,y-s*.34-6,s*.07,s*.34,'#8fa6e8',0,{at:.1});quarter(x,y-s*1.3-6,s,-90,k===1&&i%9===4||k===2&&i%5===3?SUNNY:BLUE,{pv:1,at:.12+k*.12+Math.abs(x-300)/3400*.4})}}

const SITES=[{x:0,w:720,h:380,cx:236},{x:2600,w:740,h:700,cx:350},{x:5200,w:1120,h:400,cx:555},{x:9200,w:1120,h:560,cx:380}];
roof.innerHTML=`<path fill="#0f1c44" d="M-6000 0H16000V3000H-6000Z"/>`+bits.map((b,i)=>`<g class="site" transform="translate(${SITES[i].x} 0)">${b.map(p=>`<g>${p.v}</g>`).join('')}</g>`).join('');
const sites=[...roof.querySelectorAll('.site')];bits.forEach((b,i)=>b.forEach((p,k)=>p.el=sites[i].children[k]));
/* when each place builds itself, and when the view moves on to it */
const BUILD=[.46,.77,1.03,1.29],MOVE=[0,.74,1,1.26];
let vw=0,vh=0,tall=false,big=0,hx=0,hy=0,m0={},cams=[];
function size(){
 vw=stage.clientWidth||1;vh=stage.clientHeight||1;tall=vw<=820;
 /* each place sits to the right of the words, or under them on a phone */
 cams=SITES.map(s=>{const k=tall?Math.min(vw*.9/s.w,vh*.4/s.h):Math.min(vw*.5/s.w,vh*.64/s.h);return{k,x:s.x+s.cx,y:tall?.9:.87,ax:tall?.5:.715}});
 hx=(tall?.5:.7)*vw;hy=(tall?.685:.62)*vh;
 const room=vh-says[0].offsetTop-says[0].offsetHeight-46;
 big=tall?Math.min(vw*.86,vh*.5,Math.max(130,room)):Math.min(vw*.43,vh*.74);
 m0=tall?{x:(vw-big)/2,y:vh-big-Math.max(20,vh*.035)}:{x:vw-big-Math.max(vw*.05,20),y:(vh-big)/2+26};
}
const FULL=1.5,stops=[0,.34,.7,.97,1.23,FULL];
let last=-1;const was=[];
function draw(p){
 const wet=seg(p,.2,.29),fall=ease(seg(p,.375,.5)),day=seg(p,.47,FULL);
 /* night spreads out from the middle of the sun */
 const fx=m0.x+big/2,fy=m0.y+big/2,rad=wet*wet*Math.hypot(Math.max(fx,vw-fx),Math.max(fy,vh-fy))*1.02;
 flood.style.clipPath=wet>=1?'none':`circle(${f1(rad)}px at ${f1(fx)}px ${f1(fy)}px)`;
 heads.forEach(e=>{const x=e.offsetLeft+e.offsetWidth/2,y=e.offsetTop+e.offsetHeight/2,w=rad>Math.hypot(x-fx,y-fy);if(e.matches('.btn'))e.classList.toggle('inv',w);else e.style.color=w?'#fff':''});
 /* the sun leaves the page and crosses the sky, behind the buildings */
 const d=Math.min(vw,vh)*(tall?.24:.2),arc=Math.sin(Math.PI*mix(.12,.8,day)),sx=vw*(tall?mix(.86,.2,day):mix(.95,.5,day))-d/2,sy=tall?vh*mix(.58,.4,arc):vh*mix(.5,.13,arc),k=mix(big,d,fall)/560;
 mark.style.transform=`translate(${f1(mix(m0.x,sx,fall))}px,${f1(mix(m0.y,sy,fall))}px) scale(${k.toFixed(4)})`;
 mark.style.pointerEvents=p>.08?'none':'auto';
 /* the four places */
 const up=ease(seg(p,.37,.49));roof.style.visibility=up>0?'visible':'hidden';
 if(up>0){
  roof.style.transform=up<1?`translateY(${f1((1-up)*vh*.9)}px)`:'none';
  let n=0;while(n<3&&p>=MOVE[n+1])n++;
  const t=n?ease(seg(p,MOVE[n],MOVE[n]+.09)):1,a=cams[Math.max(0,n-1)],b=cams[n],k=a.k*Math.pow(b.k/a.k,t),w=vw/k,h=vh/k;
  roof.setAttribute('viewBox',[mix(a.x,b.x,t)-b.ax*w,-b.y*h,w,h].map(f1).join(' '));
  sites.forEach((g,i)=>{const o=i===n?(n?seg(t,.1,.5):1):i===n-1?1-seg(t,.45,.9):0;g.style.opacity=o;g.style.visibility=o>0?'visible':'hidden'});
  bits.forEach((list,i)=>{const s=seg(p,BUILD[i],BUILD[i]+.13);if(s===was[i])return;was[i]=s;
   for(const b of list){const e=ease(seg(s,b.o*.75,b.o*.75+.28));
    if(b.rise)b.el.setAttribute('transform',`scale(1 ${Math.max(.001,i===3?1:e).toFixed(3)})`);
    else{const z=b.s/26.8*mix(.2,1,e);b.el.style.visibility=e>0?'visible':'hidden';b.el.setAttribute('transform',`translate(${f1(b.x+b.s/2)} ${f1(b.y+b.s/2)}) scale(${z.toFixed(3)}) rotate(${f1(b.turn-180*(1-e))}) translate(-13.4 -13.4)`)}}});
 }
 /* the words */
 const show=[1-seg(p,.1,.145),seg(p,.255,.285)-seg(p,.38,.41),seg(p,.48,.53)-seg(p,.71,.74),seg(p,.79,.83)-seg(p,.97,1),seg(p,1.05,1.09)-seg(p,1.23,1.26),seg(p,1.31,1.35)];
 says.forEach((e,i)=>{const o=clamp(show[i]);e.style.opacity=o;e.style.visibility=o>0?'visible':'hidden'});
}
let queued=false;
function tick(){
 queued=false;
 const box=story.getBoundingClientRect(),past=box.bottom<=70;
 bar.classList.toggle('on',past);
 let p=clamp(-box.top/(story.offsetHeight-vh))*FULL;
 if(still.matches)p=stops.reduce((a,b)=>Math.abs(b-p)<Math.abs(a-p)?b:a);
 let moving=false;
 parts.forEach((g,i)=>{
  const t=ease(seg(p,.08+i*.022,.13+i*.022)),goal=p>.08?mix(0,SUN[i],t):own[i];
  /* pick the nearest equal angle, so a piece a visitor turned never spins back the long way */
  if(p>.08&&own[i]){now[i]-=own[i];now[i]=((now[i]+180)%360+360)%360-180;own[i]=0}
  const gap=goal-now[i];
  if(still.matches||Math.abs(gap)<.15)now[i]=goal;else{now[i]+=gap*.13;moving=true}
  /* a piece draws in while it turns, so it never touches the next one, and yellow opens over it from the corner */
  const sway=Math.abs(Math.sin(now[i]*2*R)),k=1-.16*sway,sunny=p>.08?seg(p,.1+i*.022,.13+i*.022):0;
  g.setAttribute('transform',`translate(${AT[i]}) rotate(${now[i].toFixed(2)} 13.4 13.4) translate(${13.4*(1-k)} ${13.4*(1-k)}) scale(${k})`);
  g.children[2].setAttribute('transform',`translate(0 ${26.8*(1-sunny)}) scale(${sunny})`);
 });
 if(p!==last){last=p;draw(p)}
 if(past)heads.forEach(e=>{e.style.color='';e.classList.remove('inv')});else if(bar.dataset.p)last=-1,ask();
 bar.dataset.p=past?1:'';
 if(moving)ask();
}
const ask=()=>{if(!queued){queued=true;requestAnimationFrame(tick)}};
parts.forEach((g,i)=>{const go=()=>{if(last<=.08){own[i]+=90;ask()}};g.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!still.matches)go()});g.addEventListener('click',go)});
addEventListener('scroll',ask,{passive:true});
new ResizeObserver(()=>{size();last=-1;ask()}).observe(stage);
size();tick();
document.fonts?.ready.then(()=>{size();last=-1;ask()});

/* ---------- The tour ---------- */
{
 /* The roof in the product screens. Real geometry in metres; shadows follow the sun. */
 function drawRoof(svg,{hour,view,decl=-23.4,lat=11,count=10}){
  const sun=(()=>{const h=(hour-12)*15*R,a=lat*R,d=decl*R;return[-Math.cos(d)*Math.sin(h),Math.sin(d)*Math.cos(a)-Math.cos(d)*Math.cos(h)*Math.sin(a),Math.sin(d)*Math.sin(a)+Math.cos(d)*Math.cos(h)*Math.cos(a)]})();
  const V=(x,y,z)=>P([x,y,z]),pts=a=>a.map(p=>p.map(f1).join(',')).join(' ');
  const face=(a,cls)=>`<polygon class="${cls}" points="${pts(a.map(P))}"/>`;
  const rule=(a,b,cls)=>{const p=P(a).map(f1),q=P(b).map(f1);return `<line class="${cls}" x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`};
  const block=(x0,y0,x1,y1,z0,z1,c='')=>face([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],'s1 '+c)+face([[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]],'s2 '+c)+face([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],'tp '+c);
  const cast=(v,z)=>`<path class="sh" d="${shade(v,z,sun)}"/>`;
  const drum=(cx,cy,r,z0,z1)=>{const a=V(cx,cy,z0),b=V(cx,cy,z1),w=r*S,q=w*se;return `<path class="tk" d="M${a[0]-w} ${a[1]}A${w} ${q} 0 0 0 ${a[0]+w} ${a[1]}L${b[0]+w} ${b[1]}A${w} ${q} 0 0 0 ${b[0]-w} ${b[1]}Z"/><ellipse class="tkt" cx="${b[0]}" cy="${b[1]}" rx="${w}" ry="${q}"/><ellipse class="tkc" cx="${b[0]}" cy="${b[1]}" rx="${w*.34}" ry="${q*.34}"/>`};
  const tree=(x,y,r,h)=>{const c=V(x,y,h);return rule([x,y,0],[x,y,h],'tr')+`<circle class="t1" cx="${c[0]}" cy="${c[1]}" r="${r*S}"/><circle class="t2" cx="${c[0]-r*S*.24}" cy="${c[1]-r*S*.26}" r="${r*S*.62}"/>`};
  const slab=[[pw,pw,H],[W-pw,pw,H],[W-pw,D-pw,H],[pw,D-pw,H]],clip=svg.id+'-floor';
  /* the road, shadows on the ground, neighbours */
  let h=face([[-40,-9.5,0],[60,-9.5,0],[60,-4.6,0],[-40,-4.6,0]],'rd');
  for(let k=-36;k<56;k+=5)h+=rule([k,-7.05,0],[k+2.2,-7.05,0],'rl');
  h+='<g class="gs">'+cast(corners(0,0,W,D,0,H),0)+cast(corners(-17,1,-5,11,0,4),0)+cast(corners(19,2,31,12,0,3.6),0)+cast(corners(2,16,15,25,0,3.2),0)+'</g>';
  h+=block(2,16,15,25,0,3.2,'nb')+block(20,17,33,27,0,5,'nb')+block(-19,16,-4,26,0,5.6,'nb')+tree(17.3,14.8,1.5,2.6)+block(-17,1,-5,11,0,4,'nb')+tree(-2.4,12.5,1.3,2.4);
  h+=block(0,0,W,D,0,H);
  for(const x of[1.4,5.4,9.6])for(const z of[1,4.1])h+=face([[x,0,z],[x+1.9,0,z],[x+1.9,0,z+1.35],[x,0,z+1.35]],'wn');
  for(const y of[2,6])for(const z of[1,4.1])h+=face([[W,y,z],[W,y+1.8,z],[W,y+1.8,z+1.35],[W,y,z+1.35]],'wn');
  h+=face(slab,'fl')+`<clipPath id="${clip}">${face(slab,'')}</clipPath>`;
  /* panels: portrait 1.13 x 2.28 m on a raised structure, tilted 11 degrees south */
  const rows=2,cols=Math.ceil(count/rows),mw=1.13,ml=2.28,gap=.03,ti=11*R,list=[];
  for(let r=rows-1;r>=0;r--)for(let c=0;c<cols&&list.length<count;c++){const x0=5.1+c*(mw+gap),y0=1.5+r*3.5,z0=H+1.9,y1=y0+ml*Math.cos(ti),z1=z0+ml*Math.sin(ti);list.push({r,q:[[x0,y0,z0],[x0+mw,y0,z0],[x0+mw,y1,z1],[x0,y1,z1]],m:[x0+mw/2,(y0+y1)/2,(z0+z1)/2]})}
  let sh=cast(corners(...stair),H)+cast(cyl(...tank),H)+cast(corners(0,0,W,pw,H,H+PH),H)+cast(corners(W-pw,0,W,D,H,H+PH),H)+cast(corners(0,D-pw,W,D,H,H+PH),H)+cast(corners(0,0,pw,D,H,H+PH),H);
  const row=r=>list.filter(p=>p.r===r);
  for(let r=0;r<rows;r++){const l=row(r),z=l[l.length-1];sh+=cast([l[0].q[0],z.q[1],z.q[2],l[0].q[3]],H)}
  h+=`<g clip-path="url(#${clip})"><g class="shg">${sh}</g></g>`;
  /* a panel is in shade when the line from its middle to the sun meets the stair room or the tank */
  const shaded=m=>[[.5,6.6,H,3.7,9.6,H+2.5],[1.25,7.25,H+2.5,2.95,8.95,H+4.15]].some(q=>{let a=0,z=99;for(let i=0;i<3;i++){const d=sun[i],t1=(q[i]-m[i])/d,t2=(q[i+3]-m[i])/d;a=Math.max(a,Math.min(t1,t2));z=Math.min(z,Math.max(t1,t2))}return a<z});
  h+=block(0,D-pw,W,D,H,H+PH,'pp')+block(0,0,pw,D,H,H+PH,'pp');
  h+=block(...stair)+face([[1.5,6.6,H],[2.5,6.6,H],[2.5,6.6,H+2],[1.5,6.6,H+2]],'wn')+drum(...tank);
  let dark=0;
  for(let r=rows-1;r>=0;r--){const l=row(r),a=l[0].q,b=l[l.length-1].q;
   for(const f of[0,.5,1]){const x=a[0][0]+(b[1][0]-a[0][0])*f;h+=rule([x,a[3][1]-.3,H],[x,a[3][1]-.3,a[3][2]-.06],'lg')+rule([x,a[0][1]+.3,H],[x,a[0][1]+.3,a[0][2]+.06],'lg')}
   for(const {q,m} of l){const s=shaded(m),at=(u,v)=>[0,1,2].map(k=>q[0][k]+(q[1][k]-q[0][k])*u+(q[3][k]-q[0][k])*v);if(s)dark++;
    h+=`<g${s?' class="dim"':''}>`+face(q,'cf');
    for(let g=1;g<6;g++)h+=rule(at(g/6,0),at(g/6,1),'cg');for(let g=1;g<12;g++)h+=rule(at(0,g/12),at(1,g/12),'cg');
    h+=face([at(0,1),at(.42,1),at(.08,0),at(0,0)],'gl')+face(q,'ce')+'</g>'}}
  h+=block(W-pw,0,W,D,H,H+PH,'pp')+block(0,0,W,pw,H,H+PH,'pp')+tree(-3.2,-2.4,1.2,2.2)+block(19,2,31,12,0,3.6,'nb')+tree(15.9,-1.8,1.35,2.4);
  svg.setAttribute('viewBox',view.join(' '));svg.innerHTML=h;
  return{shaded:dark,total:list.length}}

 const NOTES=['Every job, its stage and what is late, in one list. The owner opens this first in the morning.','Set out panels on the roof, see the shade at any hour, and get the parts list from the design.','The customer sees their own roof, what they pay after subsidy and what they save.','The site team works from the phone, even when the network drops. The customer sees the same job move.'];
 const hour=$('#hour'),tabs=[...$('#tabs').children];
 const turn=()=>{const v=+hour.value,r=drawRoof($('#r1'),{hour:v,decl:23.4,view:innerWidth<=820?[-130,-590,740,700]:[-300,-590,1130,706]});$('#hr').textContent=`${Math.floor(v)}:${String(v%1*60).padStart(2,'0')}`;$('#shade').textContent=r.shaded?`${r.shaded} of ${r.total} panels in shade`:'No shade on the panels'};
 const open=n=>{tabs.forEach((b,i)=>{b.setAttribute('aria-selected',i===n);b.tabIndex=i===n?0:-1;$('#p'+i).hidden=i!==n});$('#note').textContent=NOTES[n]};
 tabs.forEach((b,i)=>{b.onclick=()=>open(i);b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){const n=(i+d+4)%4;open(n);tabs[n].focus()}}});
 hour.oninput=turn;matchMedia('(max-width:820px)').addEventListener('change',turn);turn();drawRoof($('#r2'),{hour:9.75,view:[-120,-545,760,680]});open(1);
}

/* ---------- The word: a pattern and its copies, a block and its beam ---------- */
{
 const q=(x,y,s,a)=>`<path d="${Q}" transform="translate(${x} ${y}) scale(${s/26.8})" ${a}/>`;
 let c='<rect width="600" height="380" fill="#ffd57d"/><rect x="236" width="364" height="380" fill="#fff"/>';
 for(let r=0;r<3;r++)for(let k=0;k<3;k++)c+=q(266+k*106,34+r*108,96,k*3+r<7?`fill="${['#ff7352','#1d4fd7','#ffc13d'][(k+r)%3]}"`:'fill="none" stroke="#8b8b93" stroke-width=".45" stroke-dasharray="1.6 1.2"');
 $('#cut').innerHTML=c+q(44,116,148,'fill="#111113"');
 let b='<rect width="600" height="380" fill="#ffd57d"/>';const bw=76,bh=26,y0=176;
 for(let r=0;r<8;r++)for(let k=-1;k<9;k++){const x=k*bw+(r%2?bw/2:0),y=y0+r*bh,near=Math.abs(x+bw/2-300)<70+r*30;b+=`<rect x="${x+1.5}" y="${y+1.5}" width="${bw-3}" height="${bh-3}" fill="${near?'#ff7352':'#fff1d0'}"/>`}
 b+=`<rect x="196" y="${y0-46}" width="208" height="46" fill="#111113"/><path d="M252 20H348V34H308V116H348V130H252V116H292V34H252Z" fill="#1d4fd7"/>`;
 $('#beam').innerHTML=b;
}

/* ---------- The family: every setting there is ---------- */
{
 const toy=$('#toy'),wall=$('#wall'),name=$('#name'),SOLAR=201,WIND=30,BUILD=204,G=78,where=['top left','top right','bottom left','bottom right'],tint=['var(--sky)','var(--sunlit)','var(--coral)','#6f94ff'];
 const digits=n=>[n>>6&3,n>>4&3,n>>2&3,n&3];
 let deg=[0,0,0,0];
 toy.innerHTML=where.map((w,i)=>`<button aria-label="Turn the ${w} piece" style="--c:${tint[i]}"><svg viewBox="0 0 26.8 26.8" aria-hidden="true"><path d="${Q}"/></svg></button>`).join('');
 const btn=[...toy.children],num=()=>deg.reduce((n,d)=>n*4+((d/90%4)+4)%4,0);
 wall.setAttribute('viewBox',`-11 -11 ${16*G} ${16*G}`);
 wall.innerHTML=Array.from({length:256},(_,n)=>{const x=n%16*G,y=Math.floor(n/16)*G;
  const p=digits(n).map((r,i)=>{const a=[x+AT[i][0],y+AT[i][1]],s=26.8,k=[[0,1],[0,0],[1,0],[1,1]][r],cx=a[0]+k[0]*s,cy=a[1]+k[1]*s,ox=a[0]+(1-k[0])*s,oy=a[1]+(1-k[1])*s;return `M${f1(cx)} ${f1(cy)}H${f1(ox)}A${s} ${s} 0 0 ${k[0]===k[1]?1:0} ${f1(cx)} ${f1(oy)}Z`}).join('');
  const c=n===0?'t':n===SOLAR?'s':n===WIND||n===BUILD?'i':'';return `<path ${c?`class="${c}"`:''} d="${p}"/>`}).join('')+'<rect id="ring" width="74" height="74"/>';
 function show(){
  const n=num();btn.forEach((b,i)=>b.style.transform=`rotate(${deg[i]}deg)`);toy.classList.toggle('sun',n===SOLAR);toy.classList.toggle('own',n===0);
  $('#ring').setAttribute('transform',`translate(${n%16*G-9} ${Math.floor(n/16)*G-9})`);
  name.innerHTML=({0:'<b>Templet.</b> The company behind each product.',[SOLAR]:'<b>Solar.</b> Our first product.',[WIND]:'<b>Wind.</b> An idea, not a product yet.',[BUILD]:'<b>Build.</b> An idea, not a product yet.'})[n]||'<b>Open.</b> Which industry should this one be?';
 }
 const set=n=>{const d=digits(n);deg=deg.map((v,i)=>{let g=d[i]*90-((v%360)+360)%360;if(g>180)g-=360;if(g<-180)g+=360;return v+g});show()};
 btn.forEach((b,i)=>b.onclick=()=>{deg[i]+=90;show()});
 wall.addEventListener('click',e=>{const r=wall.getBoundingClientRect(),k=16*G/r.width,n=Math.floor((e.clientY-r.top)*k/G)*16+Math.floor((e.clientX-r.left)*k/G);if(n>=0&&n<256)set(n)});
 $('#b-t').onclick=()=>set(0);$('#b-s').onclick=()=>set(SOLAR);$('#b-w').onclick=()=>set(WIND);$('#b-b').onclick=()=>set(BUILD);$('#b-r').onclick=()=>{let n;do n=Math.floor(Math.random()*256);while([0,SOLAR,WIND,BUILD].includes(n));set(n)};
 set(WIND);
}
}
