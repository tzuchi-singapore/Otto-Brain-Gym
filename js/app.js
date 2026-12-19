// Screens, training sessions, scoring and saving.
import {S,L,ability,numeracy,pace,movePace,REG,PROG,MOVES,movesFor,HATS} from './data.js';
import {GAMES,pic,ui,card,clamp,shuf,rnd} from './games.js';
import {DECKS} from './cards.js';
import * as snd from './audio.js';
import * as W from './world.js';
import {science} from './science.js';
const {fx,say}=snd,$=q=>document.querySelector(q),U=$('#ui');
const KEY='otto-brain-gym';
let st={lang:(navigator.language||'').startsWith('zh')?'zh':'en',music:true,voice:true,cur:0,players:[{name:'',age:30,stars:0,hat:0,off:{},best:{},days:[],reps:0}],prog:['shichida','memory'],move:'auto',picks:[],seated:false,len:5,safe:false};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.players?.length)st={...st,...s}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const me=()=>st.players[st.cur]||st.players[0];
const today=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const who=()=>esc(me().name)||L('Player','玩家')+' '+(st.cur+1);
S.lang=st.lang;Object.assign(snd.snd,{music:st.music,fx:st.music,voice:st.music&&st.voice});
let has3d=true;try{W.init($('#world'))}catch(e){has3d=false;document.body.classList.add('no3d');console.warn(e)}
const flat=()=>{let f=null,iv,n=0;return{move(id,d=2,o={}){clearInterval(iv);n=0;iv=setInterval(()=>f&&f(++n,id),d*1000)},react(){},clear(){},hat(){},onRep(g){f=g}}};const C=has3d?W.coachCtl:flat(),B=has3d?W.brainCtl:{set(){},drag(){}},V=(v,m='coach')=>{if(!has3d)return;const wide=innerWidth>innerHeight*1.05;W.setMode(m);W.setView(wide?{x:-.54,y:0,frac:clamp((v.frac||.3)*2,.45,.72)}:v)},theme=n=>has3d&&W.setTheme(n);
C.hat(me().hat);
let view='home',last=()=>{};
const lvl=o=>clamp(Math.round(((o??-1)+2)*2)+1,1,10);
const streak=()=>{const s=new Set(me().days);let n=0,d=new Date();const f=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;if(!s.has(f(d)))d.setDate(d.getDate()-1);while(s.has(f(d))){n++;d.setDate(d.getDate()-1)}return n};
const gamesFor=(age,progs)=>GAMES.filter(g=>age>=g.a&&age<=g.b&&g.p.some(p=>progs.includes(p)));
const IC={back:'M15 5 8 12l7 7',x:'M6 6l12 12M18 6 6 18',snd:'M4 9v6h4l5 4V5L8 9H4M16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11',mute:'M4 9v6h4l5 4V5L8 9H4M17 9l5 6M22 9l-5 6',tick:'M5 13l4 4L19 7',chat:'M4 5h16v11H9l-5 4Z'};
const ic=k=>`<svg class="ic" viewBox="0 0 24 24"><path d="${IC[k]}"/></svg>`;
const on=(q,f)=>U.querySelectorAll(q).forEach(e=>e.addEventListener('click',ev=>{snd.unlock();fx('tap');f(e,ev)}));
const top=(back,title)=>`<header><div>${back?`<button class="rb" id="back" aria-label="${L('Back','返回')}">${ic('back')}</button>`:`<button class="chip" id="who"><b>${who()}</b> · ${me().age}</button>`}${title?`<h2 class="chip">${title}</h2>`:''}</div><div>${back?'':`<span class="chip st">${pic(card('star'))}${me().stars}</span><button class="rb" id="mus" aria-label="${L('Sound','声音')}">${ic(st.music?'snd':'mute')}</button>`}<button class="rb" id="lang">${st.lang=='en'?'中':'EN'}</button></div></header>`;
function shell(name,h,back){view=name;U.className=name;U.innerHTML=h;U.scrollTop=0;
  on('#back',back||home);on('#who',players);on('#lang',()=>{st.lang=S.lang=st.lang=='en'?'zh':'en';document.documentElement.lang=st.lang;save();last()});
  on('#mus',toggleSound)}
function toggleSound(){st.music=!st.music;Object.assign(snd.snd,{music:st.music,fx:st.music,voice:st.music&&st.voice});snd.hush();save();$('#mus').innerHTML=ic(st.music?'snd':'mute')}

