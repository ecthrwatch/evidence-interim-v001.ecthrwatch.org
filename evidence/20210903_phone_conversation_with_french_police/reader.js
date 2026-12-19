const player=document.querySelector('audio,video'), cues=[...document.querySelectorAll('section')];
function jump(t,play){if(Number.isFinite(t)&&t>=0&&t<1273){player.currentTime=t;if(play)player.play().catch(()=>{})}}
for(const el of cues)el.querySelector('button').onclick=()=>jump(+el.dataset.t,true);
let prev;
player.ontimeupdate=()=>{if(!cues.length)return;let now=cues.findLast(el=>+el.dataset.t<=player.currentTime);if(now!==prev){prev?.classList.remove('playing');now?.classList.add('playing');prev=now}};
let key=location.hash.slice(1);
if(/^t[0-9]+$/.test(key)&&cues.length){const dest=cues.findLast(el=>+el.dataset.t<=+key.slice(1)/1000);dest?.scrollIntoView()}if(/^t\d+$/.test(key))jump(+key.slice(1)/1000,false);
document.querySelectorAll('nav a').forEach(a=>a.addEventListener('click',()=>{if(player.currentTime>0)a.hash='t'+(a.getAttribute('href').startsWith('video')?Math.floor(player.currentTime*1000):Math.round(+cues.findLast(el=>+el.dataset.t<=player.currentTime)?.dataset.t*1000)||Math.floor(player.currentTime*1000))}));
