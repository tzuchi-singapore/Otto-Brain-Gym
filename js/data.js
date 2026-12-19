// Everything the coach knows: languages, age levels, programmes, brain areas, exercises.
export const S={lang:'en'};
export const L=(en,zh)=>S.lang=='zh'?zh:en;
const curve=t=>a=>{for(let i=1;i<t.length;i++)if(a<=t[i][0]){const[x,y]=t[i-1],[u,v]=t[i];return y+(v-y)*(a-x)/(u-x)}return t[t.length-1][1]};
// Starting difficulty for memory, speed and reasoning by age (0 = first steps, about 9 = young adult).
// Shape follows life-span working-memory and speed studies; exact numbers are our own starting estimate and then adapt to the player.
export const ability=curve([[1,0],[2,.5],[3,1.1],[4,1.9],[5,2.7],[6,3.4],[7,4],[8,4.6],[10,5.6],[12,6.4],[15,7.5],[18,8.2],[27,9],[40,8.6],[50,8.1],[60,7.3],[70,6.3],[80,5.2],[90,4.2],[100,3.3]]);
// Number skills are learned at school and stay strong in later life, so they get their own curve.
export const numeracy=curve([[1,0],[2,.2],[3,.8],[4,1.4],[5,2.1],[6,3],[7,3.9],[8,4.8],[9,5.6],[10,6.3],[12,7.4],[15,8.4],[20,9],[60,8.9],[70,8.2],[80,7.2],[90,6],[100,5]]);
// How much longer than a young adult this age gets to look and answer.
export const pace=curve([[1,3.2],[3,2.9],[4,2.5],[5,2.2],[6,1.95],[8,1.6],[10,1.35],[12,1.2],[16,1.05],[25,1],[45,1.1],[60,1.3],[70,1.5],[80,1.8],[90,2.15],[100,2.5]]);
export const movePace=curve([[1,1.1],[6,.95],[12,.9],[40,1],[60,1.15],[70,1.3],[80,1.5],[100,1.85]]);

