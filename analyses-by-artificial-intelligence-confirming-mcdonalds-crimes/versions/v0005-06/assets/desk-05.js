// All review tools work from local files. No tracking, uploads or network fetches.
(() => {
  const filters = document.querySelector('.filter05');
  if (filters) {
    const refresh = value => {
      for(const b of filters.querySelectorAll('button')) b.setAttribute('aria-pressed',String(b.value===value));
      for(const row of document.querySelectorAll('[data-kind]')) row.hidden=!!value && row.dataset.kind!==value;
    };
    filters.addEventListener('click',e=>{ if (e.target.matches('button')) refresh(e.target.value); });
    filters.hidden=false;
    refresh('');
    function reveal() {
      if (location.hash) {
        const el=document.getElementById(location.hash.slice(1));
        if (el && el.closest('[data-kind]')) {refresh('');el.scrollIntoView();}
      }
    }
    window.addEventListener('hashchange',reveal);
    reveal();
    let prev;
    window.addEventListener('beforeprint',()=>{prev=prev??filters.querySelector('[aria-pressed=true]').value;refresh('');});
    window.addEventListener('afterprint',()=>{refresh(prev||'');prev=undefined;});
  }
  const media=document.querySelector('#film');
  if(media) {
    const strip=document.querySelector('.cue05');
    const cues=strip.querySelectorAll('button');
    strip.hidden=false;
    const frame=document.getElementById('selected-frame');
    let target=null;
    for(const b of cues) b.addEventListener('click',()=>{
      for(const q of cues) q.setAttribute('aria-pressed',String(q===b));
      if (b.dataset.still) {
        media.pause();
        target=Number(b.value);
        frame.src=b.dataset.still;
        frame.alt=b.textContent;
        media.hidden=true;
        frame.hidden=false;
      } else {
        frame.hidden=true;
        media.hidden=false;
        if (target!==null && media.readyState && media.seekable.length) {
          media.currentTime=target;
        }
        target=null;
      }
      media.parentElement.scrollIntoView({block:'nearest'});
    });
  }
  const copy=document.querySelector('.copy05');
  if(copy) {
    copy.hidden=false;
    copy.addEventListener('click',async()=>{
      const prompt=document.querySelector('#question');
      const status=document.querySelector('#feedback');
      try {await navigator.clipboard.writeText(prompt.textContent);status.textContent='Question copied.';}
      catch {
        const sel=window.getSelection(), r=document.createRange();
        r.selectNodeContents(prompt);sel.removeAllRanges();sel.addRange(r);
        status.textContent='Question selected. Press ⌘C or Ctrl+C to copy.';
      }
    });
  }
})();
