// The live 3D world: sky, floating playground, Coach Otto (a jointed 3D otter) and the 3D brain.
import * as THREE from '../vendor/three.module.min.js';
const {sin,cos,PI,max,min,abs}=Math, TAU=PI*2;
const clamp=(v,a,b)=>max(a,min(b,v)), mix=(a,b,t)=>a+(b-a)*t, bump=p=>(1-cos(TAU*p))/2, ease=t=>t*t*(3-2*t);

const THEMES={
  day:    {top:'#2f9fe6',bot:'#fff0cf',sea:'#22b9b4',hemi:'#fff6e6',gnd:'#7fd0c0',sun:'#fff1d0',p:2.6,stars:0},
  sunset: {top:'#f0605a',bot:'#ffd27a',sea:'#1f97a6',hemi:'#ffe6cf',gnd:'#d98a7a',sun:'#ffd9a0',p:2.6,stars:0},
  night:  {top:'#0d1440',bot:'#5a3f9c',sea:'#182a63',hemi:'#b9c0ff',gnd:'#3a3a7a',sun:'#dfe0ff',p:2.0,stars:1},
  blossom:{top:'#64c3dd',bot:'#ffdbe6',sea:'#58b98b',hemi:'#fff2f5',gnd:'#9ad6a8',sun:'#fff3e4',p:2.5,stars:0}
};
export const REGION_COLORS={frontal:'#ff5d55',motor:'#ff9d2e',parietal:'#ffd02e',temporal:'#22b573',occipital:'#7a5cff',cerebellum:'#12a9d6',hippo:'#ff3fa4'};

let R,S,C,canvas,sky,sea,hemi,sunL,starPts,coach,brain,chair,stage,floaters=[],clouds=[];
let view={x:0,y:0,frac:.4}, cur={x:0,y:0,frac:.4}, mode='coach', T=0, last=0, alive=true;
const std=(c,r=.62,x={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:0,...x});
const M=(g,m,p=[0,0,0],s=[1,1,1],sh=true)=>{const o=new THREE.Mesh(g,m);o.position.set(...p);o.scale.set(...s);o.castShadow=sh;return o};
const G=(p=[0,0,0])=>{const g=new THREE.Group();g.position.set(...p);return g};
const sph=(r,a=28,b=20)=>new THREE.SphereGeometry(r,a,b), cap=(r,l)=>new THREE.CapsuleGeometry(r,l,6,16);

export function init(cv){
  canvas=cv;
  R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
  R.setPixelRatio(min(devicePixelRatio||1,2));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
  R.toneMapping=THREE.NoToneMapping;
  S=new THREE.Scene();C=new THREE.PerspectiveCamera(30,1,.1,200);
  buildWorld();coach=buildCoach();S.add(coach.root);chair=buildChair();S.add(chair);
  brain=buildBrain();S.add(brain.root);brain.root.visible=false;
  setTheme('day',true);resize();addEventListener('resize',resize);
  document.addEventListener('visibilitychange',()=>{last=performance.now()});
  last=performance.now();requestAnimationFrame(loop);
}
function resize(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);C.aspect=w/h;place(0)}
function loop(t){if(alive){const dt=min(.05,(t-last)/1000);last=t;if(!document.hidden){step(dt);R.render(S,C)}}requestAnimationFrame(loop)}
export const debug={stop(){alive=false},frame(n=1,dt=1/30){for(let i=0;i<n;i++)step(dt);R.render(S,C)},tick(d){step(d)},go(){alive=true;last=performance.now()}};

let th={},thTo=null;
export function setTheme(n,now){thTo=THEMES[n]||THEMES.day;if(now||!th.top){th={};for(const k in thTo)th[k]=typeof thTo[k]=='string'?new THREE.Color(thTo[k]):thTo[k]}}
function themeStep(k){for(const q in thTo){if(typeof thTo[q]=='string')th[q].lerp(new THREE.Color(thTo[q]),k);else th[q]=mix(th[q],thTo[q],k)}
  sky.material.uniforms.a.value.copy(th.top);sky.material.uniforms.b.value.copy(th.bot);sea.material.color.copy(th.sea);
  hemi.color.copy(th.hemi);hemi.groundColor.copy(th.gnd);sunL.color.copy(th.sun);sunL.intensity=th.p;starPts.material.opacity=th.stars;S.fog.color.copy(th.bot)}