/* ---------- Home: choose an age from 1 to 100 ---------- */
function levelLine(a){const d=ability(a)-1,n=numeracy(a)-1;if(a<2)return[L('Screen off, play together','放下屏幕，一起玩')];
  return[L(`remember ${Math.round(clamp(3+d*.62,2,11))} things`,`记住${Math.round(clamp(3+d*.62,2,11))}样东西`),L(`cards at ${(clamp(1500-d*105,420,1500)*Math.sqrt(pace(a))/1000).toFixed(1)}s`,`闪卡 ${(clamp(1500-d*105,420,1500)*Math.sqrt(pace(a))/1000).toFixed(1)} 秒`),a<4?L('counting play','数数游戏'):n<3.4?L('sums to 10','10以内加减'):n<4.8?L('sums to 20','20以内加减'):n<6.2?L('sums to 90','90以内加减'):n<8?L('times tables','乘除法'):L('two-step maths','两步运算'),L(`${movesFor(a,st.seated).length} exercises`,`${movesFor(a,st.seated).length}种运动`)]}
function home(){last=home;stopAll();theme('day');V({x:0,y:.3,frac:.31});C.move('wave',2);setTimeout(()=>view=='home'&&C.move('idle',2),2600);C.hat(me().hat);
  shell('home',top()+`<div class="logo"><h1>${L('Otto’s Brain Gym','小獭健脑乐园')}</h1><p>${L('Think and move, from 1 to 100','动脑又动身，1岁到100岁')}</p></div>
  <section class="sheet"><div class="agerow"><button class="rb lg" id="am" aria-label="−">−</button><label for="age"><span>${L('My age is','我的年龄')}</span><output id="ao">${me().age}</output></label><button class="rb lg" id="ap" aria-label="+">+</button></div>
  <input type="range" id="age" min="1" max="100" value="${me().age}" aria-label="${L('Age','年龄')}"><ul class="lv" id="lv"></ul>
  <button class="btn big" id="go">${L('Choose my training','选择训练')}</button><button class="btn alt" id="quick">${L('Surprise me!','给我惊喜！')}</button>
  <nav><button id="n1">${ui('puzzle')}${L('Games','游戏')}</button><button id="n2">${ui('trophy')}${L('Progress','进度')}</button><button id="n3">${pic(card('hat'))}${L('Otto’s hats','小獭帽子')}</button><button id="n4">${ui('books')}${L('Science','科学')}</button></nav></section>`);
  const r=$('#age'),set=a=>{a=clamp(+a,1,100);me().age=a;r.value=a;r.style.setProperty('--p',(a-1)/99*100+'%');$('#ao').textContent=a;$('#who b').nextSibling.textContent=' · '+a;$('#lv').innerHTML=levelLine(a).map(x=>`<li>${x}</li>`).join('');if(a>=85&&!st.seatTouched)st.seated=true;else if(!st.seatTouched)st.seated=false;save()};
  set(me().age);r.oninput=()=>{set(r.value)};r.onchange=()=>{C.react('cheer',.9);fx('star')};on('#am',()=>set(me().age-1));on('#ap',()=>set(me().age+1));on('#go',programmes);
  on('#quick',()=>{const old=[st.prog,st.move];session(buildList(PROG.map(p=>p.id),3),PROG.map(p=>p.id),'auto')});on('#n1',library);on('#n2',progress);on('#n3',hats);on('#n4',()=>sci())}

