(() => {
  'use strict';
  const id = name => document.getElementById(name);
  const root = document.documentElement;
  const modes = Array.from(document.querySelectorAll('#theme button'));
  const key = 'ecthrwatch.appearance';
  function change(mode) {
    root.dataset.theme = ['light', 'dark'].includes(mode) ? mode : 'auto';
    modes.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.theme === root.dataset.theme)));
  }
  function restore() {
    try { change(localStorage.getItem(key)); } catch { change(root.dataset.theme); }
  }
  restore();
  id('theme').hidden = false;
  for (const btn of modes) btn.addEventListener('click', () => {
    change(btn.dataset.theme);
    try { localStorage.setItem(key, root.dataset.theme); } catch {}
  });
  window.addEventListener('storage', restore);
  window.addEventListener('pageshow', e => { if (e.persisted) restore(); });
  id('print').hidden = false;
  id('print').onclick = () => window.print();
  window.addEventListener('beforeprint', () => {
    for (const img of document.images) img.loading='eager';
  });
  const translations=document.querySelector('.languages');
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && translations.open) {
      translations.open=false;
      translations.querySelector('summary').focus();
    }
  });
  document.addEventListener('click', e=>{
    if (!translations.contains(e.target) || e.target.closest('a')) translations.open=false;
  });
  const toc=id('toc-toggle');
  const fold=open=>{
    toc.setAttribute('aria-expanded',String(open));
    id('manual-toc').classList.toggle('folded', !open);
  };
  fold(location.hash==='#table-of-contents'|| location.hash==='#manual-toc');
  toc.onclick=()=>fold(toc.getAttribute('aria-expanded')==='false');
  window.addEventListener('hashchange',()=>{
    if (['#table-of-contents','#manual-toc'].includes(location.hash)) fold(true);
  });
  const publicURL=document.querySelector('link[rel="canonical"]').href;
  document.addEventListener('click',e=>{
    if(e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.button) return;
    const a=e.target.closest('a');
    if (!a) return;
    if(a.hash==='#table-of-contents') fold(true);
    if (a.href.startsWith(publicURL+'#') && a.hash) {
      e.preventDefault();
      location.hash=a.hash;
    }
  });
  const form=id('jump'), field=id('para');
  form.hidden=false;
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const num = field.value.toLowerCase().trim().replace(/^¶\s*/, '');
    const dest = /^\d{1,4}b?$/.test(num) && id('p'+num);
    if (!dest) {
      id('jump-result').textContent='No such paragraph.';
      field.select();
      return;
    }
    id('jump-result').textContent = num==='88' ? 'Enter 88b for the second ¶88.' : '';
    location.hash=dest.id;
    dest.closest('p').scrollIntoView({block:'start'});
    dest.querySelector('a').focus({preventScroll:true});
  });
  const sections=Array.from(document.querySelectorAll('#guide ol a')).map(a=>[a,id(a.hash.slice(1))]);
  let current=null, busy=false;
  function highlight() {
    busy=false;
    let visible=null;
    for (const [a,s] of sections) {
      if(s.getBoundingClientRect().top <= Math.max(160,innerHeight*.44)) visible=a;
    }
    if(current===visible) return;
    if(current) current.removeAttribute('aria-current');
    current=visible;
    if(current) current.setAttribute('aria-current','location');
  }
  function queue() {
    if (!busy) { busy=true; requestAnimationFrame(highlight); }
  }
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue);
  window.addEventListener('load',queue);
  highlight();
  for (const ref of document.querySelectorAll('a[data-footnote-ref]')) {
    const note=id(ref.hash.slice(1));
    if(!note) continue;
    const show=()=>{
      const part=note.cloneNode(true);
      part.querySelectorAll('[id], [data-footnote-backref]').forEach(n=>{
        if(n.matches('[data-footnote-backref]')) n.remove();
        else n.removeAttribute('id');
      });
      id('refno').textContent=ref.textContent;
      id('notetext').replaceChildren(...part.childNodes);
      id('endnote').href=ref.hash;
      id('fn').hidden=false;
      document.querySelector('.margin').scrollTop=0;
    };
    ref.addEventListener('focus',show);
    ref.addEventListener('mouseenter',show);
  }
})();
