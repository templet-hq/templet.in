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
const story=$('#story'),stage=$('#stage'),mark=$('#mark'),roof=$('#roof'),says=[...document.querySelectorAll('.say')],time=$('#time'),flood=$('#flood'),bar=$('#bar'),heads=[...bar.children];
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
const homes=[[22,-2,52,20,0,8]];
/* A solar park laid out as four quarters of one circle: rows of panels, each cut to the curve. */
const park=[];
{const cx=66,cy=68,far=47,gap=3.4;[[-1,1],[1,1],[1,-1],[-1,-1]].forEach(([ex,ey],k)=>{
 for(let i=0;i<9;i++){const a=gap+i*4.85,b=a+3.7,x=v=>Math.sqrt(far*far-v*v);if(b>far-2)break;
  const lo=ey>0?a:-b,hi=ey>0?b:-a,at=(u,y,z)=>[cx+ex*u,cy+y,z],xl=x(Math.abs(lo)),xh=x(Math.abs(hi)),z=.7,Z=1.5;
  let l='';for(let u=gap+3;u<Math.max(xl,xh)-1;u+=3){if(u<Math.min(xl,xh))l+=line(at(u,lo,z),at(u,hi,Z))}
  if(xl>gap+2&&xh>gap+2)park.push({k,n:k*9+i,y:cy+lo,q:[at(gap,lo,z),at(xl,lo,z),at(xh,hi,Z),at(gap,hi,Z)],l})}});
 park.sort((a,b)=>b.y-a.y)}

const stair=[.5,6.6,3.7,9.6,H,H+2.5],tank=[2.1,8.1,.85,H+2.75,H+4.15];
const panels=[];
for(let r=1;r>=0;r--)for(let c=0;c<6;c++){const x=4.35+c*1.36,y=1.4+r*3.6,z=H+1.5,a=11*R,q=[[x,y,z],[x+1.3,y,z],[x+1.3,y+2.6*Math.cos(a),z+2.6*Math.sin(a)],[x,y+2.6*Math.cos(a),z+2.6*Math.sin(a)]];panels.push({r,c,q})}
const panel=p=>{const q=p.q,at=(u,v)=>[0,1,2].map(k=>q[0][k]+(q[1][k]-q[0][k])*u+(q[3][k]-q[0][k])*v);let g='',l='';
 for(let i=1;i<6;i++)g+=line(at(i/6,0),at(i/6,1));for(let i=1;i<10;i++)g+=line(at(0,i/10),at(1,i/10));
 for(const u of[.1,.9]){const b=at(u,.92),f=at(u,.08);l+=line([b[0],b[1],H],b)+line([f[0],f[1],H],f)}
 return `<g class="pn"><path class="lg" d="${l}"/>${poly(q,'cf')}<path class="cg" d="${g}"/><path class="ce" d="${path(q)}"/></g>`};
{
 const wins=[1.4,5.4,9.6].flatMap(x=>[1,4.1].map(z=>poly([[x,0,z],[x+1.9,0,z],[x+1.9,0,z+1.35],[x,0,z+1.35]],'wn'))).join('')+[2,6].flatMap(y=>[1,4.1].map(z=>poly([[W,y,z],[W,y+1.8,z],[W,y+1.8,z+1.35],[W,y,z+1.35]],'wn'))).join('');
 const a=P([tank[0],tank[1],tank[3]]),b=P([tank[0],tank[1],tank[4]]),r=tank[2]*S,k=r*se,floor=path([[pw,pw,H],[W-pw,pw,H],[W-pw,D-pw,H],[pw,D-pw,H]]);
 roof.innerHTML=`${poly([[-300,-9.5,0],[400,-9.5,0],[400,-4.6,0],[-300,-4.6,0]],'rd')}<path id="gs" class="gs"/>${park.map(b=>`<g class="pk k${b.k}"><path class="pf" d="${path(b.q)}"/><path class="pl" d="${b.l}${path(b.q)}"/></g>`).join('')}
 ${box(0,0,W,D,0,H,'h')}${wins}
 <path class="fl" d="${floor}"/><clipPath id="fc"><path d="${floor}"/></clipPath><g clip-path="url(#fc)"><path id="rs" class="sh"/></g>
 ${box(0,D-pw,W,D,H,H+PH,'h')}${box(0,0,pw,D,H,H+PH,'h')}${box(...stair,'h')}${poly([[1.5,6.6,H],[2.5,6.6,H],[2.5,6.6,H+2],[1.5,6.6,H+2]],'wn')}
 <path class="he" d="M${a[0]-r} ${a[1]}A${r} ${k} 0 0 0 ${a[0]+r} ${a[1]}L${b[0]+r} ${b[1]}A${r} ${k} 0 0 0 ${b[0]-r} ${b[1]}Z"/><ellipse class="ht" cx="${b[0]}" cy="${b[1]}" rx="${r}" ry="${k}"/>
 ${panels.map(panel).join('')}${box(W-pw,0,W,D,H,H+PH,'h')}${box(0,0,W,pw,H,H+PH,'h')}${box(...homes[0],'h')}${Array.from({length:4},(_,i)=>{const y=14.6-i*5,z=8.3;let l='';for(let x=27;x<50;x+=3)l+=line([x,y,z],[x,y+3.6,z+.7]);const q=path([[24,y,z],[50,y,z],[50,y+3.6,z+.7],[24,y+3.6,z+.7]]);return `<path class="ff" d="${q}"/><path class="fg" d="${l}${q}"/>`}).join('')}`;
}
const pk=[...roof.querySelectorAll('.pk')],pn=[...roof.querySelectorAll('.pn')],gs=$('#gs'),rs=$('#rs');