/* ---------- Programmes: tick boxes light up the 3D brain ---------- */
const regionMix=ps=>{const o={};for(const k in REG)o[k]=0;ps.forEach(p=>{for(const k in p.r)o[k]=Math.max(o[k],p.r[k])});return o};
function programmes(){last=programmes;theme('blossom');V({x:0,y:.56,frac:.25},'brain');
  shell('prog',top(1,L('What shall we train?','要训练什么？'))+`<div class="hit" id="hit"></div><section class="sheet"><div class="legend" id="lg"></div>
  <div class="pl">${PROG.map(p=>{const gs=gamesFor(me().age,[p.id]);return`<label class="pc1" style="--c:${p.c}"><input type="checkbox" value="${p.id}" ${st.prog.includes(p.id)?'checked':''}><span class="ck">${ic('tick')}</span>${ui(p.ic)}<span class="tx"><b>${L(p.en,p.zh)}</b><small>${L(p.sen,p.szh)}</small><span class="more"><em>${Object.keys(p.r).filter(k=>p.r[k]>=.5).map(k=>`<i style="--c:${W.REGION_COLORS[k]}">${L(REG[k].en,REG[k].zh)}</i>`).join('')}</em>${L(p.ben,p.bzh)}<u>${L('Games at this age: ','这个年龄的游戏：')}${gs.map(g=>L(g.en,g.zh)).join(L(', ','、'))}</u></span></span></label>`}).join('')}</div>
  <p class="note">${L('The colours show the areas each kind of task leans on most. Every task uses the whole brain, both sides.','颜色表示该任务较多用到的脑区。每项任务其实都会用到整个大脑，左右两边一起。')}</p></section>
  <footer><button class="btn alt" id="all"></button><button class="btn big" id="nx"></button></footer>`);
  const up=()=>{st.prog=[...U.querySelectorAll('.pl input:checked')].map(e=>e.value);const ps=PROG.filter(p=>st.prog.includes(p.id)),m=regionMix(ps);B.set(m);$('#lg').innerHTML=Object.keys(REG).map(k=>`<span class="${m[k]?'on':''}" style="--c:${W.REGION_COLORS[k]};--o:${.35+.65*m[k]}"><b>${L(REG[k].en,REG[k].zh)}</b><small>${L(REG[k].jen,REG[k].jzh)}</small></span>`).join('');$('#nx').disabled=!ps.length;$('#nx').textContent=ps.length?L('Next: exercise','下一步：运动'):L('Tick at least one','请至少勾选一项');$('#all').textContent=ps.length==PROG.length?L('Clear','清除'):L('Tick all','全选');save()};up();
  U.querySelectorAll('.pl input').forEach(e=>e.onchange=()=>{snd.unlock();fx(e.checked?'star':'tap');up()});on('#all',()=>{const a=st.prog.length<PROG.length;U.querySelectorAll('.pl input').forEach(e=>e.checked=a);up()});on('#nx',moves);
  let px=0,dn=0;const h=$('#hit');h.onpointerdown=e=>{dn=1;px=e.clientX;h.setPointerCapture(e.pointerId)};h.onpointermove=e=>{if(dn){B.drag(e.clientX-px);px=e.clientX}};h.onpointerup=h.onpointercancel=()=>dn=0}

/* ---------- Exercise: the coach shows each move ---------- */
const supOf=m=>!!m.sup&&me().age>=m.sup,durOf=m=>m.d*(m.id=='balance'?1:movePace(me().age)),depth=()=>me().age>=65?.6:me().age<9?.8:1;
const show=(m,o={})=>C.move(m.id,durOf(m),{support:supOf(m),depth:depth(),...o});
function moves(){last=moves;theme('day');V({x:0,y:.52,frac:.27});const A=movesFor(me().age,st.seated);st.picks=st.picks.filter(i=>A.some(m=>m.id==i));let cur=A.find(m=>st.picks.includes(m.id))||A[0];if(me().age<2)st.move='auto';
  shell('move',top(1,L('Add some exercise?','加入运动吗？'))+`<section class="sheet"><div class="seg" role="radiogroup">${[['auto',L('Coach picks','教练选')],['pick',L('I pick','我来选')],['off',L('No exercise','不运动')]].map(([k,t])=>`<button data-k="${k}" role="radio" aria-checked="${st.move==k}" class="${st.move==k?'on':''}">${t}</button>`).join('')}</div>
  <label class="sw1"><input type="checkbox" id="seat" ${st.seated?'checked':''}><span></span>${L('Seated exercises only','只做坐姿运动')}</label>
  <div class="cue" id="cue"></div><div class="mg ${st.move}">${A.map(m=>`<button data-m="${m.id}" class="${st.picks.includes(m.id)?'on':''}"><b>${L(m.en,m.zh)}</b><small>${L(m.ge,m.gz)}</small></button>`).join('')}</div>
  <div class="row"><span>${L('How many games?','玩几个游戏？')}</span><div class="seg sm">${[3,5,8].map(n=>`<button data-n="${n}" class="${st.len==n?'on':''}">${n}</button>`).join('')}</div></div></section>
  <footer><button class="btn big" id="st">${L('Start training','开始训练')}</button></footer>`,programmes);
  const cue=()=>{show(cur);$('#cue').innerHTML=`<b>${L(cur.en,cur.zh)}</b> ${L(cur.ce,cur.cz)}${supOf(cur)?' '+L('Keep a sturdy chair beside you.','身旁放一张稳固的椅子。'):''}`};cue();
  const state=()=>{U.querySelectorAll('[data-k]').forEach(e=>{const a=e.dataset.k==st.move;e.classList.toggle('on',a);e.setAttribute('aria-checked',a)});$('.mg').className='mg '+st.move;$('#st').disabled=st.move=='pick'&&!st.picks.length;$('#st').textContent=$('#st').disabled?L('Pick an exercise','请选一种运动'):L('Start training','开始训练');save()};state();
  on('[data-k]',e=>{st.move=e.dataset.k;state()});on('[data-n]',e=>{st.len=+e.dataset.n;U.querySelectorAll('[data-n]').forEach(x=>x.classList.toggle('on',x==e));save()});
  on('[data-m]',e=>{cur=A.find(m=>m.id==e.dataset.m);cue();if(st.move!='pick'){st.move='pick';st.picks=[]}const i=st.picks.indexOf(cur.id);i<0?st.picks.push(cur.id):st.picks.splice(i,1);U.querySelectorAll('[data-m]').forEach(x=>x.classList.toggle('on',st.picks.includes(x.dataset.m)));state()});
  $('#seat').onchange=e=>{st.seated=e.target.checked;st.seatTouched=true;save();moves()};
  on('#st',()=>session(buildList(st.prog,st.len),st.prog,st.move))}

