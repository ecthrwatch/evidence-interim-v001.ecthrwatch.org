// The publisher inlines this manifest for the static site.
'use strict';
const reportRoutes = {"en":{"slug":"mcdonalds-alleged-crimes-investigative-report/","section":"analyses-by-artificial-intelligence-confirming-mcdonalds-crimes/","versions":"versions/","report":"crime-report/","alias":"latest-fbi-report-mcdonalds"},"fr":{"slug":"rapport-enquete-sur-les-infractions-presumees-de-mcdonalds/","section":"analyses-par-intelligence-artificielle-confirmant-les-fraudes-de-mcdonalds/","versions":"versions/","report":"signalement-penal/","alias":"dernier-signalement-mcdonalds"},"zh-Hans":{"slug":"maidanglao-shexian-fanzui-diaocha-baogao/","section":"rengong-zhineng-fenxi-queren-maidanglao-fanzui/","versions":"banben/","report":"fanzui-jubao/","alias":"zuixin-maidanglao-fanzui-jubao"}};
const reportTitles = {"en":{"heading":"Crimes Allegedly Committed by McDonald’s Corporation and Its Suspected Accomplices","title":"Investigative Report on Crimes Allegedly Committed by McDonald’s Corporation and Its Suspected Accomplices"},"fr":{"heading":"Infractions imputées à McDonald’s Corporation et à ses complices présumés","title":"Rapport d’enquête sur les infractions imputées à McDonald’s Corporation et à ses complices présumés"},"zh-Hans":{"heading":"麦当劳公司（McDonald’s Corporation）及其疑似共犯涉嫌犯罪","title":"关于麦当劳公司（McDonald’s Corporation）及其疑似共犯涉嫌犯罪的调查报告"}};
const messages = {
  en: {
    group:'Share or cite this report', latest:'Latest report', fixed:'Fixed edition ', history:'Version history',
    copyLatest:'Copy latest link', copyFixed:'Copy link to {version}', manual:'Copy this address',
    note:'Paragraph links cite ', edition:'edition ', stop:'. ',
    copiedLatest:'Latest link copied', copiedFixed:'Edition link copied',
    warning:' Could not check for a newer edition. ', check:'Check the published index'
  },
  fr: {
    group:'Partager ou citer ce rapport', latest:'Dernière version', fixed:'Version ', history:'Historique des liens',
    copyLatest:'Copier le lien de la dernière version', copyFixed:'Copier le lien vers {version}', manual:'Copiez cette adresse',
    note:'Les liens des paragraphes renvoient à la ', edition:'version ', stop:'. ',
    copiedLatest:'Lien de la dernière version copié', copiedFixed:'Lien de cette version copié',
    warning:' Impossible de vérifier si une nouvelle version est disponible. ', check:'Consulter le sommaire des publications',
    previous:'Lien permanent'
  },
  'zh-Hans': {
    group:'分享或引用本报告', latest:'最新版', fixed:'版本 ', history:'链接历史',
    copyLatest:'复制最新版链接', copyFixed:'复制 {version} 版链接', manual:'请复制此网址',
    note:'段落链接指向', edition:'版本 ', stop:'。',
    copiedLatest:'已复制最新版链接', copiedFixed:'已复制此版本的链接',
    warning:'暂时无法确认是否有更新的版本。', check:'查看文档目录', previous:'永久链接'
  }
};

