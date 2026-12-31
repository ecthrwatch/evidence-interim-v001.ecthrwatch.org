function reportEditionTools() {
  'use strict';
  const base = 'https://evidence-interim-v001.ecthrwatch.org/';
  const current = base + 'mcdonalds-alleged-crimes-investigative-report/';
  const catalogue = base + 'analyses-by-artificial-intelligence-confirming-mcdonalds-crimes/';
  const history = 'https://permalink.ecthrwatch.org/latest-fbi-report-mcdonalds/history';
  const script = current + 'reader-v1.js';
  const check = (ok, why) => { if (!ok) throw new Error(why); };
  function metadata(html) {
    const one = key => {
      const matches = [...html.matchAll(new RegExp('<meta name="' + key + '" content="([^"]+)">', 'g'))];
      check(matches.length === 1, key);
      return matches[0][1];
    };
    const version = one('version'), snapshot = one('source-commit'), date = one('date');
    check(/^v[0-9]{4,}(?:-[0-9]+)*$/.test(version) && /^[a-f0-9]{40}$/.test(snapshot)
      && Number.isFinite(Date.parse(date)), 'Edition metadata');
    const root = catalogue + 'versions/' + version + '/';
    return {version, snapshot, date, root, fixed:root + 'crime-report/'};
  }
  function publication(index) {
    const m = metadata(index);
    check(index.includes('<link rel="canonical" href="' + catalogue + '">') &&
      index.includes('<h2><a href="' + m.fixed + '" hreflang="en">'), 'English index');
    return m;
  }
  function render(source, expected) {
    const {version, snapshot, date, fixed, root} = metadata(source);
    check(expected && expected.fixed === fixed && expected.snapshot === snapshot &&
      expected.date === date && source.startsWith('<!doctype html>\n<html lang="en">') &&
      source.endsWith('</body></html>\n'), 'Edition does not match the published index');
    const cites = [...source.matchAll(/id="(p[0-9]+[a-z]?)" class="cite"><a href="([^"]+)" class="stamp"/g)];
    check(cites.length > 0 && new Set(cites.map(m => m[1])).size === cites.length &&
      cites.length === source.split('class="stamp"').length - 1 &&
      cites.every(m => m[2] === fixed + '#' + m[1]), 'Fixed paragraph citations');
    const start = '<div class="event-content prose tl-detail">';
    const article = html => html.split(start)[1].split('</article>')[0];
    let html = source;
    function replace(before, after) {
      check(html.includes(before) && html.indexOf(before) === html.lastIndexOf(before), 'Unexpected template: ' + before.slice(0,50));
      html = html.replace(before, () => after);
    }
    const canonical = '<link rel="canonical" href="' + fixed + '">';
    const title = source.match(/<title>([^<]+)<\/title>/)[1];
    const description = source.match(/<meta name="description" content="([^"]+)">/)[1];
    const attr = s => s.replace(/"/g, '&quot;');
    replace(canonical, '<link rel="canonical" href="' + current + '">\n' +
      '<meta property="og:url" content="' + current + '"><meta property="og:type" content="article">\n' +
      '<meta property="og:title" content="' + attr(title) + '"><meta property="og:description" content="' + attr(description) + '">\n' +
      '<meta name="twitter:card" content="summary"><meta name="twitter:title" content="' + attr(title) +
      '"><meta name="twitter:description" content="' + attr(description) + '">');
    replace('hreflang="en" href="' + fixed + '"', 'hreflang="en" href="' + current + '"');
    replace('href="' + fixed + '" hreflang="en" lang="en"', 'href="' + current + '" hreflang="en" lang="en"');
    replace('href="' + root + '" class="brand"', 'href="' + catalogue + '" class="brand"');
    replace('<script src="' + root + 'assets/brief-02.js" defer></script>',
      '<link rel="preload" as="script" href="' + root + 'assets/brief-02.js">\n<script src="' + script + '" defer></script>');
    check(source.includes('href="' + root + 'assets/brief-02.css"'), 'Reader styles');
    const related = source.match(/<p class="files">.*?<\/p>/)[0];
    replace(related, related.replace('class="files"', 'class="related-reading"').replace(' · ', '\n'));
    replace('<a href="' + fixed + '">Permanent link ↗</a>',
      '<a id="latest-link" href="' + current + '">Latest report ↗</a>\n' +
      '<a id="edition-link" href="' + fixed + '">Fixed edition ' + version + ' ↗</a>\n' +
      '<a href="' + history + '">Version history ↗</a>\n');
    const icon = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg>';
    const share = '<div class="report-share" role="group" aria-label="Share or cite this report">\n' +
      '<button type="button" data-copy="latest-link" hidden>' + icon + 'Copy latest link</button>\n' +
      '<button type="button" data-copy="edition-link" hidden>' + icon + 'Copy link to ' + version + '</button>\n' +
      '<span role="status" id="copy-result"></span>' +
      '<label hidden id="manual-copy">Copy this address<input type="url" readonly spellcheck="false"></label>\n' +
      '<noscript><a href="' + current + '">Latest report</a> · <a href="' + fixed + '">Edition ' + version + '</a></noscript>\n' +
      '</div>\n<p class="edition-note">Paragraph links cite <a href="' + fixed + '">edition ' + version + '</a>. <a href="' + history + '">Version history</a></p>';
    replace('</div>\n' + start, share + '\n</div>\n' + start);
    replace('</head>', '<style>\n' +
      '#guide .related-reading{margin:1rem 0;border-top:1px solid var(--rule);padding-top:.55rem}#guide .related-reading a{display:block;color:var(--link)}.margin .files{flex-direction:column;align-items:flex-start}\n' +
      '.report-share{display:flex;align-items:center;flex-wrap:wrap;gap:.55rem .75rem;margin-top:1.2rem;font:500 .9rem/1.4 var(--ui)}\n' +
      '.report-share button{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;border:1px solid var(--navy);border-radius:.3rem;color:var(--navy);min-height:2.7rem;padding:.6rem .9rem}\n' +
      '.report-share button:first-child{background:var(--navy);color:var(--paper)}.report-share button:hover{box-shadow:0 0 0 2px var(--metal)}\n' +
      '#copy-result{color:var(--green)}#copy-result:empty{display:none}#manual-copy{width:100%}#manual-copy input{display:block;width:100%;margin-top:.4rem;padding:.5rem;border:1px solid var(--rule)}\n' +
      '.edition-note{margin:.65rem 0 0;color:var(--soft);font:.87rem/1.5 var(--ui)}.edition-note a+a{margin-left:.45em}\n' +
      '@media(max-width:32rem){.report-share button{width:100%;min-height:2.8rem}}@media print{.report-share,.edition-note{display:none}}\n' +
      '</style></head>');
    check(article(html) === article(source), 'Report text changed');
    return html;
  }
  return {catalogue, current, publication, render, metadata};
}