/* ---------- Build a session that covers every ticked programme ---------- */
function buildList(progs,n){const a=me().age,out=[];let last2=[];const left=shuf(progs);while(out.length<n){const p=left[out.length%left.length];let c=gamesFor(a,[p]).filter(g=>!out.includes(g));if(!c.length)c=gamesFor(a,progs).filter(g=>!last2.includes(g));if(!c.length)c=gamesFor(a,progs);if(!c.length)break;const g=c[rnd(c.length)];out.push(g);last2=[g]}return out}

/* ---------- Running a session ---------- */
const QUIT=Symbol('quit');let run=0;
function stopAll(){run++;snd.hush();snd.music(false);C.onRep(null);C.clear()}
function safety(){return new Promise(r=>{const a=me().age,d=document.createElement('div');d.className='modal';d.innerHTML=`<div class="box"><h2>${L('Before we move','运动之前')}</h2><ul><li>${L('Stand the phone or iPad up at chest height, an arm’s length away.','把手机或iPad立在胸口高度，约一臂距离。')}</li><li>${L('Clear the floor and wear shoes that grip.','清空地面，穿防滑的鞋。')}</li>${a>=55?`<li>${L('Keep a sturdy chair or wall beside you. Choose seated exercises if you feel unsteady.','身旁放稳固的椅子或靠墙。若站不稳，请选坐姿运动。')}</li>`:''}${a<13?`<li>${L('A grown-up should play along.','请大人陪同一起玩。')}</li>`:''}<li>${L('Stop if you feel pain, dizzy or short of breath. If you have a health condition or a recent fall, ask your doctor first.','若疼痛、头晕或气喘，请停止。若有疾病或最近跌倒，请先问医生。')}</li></ul><button class="btn big">${L('I’m ready','我准备好了')}</button></div>`;document.body.append(d);d.querySelector('button').onclick=()=>{d.remove();fx('go');r()}})}
async function session(list,progs,moveMode){stopAll();const id=++run,a=me().age;if(a<2)moveMode='auto';
  const A=movesFor(a,st.seated),bag=shuf(moveMode=='pick'&&st.picks.length?A.filter(m=>st.picks.includes(m.id)):A);
  if(moveMode!='off'&&!st.safe){await safety();st.safe=true;save()}snd.unlock();
  const tot={pts:0,reps:0,stars:0,res:[],reg:{},rt:[]};let mi=0;
  try{for(let i=0;i<list.length;i++){const g=list[i];let m=null;if(moveMode!='off'&&!g.body&&!g.off){const pref=bag.filter(x=>g.mem||x.k=='c');m=moveMode=='pick'?bag[mi++%bag.length]:(Math.random()<.6&&pref.length?pref[rnd(pref.length)]:bag[mi++%bag.length]);if(m==tot.lm&&bag.length>1)m=bag.find(x=>x!=tot.lm);tot.lm=m}
      const r=await playGame(g,m,progs,id,i,list.length,tot,moveMode!='off');tot.res.push(r);for(const k in g.r)tot.reg[k]=(tot.reg[k]||0)+g.r[k]*(.4+.6*r.acc)}
    finish(tot,list,progs,moveMode)}catch(e){if(e!==QUIT){console.error(e);home()}}}

