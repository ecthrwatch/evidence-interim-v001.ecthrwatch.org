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
'use strict';
const el=k=>document.getElementById(k);
const pr=el('print');
pr.hidden=false;
pr.onclick=()=>window.print();
const copy=el('copy');
if(copy){
 copy.hidden=false;
 copy.onclick=async()=>{
 const txt=[el('brief').innerText,...Array.from(document.querySelectorAll('section.row:not(#review):not(#report) aside a')).map(a=>a.href)].join('\n');
 try {await navigator.clipboard.writeText(txt);el('feedback').innerText=copy.dataset.success;}
 catch { window.prompt(copy.innerText,txt); }
 };
}
const refs=document.querySelectorAll('article a[href^="#user-content-fn-"]');
if(el('fn')) for(const a of refs){
 const show=()=>{const n=el(decodeURIComponent(a.hash.slice(1)));if(n){el('fn').innerText=n.innerText;el('fn').hidden=false;}};
 a.addEventListener('focus',show);a.addEventListener('mouseenter',show);
}
const controls=Array.from(document.querySelectorAll('nav li a[href^="#"]'));
const parts=controls.map(a=>el(decodeURIComponent(a.hash.slice(1))));
function mark(){
 let n=0;
 parts.forEach((s,i)=>{if(s&&s.getBoundingClientRect().top<innerHeight*.3)n=i;});
 controls.forEach((a,i)=>a.classList.toggle('active',i===n));
}
window.addEventListener('scroll',mark,{passive:true});mark();
window.addEventListener('beforeprint',()=>{document.querySelectorAll('article img').forEach(i=>i.loading='eager');});
