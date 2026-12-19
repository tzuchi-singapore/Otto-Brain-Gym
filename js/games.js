// The 20 games. Each has one `round(g)` that draws itself in g.el and returns true (right) or false.
// g.d = difficulty from age + how the player is doing (0 to about 12). g.pace = extra time for this age.
import {L,S,TOGETHER,REG} from './data.js';
import {DECKS,ATLAS} from './cards.js';
import {pad,fx} from './audio.js';
import {coachCtl} from './world.js';
export const rnd=n=>Math.floor(Math.random()*n), one=a=>a[rnd(a.length)], clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const take=(a,n)=>shuf(a).slice(0,n), R=(v,a,b)=>Math.round(clamp(v,a,b)), range=n=>[...Array(n).keys()];
const UI=Object.fromEntries(DECKS.ui.map(c=>[c[1],c[0]]));
const bgp=i=>`background-position:${(i%ATLAS.cols)/(ATLAS.cols-1)*100}% ${Math.floor(i/ATLAS.cols)/(ATLAS.rows-1)*100}%`;
export const pic=(c,x='')=>`<i class="pic ${x}" style="${bgp(Array.isArray(c)?c[0]:c)}"></i>`;
export const ui=(n,x='')=>pic(UI[n]??0,x);
export const card=n=>Object.values(DECKS).flat().find(c=>c[1]==n);
const nm=c=>L(c[1],c[2]);
const pool=g=>{const a=g.age,k=a<4?['animals','food']:a<6?['animals','food','vehicles']:['animals','food','vehicles','things','nature'];return k.flatMap(x=>DECKS[x])};
const oneDeck=g=>DECKS[one(g.age<4?['animals','food','vehicles']:['animals','food','vehicles','things','nature'])];
const COL=[['#f0433a','red','红',1],['#2b7de9','blue','蓝',4],['#17a35b','green','绿',3],['#f5b400','yellow','黄',2],['#8a4be8','purple','紫',5],['#ff7a1a','orange','橙',0],['#ff6fae','pink','粉',6],['#12a9c4','aqua','青',7],['#7a5230','brown','棕',8]];
const btn=(h,v,c='')=>`<button class="opt ${c}" data-v="${v}">${h}</button>`;
const picBtns=(cs,o={})=>`<div class="opts n${cs.length}">${cs.map(c=>btn(pic(c,o.cls||'')+(o.name?`<b>${nm(c)}</b>`:''),c[0],'pc')).join('')}</div>`;
const numBtns=a=>`<div class="opts nums n${a.length}">${a.map(x=>btn(x,x,'num')).join('')}</div>`;
const mark=(g,sel,ok)=>g.el.querySelectorAll(sel).forEach(e=>e.classList.add(ok?'right':'wrong'));
// ask with option buttons, mark the right one, return correct?
async function ask(g,html,right,limit){g.el.innerHTML=html;const t=performance.now(),b=await g.pick('.opt',limit);const ok=!!b&&b.dataset.v==String(right);if(ok)g.rt(performance.now()-t);if(b&&!ok)b.classList.add('wrong');mark(g,`.opt[data-v="${right}"]`,true);return ok}
const near=(v,n,lo=0)=>{const s=new Set([v]);let k=0;while(s.size<n&&k++<200){const r=Math.max(2,Math.round(Math.abs(v)*.2)),x=v+one([-1,1,-2,2,10,-10,r,-r,rnd(2*r+1)-r]);if(x>=lo)s.add(x)}return shuf([...s])};