async function playGame(G,M,progs,id,gi,gn,tot,moving){
  const p=me(),a=p.age,alive=()=>{if(id!=run)throw QUIT};theme(G.theme||'day');V({x:0,y:.6,frac:.2});
  const barq=()=>$('#bar');let off=p.off[G.id]??-1,combo=0,right=0,rts=[],reps=0,phase='free';
  snd.music(true,M?Math.round(clamp(60/(M.d*movePace(a))*(M.k=='c'?2:1.5),84,132)):104);
  const burst=M&&M.k=='b',nrep=a<6?3:a<60?5:a<75?4:3;
  shell('intro',`<header><div><button class="rb" id="quit" aria-label="${L('Quit','退出')}">${ic('x')}</button><span class="chip">${gi+1} / ${gn}</span></div><div><span class="chip st">${pic(card('star'))}${p.stars}</span></div></header>
   <section class="sheet in"><div class="ti">${ui(G.ic,'lgp')}<div><h2>${L(G.en,G.zh)}</h2><small>${G.off?'':`${L('Level','级别')} ${lvl(off)} / 10 · `}${L('age','年龄')} ${a}</small></div></div><p class="how">${L(...G.how)}</p>
   ${M?`<div class="mv"><b>${L(M.en,M.zh)}</b><span>${burst?(G.mem?L(`Look, do ${nrep}, then answer.`,`先看，做${nrep}下，再回答。`):L(`Do ${nrep}, then answer.`,`做${nrep}下，再回答。`)):L('Keep going while you think!','一边想，一边动！')}</span><small>${L(M.ce,M.cz)}${supOf(M)?' '+L('Chair beside you.','旁边放椅子。'):''}</small></div>`:''}
   <div class="rg">${Object.keys(G.r).filter(k=>G.r[k]>=.6).map(k=>`<i style="--c:${W.REGION_COLORS[k]}">${L(REG[k].en,REG[k].zh)}</i>`).join('')}</div><p class="bn">${L(...G.ben)}</p><button class="btn big" id="go">${L('Go!','开始！')}</button><button class="lk" id="skip">${L('Skip this game','跳过这个游戏')}</button></section>`);
  if(M)show(M);else C.move('wave',2);say(L(...G.how));
  const quit=()=>{stopAll();home()};on('#quit',quit);const ok=await new Promise(r=>{on('#go',()=>r(1));on('#skip',()=>r(0))});alive();snd.hush();if(!ok)return{g:G,acc:0,skip:1,stars:0};
  V({x:0,y:M?.66:.72,frac:M?.2:.15});
  shell('play',`<header><div><button class="rb" id="quit" aria-label="${L('Quit','退出')}">${ic('x')}</button></div><div class="dotsr">${Array(G.rounds).fill('<i></i>').join('')}</div><div><span class="chip" id="pts">${tot.pts} ${L('pts','分')}</span></div></header>${M?`<div class="rep" id="rep"><b>0</b><small>${L(M.en,M.zh)}</small></div>`:''}<div class="combo" id="combo"></div><section class="sheet g"><h3 id="pr" aria-live="polite"></h3><div class="bar"><i id="bar"></i></div><div id="el" class="el ${a<7?'kid':''} ${a>=60?'sen':''}"></div></section>`);
  on('#quit',quit);const el=$('#el'),dot=U.querySelectorAll('.dotsr i');
  const repEl=$('#rep b');C.onRep(()=>{if(id!=run||!M)return;if(phase=='burst'||(M.k=='c'&&phase!='stop')){reps++;tot.reps++;if(repEl){repEl.textContent=reps;repEl.parentNode.classList.remove('bump');void repEl.offsetWidth;repEl.parentNode.classList.add('bump')}fx('rep');g.onrep&&g.onrep()}});
  const bar=(ms)=>{const b=barq();if(!b)return;b.style.transition='none';b.style.width=ms?'100%':'0';if(ms){void b.offsetWidth;b.style.transition=`width ${ms}ms linear`;b.style.width='0'}};
  const base=ability(a),nb=numeracy(a);
  const g={age:a,pace:pace(a),el,state:{},progs,moving,base:nb,get d(){return clamp(base+off,0,12)},get n(){return clamp(nb+off,0,12)},say,bar,
    prompt(t,s,q){alive();const h=$('#pr');h.textContent=t;h.className=q?'bigq':'';if(s)say(t)},best(v){if(v>(p.best[G.id]||0))p.best[G.id]=v},rt(ms){rts.push(ms);tot.rt.push(ms)},
    async sleep(ms){const t=performance.now()+ms;while(performance.now()<t){await new Promise(r=>setTimeout(r,Math.min(60,t-performance.now()+1)));alive()}},
    run(T,f){return new Promise((res,rej)=>{let t0=performance.now(),l=t0;const k=t=>{if(id!=run)return rej(QUIT);const dt=Math.min(.04,(t-l)/1000);l=t;if(dt>0)f(dt);t-t0>T?res():requestAnimationFrame(k)};requestAnimationFrame(k)})},
    pick(sel,lim,silent,nobar){alive();return new Promise((res,rej)=>{let to;const iv=setInterval(()=>{if(id!=run){done();rej(QUIT)}},120);const done=()=>{clearInterval(iv);clearTimeout(to);el.removeEventListener('pointerdown',h);el.removeEventListener('click',h);if(lim&&!nobar)bar(0)};
      const h=e=>{const b=e.target.closest(sel);if(!b||b.disabled||!el.contains(b))return;e.preventDefault();if(e.type=='click'&&e.detail>0&&performance.now()-(g._pd||0)<450)return;if(e.type=='pointerdown')g._pd=performance.now();done();if(!silent)fx('tap');res(b)};
      el.addEventListener('pointerdown',h);el.addEventListener('click',h);if(lim){if(!nobar)bar(lim*1000);to=setTimeout(()=>{done();res(null)},lim*1000)}})},
    async hold(ms=1500){ // keep it in mind while the body works
      if(!M)return g.sleep(a<5?300:ms);g.prompt(burst?L(`Hold it in your mind! ${nrep} × ${M.en}`,`记在心里！${nrep}下 ${M.zh}`):L(`Hold it in your mind! Keep going: ${M.en}`,`记在心里！继续：${M.zh}`),1);await set(burst?nrep:Math.max(2,Math.round(4200/(durOf(M)*1000))))}
  };
  async function set(n){el.innerHTML=`<div class="holdc"><b>${n}</b><span>${L(M.en,M.zh)}</span></div>`;const c=el.querySelector('b');phase='burst';show(M,{restart:burst});let k=n;await new Promise((res,rej)=>{const iv=setInterval(()=>{if(id!=run){clearInterval(iv);rej(QUIT)}},150);g.onrep=()=>{k--;c.textContent=Math.max(k,0);if(k<=0){clearInterval(iv);g.onrep=null;res()}}});phase='free';if(burst)C.move('idle',2)}
  if(M&&!burst)show(M,{restart:1});else if(!G.off)C.move('idle',2);
  for(let r=0;r<G.rounds;r++){alive();dot[r].className='now';if(burst&&!G.mem&&r%2==0){g.prompt(L(`Power set: ${nrep} × ${M.en}`,`动一动：${nrep}下 ${M.zh}`),1);await set(nrep)}
    if(M&&!burst)show(M);bar(0);const ok=await G.round(g);alive();bar(0);dot[r].className=ok?'ok':'no';
    if(ok){right++;combo++;const add=Math.round((10+Math.max(0,off+2)*4)*(1+Math.min(combo-1,5)*.25));tot.pts+=add;$('#pts').textContent=tot.pts+' '+L('pts','分');fx('good');C.react('cheer',.95);pop(combo>1?`${combo} ${L('in a row!','连对！')}`:['Great!','Yes!','Super!','Sharp!','Wow!'][rnd(5)].replace(/.*/,m=>L(m,({'Great!':'太棒了！','Yes!':'对了！','Super!':'好厉害！','Sharp!':'真敏锐！','Wow!':'哇！'})[m])),1);if(combo>=2)burstConfetti(14+combo*6);if(!G.off&&combo%2==0)off=Math.min(2.5,off+.5)}
    else{combo=0;fx('bad');C.react('oops',.9);pop(L('Good try!','继续加油！'),0);if(!G.off)off=Math.max(-2,off-.5)}
    await g.sleep(ok?900:1250);if(r<G.rounds-1){el.innerHTML='';await g.sleep(120)}}
  phase='stop';p.off[G.id]=off;const acc=right/G.rounds,stars=acc>=.8?3:acc>=.5?2:1;p.stars+=stars;p.reps=(p.reps||0)+reps;tot.stars+=stars;if(!p.days.includes(today())){p.days.push(today());p.days=p.days.slice(-400)}save();
  return{g:G,acc,stars,lvl:lvl(off),ms:rts.length?Math.round(rts.reduce((x,y)=>x+y)/rts.length):0,m:M}}
