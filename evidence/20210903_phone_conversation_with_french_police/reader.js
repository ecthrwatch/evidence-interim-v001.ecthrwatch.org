const player=document.querySelector('audio,video'), cues=[...document.querySelectorAll('section')];
function jump(t,play){if(Number.isFinite(t)&&t>=0&&t<1273){player.currentTime=t;if(play)player.play().catch(()=>{})}}
for(const el of cues)el.querySelector('button').onclick=()=>jump(+el.dataset.t,true);
let prev;
player.ontimeupdate=()=>{if(!cues.length)return;let now=cues.findLast(el=>+el.dataset.t<=player.currentTime);if(now!==prev){prev?.classList.remove('playing');now?.classList.add('playing');prev=now}};
let key=location.hash.slice(1);
if(/^t[0-9]+$/.test(key)&&cues.length){const dest=cues.findLast(el=>+el.dataset.t<=+key.slice(1)/1000);dest?.scrollIntoView()}if(/^t\d+$/.test(key))jump(+key.slice(1)/1000,false);
document.querySelectorAll('nav a').forEach(a=>a.addEventListener('click',()=>{if(player.currentTime>0)a.hash='t'+(a.getAttribute('href').startsWith('video')?Math.floor(player.currentTime*1000):Math.round(+cues.findLast(el=>+el.dataset.t<=player.currentTime)?.dataset.t*1000)||Math.floor(player.currentTime*1000))}));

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