export function setView(v){view={...view,...v}}
export function setMode(m){mode=m}
function place(k){
  for(const q in cur)cur[q]=mix(cur[q],view[q],k);
  const f=cur.frac*(C.aspect<.42?C.aspect/.42:1),d=2.35/f/(2*Math.tan(PI/12));
  C.position.set(0,1.1+d*.13,d);C.lookAt(0,1.08,0);
  C.setViewOffset(innerWidth,innerHeight,-cur.x*innerWidth/2,cur.y*innerHeight/2,innerWidth,innerHeight);
}
function buildWorld(){
  S.fog=new THREE.Fog('#fff',26,80);
  sky=new THREE.Mesh(new THREE.SphereGeometry(120,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()}},
    vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 v;uniform vec3 a,b;void main(){float t=smoothstep(-.04,.3,v.y);gl_FragColor=vec4(mix(b,a,t),1.);\n#include <colorspace_fragment>\n}'}));S.add(sky);
  hemi=new THREE.HemisphereLight('#fff','#888',1.9);S.add(hemi);
  sunL=new THREE.DirectionalLight('#fff',2.6);sunL.position.set(3.5,7,5.5);sunL.castShadow=true;sunL.shadow.mapSize.set(1024,1024);
  Object.assign(sunL.shadow.camera,{left:-3,right:3,top:4,bottom:-2,near:1,far:18});sunL.shadow.radius=5;sunL.shadow.bias=-.0006;sunL.shadow.normalBias=.03;S.add(sunL);
  const rim=new THREE.DirectionalLight('#ffd7ec',1.3);rim.position.set(-4,4,-5);S.add(rim);
  sea=new THREE.Mesh(new THREE.CircleGeometry(110,48),std('#2bb',.35));sea.rotation.x=-PI/2;sea.position.y=-.9;S.add(sea);
  const sp=new Float32Array(900);for(let i=0;i<300;i++){const a=Math.random()*TAU,e=Math.random()*1.3+.05;sp.set([cos(a)*cos(e)*100,sin(e)*100,sin(a)*cos(e)*100],i*3)}
  starPts=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(sp,3)),new THREE.PointsMaterial({color:'#fff',size:3,sizeAttenuation:false,transparent:true,opacity:0,fog:false}));S.add(starPts);
  stage=G();S.add(stage);
  const top=M(new THREE.CylinderGeometry(1.75,1.75,.16,64),std('#ffe3ad',.8),[0,-.08,0]);top.receiveShadow=true;
  stage.add(top,M(new THREE.TorusGeometry(1.76,.1,14,72),std('#ff5d55',.4),[0,-.04,0]),M(new THREE.CylinderGeometry(1.7,1.2,.75,48),std('#b97842',.9),[0,-.5,0]));
  stage.children[1].rotation.x=PI/2;
  for(let i=0;i<5;i++){const r=M(new THREE.RingGeometry(.28+i*.3,.3+i*.3,48),new THREE.MeshBasicMaterial({color:'#e9b566',transparent:true,opacity:.55}),[0,.004,0],[1,1,1],false);r.rotation.x=-PI/2;stage.add(r)}
  // islands with trees
  const rnd=(()=>{let s=7;return()=>(s=(s*16807)%2147483647)/2147483647})();
  const isl=(x,z,r,c,pink)=>{const g=G([x,-.85,z]);g.add(M(sph(r),std(c,.9),[0,0,0],[1,.36,1],false));
    for(let i=0;i<4+r*1.4;i++){const a=rnd()*TAU,q=rnd()*r*.65,h=.7+rnd()*.8,t=G([cos(a)*q,r*.28,sin(a)*q]);
      t.add(M(new THREE.CylinderGeometry(.07,.12,h,8),std('#9a6238',.9),[0,h/2,0],[1,1,1],false));
      const lf=std(pink?['#ff9cc0','#ffc0d6','#ff7fae'][i%3]:['#2fae66','#57c84d','#1d9a77'][i%3],.85);
      for(const [a1,b1,c1,s1] of [[0,0,0,.55],[.34,-.12,.1,.4],[-.32,-.1,.12,.42],[.04,.3,-.05,.4]])t.add(M(sph(s1,14,10),lf,[a1,h+.25+b1,c1],[1,.86,1],false));g.add(t)}
    S.add(g)};
  isl(-6.4,-7,3,'#7fce5c');isl(6.8,-9,3.4,'#6cc566',1);isl(-12,-20,5,'#74c46f',1);isl(12.5,-24,6,'#68bd6a');isl(1,-34,7,'#79c98a');isl(-3.9,-3.4,1,'#8ad466');isl(4.1,-3.9,1.1,'#8ad466',1);
  // hills
  for(const [x,z,r,c] of [[-22,-50,15,'#4fb6a0'],[18,-58,19,'#58bba9'],[-2,-70,22,'#6cc5b8'],[42,-55,15,'#4fb6a0'],[-46,-60,17,'#5cbfae']])S.add(M(sph(r),std(c,1),[x,-4,z],[1,.6,.6],false));
  // clouds
  const cm=std('#fff',1,{emissive:'#fff',emissiveIntensity:.25});
  for(let i=0;i<9;i++){const g=G([-26+i*6.5,6.5+rnd()*8,-28-rnd()*14]);for(let j=0;j<5;j++)g.add(M(sph(1.1+rnd()*.9,14,10),cm,[(j-2)*1.15,rnd()*.5,rnd()],[1,.72,.8],false));clouds.push(g);S.add(g)}
  // floating play shapes
  const st=new THREE.Shape();for(let i=0;i<10;i++){const a=i*PI/5+PI/2,r=i%2?.24:.5;i?st.lineTo(cos(a)*r,sin(a)*r):st.moveTo(cos(a)*r,sin(a)*r)}
  const star=new THREE.ExtrudeGeometry(st,{depth:.14,bevelSize:.06,bevelThickness:.06,bevelSegments:3});
  const sh=[[star,'#ffc83d'],[new THREE.TorusGeometry(.36,.15,14,32),'#ff5d55'],[new THREE.IcosahedronGeometry(.46,0),'#7a5cff'],[new THREE.BoxGeometry(.6,.6,.6),'#12b3a8'],[new THREE.ConeGeometry(.42,.75,4),'#ff8a3d'],[sph(.42),'#3fa7ff']];
  [[-2.6,3.3,-2.4],[2.7,2.5,-2.6],[-3.2,1.3,-3],[3.1,4.4,-3.5],[2.4,.9,-2],[-1.9,5,-4],[1.2,5.6,-4.5],[-4.6,4.6,-6]].forEach((p,i)=>{const o=M(sh[i%6][0],std(sh[i%6][1],.35),p,[.72,.72,.72],false);o.userData={y:p[1],s:.4+rnd()*.5,o:i};floaters.push(o);S.add(o)});
}
function buildChair(){const g=G(),w=std('#12b3a8',.5),l=std('#ffe3ad',.6);
  g.add(M(new THREE.BoxGeometry(.8,.08,.62),w,[0,.32,0]),M(new THREE.BoxGeometry(.8,.62,.08),w,[0,.78,-.3]));
  for(const x of[-.34,.34])for(const z of[-.25,.25])g.add(M(new THREE.CylinderGeometry(.035,.035,.32,8),l,[x,.16,z]));
  g.visible=false;return g}