function pop(t,ok){const c=$('#combo');if(!c)return;c.textContent=t;c.className='combo '+(ok?'y':'n');void c.offsetWidth;c.classList.add('go')}

function finish(t,list,progs,mode){const id=run;snd.music(false);fx('win');theme('sunset');V({x:0,y:.5,frac:.25},'brain');const mx=Math.max(...Object.values(t.reg),.01),o={};for(const k in REG)o[k]=(t.reg[k]||0)/mx;B.set(o);burstConfetti(120);const played=t.res.filter(r=>!r.skip);
  last=()=>finish2();const finish2=()=>{shell('done',top(1)+`<section class="sheet"><h2 class="c">${L(`Well done, ${who()}!`,`${who()}，做得好！`)}</h2><div class="big3"><div><b>+${t.stars}</b><small>${L('stars','星星')}</small></div><div><b>${t.pts}</b><small>${L('points','分数')}</small></div><div><b>${t.reps}</b><small>${L('reps paced','动作次数')}</small></div></div>
  <h4>${L('What your brain worked on','大脑练了什么')}</h4><div class="bars">${Object.keys(REG).filter(k=>o[k]>.1).sort((x,y)=>o[y]-o[x]).slice(0,5).map(k=>`<div><span>${L(REG[k].en,REG[k].zh)}</span><i><u style="width:${o[k]*100}%;background:${W.REGION_COLORS[k]}"></u></i><small>${L(REG[k].jen,REG[k].jzh)}</small></div>`).join('')}</div>
  <div class="rs">${played.map(r=>`<div>${ui(r.g.ic)}<span><b>${L(r.g.en,r.g.zh)}</b><small>${r.g.off?L('played together','一起玩了'):`${L('Level','级别')} ${r.lvl}${r.ms&&['gonogo','math','spotter'].includes(r.g.id)?` · ${(r.ms/1000).toFixed(2)}s`:''}${r.m?' · '+L(r.m.en,r.m.zh):''}`}</small></span><em>${pic(card('star')).repeat(r.stars)}</em></div>`).join('')}</div></section><footer><button class="btn alt" id="hm">${L('Home','主页')}</button><button class="btn big" id="ag">${L('Train again','再练一次')}</button></footer>`);on('#hm',home);on('#ag',()=>session(buildList(progs,list.length),progs,mode))};finish2();say(L('Well done!','做得好！'))}

