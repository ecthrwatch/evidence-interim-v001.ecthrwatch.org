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

/* The same local preference follows the reader between the guide, report and recording players. */
;(() => {
  const root = document.documentElement;
  const names = {
    en: ['Appearance','Light','Dark','Auto'],
    fr: ['Apparence','Clair','Sombre','Auto'],
    zh: ['外观','浅色','深色','自动'],
    de: ['Darstellung','Hell','Dunkel','Auto'],
    es: ['Apariencia','Claro','Oscuro','Auto'],
    it: ['Aspetto','Chiaro','Scuro','Auto']
  };
  const terms = names[root.lang.split('-')[0]] || names.en;
  const host = document.querySelector('.toolbar, .mast');
  if (!host) return;
  const group = document.createElement('div');
  group.className = 'color-picker';
  group.setAttribute('role','group');
  group.setAttribute('aria-label',terms[0]);
  const modes = ['light','dark','auto'];
  const key = 'ecthrwatch.appearance';
  function setMode(option) {
    const mode = modes.includes(option) ? option : 'auto';
    root.dataset.theme = mode;
    for (const button of group.children) {
      button.setAttribute('aria-pressed',String(button.dataset.mode === mode));
    }
  }
  for (const [i, mode] of modes.entries()) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.mode = mode;
    button.textContent = terms[i+1];
    button.addEventListener('click', () => {
      setMode(mode);
      try { localStorage.setItem(key,mode); } catch {}
    });
    group.append(button);
  }
  const restore = () => {
    try { setMode(localStorage.getItem(key)); } catch { setMode(root.dataset.theme); }
  };
  restore();
  host.insertBefore(group,host.querySelector('#print'));
  window.addEventListener('storage', e => {if (!e.key || e.key === key) restore();});
  window.addEventListener('pageshow', e => {if (e.persisted) restore();});
})();