function reportEditionTools(language = 'en') {
  const base = 'https://evidence-interim-v001.ecthrwatch.org/';
  const route = reportRoutes[language], labels = messages[language];
  const current = base + route.slug;
  const catalogue = base + route.section;
  const history = 'https://permalink.ecthrwatch.org/' + route.alias + '/history';
  const script = base + 'assets/report-reader-v4.js';
  const english = language === 'en';
  const skin = english ? 'brief-02' : 'reading';
  const edition = (entry, v) => base + entry.section + entry.versions + v + '/';
  const asset = (v, ext) => edition(reportRoutes.en, v) + 'assets/' + skin + '.' + ext;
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
    const root = edition(route, version);
    return {version, snapshot, date, root, fixed:root + route.report};
  }
  // An index links to the current reader and names the approved source separately.
  // Also accept the previous index format during a cache refresh.
  function publication(index) {
    const m = metadata(index);
    check(index.startsWith('<!doctype html>\n<html lang="' + language + '">') &&
      index.includes('<link rel="canonical" href="' + catalogue + '">') &&
      (index.includes('<h2><a href="' + current + '" hreflang="' + language + '" data-edition="' + m.fixed + '">') ||
       index.includes('<h2><a href="' + m.fixed + '" hreflang="' + language + '">')), 'Published index for ' + language);
    return m;
  }
  function render(source, expected) {
    const {version, snapshot, date, fixed, root} = metadata(source);
    check(expected && expected.fixed === fixed && expected.snapshot === snapshot &&
      expected.date === date && source.startsWith('<!doctype html>\n<html lang="' + language + '">') &&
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
    // Only change the current reader's heading and title fields. A future edition
    // with a different report title keeps its own wording.
    const former = {
      en: 'Alleged Mass-Marketing Fraud in McDonald’s Promotions',
      fr: 'Soupçons de fraude à grande échelle dans les opérations promotionnelles de McDonald’s',
      'zh-Hans': '麦当劳促销活动涉嫌大规模欺诈'
    }[language];
    const h1 = source.match(/(<h1\b[^>]*>)([^<]+)<\/h1>/);
    const originalTitle = source.match(/<title>([^<]+)<\/title>/)[1];
    let title = originalTitle;
    if (h1 && h1[2] === former && h1.index < source.indexOf(start)) {
      const approved = reportTitles[language];
      title = approved.title;
      replace(h1[0], h1[1] + approved.heading + '</h1>');
      replace('<title>' + originalTitle + '</title>', '<title>' + title + ' · ' + version + ' · ECTHRwatch</title>');
      replace('<meta name="description" content="' + former + '">',
        '<meta name="description" content="' + approved.heading + '">');
    }
    // A newly frozen report can already use the current investigative title.
    if (h1 && h1[2] === reportTitles[language].heading &&
        originalTitle === reportTitles[language].title + ' · ' + version + ' · ECTHRwatch') {
      title = reportTitles[language].title;
    }
    const description = html.match(/<meta name="description" content="([^"]+)">/)[1];
    const attr = s => s.replace(/"/g, '&quot;');
    replace(canonical, '<link rel="canonical" href="' + current + '">\n' +
      '<meta property="og:url" content="' + current + '"><meta property="og:type" content="article">\n' +
      '<meta property="og:title" content="' + attr(title) + '"><meta property="og:description" content="' + attr(description) + '">\n' +
      '<meta name="twitter:card" content="summary"><meta name="twitter:title" content="' + attr(title) +
      '"><meta name="twitter:description" content="' + attr(description) + '">');
    // Switch languages between latest reports. The text and numbered citations stay fixed.
    for (const [tag, entry] of Object.entries(reportRoutes)) {
      // An English-only update still offers the last released translations.
      const prefix = '<link rel="alternate" hreflang="' + tag + '" href="';
      const from = source.split(prefix)[1]?.split('"')[0];
      const root = base + entry.section + entry.versions;
      const sibling = from?.slice(root.length).split('/')[0];
      check(/^v[0-9]{4,}(?:-[0-9]+)*$/.test(sibling) &&
        from === edition(entry, sibling) + entry.report &&
        (tag !== language || sibling === version), 'Fixed report language link');
      const to = base + entry.slug;
      replace('hreflang="' + tag + '" href="' + from + '"', 'hreflang="' + tag + '" href="' + to + '"');
      const attrs = ' hreflang="' + tag + '" lang="' + tag + '"';
      replace('href="' + from + '"' + attrs, 'href="' + to + '"' + attrs);
    }
    replace('<script src="' + asset(version, 'js') + '" defer></script>',
      '<link rel="preload" as="script" href="' + asset(version, 'js') + '">\n<script src="' + script + '" defer></script>');
    check(source.includes('href="' + asset(version, 'css') + '"'), 'Reader styles');
    const latestLink = '<a id="latest-link" href="' + current + '">' + labels.latest + ' ↗</a>';
    const editionLink = '<a id="edition-link" href="' + fixed + '">' + labels.fixed + version + ' ↗</a>';
    const historyLink = '<a href="' + history + '">' + labels.history + '</a>';
    if (english) {
      replace('href="' + root + '" class="brand"', 'href="' + catalogue + '" class="brand"');
      const related = source.match(/<p class="files">.*?<\/p>/)[0];
      replace(related, related.replace('class="files"', 'class="related-reading"').replace(' · ', '\n'));
      replace('<a href="' + fixed + '">Permanent link ↗</a>',
        latestLink + '\n' + editionLink + '\n<a href="' + history + '">' + labels.history + ' ↗</a>\n');
    } else {
      replace('class="brand" href="' + root + '"', 'class="brand" href="' + catalogue + '"');
      const back = source.match(/<a href="[^"]+" class="aux">/);
      if (back) replace(back[0], '<a href="' + catalogue + '" class="aux">');
      replace('<a href="' + fixed + '">' + labels.previous + '</a>', latestLink + ' · ' + editionLink);
    }
    const icon = '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg>';
    const share = '<div class="report-share" role="group" aria-label="' + labels.group + '">\n' +
      '<button type="button" data-copy="latest-link" hidden>' + icon + labels.copyLatest + '</button>\n' +
      '<button type="button" data-copy="edition-link" hidden>' + icon + labels.copyFixed.replace('{version}', version) + '</button>\n' +
      '<span role="status" id="copy-result"></span>' +
      '<label hidden id="manual-copy">' + labels.manual + '<input type="url" readonly spellcheck="false"></label>\n' +
      '</div>\n<p class="edition-note">' + labels.note + '<a href="' + fixed + '">' +
      labels.edition + version + '</a>' + labels.stop + historyLink + '</p>';
    if (english) {
      replace('</div>\n' + start, share + '\n</div>\n' + start);
    } else {
      const meta = '<div class="event-meta tl-detail">';
      check(source.includes('class="machine-notice pg-path"'), 'Translation notice');
      replace(meta, share + '\n' + meta);
    }
    replace('</head>', '<style>\n' +
      '.report-share [hidden]{display:none!important}.report-share button{max-width:100%;white-space:normal}.reportcols main{min-width:0}.reportcols .edition-note{margin-bottom:1.2rem}.reportcols{--navy:var(--ink);--ui:var(--sans);--soft:var(--note);--metal:var(--link);--green:var(--link)}\n' +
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
  return {language, labels, english, asset, catalogue, current, publication, render, metadata};
}

async function runReportReader(page) {
  'use strict';
  const labels = page.labels;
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
          result.textContent = button.dataset.copy === 'edition-link' ? labels.copiedFixed : labels.copiedLatest;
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

  // The static document is complete. Check the published index for this language in case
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
        doc.documentElement.lang !== page.language ||
        !doc.querySelector('article .event-content') ||
        (page.english ? (!doc.querySelector('#jump') || !doc.querySelector('#toc-toggle')) :
          (!doc.querySelector('.reportcols') || !doc.querySelector('#print'))) ||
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
    if (skin.href !== page.asset(next.version, 'css')) throw new Error('Reader style URL');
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
    link.textContent = labels.check;
    document.querySelector('.edition-note').append(labels.warning, link);
  }
  const reader = document.createElement('script');
  reader.src = page.asset(onScreen().version, 'js');
  document.head.append(reader);
}

if (typeof document !== 'undefined') {
  runReportReader(reportEditionTools(document.documentElement.lang));
} else if (typeof module !== 'undefined') {
  module.exports = reportEditionTools;
}