/* ---------- Other screens ---------- */
function library(){last=library;theme('day');V({x:0,y:.7,frac:.17});C.move('dance',1.8);const a=me().age;shell('lib',top(1,L('All games','全部游戏'))+`<section class="sheet"><p class="note">${L(`These suit age ${a}. Tap one to play it with the exercise setting you chose last.`,`适合${a}岁。点一个游戏，会用你上次选的运动设置。`)}</p><div class="rs lb">${[...GAMES].sort((x,y)=>(a>=y.a&&a<=y.b)-(a>=x.a&&a<=x.b)).map(g=>{const ok=a>=g.a&&a<=g.b;return`<button data-g="${g.id}" ${ok?'':'disabled'}>${ui(g.ic)}<span><b>${L(g.en,g.zh)}</b><small>${ok?L(...g.ben):L(`Ages ${g.a} to ${g.b}`,`${g.a}至${g.b}岁`)}</small><small class="src">${L(...g.src)}</small></span>${ok&&!g.off?`<em>${L('Lv','级')} ${lvl(me().off[g.id])}</em>`:''}</button>`}).join('')}</div></section>`);
  on('[data-g]',e=>{const g=GAMES.find(x=>x.id==e.dataset.g);session([g],g.p,st.move)})}
function progress(){last=progress;theme('sunset');V({x:0,y:.68,frac:.18});C.move('cheer',1);setTimeout(()=>view=='prg'&&C.move('idle'),1500);const p=me(),d=new Date(),wk=[...Array(14)].map((_,i)=>{const x=new Date(d);x.setDate(d.getDate()-13+i);const k=`${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`;return`<i class="${p.days.includes(k)?'on':''}">${x.getDate()}</i>`}).join('');
  const gs=GAMES.filter(g=>p.off[g.id]!=null&&!g.off);shell('prg',top(1,L('My progress','我的进度'))+`<section class="sheet"><div class="big3"><div><b>${p.stars}</b><small>${L('stars','星星')}</small></div><div><b>${streak()}</b><small>${L('day streak','连续天数')}</small></div><div><b>${p.reps||0}</b><small>${L('reps paced','动作次数')}</small></div></div><h4>${L('Last 14 days','最近14天')}</h4><div class="wk">${wk}</div><h4>${L(`Game levels for age ${p.age}`,`${p.age}岁的游戏级别`)}</h4>${gs.length?`<div class="bars">${gs.map(g=>`<div><span>${L(g.en,g.zh)}</span><i><u style="width:${lvl(p.off[g.id])*10}%;background:#12b3a8"></u></i><small>${L('Level','级别')} ${lvl(p.off[g.id])} / 10${p.best[g.id]?` · ${L('best chain','最长')} ${p.best[g.id]}`:''}</small></div>`).join('')}</div>`:`<p class="note">${L('Play your first game and your levels will appear here.','玩第一个游戏后，级别会显示在这里。')}</p>`}<p class="note">${L('Game levels show practice at these games. They are not an IQ, dementia or medical test. Saved on this device only.','游戏级别只反映对这些游戏的练习，不是智商、失智或医学测试。只保存在这台设备上。')}</p></section>`)}