/* ---------- Coach Otto: every joint is real, so every exercise moves properly ---------- */
const L1=.3,L2=.3,HIP=.7,ANK=.1;
function buildCoach(){
  const fur=std('#9a5b34',.75),furD=std('#7c4526',.8),cream=std('#ffe6c4',.8),vest=std('#12b3a8',.6),coral=std('#ff5d55',.5),dark=std('#20150f',.18),white=std('#fff',.3,{emissive:'#fff',emissiveIntensity:.35}),pink=std('#ff9d93',.8);
  const root=G(),hips=G([0,HIP,0]),spine=G([0,.02,0]),neck=G([0,.66,0]),head=G([0,.36,0]);
  root.add(hips);hips.add(spine);spine.add(neck);neck.add(head);
  // body
  const prof=[[0,-.14],[.2,-.12],[.32,0],[.37,.16],[.35,.32],[.28,.48],[.2,.6],[0,.68]].map(a=>new THREE.Vector2(...a));
  const lat=(s,c)=>new THREE.LatheGeometry(new THREE.SplineCurve(s).getPoints(24),32);
  spine.add(M(lat(prof),fur));
  spine.add(M(lat([[.325,.03],[.385,.16],[.365,.32],[.3,.47],[.235,.57]].map(a=>new THREE.Vector2(...a))),Object.assign(vest,{side:THREE.DoubleSide})));
  {const t=M(new THREE.TorusGeometry(.333,.026,10,40),coral,[0,.035,0]);t.rotation.x=PI/2;spine.add(t)}
  spine.add(M(sph(.1,20,14),std('#ffc83d',.4),[0,.3,.35],[1,1,.35])); // medal
  // tail
  const tail=G([0,.0,-.28]);let tp=tail;const tails=[];
  for(let i=0;i<5;i++){const s=G([0,i?-.02:0,i?-.15:0]);s.add(M(sph(.15-i*.018,16,12),fur,[0,0,-.06],[1,.75,1.3]));tp.add(s);tp=s;tails.push(s)}hips.add(tail);
  // head
  head.add(M(sph(.52,40,30),fur,[0,0,0],[1.08,.94,.95]));
  head.add(M(sph(.3,28,20),cream,[0,-.17,.3],[1.2,.74,.86]),M(sph(.155),cream,[-.11,-.11,.5],[1.1,.85,.75]),M(sph(.155),cream,[.11,-.11,.5],[1.1,.85,.75]));
  head.add(M(sph(.075,20,14),dark,[0,-.0,.6],[1.25,.85,.8]));
  const jaw=G([0,-.23,.5]);const mouth=M(sph(.085,20,14),std('#a3283a',.5),[0,0,.015],[1.05,.9,.45],false),tong=M(sph(.05,14,10),std('#ff7d86',.6),[0,-.035,.045],[1.1,.6,.5],false);jaw.add(mouth,tong);head.add(jaw);
  const eyes=[],brows=[];
  for(const s of[-1,1]){
    const e=G([s*.215,.06,.425]);e.rotation.y=s*.36;e.add(M(sph(.098,24,18),dark,[0,0,0],[.9,1.12,.55],false),M(sph(.033,12,10),white,[-.028,.042,.05],[1,1,.5],false),M(sph(.017,10,8),white,[.028,-.04,.05],[1,1,.5],false));head.add(e);eyes.push(e);
    const b=M(cap(.018,.07),furD,[s*.225,.215,.43],[1,1,1],false);b.rotation.z=PI/2+s*-.16;head.add(b);brows.push(b);
    head.add(M(sph(.075,16,12),pink,[s*.335,-.1,.375],[1,.7,.35],false));
    const ear=G([s*.45,.3,-.02]);ear.add(M(sph(.125,20,14),fur,[0,0,0],[1,1,.6]),M(sph(.075,16,12),pink,[0,0,.05],[1,1,.5],false));head.add(ear);
    for(const k of[-1,0,1]){const w=M(new THREE.CylinderGeometry(.005,.003,.24,5),std('#fff6e6',.6),[s*.34,-.12+k*.035,.5],[1,1,1],false);w.rotation.z=PI/2+s*k*.17;w.rotation.y=s*-.5;head.add(w)}
  }
  // head wear
  const hats=G();head.add(hats);const H=[];
  const add=(...m)=>{const g=G();g.add(...m);g.visible=false;hats.add(g);H.push(g)};
  const band=(c,r=.505)=>{const t=M(new THREE.TorusGeometry(r,.052,12,48),std(c,.55),[0,.215,-.02],[1.03,.92,1.5]);t.rotation.x=PI/2-.12;return t};
  add(band('#ff5d55'),M(sph(.07),std('#ffc83d',.4),[0,.26,.45],[1,1,.5]));
  {const c=M(new THREE.SphereGeometry(.5,32,16,0,TAU,0,PI/2),std('#3fa7ff',.6),[0,.17,-.03],[1.1,.88,1]),b=M(new THREE.CylinderGeometry(.34,.34,.04,32,1,false,-PI/2,PI),std('#ffc83d',.6),[0,.2,.4],[1.1,1,1]);b.rotation.x=.14;add(c,b)}
  add(M(new THREE.ConeGeometry(.24,.6,32),std('#ff5d9e',.5),[0,.72,0]),M(sph(.08),std('#ffc83d',.4),[0,1.03,0]),...[0,1,2,3,4].map(i=>M(sph(.035,10,8),white,[cos(i*2.2)*.15,.56+i*.07,sin(i*2.2)*.15+.02])));
  {const a=M(new THREE.TorusGeometry(.56,.045,12,40,PI),std('#2b2350',.4),[0,.03,0]);add(a,M(new THREE.CylinderGeometry(.17,.17,.13,28),std('#7a5cff',.4),[-.57,0,0]),M(new THREE.CylinderGeometry(.17,.17,.13,28),std('#7a5cff',.4),[.57,0,0]));H[3].children[1].rotation.z=H[3].children[2].rotation.z=PI/2}
  add(...[0,1,2,3,4,5,6].map(i=>{const a=i/7*TAU,g=G([cos(a)*.47,.3,sin(a)*.42]);for(let j=0;j<5;j++)g.add(M(sph(.055,10,8),std(['#ff7fae','#fff','#ffc83d'][i%3],.7),[cos(j*TAU/5)*.065,sin(j*TAU/5)*.065,0]));g.add(M(sph(.04,10,8),std('#ffb31f',.6),[0,0,.02]));g.rotation.y=PI/2-a;return g}));
  add(M(new THREE.CylinderGeometry(.36,.4,.18,28),std('#26324f',.7),[0,.48,0]),M(new THREE.BoxGeometry(.95,.05,.95),std('#26324f',.7),[0,.6,0]),M(cap(.018,.26),std('#ffc83d',.5),[.4,.46,.35]));H[5].children[1].rotation.y=PI/4;
  {const g=std('#ffc21f',.25,{metalness:.5});add(M(new THREE.CylinderGeometry(.32,.3,.16,32,1,true),Object.assign(g,{side:THREE.DoubleSide}),[0,.52,0]),...[0,1,2,3,4,5].map(i=>M(new THREE.ConeGeometry(.095,.24,10),g,[cos(i*PI/3)*.3,.68,sin(i*PI/3)*.3])),...[0,1,2,3,4,5].map(i=>M(sph(.045,10,8),std(['#ff5d55','#12b3a8'][i%2],.2),[cos(i*PI/3)*.3,.81,sin(i*PI/3)*.3])))}
  // limbs
  const arm=s=>{const sh=G([s*.27,.5,0]),el=G([0,-.3,0]),ha=G([0,-.29,0]);sh.add(M(cap(.092,.24),fur,[0,-.15,0]),M(sph(.12),vest,[0,0,0]),el);el.add(M(cap(.082,.22),fur,[0,-.13,0]),M(new THREE.CylinderGeometry(.095,.095,.06,20),coral,[0,-.21,0]),ha);ha.add(M(sph(.115),furD,[0,-.02,0],[1,1,.9]),M(sph(.05),furD,[-s*.08,.0,.06]));spine.add(sh);return{sh,el,ha}};
  const leg=s=>{const th=G([s*.17,-.02,0]),kn=G([0,-L1,0]),an=G([0,-L2,0]);th.add(M(cap(.125,.16),std('#26324f',.7),[0,-.11,0]),kn);kn.add(M(cap(.092,.18),fur,[0,-.14,0]),an);an.add(M(sph(.14),coral,[0,-.01,.06],[.95,.72,1.4]),M(sph(.142),white,[0,-.055,.06],[.97,.42,1.43]));hips.add(th);return{th,kn,an}};
  const c={root,hips,spine,neck,head,eyes,brows,jaw,tails,H,aL:arm(1),aR:arm(-1),lL:leg(1),lR:leg(-1),pose:blank(),blinkT:2,hat:0};
  H[0].visible=true;return c;
}
const blank=()=>({hx:0,hy:0,hz:0,lean:0,twist:0,side:0,jump:0,fl:[.2,0,0],fr:[-.2,0,0],al:[.08,.28,.35],ar:[.08,.28,.35],hd:[0,0,0],pit:0,ry:0,open:.5});
const SEAT={hy:-.24,hz:-.3};
const seat=P=>{P.hy=SEAT.hy;P.hz=SEAT.hz;P.fl=[.17,0,.06];P.fr=[-.17,0,.06];return P};
const up=(p)=>max(0,sin(TAU*p));
// Each function draws one full repetition as p goes from 0 to 1.
const MOVES={
  idle(p,P,t){P.hy=-.015+.015*sin(t*2);P.al=[.1,.3+.03*sin(t*2),.4];P.ar=[.1,.3+.03*sin(t*2),.4];P.hd=[.02*sin(t*1.3),.12*sin(t*.7),.05*sin(t*.9)];P.hx=.03*sin(t*.9)},
  wave(p,P,t){MOVES.idle(p,P,t);P.ar=[.25,2.35+.25*sin(t*9),.5];P.hd[2]=.12;P.open=1},
  think(p,P,t){MOVES.idle(p,P,t);P.ar=[1.05,.05,2.15];P.al=[.5,.1,1.5];P.hd=[-.1,.25+.1*sin(t),.14];P.open=.1},
  cheer(p,P,t){const q=(t*1.7)%1;P.jump=.34*sin(PI*clamp((q-.2)/.65,0,1));P.hy=q<.2||q>.85?-.1:0;P.al=[.2,2.35+.2*sin(t*12),.1];P.ar=[.2,2.35-.2*sin(t*12),.1];P.open=1;P.hd=[-.12,0,0]},
  oops(p,P,t){P.hd=[.12,.35*sin(t*8),0];P.al=[.5,.5,1.1];P.ar=[.5,.5,1.1];P.open=.05},
  march(p,P){const l=up(p),r=up(p+.5);P.fl=[.18,.44*l,.2*l];P.fr=[-.18,.44*r,.2*r];P.ar=[1.0*l-.55*r,.14,1.45];P.al=[1.0*r-.55*l,.14,1.45];P.hx=(r-l)*.05;P.twist=(l-r)*.1;P.hy=-.02+.02*(l+r)},
  squat(p,P,t,o){const d=ease(bump(p))*o.depth;P.hy=-.31*d;P.hz=-.26*d;P.lean=.6*d;P.fl=[.27,0,0];P.fr=[-.27,0,0];P.al=[1.95*d+.1,.1,.1];P.ar=[1.95*d+.1,.1,.1];P.hd=[-.4*d,0,0]},
  lunge(p,P){const s=p<.5?1:-1,q=ease(bump((p*2)%1)),b=[-s*.18,.07*q,-.5*q],f=[s*.18,0,.16*q];P.fl=s>0?f:b;P.fr=s>0?b:f;P.hy=-.24*q;P.hz=-.12*q;P.lean=.08*q;P.al=[.2,.6,1.9];P.ar=[.2,.6,1.9];P['pit'+(s>0?'R':'L')]=.8*q},
  sideStep(p,P){const h=(p*2)%1,s=p<.5?1:-1,a=ease(clamp(h*2,0,1)),b=ease(clamp(h*2-1,0,1)),w=.46,lead=s*(-w/2+w*a)+s*.17,tr=s*(-w/2+w*b)-s*.17;
    const le=[lead,.12*sin(PI*a),0],tre=[tr,.12*sin(PI*b),0];P.fl=s>0?le:tre;P.fr=s>0?tre:le;P.hx=s*(-w/2+w*(a+b)/2);P.hy=-.05;P.al=[.5,.35+.9*sin(PI*h),1.1];P.ar=[.5,.35+.9*sin(PI*h),1.1]},
  starJump(p,P){const d=ease(bump(p)),j=abs(sin(TAU*p));P.jump=.15*j;P.hy=-.05*(1-j);P.fl=[.18+.3*d,0,0];P.fr=[-.18-.3*d,0,0];P.al=[.05,.2+2.2*d,.1];P.ar=[.05,.2+2.2*d,.1];P.open=1},
  stepJack(p,P){const s=p<.5?1:-1,q=ease(bump((p*2)%1));P.fl=[.18+(s>0?.36*q:0),0,0];P.fr=[-.18-(s<0?.36*q:0),0,0];P.hx=s*.08*q;P.hy=-.05*q;P.al=[.05,.2+2.2*q,.1];P.ar=[.05,.2+2.2*q,.1]},
  armRaise(p,P){const d=ease(bump(p));P.al=[.1,.15+2.3*d,.06];P.ar=[.1,.15+2.3*d,.06];P.hd=[-.15*d,0,0]},
  clap(p,P){const d=ease(bump(p));P.al=[1.25,1.0-1.12*d,.45];P.ar=[1.25,1.0-1.12*d,.45];P.hy=-.07*(1-d);P.hx=.05*sin(TAU*p);P.open=1},
  punch(p,P){const l=p<.5?sin(PI*p*2)**2:0,r=p>=.5?sin(PI*(p*2-1))**2:0,g=[.75,.16,2.25],x=k=>[mix(g[0],1.55,k),mix(g[1],.02,k),mix(g[2],.04,k)];P.al=x(l);P.ar=x(r);P.twist=.42*(r-l);P.hy=-.07;P.fl=[.22,0,.08];P.fr=[-.22,0,-.06];P.hx=.04*(r-l)},
  heelRaise(p,P){const d=ease(bump(p));P.hy=.115*d;P.pit=.75*d;P.fl=[.18,.115*d,0];P.fr=[-.18,.115*d,0];P.al=[.12,.42,.25];P.ar=[.12,.42,.25]},
  kneeElbow(p,P){const l=up(p),r=up(p+.5);P.fl=[.17,.46*l,.22*l];P.fr=[-.17,.46*r,.22*r];P.twist=.62*(l-r);P.lean=.28*max(l,r);P.ar=[mix(1.75,1.0,l),.35*(1-l),2.2];P.al=[mix(1.75,1.0,r),.35*(1-r),2.2];P.hx=(r-l)*.06},
  balance(p,P,t){const s=p<.5?1:-1,h=(p*2)%1,q=ease(clamp(min(h,1-h)*7,0,1)),u=[s*.17,.3*q,.1*q],g=[-s*.14,0,0];P.fl=s>0?u:g;P.fr=s>0?g:u;P.hx=-s*.13*q;P.side=-s*.04*q+.02*sin(t*3)*q;P.al=[.05,.3+1.1*q,.12];P.ar=[.05,.3+1.1*q,.12]},
  hop(p,P){const a=p<.3?ease(p/.3):p<.85?1-ease((p-.3)/.2>1?1:(p-.3)/.2):ease((p-.85)/.15)*.6;P.hy=-.22*clamp(a,0,1);P.jump=.36*sin(PI*clamp((p-.32)/.5,0,1));P.lean=.25*clamp(a,0,1);P.al=[1.1,.05,2.0];P.ar=[1.1,.05,2.0];P.open=1},
  dance(p,P,t){const s=sin(TAU*p);P.hx=.16*s;P.side=-.16*s;P.hy=-.07*abs(cos(TAU*p))-.03;P.fl=[.26,.05*max(0,-s),0];P.fr=[-.26,.05*max(0,s),0];P.al=[.4,1.1+.9*s,.7];P.ar=[.4,1.1-.9*s,.7];P.twist=.22*s;P.hd=[0,0,.12*s];P.open=1},
  sitStand(p,P){const d=p<.12?0:p<.45?ease((p-.12)/.33):p<.6?1:p<.95?1-ease((p-.6)/.35):0,m=sin(PI*d);P.hy=mix(SEAT.hy,0,d);P.hz=mix(SEAT.hz,0,d)+.07*m;P.lean=.62*m;P.fl=[.2,0,0];P.fr=[-.2,0,0];P.al=[.35+1.1*m,.1,.5*(1-d)+.25];P.ar=[.35+1.1*m,.1,.5*(1-d)+.25];P.hd=[-.3*m,0,0]},
  sitMarch(p,P){MOVES.march(p,P);const l=up(p),r=up(p+.5);seat(P);P.fl=[.17,.24*l,.08];P.fr=[-.17,.24*r,.08]},
  sitPunch(p,P){MOVES.punch(p,P);seat(P)},
  sitArms(p,P){MOVES.armRaise(p,P);seat(P)},
  sitKick(p,P){seat(P);const l=ease(up(p)),r=ease(up(p+.5));P.fl=[.17,.3*l,.06+.36*l];P.fr=[-.17,.3*r,.06+.36*r];P.al=[-.1,.35,.3];P.ar=[-.1,.35,.3];P.lean=-.04},
  stepF(p,P){stepTo(p,P,0,.42)},stepB(p,P){stepTo(p,P,0,-.4)},stepL(p,P){stepTo(p,P,.5,0)},stepR(p,P){stepTo(p,P,-.5,0)}
};
function stepTo(p,P,x,z){const q=ease(bump(p)),k=x<0||(!x&&z<0)?'fr':'fl',b=k=='fl'?.18:-.18;P[k]=[b+x*q,.1*sin(PI*clamp(p*2,0,1))*(p<.5),z*q];P.hx=x*.5*q;P.hz=z*.5*q;P.hy=-.07*q;P.al=[.2,.5+.6*q,.5];P.ar=[.2,.5+.6*q,.5]}
export const moveIds=Object.keys(MOVES);
const SEATED=/^sit/;
let mv={id:'idle',dur:2,depth:1,t:0,reps:0,support:false},react=null,onRep=null;
export const coachCtl={
  move(id,dur=2,o={}){if(mv.id!=id||o.restart)mv={id,dur,depth:o.depth??1,t:0,reps:0,support:!!o.support};else Object.assign(mv,{dur},o)},
  onRep(f){onRep=f},
  react(k,s=1.4){react={k,until:T+s}},
  clear(){react=null},
  hat(i){coach.H.forEach((h,j)=>h.visible=j==i)},
  get id(){return mv.id}
};
const tmpV=new THREE.Vector3(),DOWN=new THREE.Vector3(0,-1,0),Q=new THREE.Quaternion(),X=new THREE.Vector3(1,0,0);
function ik(leg,foot,P,s,pit){ // foot = ankle target on the ground plane; solve thigh and knee so the foot lands exactly there
  const hx=P.hx+s*.17,hy=HIP-.02+P.hy,hz=P.hz;tmpV.set(foot[0]-hx,ANK+foot[1]-hy,foot[2]-hz);
  const d=clamp(tmpV.length(),.12,L1+L2-.002);tmpV.normalize();
  const a=Math.acos(clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1)),k=PI-Math.acos(clamp((L1*L1+L2*L2-d*d)/(2*L1*L2),-1,1));
  Q.setFromUnitVectors(DOWN,tmpV);leg.th.quaternion.copy(Q).multiply(new THREE.Quaternion().setFromAxisAngle(X,-a));
  leg.kn.quaternion.setFromAxisAngle(X,k);
  leg.an.quaternion.copy(leg.th.quaternion).multiply(leg.kn.quaternion).invert().multiply(new THREE.Quaternion().setFromAxisAngle(X,pit));
}
const YAW={squat:.6,punch:.5,lunge:.7,sitStand:.65,march:.22,hop:.4,sitPunch:.4,sitMarch:.3,sitKick:.5,stepF:.5,stepB:.5};
const keyN=['hx','hy','hz','lean','twist','side','jump','pit','open','ry'],keyA=['fl','fr','al','ar','hd'];
function coachStep(dt){
  const P=blank();let id=mv.id,dur=mv.dur;
  mv.t+=dt;const n=Math.floor(mv.t/dur);if(n>mv.reps){mv.reps=n;onRep&&onRep(n,id)}
  const rx=react&&T<react.until?react.k:null;if(react&&!rx)react=null;
  MOVES[rx||id](rx?0:(mv.t/dur)%1,P,T,mv);
  if(!rx)P.ry=YAW[id]||0;
  const pl=P.pitL||0,pr=P.pitR||0;
  const c=coach,q=c.pose,k=1-Math.exp(-dt*(rx||id=='idle'?11:20));
  for(const a of keyN)q[a]=mix(q[a],P[a],k);for(const a of keyA)for(let i=0;i<3;i++)q[a][i]=mix(q[a][i],P[a][i],k);
  q.pitL=mix(q.pitL||0,pl,k);q.pitR=mix(q.pitR||0,pr,k);
  c.root.position.y=q.jump;c.root.rotation.y=q.ry;c.hips.position.set(q.hx,HIP+q.hy,q.hz);
  ik(c.lL,q.fl,q,1,q.pit+q.pitL);ik(c.lR,q.fr,q,-1,q.pit+q.pitR);
  c.spine.rotation.set(q.lean,q.twist,q.side,'YXZ');c.neck.rotation.set(-q.lean*.45,-q.twist*.75,-q.side*.6);c.head.rotation.set(q.hd[0],q.hd[1],q.hd[2]);
  const arm=(A,v,s)=>{A.sh.rotation.set(-v[0],0,s*v[1],'ZXY');A.el.rotation.x=-v[2]};arm(c.aL,q.al,1);arm(c.aR,q.ar,-1);
  c.blinkT-=dt;if(c.blinkT<-.13)c.blinkT=2+Math.random()*3;const b=c.blinkT<0?.1:1;c.eyes.forEach(e=>e.scale.y=b);
  c.jaw.scale.set(.75+.3*q.open,.25+.8*q.open,1);c.brows.forEach(b=>b.position.y=.215+.03*q.open);
  c.tails.forEach((s,i)=>{s.rotation.y=.22*sin(T*3.2-i*.7);s.rotation.x=.16-.02*i});
  const sit=SEATED.test(id),sup=mv.support;chair.visible=coach.root.visible&&(sit||sup);
  if(sit){chair.position.set(sin(q.ry)*-.36,0,cos(q.ry)*-.36);chair.rotation.y=q.ry}else if(sup){chair.position.set(-.85,0,.02);chair.rotation.y=PI/2}
}
/* ---------- 3D brain ---------- */
const RN=Object.keys(REGION_COLORS);
function buildBrain(){
  const root=G([0,1.2,0]),sp=G();root.add(sp);
  const h3=(x,y,z)=>{const s=sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
  const ns=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=ease(x-i),v=ease(y-j),w=ease(z-k);let r=0;for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++)r+=h3(i+a,j+b,k+c)*(a?u:1-u)*(b?v:1-v)*(c?w:1-w);return r};
  const reg=(y,z)=>y<-.1+.3*z&&z<.56&&z>-.66?3:z<-.66?4:z>.3+.12*y?0:z>.08+.12*y?1:2;
  const meshes=[];
  for(const s of[-1,1]){
    const g=new THREE.SphereGeometry(1,120,88),p=g.attributes.position,n=p.count,shade=new Float32Array(n),rg=new Uint8Array(n);
    for(let i=0;i<n;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const wx=ns(x*2+9+s*5,y*2,z*2)*2.6,wy=ns(x*2,y*2+5,z*2+s*3)*2.6,f=ns(x*2.6+wx,y*2.6+wy,z*2.6+wx),rid=Math.pow(clamp(abs(f-.5)*5.2,0,1),.55);
      let X=x*.56,Y=y*.8,Z=z*1.08;if(y<0)Y*=.82+.18*(1-abs(z));const inner=-s*x;if(inner>0)X=-s*min(inner*.56,.05);
      const edge=min(abs(z-(.3+.12*y)),abs(z-(.08+.12*y)),z<.56&&z>-.66?abs(y-(-.1+.3*z)):1,abs(z+.66)),groove=clamp(edge*16,0,1);
      const k=1+.085*(rid-.5)-.035*(1-groove);p.setXYZ(i,X*(X*s>0.04?k:1)+s*.07,Y*k,Z*k);shade[i]=(.5+.5*rid)*(.72+.28*groove);rg[i]=reg(y,z)}
    g.computeVertexNormals();g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3),3));
    const m=M(g,std('#fff',.42,{vertexColors:true}));sp.add(m);meshes.push({g,shade,rg});
  }
  {const g=sph(1,80,60),p=g.attributes.position,n=p.count,sh=new Float32Array(n),rg=new Uint8Array(n).fill(5);for(let i=0;i<n;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),w=.5+.5*sin(y*34+abs(x)*3);const k=1+.05*w-.12*Math.exp(-x*x*40);p.setXYZ(i,x*.56*k,y*.3*k,z*.38*k);sh[i]=.62+.38*w}
    g.computeVertexNormals();g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(n*3),3));const m=M(g,std('#fff',.45,{vertexColors:true}),[0,-.56,-.66]);sp.add(m);meshes.push({g,shade:sh,rg})}
  const stem=M(cap(.13,.4),std('#f3c9b4',.5),[0,-.82,-.28]);stem.rotation.x=-.3;sp.add(stem);
  const hm=new THREE.MeshBasicMaterial({color:REGION_COLORS.hippo,transparent:true,opacity:0,depthTest:false});
  for(const s of[-1,1]){const t=M(new THREE.TorusGeometry(.27,.075,12,30,PI*1.15),hm,[s*.3,-.17,-.02],[1,.75,1],false);t.rotation.set(0,PI/2,0);t.renderOrder=5;sp.add(t)}
  const b={root,sp,meshes,hm,lv:RN.map(()=>0),to:RN.map(()=>0),spin:1.15,drag:0,dirty:true};paint(b);return b;
}
const BASE=new THREE.Color('#f7c8bd'),RC=RN.map(k=>new THREE.Color(REGION_COLORS[k]));
function paint(b){const cs=RC.map((c,i)=>BASE.clone().lerp(c,b.lv[i]));for(const m of b.meshes){const a=m.g.attributes.color.array;for(let i=0;i<m.rg.length;i++){const c=cs[m.rg[i]],s=m.shade[i];a[i*3]=c.r*s;a[i*3+1]=c.g*s;a[i*3+2]=c.b*s}m.g.attributes.color.needsUpdate=true}}
export const brainCtl={set(o){RN.forEach((k,i)=>brain.to[i]=clamp(o[k]||0,0,1));brain.dirty=true},drag(dx){brain.drag=T+3;brain.spin+=dx*.01}};
function brainStep(dt){const b=brain;if(b.dirty){let d=0;b.lv=b.lv.map((v,i)=>{const n=mix(v,b.to[i],1-Math.exp(-dt*7));d+=abs(n-b.to[i]);return n});if(d<.01){b.lv=[...b.to];b.dirty=false}paint(b)}
  if(T>b.drag)b.spin+=dt*.28;b.sp.rotation.set(.12,b.spin,0);b.root.position.y=1.2+.05*sin(T*1.6);b.hm.opacity=b.lv[6]*(.55+.25*sin(T*4))}

let sw=0;
function step(dt){
  T+=dt;themeStep(1-Math.exp(-dt*3));place(1-Math.exp(-dt*6));
  sw=mix(sw,mode=='brain'?1:0,1-Math.exp(-dt*9));const a=clamp(1-sw*2,0,1),b=clamp(sw*2-1,0,1);
  coach.root.visible=a>.02;coach.root.scale.setScalar(max(a,.01));brain.root.visible=b>.02;brain.root.scale.setScalar(max(b,.01)*1.12);
  coachStep(dt);if(brain.root.visible||brain.dirty)brainStep(dt);
  floaters.forEach(o=>{const u=o.userData;o.position.y=u.y+.16*sin(T*u.s*1.6+u.o);o.rotation.y+=dt*u.s;o.rotation.x=.25*sin(T*u.s+u.o)});
  clouds.forEach((c,i)=>{c.position.x+=dt*(.12+i*.02);if(c.position.x>32)c.position.x=-32});
}