export const REG={
 frontal:{en:'Frontal lobe',zh:'额叶',jen:'planning, focus, holding things in mind',jzh:'计划、专注、工作记忆'},
 motor:{en:'Motor strip',zh:'运动皮层',jen:'starting and steering movement',jzh:'发动与控制动作'},
 parietal:{en:'Parietal lobe',zh:'顶叶',jen:'numbers, space and where things are',jzh:'数字、空间与方位'},
 temporal:{en:'Temporal lobe',zh:'颞叶',jen:'words, sounds and naming pictures',jzh:'语言、声音与看图命名'},
 occipital:{en:'Occipital lobe',zh:'枕叶',jen:'seeing shape, colour and motion',jzh:'辨认形状、颜色与移动'},
 cerebellum:{en:'Cerebellum',zh:'小脑',jen:'balance, rhythm and timing',jzh:'平衡、节奏与时机'},
 hippo:{en:'Hippocampus',zh:'海马体',jen:'making new memories',jzh:'形成新记忆'}
};
export const PROG=[
 {id:'shichida',ic:'lotus',c:'#ff7fae',en:'Shichida style',zh:'七田式风格',r:{occipital:1,temporal:.9,hippo:1,frontal:.5},
  sen:'Flash cards, story linking, mandala, dots',szh:'闪卡、联想记忆、曼陀罗、点卡',
  ben:'Practises quick picture recognition, vocabulary and remembering a chain of pictures by turning it into a silly story.',bzh:'练习快速识图、词汇，并把一串图片编成趣味故事来记住。'},
 {id:'heguru',ic:'eyes',c:'#7a5cff',en:'Heguru style',zh:'Heguru 风格',r:{occipital:1,parietal:.8,frontal:.8,hippo:.6},
  sen:'High-speed cards, eye training, peg memory, speed reading',szh:'高速闪卡、眼球追踪、挂钩记忆、速读',
  ben:'Practises fast visual intake, smooth eye tracking, snapshot memory and reading at speed.',bzh:'练习高速视觉输入、眼球追踪、瞬间记忆与快速阅读。'},
 {id:'memory',ic:'brain',c:'#ff5d55',en:'Memory',zh:'记忆力',r:{hippo:1,frontal:.9,temporal:.5},
  sen:'Pairs, music lights, what changed',szh:'配对、音乐灯、找变化',
  ben:'Practises holding and recalling names, places and sequences: the same kind of skill as a shopping list or a new face.',bzh:'练习记住并回想名称、位置和顺序，就像记购物清单或新面孔。'},
 {id:'reaction',ic:'bolt',c:'#ff9d2e',en:'Reaction & speed',zh:'反应与速度',r:{motor:1,frontal:.7,occipital:.8,cerebellum:.5},
  sen:'Go and stop, speed spotter',szh:'快与停、速度侦察',
  ben:'Practises seeing, deciding and moving quickly. Speed training with boosters has the strongest long-term evidence in adults 65+.',bzh:'练习快速看、判断和行动。针对65岁以上人士，速度训练加强化课的长期证据最强。'},
 {id:'focus',ic:'target',c:'#e0405e',en:'Focus & self-control',zh:'专注与自控',r:{frontal:1,parietal:.5},
  sen:'Colour trick, number trail, tracking',szh:'颜色陷阱、数字小径、追踪',
  ben:'Practises ignoring distractions, switching rules and stopping a wrong first impulse.',bzh:'练习排除干扰、转换规则，以及忍住第一个冲动。'},
 {id:'number',ic:'abacus',c:'#1f9be0',en:'Numbers & maths',zh:'数字与数学',r:{parietal:1,frontal:.7},
  sen:'Maths bubbles, dot cards',szh:'数学泡泡、点卡',
  ben:'Practises number sense and mental sums, from counting ducks to two-step problems.',bzh:'练习数感与心算，从数数到两步运算。'},
 {id:'words',ic:'words',c:'#22b573',en:'Words & reading',zh:'语言与阅读',r:{temporal:1,frontal:.5,occipital:.6},
  sen:'Find it, speed words, flash cards',szh:'找一找、速读、闪卡',
  ben:'Practises naming, listening, English and Chinese words, and reading for meaning.',bzh:'练习命名、聆听、中英词汇和理解性阅读。'},
 {id:'space',ic:'puzzle',c:'#12b3a8',en:'Space & steps',zh:'空间与步伐',r:{parietal:1,cerebellum:.9,motor:.8,occipital:.5},
  sen:'Shape spin, shadows, step squares',szh:'图形旋转、影子、步伐方格',
  ben:'Practises turning shapes in the mind, left and right, and stepping a pattern you remember.',bzh:'练习心中旋转图形、分辨左右，以及按记忆踏步。'}
];
// id, EN, ZH, min age, max age, kind (c = keep going while you answer, b = do a set, then answer), seconds a rep, cue EN, cue ZH, good for EN, ZH
const mv=(id,en,zh,a,b,k,d,ce,cz,ge,gz,o={})=>({id,en,zh,a,b,k,d,ce,cz,ge,gz,...o});
export const MOVES=[
 mv('march','March on the spot','原地踏步',2,90,'c',1.5,'Lift one knee, swing the opposite arm. Stand tall.','抬一边膝盖，摆动对侧手臂。身体挺直。','heart, hips, coordination','心肺、髋部、协调'),
 mv('sideStep','Side steps','左右侧步',4,85,'c',2,'Step wide, bring the feet together, step back.','向旁跨步，并脚，再跨回来。','hips and side balance','髋部与侧向平衡'),
 mv('dance','Dance sway','摇摆舞',2,100,'c',1.8,'Sway side to side and let the arms float.','左右摇摆，手臂自然舞动。','rhythm and joy','节奏与快乐'),
 mv('heelRaise','Heel raises','踮脚',6,90,'c',2.2,'Rise onto your toes slowly, lower slowly.','慢慢踮起脚尖，慢慢放下。','calves and ankles','小腿与脚踝',{sup:60}),
 mv('balance','One-leg balance','单脚平衡',5,85,'c',8,'Lift one foot, look straight ahead, then change.','抬起一只脚，目视前方，然后换边。','balance and steadiness','平衡与稳定',{sup:50}),
 mv('squat','Squats','深蹲',6,75,'b',2.6,'Sit back, chest up, heels down, knees over toes.','臀部向后坐，挺胸，脚跟不离地，膝盖对准脚尖。','thighs and glutes','大腿与臀部'),
 mv('sitStand','Sit to stand','坐站练习',50,100,'b',3.6,'Lean forward, push through your feet, sit down slowly.','身体前倾，双脚用力站起，再慢慢坐下。','leg strength for daily life','日常所需的腿力',{seat:1}),
 mv('lunge','Reverse lunges','后弓步',14,60,'b',4.2,'Step back, lower straight down, push back up.','向后跨步，垂直下蹲，再推回。','legs and control','腿部与控制'),
 mv('starJump','Star jumps','开合跳',5,50,'b',1.2,'Jump the feet wide as the arms go up. Land softly.','双脚跳开同时举手，轻轻落地。','heart and whole body','心肺与全身'),
 mv('stepJack','Step jacks','踏步开合',8,85,'b',2.4,'Tap one foot out as the arms go up. No jumping.','一脚向旁点地，双手举高，不用跳。','heart, gentle on joints','心肺，保护关节'),
 mv('kneeElbow','Knee to elbow','膝碰肘',7,75,'b',2,'Bring the opposite elbow towards the knee.','对侧手肘靠近膝盖。','tummy and cross-body control','腹部与交叉协调'),
 mv('punch','Air punches','空拳',5,90,'b',1.3,'Guard up, turn the body, one straight punch at a time.','双手护脸，转动身体，左右直拳。','shoulders and speed','肩膀与速度'),
 mv('armRaise','Arm raises','举臂',3,100,'b',2.4,'Open the arms wide and reach up. Breathe in.','手臂向两旁打开举高，吸气。','shoulders and posture','肩膀与姿势'),
 mv('clap','Big claps','大力拍手',2,100,'b',1.1,'Open wide, then clap in front.','双手张开，再到胸前拍手。','coordination and cheer','协调与欢乐'),
 mv('hop','Bunny hops','兔子跳',2,12,'b',1.1,'Paws up, bend the knees, hop and land softly.','举起小手，弯膝跳，轻轻落地。','bouncy legs','弹力双腿'),
 mv('sitMarch','Seated march','坐姿踏步',50,100,'c',1.8,'Sit tall near the front of the chair. Lift one knee at a time.','坐在椅子前端，挺直，轮流抬膝。','hips and circulation','髋部与循环',{seat:1}),
 mv('sitKick','Seated leg kicks','坐姿踢腿',50,100,'c',2.4,'Straighten one knee, hold a moment, lower slowly.','伸直一膝，停一停，慢慢放下。','thighs and knees','大腿与膝盖',{seat:1}),
 mv('sitPunch','Seated punches','坐姿出拳',50,100,'b',1.5,'Sit tall, feet flat, punch straight ahead.','坐直，双脚平放，向前出拳。','shoulders and core','肩膀与核心',{seat:1}),
 mv('sitArms','Seated arm raises','坐姿举臂',50,100,'b',2.6,'Open the arms and reach up as high as feels good.','手臂打开，举到舒适的高度。','shoulders and breathing','肩膀与呼吸',{seat:1})
];
export const movesFor=(age,seated)=>(age=Math.max(age,2),seated)?MOVES.filter(m=>m.seat&&m.id!='sitStand'):MOVES.filter(m=>age>=m.a&&age<=m.b&&!(m.seat&&age<75&&m.id!='sitStand'));