function hats(){last=hats;theme('blossom');V({x:0,y:.42,frac:.4});C.move('idle');shell('hat',top(1,L('Otto’s hats','小獭的帽子'))+`<section class="sheet"><div class="mg pick">${HATS.map((h,i)=>{const ok=me().stars>=h[2];return`<button data-h="${i}" class="${me().hat==i?'on':''}" ${ok?'':'disabled'}><b>${L(h[0],h[1])}</b><small>${ok?L('Ready to wear','可以戴'):L(`${h[2]} stars`,`需要${h[2]}颗星`)}</small></button>`}).join('')}</div></section>`);on('[data-h]',e=>{me().hat=+e.dataset.h;C.hat(me().hat);C.react('cheer',1.2);fx('star');save();U.querySelectorAll('[data-h]').forEach(x=>x.classList.toggle('on',x==e))})}
function players(){last=players;theme('day');V({x:0,y:.6,frac:.23});C.move('wave',2);shell('pls',top(1,L('Who is playing?','谁在玩？'))+`<section class="sheet"><div class="rs">${st.players.map((p,i)=>`<div class="${i==st.cur?'on':''}"><input id="pn${i}" data-i="${i}" maxlength="14" value="${esc(p.name)}" placeholder="${L('Name','名字')} ${i+1}" aria-label="${L('Name','名字')}"><small>${L('age','年龄')} ${p.age} · ${p.stars} ★</small><button class="btn sm" data-p="${i}">${L('Play','玩')}</button>${st.players.length>1?`<button class="rb" data-x="${i}" aria-label="${L('Remove','移除')}">${ic('x')}</button>`:''}</div>`).join('')}</div><button class="btn alt" id="add">${L('Add a player','增加玩家')}</button><p class="note">${L('Each player keeps their own age, levels and stars on this device.','每位玩家的年龄、级别和星星分别保存在这台设备上。')}</p><label class="sw1"><input type="checkbox" id="vo" ${st.voice?'checked':''}><span></span>${L('Coach speaks the questions','教练读出题目')}</label></section>`);
  U.querySelectorAll('[data-i]').forEach(e=>e.oninput=()=>{st.players[e.dataset.i].name=e.value;save()});on('[data-p]',e=>{st.cur=+e.dataset.p;save();home()});let arm=-1;on('[data-x]',e=>{const i=+e.dataset.x;if(arm!=i){arm=i;e.outerHTML=`<button class="btn sm dg" data-y="${i}">${L('Remove?','移除？')}</button>`;on('[data-y]',b=>{st.players.splice(+b.dataset.y,1);st.cur=0;save();players()})}});
  on('#add',()=>{st.players.push({name:'',age:8,stars:0,hat:0,off:{},best:{},days:[],reps:0});st.cur=st.players.length-1;save();players()});$('#vo').onchange=e=>{st.voice=snd.snd.voice=e.target.checked;save()}}
function sci(){last=sci;theme('blossom');V({x:0,y:.74,frac:.15},'brain');B.set({frontal:1,motor:1,parietal:1,temporal:1,occipital:1,cerebellum:1,hippo:1});shell('sci',top(1,L('The research','研究资料'))+`<section class="sheet read">${science(L)}</section>`)}

/* ---------- Confetti ---------- */
const cf=$('#fx'),cx=cf.getContext('2d');let bits=[],cfOn=0;
function burstConfetti(n){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;cf.width=innerWidth;cf.height=innerHeight;for(let i=0;i<n;i++)bits.push({x:innerWidth*(.2+Math.random()*.6),y:innerHeight*.34,vx:(Math.random()-.5)*620,vy:-260-Math.random()*520,r:4+Math.random()*6,a:Math.random()*6,s:(Math.random()-.5)*14,c:['#ff5d55','#ffc83d','#12b3a8','#7a5cff','#ff7fae','#3fa7ff'][i%6],l:1.7});if(!cfOn){cfOn=1;let l=performance.now();const f=t=>{const d=Math.min(.04,(t-l)/1000);l=t;cx.clearRect(0,0,cf.width,cf.height);bits=bits.filter(b=>(b.l-=d)>0);for(const b of bits){b.vy+=900*d;b.x+=b.vx*d;b.y+=b.vy*d;b.a+=b.s*d;cx.save();cx.translate(b.x,b.y);cx.rotate(b.a);cx.globalAlpha=Math.min(1,b.l*2);cx.fillStyle=b.c;cx.fillRect(-b.r,-b.r*.5,b.r*2,b.r);cx.restore()}if(bits.length)requestAnimationFrame(f);else cfOn=0};requestAnimationFrame(f)}}
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(view!='play'&&view!='intro')last();else V({x:0,y:.66,frac:.2})},200)});
document.addEventListener('pointerdown',()=>snd.unlock(),{capture:true});
document.documentElement.lang=st.lang;window.__app={st,me,session,GAMES,home,programmes,moves,library,progress,hats,players,sci,buildList,W};home();document.body.classList.add('ready');