async function runReportReader(page) {
  'use strict';
  const byId = name => document.getElementById(name);
  const meta = name => document.querySelector('meta[name="' + name + '"]').content;
  const onScreen = () => ({
    version: meta('version'),
    date: meta('date'),
    fixed: byId('edition-link').href
  });
  const read = async (url, ms) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ms);
    try {
      const res = await fetch(url, {cache:'no-cache', redirect:'error', mode:'same-origin',
        credentials:'omit', signal:controller.signal});
      if (!res.ok || res.url !== url || !res.headers.get('content-type')?.startsWith('text/html')) {
        throw new Error('Publication unavailable');
      }
      return await res.text();
    } finally { clearTimeout(timer); }
  };

  function enableCopy() {
    let revision = 0;
    const manual = byId('manual-copy'), field = manual.querySelector('input');
    const result = byId('copy-result');
    for (const button of document.querySelectorAll('.report-share button[data-copy]')) {
      button.hidden = false;
      button.addEventListener('click', async () => {
        const turn = ++revision;
        const link = byId(button.dataset.copy).href;
        manual.hidden = true;
        result.textContent = '';
        try {
          await navigator.clipboard.writeText(link);
          if (turn !== revision) return;
          result.textContent = button.dataset.copy === 'edition-link' ? 'Edition link copied' : 'Latest link copied';
          setTimeout(() => { if (turn === revision) result.textContent = ''; }, 3500);
        } catch {
          if (turn !== revision) return;
          field.value = link;
          manual.hidden = false;
          field.focus();
          field.select();
        }
      });
    }
  }

  // The static document is complete. Check the published English index in case
  // another release became current after this copy was generated or cached.
  async function refresh() {
    const before = onScreen();
    const next = page.publication(await read(page.catalogue, 3000));
    if (next.fixed === before.fixed) return;
    if (Date.parse(next.date) <= Date.parse(before.date)) return;
    const raw = await read(next.fixed, 12000);
    const source = page.render(raw, next);
    const doc = new DOMParser().parseFromString(source, 'text/html');
    if (doc.querySelector('parsererror,base,iframe,object,embed,meta[http-equiv]') ||
        !doc.querySelector('#document article .event-content') ||
        !doc.querySelector('#jump') || !doc.querySelector('#toc-toggle') ||
        doc.getElementById('edition-link')?.getAttribute('href') !== next.fixed ||
        doc.getElementById('latest-link')?.getAttribute('href') !== page.current) {
      throw new Error('Unexpected edition layout');
    }
    doc.querySelectorAll('script').forEach(item => item.remove());
    if (!byId('manual-copy').hidden) return;
    const css = doc.querySelector('link[rel="stylesheet"]');
    const skin = document.createElement('link');
    skin.rel = 'stylesheet';
    skin.media = 'print';
    skin.href = css.getAttribute('href');
    if (skin.href !== next.root + 'assets/brief-02.css') throw new Error('Reader style URL');
    await new Promise((resolve, reject) => {
      const timer = setTimeout(reject, 5000);
      skin.onload = () => { clearTimeout(timer); resolve(); };
      skin.onerror = () => { clearTimeout(timer); reject(); };
      document.head.append(skin);
    }).finally(() => skin.remove());
    document.head.replaceChildren(...doc.head.childNodes);
    document.body.replaceChildren(...doc.body.childNodes);
    enableCopy();
    if (location.hash) {
      try { byId(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView(); } catch {}
    }
  }

  enableCopy();
  // A normal click stays in this reader. Copying a paragraph link always cites its edition.
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey ||
        event.shiftKey || event.altKey) return;
    const a = event.target.closest('a');
    if (a && a.hash && a.href.startsWith(byId('edition-link').href + '#') &&
        byId(a.hash.slice(1))) {
      event.preventDefault();
      location.hash = a.hash;
    }
  });
  try { await refresh(); }
  catch {
    const link = document.createElement('a');
    link.href = page.catalogue;
    link.textContent = 'Check the published index';
    document.querySelector('.edition-note').append(' Could not check for a newer edition. ', link);
  }
  const reader = document.createElement('script');
  reader.src = new URL('../assets/brief-02.js', byId('edition-link').href).href;
  document.head.append(reader);
}

if (typeof document !== 'undefined') {
  runReportReader(reportEditionTools());
} else if (typeof module !== 'undefined') {
  module.exports = reportEditionTools();
}