export const HATS=[['Headband','头带',0],['Cap','鸭舌帽',15],['Party hat','派对帽',40],['Headphones','耳机',80],['Flower crown','花环',140],['Scholar hat','学士帽',220],['Golden crown','金冠',320]];

// Off-screen play for a grown-up and a child of 1 to 3. The screen only prompts; the toy, the face and the voice do the work.
export const TOGETHER=[
 ['sun','Peekaboo','躲猫猫','Hide your face behind your hands. Wait. Then: boo!','用双手遮脸，等一等，然后：哇！','clap',['memory','focus','shichida']],
 ['apple','Name three real things','说出三样真东西','Hold up a real fruit, a spoon and a shoe. Say each name slowly and let your child touch it.','拿起真水果、汤匙和鞋子，慢慢说出名称，让孩子摸一摸。','idle',['words','shichida','heguru']],
 ['ball','Follow the ball','眼睛追球','Roll a ball slowly from side to side. Can your child follow it with their eyes and point?','把球慢慢左右滚动。孩子能用眼睛追着看并指出来吗？','sideStep',['heguru','focus','reaction','space']],
 ['drum','Copy my clap','学我拍手','Clap twice. Wait for your child to copy. Then clap three times.','拍两下，等孩子模仿，再拍三下。','clap',['reaction','memory','number']],
 ['teddy','Where is teddy?','小熊在哪里？','Hide a teddy under one of two cups or cloths. Ask: where is teddy?','把小熊藏在两块布的其中一块下面，问：小熊在哪里？','think',['memory','space','heguru']],
 ['cookie','One for you, one for me','一个给你，一个给我','Share out snacks or blocks, counting aloud: one, two, three.','一边分点心或积木，一边数：一、二、三。','armRaise',['number','words','shichida']],
 ['rabbit','Hop like a bunny','学兔子跳','Hold hands and bounce together. Then stomp like an elephant.','牵着手一起跳，再学大象踏步。','hop',['space','reaction']],
 ['book','Book cuddle','抱抱读书','Read one page. Point to a picture and wait for a sound or a word.','读一页书，指着图画，等孩子发声或说话。','idle',['words','shichida','focus']],
 ['tree','Big and small','大与小','Find something big and something small at home. Reach up tall, then curl up tiny.','在家里找一样大的和一样小的。伸高高，再缩成小小的。','squat',['space','words','heguru']],
 ['bell','Freeze dance','音乐冻结舞','Dance together. When you say stop, everybody freezes!','一起跳舞。你说停，大家就不动！','dance',['focus','reaction']]
];