export const GAMES=[
{id:'together',ic:'baby',en:'Play together',zh:'亲子同玩',a:1,b:3,p:['shichida','heguru','memory','reaction','focus','number','words','space'],r:{temporal:1,hippo:.6,motor:.6,frontal:.4},rounds:5,theme:'blossom',off:1,
 how:['For the grown-up: read the card, put the screen down, and play it for real.','给大人：看完卡片，放下屏幕，真实地一起玩。'],ben:['At this age, faces, voices and real objects teach far more than a screen.','这个年龄，表情、声音和实物比屏幕更能帮助学习。'],src:['WHO advises no sedentary screen time before age 2','世卫组织建议2岁以下不要久坐看屏幕'],
 async round(g){const s=g.state;s.q=s.q?.length?s.q:shuf(TOGETHER.filter(c=>c[6].some(p=>g.progs.includes(p))));const c=s.q.pop(),w=card(c[0]);
  g.prompt(L(c[1],c[2]));coachCtl.move(c[5]=='think'?'idle':c[5],1.8);g.el.innerHTML=`<div class="tog">${pic(w,'xl')}<p>${L(c[3],c[4])}</p><button class="btn big opt">${L('We played it!','我们玩好了！')}</button></div>`;g.say(L(c[3],c[4]));await g.pick('.opt');return true}},

{id:'find',ic:'search',en:'Find it!',zh:'找一找',a:2,b:8,p:['words','focus','reaction','heguru'],r:{temporal:1,occipital:.7,frontal:.4},rounds:6,theme:'day',
 how:['Listen to the name. Tap the right picture.','听名称，点对的图片。'],ben:['Listening, naming and scanning with the eyes.','练习聆听、命名和用眼睛搜寻。'],src:['Naming cards, used in both methods','命名卡片，两种方法都有使用'],
 async round(g){const n=R(2+g.d*1.3,2,12),cs=take(n>8?pool(g):oneDeck(g),n),t=one(cs);g.prompt(L(`Where is the ${t[1]}?`,`${t[2]}在哪里？`),1);return ask(g,picBtns(cs),t[0])}},

{id:'shadow',ic:'torch',en:'Shadow match',zh:'影子配对',a:2,b:9,p:['space','shichida','focus'],r:{occipital:1,parietal:.9},rounds:5,theme:'blossom',
 how:['Look at the shadow. Who does it belong to?','看看影子，它是谁的？'],ben:['Recognising a shape from its outline.','从轮廓认出形状。'],src:['Shape and silhouette play, Shichida style','形状与剪影游戏，七田式风格'],
 async round(g){const n=R(2+g.d*.7,2,6),d=oneDeck(g),cs=take(d,n),t=one(cs);g.prompt(L('Whose shadow is this?','这是谁的影子？'),1);return ask(g,`<div class="hero">${pic(t,'xl sil')}</div>`+picBtns(cs),t[0])}},

{id:'flash',ic:'card',en:'Speed flash cards',zh:'高速闪卡',a:2,b:100,p:['shichida','heguru','memory','words'],r:{occipital:1,temporal:.8,hippo:.8},rounds:5,mem:1,theme:'day',
 how:['Cards flash past. Just look, then say which one you saw.','卡片快速闪过。只管看，然后选出你见过的。'],ben:['Fast visual intake and recognition memory.','练习快速视觉输入和识别记忆。'],src:['Both methods flash cards at about 1 to 0.5 seconds each','两种方法的闪卡速度约为每张1至0.5秒'],
 async round(g){const n=R(2+g.d*.95,2,13),ms=clamp(1500-g.d*105,420,1500)*Math.sqrt(g.pace),all=shuf(g.d<3.5?oneDeck(g):pool(g)),seen=all.slice(0,n),rest=all.slice(n);
  g.prompt(L('Watch the cards…','看卡片…'));await g.sleep(700);
  for(const [i,c] of seen.entries()){fx('flip');g.el.innerHTML=`<div class="flash" style="--h:${i*47+10}">${pic(c,'xxl')}<b>${nm(c)}</b></div>`;if(ms>900)g.say(nm(c));await g.sleep(ms)}
  g.el.innerHTML='';await g.hold();
  const k=R(2+g.d*.4,2,6),mode=g.d<4?0:g.d<7?rnd(2):rnd(3);
  if(mode==1){const t=rest[0];g.prompt(L('Which one was NOT shown?','哪一张没有出现过？'),1);return ask(g,picBtns(shuf([t,...take(seen,Math.min(k,n)-1)])),t[0],14)}
  if(mode==2){const i=rnd(n),ord=['1st','2nd','3rd','4th','5th','6th','7th','8th','9th','10th','11th','12th','13th'][i];g.prompt(L(`Which card came ${ord}?`,`第${i+1}张是哪一张？`),1);return ask(g,picBtns(shuf([seen[i],...take(seen.filter((_,j)=>j!=i),Math.min(k,n)-1)])),seen[i][0],16)}
  const t=one(seen);g.prompt(L('Which one did you see?','你看见了哪一张？'),1);return ask(g,picBtns(shuf([t,...rest.slice(0,k-1)])),t[0],14)}},

{id:'link',ic:'link',en:'Story chain',zh:'故事联想链',a:4,b:100,p:['shichida','memory','words'],r:{hippo:1,frontal:.8,temporal:.9},rounds:3,mem:1,theme:'blossom',
 how:['Each picture joins the next in a silly story. Then tap them in order.','每张图片用趣味故事连起来，再按顺序点出来。'],ben:['Linking turns a long list into one story, a real memory technique you can use for shopping lists.','联想法把长清单变成一个故事，买菜清单也能用。'],src:['Linking memory, a Shichida-style activity','联想记忆，七田式风格活动'],
 async round(g){const n=R(3+g.d*.62,3,11),cs=take(pool(g),n),V=[['hugs the','抱着'],['jumps over the','跳过'],['tickles the','逗笑了'],['hides inside the','躲进了'],['dances with the','和它跳舞：'],['turns into the','变成了'],['chases the','追着'],['balances on the','站在上面：'],['gives a gift to the','送礼物给']];
  for(let i=0;i<n-1;i++){const v=one(V),tx=L(`The ${cs[i][1]} ${v[0]} ${cs[i+1][1]}!`,`${cs[i][2]}${v[1]}${cs[i+1][2]}！`);g.prompt(tx,1);g.el.innerHTML=`<div class="chain">${pic(cs[i],'xl pop')}<em>${i+1} → ${i+2}</em>${pic(cs[i+1],'xl pop2')}</div>`;await g.sleep(clamp(2900-g.d*110,1700,2900)*Math.sqrt(g.pace))}
  g.el.innerHTML='';await g.hold();
  const ex=g.d>6?take(pool(g).filter(c=>!cs.includes(c)),R((g.d-5)*.6,1,4)):[];g.prompt(L('Tap the story in order','按故事顺序点图片'),1);
  g.el.innerHTML=`<div class="tray">${cs.map(()=>'<span></span>').join('')}</div>`+picBtns(shuf([...cs,...ex]));const tr=g.el.querySelectorAll('.tray span');let miss=0;
  for(let i=0;i<n;){const b=await g.pick('.opt:not(.gone)',25);if(!b)return false;if(b.dataset.v==cs[i][0]){fx('good');b.classList.add('gone');tr[i].innerHTML=pic(cs[i]);i++}else{fx('bad');miss++;b.classList.add('wrong');setTimeout(()=>b.classList.remove('wrong'),400);if(miss>2){for(let j=i;j<n;j++)tr[j].innerHTML=pic(cs[j]);await g.sleep(1400);return false}}}
  return miss<=(n>6?1:0)}},

{id:'mandala',ic:'paint',en:'Mandala memory',zh:'曼陀罗记忆',a:4,b:100,p:['shichida','space','memory'],r:{occipital:1,parietal:.8,hippo:.8},rounds:3,mem:1,theme:'blossom',
 how:['Look at the coloured mandala, then colour the blank one from memory.','看彩色曼陀罗，再凭记忆为空白图上色。'],ben:['Remembering colour and place together.','同时记住颜色和位置。'],src:['Mandala memory: a short look, then colour it in','曼陀罗记忆：短暂观看，然后上色'],
 async round(g){const n=R(2+g.d*.62,2,8),pal=COL.slice(0,R(3+g.d*.35,3,6)),sol=range(n).map(()=>one(pal)[0]);for(let i=1;i<n;i++)while(sol[i]==sol[i-1])sol[i]=one(pal)[0];
  const t=clamp(5200-g.d*210,2600,5200)*Math.sqrt(g.pace);g.prompt(L('Remember the colours','记住颜色'),1);g.el.innerHTML=`<div class="mandala">${mandala(sol)}</div>`;g.bar(t);await g.sleep(t);g.el.innerHTML='';await g.hold();
  g.prompt(L('Now colour it in','现在上色'),1);const cur=Array(n).fill('#fff');let c=pal[0][0];
  const draw=()=>{g.el.innerHTML=`<div class="mandala">${mandala(cur)}</div><div class="pal">${pal.map(p=>`<button class="sw opt ${p[0]==c?'on':''}" data-c="${p[0]}" style="--c:${p[0]}" aria-label="${L(p[1],p[2])}"></button>`).join('')}</div><button class="btn opt done" ${cur.includes('#fff')?'disabled':''}>${L('Done','完成')}</button>`};draw();
  for(;;){const b=await g.pick('.opt:not([disabled]),[data-g]');if(!b)return false;if(b.dataset.c){c=b.dataset.c;fx('tap');draw()}else if(b.dataset.g){cur[+b.dataset.g]=c;pad(+b.dataset.g,.2);draw()}else break}
  const ok=cur.every((x,i)=>x==sol[i]);if(!ok){g.el.innerHTML=`<div class="two"><figure><div class="mandala">${mandala(cur)}</div><figcaption>${L('Yours','你的')}</figcaption></figure><figure><div class="mandala">${mandala(sol)}</div><figcaption>${L('The answer','答案')}</figcaption></figure></div>`;await g.sleep(1600)}return ok}},

{id:'dots',ic:'numbers',en:'Dot cards',zh:'点卡',a:3,b:100,p:['shichida','heguru','number'],r:{parietal:1,occipital:.8},rounds:6,theme:'day',
 how:['Dots flash for a moment. How many were there?','圆点一闪而过。有多少个？'],ben:['Number sense: seeing “how many” without counting.','数感：不用数就能看出数量。'],src:['Dot cards appear in both methods; Glenn Doman used them too','点卡在两种方法中都有；格伦·杜曼也使用'],
 async round(g){const hi=R(3+g.n*3.1,3,36),lo=Math.max(1,Math.floor(hi*.35)),n=lo+rnd(hi-lo+1),ms=clamp(2100-g.d*140,550,2100)*Math.sqrt(g.pace);
  g.prompt(L('Look…','看…'));g.el.innerHTML='<div class="dotcard">+</div>';await g.sleep(650);fx('flip');g.el.innerHTML=`<div class="dotcard">${dots(n)}</div>`;await g.sleep(ms);
  g.prompt(L('How many dots?','有多少个点？'),1);const s=new Set([n]),st=n<7?1:n<14?2:Math.round(n*.2);let k=1;while(s.size<R(2+g.n*.3,2,4)){const v=n+(k%2?1:-1)*Math.ceil(k/2)*st*(Math.random()<.5?-1:1);if(v>0)s.add(v);k++}
  return ask(g,numBtns([...s].sort((a,b)=>a-b)),n,12)}},

{id:'peg',ic:'ladder',en:'Peg memory',zh:'挂钩记忆',a:6,b:100,p:['heguru','shichida','memory'],r:{hippo:1,frontal:.8,temporal:.6},rounds:3,mem:1,theme:'sunset',
 how:['Every number holds a picture. Remember who sits on which number.','每个数字挂着一张图片，记住谁在哪个数字上。'],ben:['Pairing new things with something you already know.','把新事物和已知事物配对记忆。'],src:['Peg memory, used in right-brain schools and by memory champions','挂钩记忆法，右脑学校和记忆选手都使用'],
 async round(g){const n=R(2+g.d*.7,3,10),cs=take(pool(g),n);for(let i=0;i<n;i++){g.prompt(L(`${i+1} is the ${cs[i][1]}`,`${i+1}号是${cs[i][2]}`),1);g.el.innerHTML=`<div class="pegc"><strong>${i+1}</strong>${pic(cs[i],'xl pop')}</div>`;await g.sleep(clamp(2700-g.d*120,1400,2700)*Math.sqrt(g.pace))}
  g.el.innerHTML='';await g.hold();let ok=0;const q=take(range(n),2);for(const i of q){const rev=g.d>6&&Math.random()<.5;g.prompt(rev?L(`Which number had the ${cs[i][1]}?`,`${cs[i][2]}是几号？`):L(`Who was on number ${i+1}?`,`${i+1}号是谁？`),1);
   const r=rev?await ask(g,`<div class="hero">${pic(cs[i],'xl')}</div>`+numBtns(shuf([i,...take(range(n).filter(x=>x!=i),Math.min(n,4)-1)]).sort((a,b)=>a-b).map(x=>x+1)),i+1,15):await ask(g,picBtns(shuf([cs[i],...take(cs.filter(c=>c!=cs[i]),Math.min(n,6)-1)])),cs[i][0],15);
   fx(r?'good':'bad');ok+=r;await g.sleep(700)}return ok==2}},

{id:'photo',ic:'snap',en:'What changed?',zh:'哪里变了？',a:4,b:100,p:['heguru','memory','focus'],r:{occipital:.9,hippo:1,parietal:.6},rounds:4,mem:1,theme:'day',
 how:['Take a photo with your eyes. One picture will change. Tap it.','用眼睛“拍照”。有一张会变，把它点出来。'],ben:['Snapshot memory for what was where.','记住什么东西在哪里的瞬间记忆。'],src:['Photographic memory play, Heguru style','照相记忆游戏，Heguru 风格'],
 async round(g){const n=R(3+g.d*1.25,3,16),all=shuf(g.d<4?oneDeck(g):pool(g)),cs=all.slice(0,n),i=rnd(n),t=clamp(2200+n*420-g.d*110,2200,7000)*Math.sqrt(g.pace),w=n>9?4:n>4?3:n==4?2:n;
  const gr=(a,c)=>`<div class="grid" style="--w:${w}">${a.map((x,j)=>`<button class="opt pc" data-v="${j}" ${c?'':'disabled'}>${pic(x)}</button>`).join('')}</div>`;
  g.prompt(L('Remember this picture','记住这个画面'),1);g.el.innerHTML=gr(cs);g.bar(t);await g.sleep(t);g.el.innerHTML='<div class="cover"></div>';fx('flip');await g.hold(700);
  const b=[...cs];b[i]=all[n];g.prompt(L('Which one is new?','哪一张是新的？'),1);return ask(g,gr(b,1),i,18)}},

{id:'track',ic:'eyes',en:'Firefly tracking',zh:'萤火虫追踪',a:4,b:100,p:['heguru','focus','space'],r:{occipital:1,parietal:.9,frontal:.7},rounds:4,theme:'night',
 how:['Some fireflies glow gold. Follow them with your eyes as they fly, then tap them.','有些萤火虫发出金光。用眼睛跟着它们飞，再点出来。'],ben:['Smooth eye tracking and split attention, useful for crossing roads and ball games.','眼球追踪与分散注意，过马路和球类运动都用得上。'],src:['Eye training, Heguru style; multiple-object tracking in research','眼球训练，Heguru 风格；研究中称为多目标追踪'],
 async round(g){const k=R(1+g.d*.33,1,4),n=R(3+g.d*.6,3,10),T=clamp(2600+g.d*420,2800,7000),sp=(38+g.d*13)/Math.sqrt(g.pace);g.prompt(L(k>1?`Follow the ${k} gold fireflies`:'Follow the gold firefly',k>1?`盯住${k}只金色萤火虫`:'盯住金色萤火虫'),1);
  g.el.innerHTML=`<div class="arena">${range(n).map(i=>`<button class="fly opt ${i<k?'gold':''}" data-v="${i}" disabled aria-label="firefly"></button>`).join('')}</div>`;const ar=g.el.firstChild,W=ar.clientWidth,H=ar.clientHeight,r=Math.min(26,W/12),f=[...ar.children].map((e,i)=>{const a=Math.random()*6.28;return{e,x:0,y:0,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp}});
  f.forEach((o,i)=>{let t=0;do{o.x=r+Math.random()*(W-2*r);o.y=r+Math.random()*(H-2*r)}while(t++<80&&f.slice(0,i).some(q=>Math.hypot(q.x-o.x,q.y-o.y)<r*2.6))});const put=()=>f.forEach(o=>o.e.style.transform=`translate(${o.x-r}px,${o.y-r}px)`);ar.style.setProperty('--r',r+'px');put();
  await g.sleep(1700*Math.sqrt(g.pace));ar.classList.add('same');
  await g.run(T,dt=>{f.forEach((o,i)=>{o.x+=o.vx*dt;o.y+=o.vy*dt;if(o.x<r){o.x=r;o.vx=Math.abs(o.vx)}if(o.x>W-r){o.x=W-r;o.vx=-Math.abs(o.vx)}if(o.y<r){o.y=r;o.vy=Math.abs(o.vy)}if(o.y>H-r){o.y=H-r;o.vy=-Math.abs(o.vy)}
    for(let j=0;j<i;j++){const q=f[j],dx=o.x-q.x,dy=o.y-q.y,d=Math.hypot(dx,dy)||1;if(d<r*2.05){const ux=dx/d,uy=dy/d,a=o.vx*ux+o.vy*uy-(q.vx*ux+q.vy*uy),p=(r*2.05-d)/2;o.x+=ux*p;o.y+=uy*p;q.x-=ux*p;q.y-=uy*p;if(a<0){o.vx-=a*ux;o.vy-=a*uy;q.vx+=a*ux;q.vy+=a*uy}}}});put()});
  f.forEach(o=>o.e.disabled=false);g.prompt(L(k>1?`Tap the ${k} you followed`:'Tap the one you followed',k>1?`点出你追踪的${k}只`:'点出你追踪的那只'),1);let ok=0;
  for(let i=0;i<k;i++){const b=await g.pick('.fly:not(.right):not(.wrong)',14);if(!b)break;if(+b.dataset.v<k){ok++;b.classList.add('right');fx('tap')}else{b.classList.add('wrong');break}}ar.classList.remove('same');return ok==k}},

{id:'read',ic:'book',en:'Speed words',zh:'速读',a:7,b:100,p:['heguru','words','focus'],r:{temporal:1,occipital:.7,frontal:.6},rounds:4,theme:'day',
 how:['Words flash one at a time. Read the sentence, then answer.','词语一个接一个闪过。读完句子，再回答。'],ben:['Reading at pace while still catching the meaning.','在加快速度的同时抓住意思。'],src:['Speed reading, Heguru style. Very fast reading always costs some understanding','速读，Heguru 风格。读得太快，理解必然下降'],
 async round(g){const N=[['Grandma','奶奶'],['Uncle Tan','陈叔叔'],['Mei','小美'],['Ravi','拉维'],['Aisha','艾莎'],['The chef','厨师'],['My neighbour','我的邻居'],['The teacher','老师']],P=[['park','公园'],['market','市场'],['beach','海边'],['library','图书馆'],['temple','庙里'],['zoo','动物园']],nn=2+rnd(g.d>6?28:8),a=one(N),p=one(P),f=one(DECKS.food.slice(0,12)),v=one(DECKS.vehicles.slice(0,6)),d=one([['Monday','星期一'],['Friday','星期五'],['Sunday','星期日'],['Tuesday','星期二']]);
  const en=`On ${d[0]} ${a[0]} took ${nn} ${f[1].endsWith('s')?f[1]:f[1]=='cherry'?'cherries':f[1]=='strawberry'?'strawberries':f[1]=='mango'?'mangoes':f[1]+'s'} to the ${p[0]} by ${v[1]}`.split(' '),zh=[d[1],a[1],'搭',v[2],'带了',nn+'个',f[2],'去'+p[1]],w=S.lang=='zh'?zh:en,ms=clamp(760-g.d*50,150,760)*Math.sqrt(g.pace)*(S.lang=='zh'?1.35:1);
  g.prompt(L('Read…','读…'));g.el.innerHTML='<div class="word">●</div>';await g.sleep(800);for(const x of w){g.el.innerHTML=`<div class="word">${x}</div>`;await g.sleep(ms+String(x).length*8)}g.el.innerHTML='<div class="word"> </div>';await g.sleep(250);
  const tx=(q,arr,r)=>{g.prompt(q,1);return ask(g,`<div class="opts words">${shuf([r,...take(arr.filter(x=>x[0]!=r[0]),3)]).map(x=>btn(L(x[0],x[1]),x[0],'txt')).join('')}</div>`,r[0],14)};
  switch(rnd(g.d>6?5:3)){case 0:return tx(L('Who was it?','是谁？'),N,a);case 1:return tx(L('Where did they go?','去了哪里？'),P,p);case 2:g.prompt(L('What did they bring?','带了什么？'),1);return ask(g,picBtns(shuf([f,...take(DECKS.food.slice(0,12).filter(x=>x!=f),3)])),f[0],14);case 3:g.prompt(L('How many?','多少个？'),1);return ask(g,numBtns(near(nn,4,1).sort((x,y)=>x-y)),nn,14);default:g.prompt(L('How did they travel?','搭什么去？'),1);return ask(g,picBtns(shuf([v,...take(DECKS.vehicles.slice(0,6).filter(x=>x!=v),3)])),v[0],14)}}},

{id:'lights',ic:'music',en:'Music lights',zh:'音乐灯',a:3,b:100,p:['memory','reaction','focus'],r:{hippo:.7,frontal:1,temporal:.8,motor:.5},rounds:6,theme:'night',grow:1,
 how:['Watch and listen. Repeat the lights. Each time you get it right, one more is added.','看灯光、听声音，再重复。每答对一次就多加一个。'],ben:['Working memory for a sequence, using eyes and ears together.','同时用眼睛和耳朵练习顺序记忆。'],src:['Light-and-sound sequence training','灯光与声音顺序训练'],
 async round(g){const n=g.age<4?2:g.d<3.5?4:g.d<7.5?6:9,s=g.state;if(!s.seq||s.reset){s.seq=range(R(1+g.d*.5,1,7)).map(()=>rnd(n));s.reset=0}else s.seq.push(rnd(n));const ms=clamp(760-g.d*38,300,760)*Math.sqrt(g.pace);
  g.prompt(L(`Watch: ${s.seq.length} light${s.seq.length>1?'s':''}`,`看：${s.seq.length}个灯`));g.el.innerHTML=`<div class="lights l${n}">${range(n).map(i=>`<button class="light opt" data-v="${i}" disabled style="--c:${COL[i][0]}" aria-label="${L(COL[i][1],COL[i][2])}"><svg viewBox="0 0 40 40">${SHP[i]}</svg></button>`).join('')}</div>`;const b=[...g.el.querySelectorAll('.light')];await g.sleep(600);
  for(const i of s.seq){b[i].classList.add('on');pad(i,ms/1000);await g.sleep(ms*.68);b[i].classList.remove('on');await g.sleep(ms*.32)}
  b.forEach(x=>x.disabled=false);g.prompt(L('Your turn!','轮到你！'),1);for(const [k,i] of s.seq.entries()){const x=await g.pick('.light',12,true);if(!x||+x.dataset.v!=i){x&&x.classList.add('wrong');b[i].classList.add('on','right');await g.sleep(900);s.reset=1;return false}x.classList.add('on');pad(i,.3);setTimeout(()=>x.classList.remove('on'),190);g.prompt(`${k+1} / ${s.seq.length}`)}await g.sleep(280);g.best(s.seq.length);return true}},

{id:'gonogo',ic:'stop',en:'Go, go, stop!',zh:'快！快！停！',a:4,b:100,p:['reaction','focus'],r:{frontal:1,motor:1,occipital:.5},rounds:3,theme:'sunset',
 how:['Tap fast for friends. Do NOT tap for the stop sign.','看到朋友就快点，看到停字牌千万别点。'],ben:['Quick reactions plus the brakes: stopping yourself in time.','快速反应，同时练习及时“刹车”。'],src:['Go/no-go task from attention research','注意力研究中的“去/不去”任务'],
 async round(g){const N=10,win=clamp(1500-g.d*85,560,1500)*Math.sqrt(g.pace),go=take(DECKS.animals,g.d>6?4:2),stop=[card('stop'),...(g.d>5?[card('fire')]:[])];let ok=0;const seq=shuf([...Array(N-3).fill(1),0,0,0]);if(!seq[0])[seq[0],seq[seq.indexOf(1)]]=[1,0];
  g.prompt(g.d>5?L('Tap animals. Not stop or fire!','点动物。别点停牌和火！'):L('Tap animals. Not the stop sign!','点动物，别点停牌！'),1);g.el.innerHTML=`<button class="bigpad opt"><span></span></button>`;const sp=g.el.querySelector('span');await g.sleep(1500);
  for(const t of seq){sp.innerHTML='';await g.sleep(350+rnd(500));sp.innerHTML=pic(t?one(go):one(stop),'xxl pop');const t0=performance.now(),b=await g.pick('.bigpad',win/1000,true,true);const hit=!!b;if(hit&&t)g.rt(performance.now()-t0);if(hit==!!t){ok++;fx(t?'tap':'star')}else fx('bad');g.el.firstChild.classList.add(hit==!!t?'fg':'fb');await g.sleep(170);g.el.firstChild.classList.remove('fg','fb')}
  g.prompt(`${ok} / ${N}`);return ok>=N-1-(g.d<5)}},

{id:'spotter',ic:'target',en:'Speed spotter',zh:'速度侦察',a:8,b:100,p:['reaction','focus','heguru'],r:{occipital:1,parietal:.8,frontal:.8},rounds:6,theme:'day',
 how:['Two things flash at once: one in the middle, a star near the edge. Catch both.','两样东西同时闪现：中间一样，边缘一颗星。两个都要抓住。'],ben:['Seeing wide and fast. Closest to the speed training studied for 20 years in older adults.','看得广、看得快。最接近一项追踪长者20年的速度训练。'],src:['Modelled on useful-field-of-view speed training','参考“有效视野”速度训练'],
 async round(g){const ms=clamp(900*Math.pow(.76,g.d-2),70,1300)*g.pace,c=one(['car','bus']),pos=rnd(8),dis=g.d>6.5,ang=i=>i*45-90,at=(i,h,cl='')=>`<span class="sp ${cl}" style="--x:${Math.cos(ang(i)*Math.PI/180)};--y:${Math.sin(ang(i)*Math.PI/180)}">${h}</span>`;
  g.prompt(L('Eyes on the cross','看着十字'));g.el.innerHTML='<div class="field"><b>+</b></div>';await g.sleep(900+rnd(500));g.el.innerHTML=`<div class="field">${pic(card(c),'mid')}${range(8).map(i=>i==pos?at(i,pic(card('star'))):dis?at(i,pic(card(one(['moon','cloud'])))):'').join('')}</div>`;await g.sleep(ms);g.el.innerHTML='<div class="field mask"></div>';await g.sleep(220);
  g.prompt(L('What was in the middle?','中间是什么？'),1);const a=await ask(g,picBtns([card('car'),card('bus')]),card(c)[0],10);await g.sleep(450);g.prompt(L('Where was the star?','星星在哪里？'),1);const b=await ask(g,`<div class="field">${range(8).map(i=>at(i,`<button class="opt spot" data-v="${i}" aria-label="${i+1}"></button>`)).join('')}</div>`,pos,10);g.state.ms=Math.round(ms);return a&&b}},

{id:'math',ic:'bubbles',en:'Maths bubbles',zh:'数学泡泡',a:4,b:100,p:['number','focus','reaction'],r:{parietal:1,frontal:.8},rounds:7,theme:'day',
 how:['Solve it, then pop the bubble with the right answer.','算出答案，戳破正确的泡泡。'],ben:['Mental arithmetic under a gentle time limit.','在轻松的时间限制下练习心算。'],src:['Classic dual-task partner: solve while you move','经典双重任务：边动边算'],
 async round(g){const n=g.n;let q,a,h='';const r=(x,y)=>x+rnd(y-x+1);
  if(n<2){a=r(1,n<1.2?4:6);const c=one(DECKS.animals);h=`<div class="count">${pic(c).repeat(a)}</div>`;q=L('How many?','有几个？')}
  else if(n<3.4){const t=n<2.8?6:10,x=r(1,t-2),y=r(1,t-x);[q,a]=Math.random()<.65?[`${x} + ${y}`,x+y]:[`${x+y} − ${y}`,x]}
  else if(n<4.8){const x=r(3,13),y=r(2,20-x);[q,a]=Math.random()<.5?[`${x} + ${y}`,x+y]:[`${x+y} − ${y}`,x]}
  else if(n<6.2){const k=rnd(3);if(k<1){const x=one([2,3,5,10]),y=r(2,10);[q,a]=[`${x} × ${y}`,x*y]}else{const x=r(11,49),y=r(4,39);[q,a]=k<2?[`${x} + ${y}`,x+y]:[`${x+y} − ${y}`,x]}}
  else if(n<8){const k=rnd(4),x=r(3,9),y=r(4,12);[q,a]=k<2?[`${x} × ${y}`,x*y]:k<3?[`${x*y} ÷ ${x}`,y]:[`${x*10+y} + ${y*7}`,x*10+y+y*7]}
  else if(n<9.6){const x=r(12,29),y=r(3,9),k=rnd(3);[q,a]=k<1?[`${x} × ${y}`,x*y]:k<2?[`${x*y} ÷ ${y}`,x]:[`${y} × ${y+1} + ${x}`,y*(y+1)+x]}
  else{const x=r(13,39),y=r(4,9),z=r(11,48),p=one([5,10,15,20,25]),b=r(2,18)*20;[q,a]=one([[`${x} × ${y} − ${z}`,x*y-z],[L(`${p}% of ${b}`,`${b} 的 ${p}%`),p*b/100],[`(${x} + ${z}) × ${y}`,(x+z)*y]])}
  g.prompt(h?q:`${q} = ?`,h?1:0,!h);if(!h)g.say(q.replace('×',L('times','乘')).replace('÷',L('divided by','除以')).replace('−',L('minus','减')).replace('+',L('plus','加')));
  const o=near(a,R(2+n*.45,3,6),0),t=g.age<6?0:clamp(9+n*.9-(g.n>g.base?(g.n-g.base)*1.4:0),6,20);
  return ask(g,h+`<div class="bubs">${o.map((x,i)=>`<button class="bub opt" data-v="${x}" style="--i:${i};--h:${i*57+rnd(30)}">${x}</button>`).join('')}</div>`,a,t)}},

{id:'stroop',ic:'masks',en:'Colour trick',zh:'颜色陷阱',a:4,b:100,p:['focus','reaction'],r:{frontal:1,occipital:.5,temporal:.4},rounds:3,theme:'sunset',
 how:['Your brain wants one answer. Give the other! Little ones say the opposite; older players tap the INK colour.','大脑想说一个答案，你要给另一个！小朋友说相反的，大朋友点“字的颜色”。'],ben:['Holding back the automatic answer, a core self-control skill.','忍住自动反应，这是自控力的核心。'],src:['Day/night and Stroop tasks from psychology','心理学的昼夜任务与斯特鲁普任务'],
 async round(g){let ok=0;const N=5,lim=clamp(5.2-g.d*.3,2,6)*g.pace;if(g.age<7){for(let i=0;i<N;i++){const s=one(['sun','moon']);g.prompt(L('Tap the OPPOSITE!','点相反的！'),!i);const r=await ask(g,`<div class="hero">${pic(card(s),'xl pop')}</div>`+picBtns([card('sun'),card('moon')]),card(s=='sun'?'moon':'sun')[0]);ok+=r;fx(r?'tap':'bad');await g.sleep(480)}return ok>=4}
  const cs=COL.slice(0,R(3+g.d*.25,3,6));for(let i=0;i<N;i++){const w=one(cs);let k=one(cs);if(Math.random()<.8)while(k==w)k=one(cs);const sw=g.d>8&&Math.random()<.4;g.prompt(sw?L('Boxed: tap what the WORD says','有框：点“字的意思”'):L('Tap the INK colour','点“字的颜色”'));
   const r=await ask(g,`<div class="ink ${sw?'box':''}" style="color:${k[0]}">${L(w[1],w[2])}</div><div class="opts sws">${shuf(cs).map(c=>`<button class="opt swb" data-v="${c[1]}" style="--c:${c[0]}" aria-label="${L(c[1],c[2])}"></button>`).join('')}</div>`,(sw?w:k)[1],lim);ok+=r;fx(r?'tap':'bad');await g.sleep(330)}return ok>=4}},

{id:'trail',ic:'steps',en:'Number trail',zh:'数字小径',a:5,b:100,p:['focus','number','reaction'],r:{frontal:1,parietal:.8,occipital:.6},rounds:2,theme:'day',
 how:['Tap in order as fast as you can. Higher levels swap: 1, A, 2, B…','按顺序快速点击。高级别要交替：1、A、2、B…'],ben:['Searching and switching between two rules.','搜寻，并在两种规则之间切换。'],src:['Based on the trail-making test','参考连线测验'],
 async round(g){const n=R(4+g.d*1.25,5,18),alt=g.d>6,it=range(n).map(i=>alt?(i%2?String.fromCharCode(65+(i>>1)):String((i>>1)+1)):String(i+1)),w=n>12?4:3,cells=shuf(range(Math.ceil(n/w)*w)).slice(0,n);
  g.prompt(alt?L('1 → A → 2 → B…','1 → A → 2 → B…'):L('Tap 1, 2, 3…','点 1、2、3…'),1);const h=Array(Math.ceil(n/w)*w).fill('<span></span>');it.forEach((x,i)=>h[cells[i]]=`<button class="opt tr" data-v="${i}" style="--dx:${rnd(13)-6}px;--dy:${rnd(13)-6}px;--h:${i*37%360}">${x}</button>`);g.el.innerHTML=`<div class="grid trail" style="--w:${w}">${h.join('')}</div>`;
  const lim=n*clamp(2.5-g.d*.09,1.2,2.6)*g.pace,t0=performance.now();g.bar(lim*1000);let miss=0;for(let i=0;i<n;){const left=lim-(performance.now()-t0)/1000,b=left>0?await g.pick('.tr:not(.gone)',left,true):null;if(!b)return false;if(+b.dataset.v==i){b.classList.add('gone');pad(i%9,.14);i++}else{miss++;fx('bad');b.classList.add('wrong');setTimeout(()=>b.classList.remove('wrong'),300)}}return miss<3}},

{id:'pairs',ic:'doll',en:'Memory pairs',zh:'记忆配对',a:3,b:100,p:['memory','words','space'],r:{hippo:1,parietal:.6,frontal:.6},rounds:2,theme:'blossom',
 how:['Flip two cards. Find every pair.','翻开两张卡，找出所有配对。'],ben:['Remembering what is where.','记住什么在哪里。'],src:['A family classic that scales to any age','老少皆宜的经典游戏'],
 async round(g){const n=R(2+g.d*.85,2,10),cs=take(g.d<4?oneDeck(g):pool(g),n),all=shuf([...cs,...cs]),w=all.length>12?4:all.length>6?4:all.length==6?3:2;g.prompt(L('Find the pairs','找出配对'),1);
  g.el.innerHTML=`<div class="grid pairs" style="--w:${w}">${all.map((c,i)=>`<button class="opt flip" data-v="${i}" aria-label="${i+1}"><span class="in"><span class="f"></span><span class="b">${pic(c)}</span></span></button>`).join('')}</div>`;let left=n,mv=0;const max=Math.ceil(n*2.1)+(g.d<4?2:1);
  if(g.age<5||g.age>84){g.el.querySelectorAll('.flip').forEach(e=>e.classList.add('up'));await g.sleep(1500*g.pace);g.el.querySelectorAll('.flip').forEach(e=>e.classList.remove('up'));await g.sleep(400)}
  while(left){const a=await g.pick('.flip:not(.up)',0,true);a.classList.add('up');fx('flip');const b=await g.pick('.flip:not(.up)',0,true);b.classList.add('up');fx('flip');mv++;await g.sleep(420);if(all[a.dataset.v]==all[b.dataset.v]){a.classList.add('right');b.classList.add('right');left--;fx('good');g.say(nm(all[a.dataset.v]))}else{await g.sleep(650*Math.sqrt(g.pace));a.classList.remove('up');b.classList.remove('up')}g.prompt(L(`${mv} turns · ${left} pair${left==1?'':'s'} left`,`${mv} 次 · 还剩 ${left} 对`))}return mv<=max}},

{id:'nback',ic:'abacus',en:'Seen it just now?',zh:'刚刚见过？',a:7,b:100,p:['memory','focus'],r:{frontal:1,parietal:.6,hippo:.5},rounds:2,theme:'sunset',
 how:['Pictures pass one by one. Tap “Same!” when it matches the one before (or two before).','图片一张张经过。和前一张（或前两张）相同时，点“一样！”'],ben:['Updating working memory on the fly.','随时更新工作记忆。'],src:['N-back task from memory research','记忆研究中的 N-back 任务'],
 async round(g){const n=g.d<6?1:g.d<10?2:3,N=9+n,ms=clamp(2500-g.d*90,1300,2500)*Math.sqrt(g.pace),set=take(pool(g),4),sq=[];for(let i=0;i<N;i++)sq.push(i>=n&&Math.random()<.36?sq[i-n]:one(set.filter(c=>i<n||c!=sq[i-n])));if(!sq.some((c,i)=>i>=n&&c==sq[i-n]))sq[N-1]=sq[N-1-n];let bad=0;
  g.prompt(n==1?L('Same as the one before?','和前一张一样吗？'):L(`Same as ${n} cards ago?`,`和前${n}张一样吗？`),1);g.el.innerHTML=`<div class="flash" style="--h:200"><span class="nb"></span></div><button class="btn big opt sameb">${L('Same!','一样！')}</button>`;const sp=g.el.querySelector('.nb'),fl=g.el.querySelector('.flash');await g.sleep(1300);
  for(let i=0;i<N;i++){sp.innerHTML=pic(sq[i],'xxl pop');fx('tick');const b=await g.pick('.sameb',ms/1000,true,true),m=i>=n&&sq[i]==sq[i-n];const ok=!!b==m;if(!ok)bad++;if(b||m){fl.classList.add(ok?'fg':'fb');fx(ok?'star':'bad')}await g.sleep(b?520:160);fl.classList.remove('fg','fb');sp.innerHTML='';await g.sleep(160)}return bad<=1}},

{id:'rotate',ic:'spin',en:'Shape spin',zh:'图形旋转',a:5,b:100,p:['space','shichida'],r:{parietal:1,occipital:.6},rounds:5,theme:'blossom',
 how:['Turn the shape in your mind. Which one is the same, only rotated?','在心里转动图形。哪一个是旋转后的同一个？'],ben:['Mental rotation, used in maps, parking and puzzles.','心理旋转，看地图、停车、拼图都用得上。'],src:['Tangram-style shape play; mental rotation in research','类似七巧板的图形游戏；研究中的心理旋转'],
 async round(g){const n=R(3+g.d*.35,3,7),rot=c=>c.map(([x,y])=>[-y,x]),mir=c=>c.map(([x,y])=>[-x,y]),nor=c=>{const a=Math.min(...c.map(p=>p[0])),b=Math.min(...c.map(p=>p[1]));return c.map(([x,y])=>[x-a,y-b]).sort((p,q)=>p[0]-q[0]||p[1]-q[1])},key=c=>JSON.stringify(nor(c)),rs=c=>[c,rot(c),rot(rot(c)),rot(rot(rot(c)))],can=c=>rs(c).map(key).sort()[0];
  const mk=n=>{let c=[[0,0]];while(c.length<n){const[x,y]=one(c),[a,b]=one([[1,0],[-1,0],[0,1],[0,-1]]);if(!c.some(p=>p[0]==x+a&&p[1]==y+b))c.push([x+a,y+b])}return c};
  const hard=g.d>=4.5;let s,t=0;do s=mk(Math.max(n,hard?4:3));while((new Set(rs(s).map(key)).size<4||(hard&&can(s)==can(mir(s))))&&t++<500);const wr=[],ok=rs(s)[1+rnd(3)],k=R(2+g.d*.28,2,4);if(hard)wr.push(one(rs(mir(s))));t=0;while(wr.length<k-1&&t++<500){const c=one(rs(hard&&Math.random()<.5?mir(s):mk(s.length)));if(can(c)!=can(s)&&!wr.some(w=>key(w)==key(c)))wr.push(c)}
  const sv=(c,f)=>{c=nor(c);const w=Math.max(...c.map(p=>p[0]))+1,h=Math.max(...c.map(p=>p[1]))+1,m=Math.max(w,h,3);return`<svg viewBox="${(w-m)/2-.15} ${(h-m)/2-.15} ${m+.3} ${m+.3}">${c.map(([x,y])=>`<rect x="${x+.04}" y="${y+.04}" width=".92" height=".92" rx=".2" fill="${f}"/><rect x="${x+.16}" y="${y+.13}" width=".5" height=".17" rx=".08" fill="#fff" opacity=".45"/>`).join('')}</svg>`};
  const o=shuf([[ok,1],...wr.map(c=>[c,0])]);g.prompt(L('Which one is the same shape, turned?','哪一个是转过来的同一图形？'),1);return ask(g,`<div class="hero shp">${sv(s,'#7a5cff')}</div><div class="opts n${o.length} shps">${o.map(([c,v],i)=>btn(sv(c,'#ff5d55'),v?'ok':i,'pc')).join('')}</div>`,'ok',g.age<7?0:22)}},

{id:'steps',ic:'run',en:'Step squares',zh:'步伐方格',a:4,b:90,p:['space','reaction','memory'],r:{cerebellum:1,motor:1,frontal:.7,hippo:.5},rounds:5,theme:'sunset',body:1,
 how:['Watch Otto’s steps. Step them yourself, then tap the arrows in the same order.','看小獭的步伐。自己踏一遍，再按顺序点箭头。'],ben:['Remembering a pattern and stepping it, as in square-stepping classes for older adults.','记住步伐并踏出来，类似长者的方格踏步课。'],src:['Inspired by square-stepping exercise','灵感来自方格踏步运动'],
 async round(g){const n=R(1+g.d*.55,1,7),D=['U','L','R','D'],mvs={U:'stepB',D:'stepF',L:'stepR',R:'stepL'},opp={U:'D',D:'U',L:'R',R:'L'},ar={U:'M20 6 34 24H26V34H14V24H6Z',D:'M20 34 6 16H14V6H26V16H34Z',L:'M6 20 24 6V14H34V26H24V34Z',R:'M34 20 16 34V26H6V14H16V6Z'},seq=range(n).map(()=>({d:one(D),o:g.d>5&&Math.random()<.3})),big=(q)=>`<div class="arrow ${q.o?'op':''}"><svg viewBox="0 0 40 40"><path d="${ar[q.d]}"/></svg>${q.o?`<b>${L('Opposite!','相反！')}</b>`:''}</div>`,ms=clamp(1500-g.d*60,950,1500)*Math.sqrt(g.pace);
  g.prompt(g.d>5?L('Remember the steps. Red means opposite!','记住步伐，红色要反着走！'):L('Remember the steps','记住步伐'),1);await g.sleep(900);for(const q of seq){const e=q.o?opp[q.d]:q.d;g.el.innerHTML=big(q);coachCtl.move(mvs[e],ms/1000,{restart:1});pad(D.indexOf(e),.25);await g.sleep(ms)}coachCtl.move('idle');
  if(g.moving){g.el.innerHTML=`<div class="stepnow">${ui('steps','xl')}</div>`;g.prompt(L('Now step it yourself!','现在自己踏一遍！'),1);await g.sleep(n*1100*Math.sqrt(g.pace)+900)}
  g.prompt(L('Tap the steps in order','按顺序点步伐'),1);g.el.innerHTML=`<div class="dpad">${D.map(d=>`<button class="opt pad" data-v="${d}" style="grid-area:${d}" aria-label="${d}"><svg viewBox="0 0 40 40"><path d="${ar[d]}"/></svg></button>`).join('')}<span style="grid-area:C">${'●'.repeat(0)}</span></div>`;const c=g.el.querySelector('span');
  for(const [i,q] of seq.entries()){const e=q.o?opp[q.d]:q.d,b=await g.pick('.pad',14,true);if(!b||b.dataset.v!=e){b&&b.classList.add('wrong');mark(g,`.pad[data-v="${e}"]`,true);await g.sleep(700);return false}pad(D.indexOf(e),.2);b.classList.add('on');setTimeout(()=>b.classList.remove('on'),180);c.textContent=`${i+1}/${n}`}return true}}
];
const SHP=['<circle cx="20" cy="20" r="12"/>','<rect x="9" y="9" width="22" height="22" rx="3"/>','<path d="M20 7 34 32H6Z"/>','<path d="M20 5 24.6 15 35 16 27 23.500 29.500 34 20 28.500 10.500 34 13 23.500 5 16 15.400 15Z"/>','<path d="M20 6 34 20 20 34 6 20Z"/>','<path d="M20 34C4 22 8 8 20 15 32 8 36 22 20 34Z"/>','<path d="M15 6h10v9h9v10h-9v9H15v-9H6V15h9Z"/>','<path d="M27 8A13 13 0 1 0 27 32 10 10 0 1 1 27 8Z"/>','<path d="M12 8h16l8 12-8 12H12L4 20Z"/>'];
function dots(n){const p=[],r=n<8?7:n<16?5.4:n<26?4.4:3.7;let t=0,m=r*2.5;while(p.length<n){const x=r+3+Math.random()*(94-2*r),y=r+3+Math.random()*(94-2*r);if(p.every(q=>Math.hypot(q[0]-x,q[1]-y)>m))p.push([x,y]);if(++t%400==0)m*=.95}return`<svg viewBox="0 0 100 100">${p.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#e8332b"/>`).join('')}</svg>`}
// A flower mandala with n colour groups, drawn from the outside in. Tap any part of a group to colour the whole ring.
function mandala(c){const n=c.length,o=[],P=(k,r,w,h,col,g,off=0,st=1)=>{for(let i=off;i<k;i+=st)o.push(`<path data-g="${g}" fill="${col}" transform="rotate(${i*360/k})" d="M0 ${-r}C${w} ${-r-h*.35} ${w*.8} ${-r-h*.8} 0 ${-r-h}C${-w*.8} ${-r-h*.8} ${-w} ${-r-h*.35} 0 ${-r}Z"/>`)},C=(r,col,g)=>o.push(`<circle data-g="${g}" r="${r}" fill="${col}"/>`);
 // layers: 0 centre, 1 inner petals, 2 outer petals, 3 background disc, 4 ring, 5 inner alternate, 6 outer alternate, 7 rim
 if(n>7)C(98,c[7],7);if(n>3)C(90,c[3],3);const a6=n>6,a5=n>5;P(12,44,15,44,c[n>2?2:1],n>2?2:1,0,a6?2:1);if(a6)P(12,44,15,44,c[6],6,1,2);if(n>4)C(47,c[4],4);if(n>2||n==2&&0){P(8,15,11,28,c[1],1,0,a5?2:1);if(a5)P(8,15,11,28,c[5],5,1,2)}C(16,c[0],0);return`<svg viewBox="-100 -100 200 200" stroke="#12304a" stroke-width="1.8">${o.join('')}</svg>`}
