// All sound is made live in the browser: music, light tones, effects and the coach's voice.
import {S} from './data.js';
let A,out,mus,timer,next=0,st=0;export const snd={music:true,fx:true,voice:true,bpm:112};
export function unlock(){if(!A){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;A=new C();out=A.createGain();out.gain.value=.8;const c=A.createDynamicsCompressor();out.connect(c);c.connect(A.destination);mus=A.createGain();mus.gain.value=.22;mus.connect(out)}if(A.state!='running')A.resume().catch(()=>{})}
const hz=n=>440*2**((n-69)/12);
function tone(f,t,d,type='sine',v=.3,to=out,glide){const o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(glide)o.frequency.exponentialRampToValueAtTime(glide,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(to);o.start(t);o.stop(t+d+.03)}
let nb;function noise(t,d,v,f=6000,to=out){if(!nb){nb=A.createBuffer(1,A.sampleRate*.4,A.sampleRate);const x=nb.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1}const s=A.createBufferSource(),g=A.createGain(),h=A.createBiquadFilter();h.type='highpass';h.frequency.value=f;s.buffer=nb;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(h);h.connect(g);g.connect(to);s.start(t);s.stop(t+d)}
// each light pad has its own note AND its own instrument
const PN=[60,64,67,72,62,69,74,76,79],PT=['triangle','sine','square','triangle','sawtooth','sine','triangle','square','sine'];
export function pad(i,d=.42){if(!A||!snd.fx)return;const t=A.currentTime,f=hz(PN[i%9]);tone(f,t,d,PT[i%9],PT[i%9]=='square'||PT[i%9]=='sawtooth'?.1:.3);tone(f*2,t,d*.6,'sine',.1)}
export function fx(k){if(!A||!snd.fx)return;const t=A.currentTime,n=(m,i,d=.16,ty='triangle',v=.24)=>tone(hz(m),t+i,d,ty,v);
  ({tap(){n(84,0,.06,'sine',.14)},flip(){noise(t,.07,.14,2500)},good(){n(76,0);n(81,.08);n(88,.16,.3)},bad(){tone(220,t,.28,'triangle',.22,out,130)},rep(){n(67,0,.1,'sine',.2);noise(t,.04,.08)},go(){n(72,0);n(79,.12,.34)},tick(){n(91,0,.04,'sine',.1)},
    win(){[72,76,79,84,88,91].forEach((m,i)=>n(m,i*.09,.4))},star(){n(88,0,.3,'sine',.2);n(95,.07,.4,'sine',.16)}})[k]?.()}
const CH=[[60,64,67],[57,60,64],[65,69,72],[67,71,74]],ME=[0,-1,1,2,-1,1,0,-1,2,-1,1,0,2,1,-1,0];
function sched(){if(!A||!snd.music)return;const q=60/snd.bpm/2;if(next<A.currentTime)next=A.currentTime+.05;while(next<A.currentTime+.25){const b=st%64,c=CH[b>>4],i=st%16,m=ME[(i+(st>>5&1)*5)%16];
  if(i%4==0)tone(150,next,.16,'sine',.75,mus,45);if(i%4==2)noise(next,.05,.22,7000,mus);if(i%8==4)noise(next,.12,.28,1800,mus);
  if(i%8==0||i%8==3||i%8==6)tone(hz(c[0]-24),next,.24,'triangle',.5,mus);if(m>=0&&(st>>6)%4!=3)tone(hz(c[m]+12),next,.22,'triangle',.34,mus);if(i%8==0)c.forEach(x=>tone(hz(x),next,q*7,'sine',.11,mus));st++;next+=q}}
export function music(on,bpm){if(bpm)snd.bpm=bpm;clearInterval(timer);if(on){timer=setInterval(sched,90)}}
let vs=[];const lv=()=>{try{vs=speechSynthesis.getVoices()}catch(e){}};if('speechSynthesis'in window){lv();speechSynthesis.onvoiceschanged=lv}
export function say(t,force,rate=.95){if(!('speechSynthesis'in window)||(!snd.voice&&!force)||!t)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t),z=S.lang=='zh';u.lang=z?'zh-CN':'en-GB';const v=vs.find(v=>v.lang.replace('_','-')==u.lang)||vs.find(v=>v.lang.startsWith(z?'zh':'en'));if(v)u.voice=v;u.rate=rate;u.pitch=1.1;speechSynthesis.speak(u)}catch(e){}}
export const hush=()=>{try{speechSynthesis.cancel()}catch(e){}};
