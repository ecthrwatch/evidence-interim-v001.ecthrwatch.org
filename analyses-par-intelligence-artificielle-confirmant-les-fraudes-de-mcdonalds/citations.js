/* Document tools. Reading the argument and following the citations require no script. */
(() => {
  'use strict';
  const root = document.body, m = root.dataset;
  const by = document.querySelector('meta[name="author"]').content;
  const title = document.querySelector('h1').textContent.trim();
  const build = document.querySelector('time').dateTime;
  const language = m.lang;
  const area = document.getElementById('document');
  const rows = Array.from(area.querySelectorAll('.para'));
  const status = document.getElementById('status');
  const manual = document.getElementById('manual');
  const select = (list, callback) => Array.prototype.map.call(list, callback);
  const hideStatus = () => { status.textContent = ''; };
  let timer;
  function ref(locator, id) {
    return [by + ', “' + title + '”', [m.code, language, m.release, locator, build].filter(Boolean).join(' · '),
      m.url + (id ? '#' + id : ''), 'Git · ' + m.source].join('\n');
  }
  function rangeLabel(first, last) {
    return first===last ? '¶' + first.dataset.n : '¶¶' + first.dataset.n + '–' + last.dataset.n;
  }
  function clean(node) {
    return node.innerText.replace(/\n{3,}/g, '\n\n').trim();
  }
  function quote(node, numbered) {
    const txt = clean(node.querySelector('.words'));
    return (numbered ? '(' + node.dataset.n + ') ' : '') + txt;
  }
  function section(button) {
    const heading = button.closest('.chapter');
    const id = heading.dataset.section;
    const lines = [], chosen = [];
    let active = false;
    const parts = area.querySelectorAll('.chapter, .para, .study, .sources li, figure, table, .next a, .blind a');
    for (const piece of parts) {
      if (piece.classList.contains('chapter')) {
        if (active) break;
        if (piece===heading) active=true;
        continue;
      }
      if (!active) continue;
      if (heading.closest('.record') && !heading.closest('.record').contains(piece)) break;
      if (piece.classList.contains('para')) {
        chosen.push(piece); lines.push(quote(piece,true));
      } else {
        const paths = select(piece.querySelectorAll('a'), el => el.getAttribute('href'));
        if (piece.matches('a')) paths.push(piece.getAttribute('href'));
        const urls = paths.map(h => new URL(h,m.url).href);
        lines.push([clean(piece),...urls].filter(Boolean).join('\n'));
      }
    }
    const locator = chosen.length ? rangeLabel(chosen[0],chosen[chosen.length-1]) : '';
    return [clean(heading.querySelector('h2 a')),...lines,ref(locator,id)].join('\n\n');
  }
  async function send(data,label) {
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) throw Error();
      await navigator.clipboard.writeText(data);
      clearTimeout(timer);
      status.textContent=m.ok + ' · ' + label;
      timer=setTimeout(hideStatus,2300);
    } catch {
      manual.value=data;
      document.getElementById('fallback').showModal();
      manual.focus();
      manual.select();
    }
  }
  root.addEventListener('click', event => {
    const btn=event.target.closest('button[data-action]');
    if (!btn) return;
    const row=btn.closest('.para');
    const location=row ? '¶'+row.dataset.n : '';
    const kind=btn.dataset.action;
    let output;
    switch (kind) {
      case 'url': output=row.querySelector('.ref').href;break;
      case 'cite': output=quote(row,false)+'\n\n'+ref(location,row.id);break;
      case 'section': output=section(btn);break;
      case 'page': output=m.url;break;
      case 'prompt': output=document.getElementById('prompt').content.textContent;break;
      default: return;
    }
    send(output,[m.release,location].filter(Boolean).join(' · '));
  });
  document.addEventListener('copy', event => {
    if (!document.getElementById('attach').checked || !event.clipboardData || event.defaultPrevented) return;
    const sel=window.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) return;
    const range=sel.getRangeAt(0);
    if (!area.contains(range.commonAncestorContainer)) return;
    const hits=rows.filter(n=>range.intersectsNode(n.querySelector('.words')));
    if (!hits.length) return;
    const first=hits[0],last=hits[hits.length-1];
    const txt=sel.toString().trim();
    if (!txt) return;
    event.clipboardData.setData('text/plain',txt+'\n\n'+ref(rangeLabel(first,last),first.id));
    event.preventDefault();
  });
  // When changing language, keep the corresponding paragraph, if one is selected.
  const update = () => {
    const hash=location.hash;
    for (const a of document.querySelectorAll('.mast [hreflang]')) {
      a.hash = /^#(pR?\d+|s\d+|proof|test|a\d+(-\d+)*|register|us-2011)$/.test(hash) ? hash : '';
    }
  };
  addEventListener('hashchange',update);
  update();
  document.documentElement.classList.add('tools');
})();
