const media=document.querySelector('audio,video');
const blocks=[...document.querySelectorAll('section[data-at]')];
let previous;
function mark(){
 const item=blocks.findLast(b=>Number(b.dataset.at)<=media.currentTime);
 if(item!==previous){previous?.classList.remove('playing');item?.classList.add('playing');previous=item}
}
function seek(t,play){
 if(!Number.isFinite(t)||t<0)return;
 const move=()=>{media.currentTime=Math.min(t,media.duration);mark();if(play) media.play().catch(()=>{})};
 if(media.readyState)move();else{media.addEventListener('loadedmetadata',move,{once:true});media.load()}
}
function jump(){
 const match=location.hash.match(/^#t(\d+(?:\.\d+)?)$/);
 if(!match)return;
 const t=Number(match[1]);seek(t,false);
 (blocks.findLast(b=>Number(b.dataset.at)<=t)||media).scrollIntoView({block:'start'});
}
if(media){
 blocks.forEach(b=>b.querySelector('button').onclick=()=>seek(Number(b.dataset.at),true));
 media.addEventListener('timeupdate',mark);
 document.querySelectorAll('a[data-keep]').forEach(a=>a.addEventListener('click',()=>{if(media.currentTime>0)a.hash='t'+media.currentTime.toFixed(2)}));
 window.addEventListener('hashchange',jump);jump();
}