let vw=0,vh=0,tall=false,big=0,hx=0,hy=0,m0={},A={},B={};
function size(){
 vw=stage.clientWidth||1;vh=stage.clientHeight||1;tall=vw<=820;
 let h,w,ax,ay;
 if(tall){w=560;h=w*vh/vw;if(h<990){h=990;w=h*vw/vh}ax=.5;ay=.685}else{h=740;w=h*vw/vh;ax=.7;ay=.62;if(w<1080){w=1080;h=w*vh/vw}}
 A={x:245-ax*w,y:-110-ay*h,w,h};hx=ax*vw;hy=ay*vh;
 /* the wide view: the house, a factory and a solar park */
 if(tall){w=4650;h=w*vh/vw;ax=.5;ay=.66;B={x:2125-ax*w,y:-300-ay*h,w,h}}else{h=2680;w=h*vw/vh;if(w<4100){w=4100;h=w*vh/vw}B={x:2740-.71*w,y:-330-.615*h,w,h}}
 const room=vh-says[0].offsetTop-says[0].offsetHeight-46;
 big=tall?Math.min(vw*.86,vh*.5,Math.max(130,room)):Math.min(vw*.43,vh*.74);
 m0=tall?{x:(vw-big)/2,y:vh-big-Math.max(20,vh*.035)}:{x:vw-big-Math.max(vw*.05,20),y:(vh-big)/2+26};
}
const FULL=1.5,stops=[0,.34,.92,FULL];
let last=-1,lit='';
function draw(p){
 const wet=seg(p,.2,.29),fall=ease(seg(p,.375,.5)),day=seg(p,.47,FULL-.04),hour=mix(6.35,16.6,day),s=sunAt(hour),zoom=ease(seg(p,.98,1.24));
 /* night spreads out from the middle of the sun */
 const fx=m0.x+big/2,fy=m0.y+big/2,rad=wet*wet*Math.hypot(Math.max(fx,vw-fx),Math.max(fy,vh-fy))*1.02;
 flood.style.clipPath=wet>=1?'none':`circle(${f1(rad)}px at ${f1(fx)}px ${f1(fy)}px)`;
 heads.forEach(e=>{const x=e.offsetLeft+e.offsetWidth/2,y=e.offsetTop+e.offsetHeight/2,w=rad>Math.hypot(x-fx,y-fy);if(e.matches('.btn'))e.classList.toggle('inv',w);else e.style.color=w?'#fff':''});
 /* the sun leaves the page and takes its place in the sky */
 const d=Math.min(vw,vh)*mix(tall?.2:.17,tall?.15:.12,zoom),e=(s[0]*ct-s[1]*st),sx=mix(hx+e*(tall?vw*.36:vw*.27),vw*(tall?.3:.48),zoom)-d/2,top=tall?vh*.36:vh*.1,
  sy=mix(mix(hy-(tall?vh*.02:vh*.06),top,Math.pow(clamp(s[2]),.8))-(tall?d*.2:0),tall?vh*.4:Math.max(84,vh*.1),zoom),k=mix(big,d,fall)/560;
 mark.style.transform=`translate(${f1(mix(m0.x,sx,fall))}px,${f1(mix(m0.y,sy,fall))}px) scale(${k.toFixed(4)})`;
 mark.style.pointerEvents=p>.08?'none':'auto';
 /* the roof */
 const up=ease(seg(p,.37,.49));roof.style.visibility=up>0?'visible':'hidden';
 if(up>0){
  roof.style.transform=up<1?`translateY(${f1((1-up)*vh*.9)}px)`:'none';
  /* pulling back keeps one point still, so it reads as a camera and not a slide */
  const h=A.h*Math.pow(B.h/A.h,zoom),t=(h-A.h)/(B.h-A.h);
  roof.setAttribute('viewBox',[mix(A.x,B.x,t),mix(A.y,B.y,t),mix(A.w,B.w,t),h].map(f1).join(' '));
  const l=ease(seg(hour,6.2,8.4)),am=clamp(.5+s[0]*.62);
  for(const [n,a,b] of[['ht','#5a6ba6','#ffffff'],['fl','#50619c','#f1f3f8'],['hs','#33457f','#a9b4d3'],['he','#46588f',blend('#8f9cc4','#eef1f9',am)],['sh','#3c4d88','#b4bed9']])roof.style.setProperty('--'+n,blend(a,b,l));
  const on=panels.map((_,i)=>ease(seg(p,.6+i*.018,.65+i*.018)));
  pn.forEach((g,i)=>{const t=on[i];g.style.visibility=t>0?'visible':'hidden';g.setAttribute('transform',`translate(0 ${f1(-(1-t)*150)})`);g.style.opacity=clamp(t*3)});
  const q=[s[0],s[1],Math.max(s[2],.07)];
  /* the park arrives a quarter at a time, and the last quarter catches the sun */
  const got=park.map(b=>ease(seg(p,1.03+b.n*.0048,1.07+b.n*.0048)));
  pk.forEach((g,i)=>{const t=got[i];g.style.visibility=t>0?'visible':'hidden';if(t>0){g.setAttribute('transform',`translate(0 ${f1(-(1-t)*420)})`);g.style.opacity=clamp(t*3)}});
  roof.style.setProperty('--glow',blend('#1d4fd7','#ffc13d',seg(p,1.28,1.34)));
  gs.setAttribute('d',shade(corners(0,0,W,D,0,H),0,q)+homes.map(b=>shade(corners(...b),0,q)).join('')+park.map((b,i)=>got[i]>.9?shade(b.q,0,q):'').join(''));
  let sh=shade(corners(...stair),H,q)+shade(cyl(...tank),H,q)+[[0,0,W,pw],[W-pw,0,W,D],[0,D-pw,W,D],[0,0,pw,D]].map(b=>shade(corners(...b,H,H+PH),H,q)).join('');
  panels.forEach((b,i)=>{if(on[i]>.96)sh+=shade(b.q,H,q)});
  rs.setAttribute('d',sh);
 }
 /* the words */
 const show=[1-seg(p,.1,.145),seg(p,.255,.285)-seg(p,.38,.41),seg(p,.48,.53)-seg(p,.95,.99),seg(p,1.12,1.17)];
 says.forEach((e,i)=>{const o=clamp(show[i]);e.style.opacity=o;e.style.visibility=o>0?'visible':'hidden'});
 const o=seg(p,.49,.54);time.style.opacity=o;time.style.visibility=o>0?'visible':'hidden';
 const mins=Math.round(hour*60/5)*5,label=`${Math.floor(mins/60)}:${String(mins%60).padStart(2,'0')}`;
 if(label!==lit)time.firstChild.textContent=lit=label;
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
