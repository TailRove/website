import { summarize, measurementsText } from './measurements.mjs';
import { guides, platforms, compare } from './guides.mjs';
import { article, artwork as coverArt, journalIndex } from './journal.mjs';
import { comparisons, comparisonRows, comparisonTable, comparisonLinks } from './comparisons.mjs';
import { posts, features } from './blog.mjs';
import { locales, practice, pairing } from './setup.mjs';

export function buildEditorial({ home, escape, output, version, catalog, read, mkdir }) {
  const records = [];
  const publisher = {
    '@type': 'Organization',
    '@id': home + '/#project',
    name: 'TailRove',
    url: home + '/',
    logo: home + '/assets/icon.png',
  };
  const render = (text) =>
    escape(text).replace(/\[([^\]]+)\]\(((?:https:\/\/|\/)[^\s)]+)\)/g, '<a href="$2">$1</a>');
  const langPath = (lang) => (lang === 'en' ? '/setup/' : '/' + lang.toLowerCase() + '/setup/');
  const alternatives = [...locales.map(([lang]) => lang), 'x-default']
    .map(
      (lang) =>
        `<link rel="alternate" hreflang="${lang}" href="${home + langPath(lang === 'x-default' ? 'en' : lang)}">`
    )
    .join('\n  ');
  const link = (path, text) => `<a href="${path}">${escape(text)}</a>`;
  const dateLabel = (date) =>
    new Date(date + 'T00:00Z').toLocaleDateString('en-US', { dateStyle: 'long', timeZone: 'UTC' });
  const feed = '/blog/feed.xml';
  function add({
    path,
    title,
    intro,
    sections,
    lang = 'en',
    type = 'Article',
    date,
    setup,
    extra = '',
    toc,
    artwork,
    comparison,
    modified = date,
  }) {
    const journal = type === 'Blog' || type === 'BlogPosting';
    const url = home + path;
    const translated = lang !== 'en';
    const [download, help, language, , other, skip] = (setup || locales[0]).slice(-6);
    const heading = title.includes('TailRove') ? title : title + ' | TailRove';
    const main = {
      '@context': 'https://schema.org',
      '@type': type,
      '@id': url + '#content',
      url,
      name: title,
      description: intro,
      inLanguage: lang,
      image: artwork || home + '/assets/share.png',
      isPartOf: { '@id': home + '/#website' },
      publisher,
    };
    if (['BlogPosting', 'Article'].includes(type))
      Object.assign(main, { headline: title, author: publisher, mainEntityOfPage: url });
    if (date) {
      main.datePublished = date;
      main.wordCount = sections.flatMap(([, , ...text]) => text).join(' ').split(/\s+/).length;
      main.isPartOf = { '@id': home + '/blog/#content' };
    }
    if (path === '/blog/lan-vs-tailscale/') {
      main.hasPart = {
        '@type': 'Dataset',
        '@id': url+'#measurements',
        url,
        name: 'TailRove 1.10.3 on LAN and direct Tailscale with one and two Mac displays',
        description: 'Thirty per-stream records from 20 sessions between the same two Macs. Each run used continuous synthetic motion, H.264 SDR, a 60 FPS target, Interactive playback and no audio. Includes five runs per route and layout. Tailscale reported a direct peer at each check.',
        creator: publisher,
        datePublished: date,
        temporalCoverage: '2026-12-31',
        isAccessibleForFree: true,
        measurementTechnique: url+'#method',
        variableMeasured: ['Decoded FPS', 'Displayed FPS', 'Decode time', 'Round-trip time', 'WebRTC traffic', 'Decoded frame delivery gaps', 'WebRTC freezes'],
        distribution: {
          '@type': 'DataDownload', contentUrl: url+'runs.csv', encodingFormat: 'text/csv'
        }
      };
    }
    if (modified) main.dateModified = modified;
    const trail = [['/', 'TailRove']];
    if (date) trail.push(['/blog/', 'Blog']);
    else if (comparison) trail.push(['/compare/', 'Compare']);
    else if (type === 'Article') trail.push(['/guides/', 'Guides']);
    trail.push([path, title]);
    const pageData = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: trail.map(([target, name], index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name,
        item: home + target,
      })),
    };
    if (type === 'Blog')
      main.blogPost = posts.map(([, slug, name]) => ({
        '@type': 'BlogPosting',
        headline: name,
        url: home + '/blog/' + slug + '/',
      }));
    const body = journal ? '' : (comparison ? comparison.sections : sections)
      .map(
        ([id, label, ...paras]) => `<section id="${id}">
          <h2>${escape(label)}</h2>
          ${paras.map((p, index) => {
            const route = setup && id === 'connect' ? ['Tailscale', 'LAN'][index] : '';
            return (route ? '<h3>' + route + '</h3>' : '') + '<p>' + render(p) + '</p>';
          }).join('\n          ')}

        </section>`
      )
      .join('\n        ');
    const menu = setup
      ? locales
          .map(
            ([code, name]) =>
              `<li><a href="${langPath(code)}" lang="${code}" hreflang="${code}"${code === lang ? ' aria-current="page"' : ''}>${name}</a></li>`
          )
          .join('')
      : (toc || sections.map(([id, text]) => ['#' + id, text]))
          .map(([target, label]) => '<li>' + link(target, label) + '</li>')
          .join('');
    const reviewed = comparison || path === '/compare/';
    const listing = path === '/guides/';
    const skipLabel = path === '/blog/' ? 'Skip to articles' : path === '/guides/' ? 'Skip to guides' : skip;
    const contents = `<strong>${setup ? language : listing ? 'Explore' : 'On this page'}</strong><ul>${menu}</ul>`;
    const compact = !setup && !listing && sections.length >= 4;
    const nav = translated
      ? link('/#install', download)
      : link('/guides/', 'Guides') +
        link('/blog/', 'Blog') +
        link('/#tutorials', 'Tutorials') +
        '<a class="nav-download" href="/#install">Mac setup</a>';
    const signoff = translated
      ? link('/support/', help) + link('/platforms/', other)
      : link('/setup/', 'Setup languages') +
        link('/platforms/', 'Platforms') +
        link('/support/', 'Support') +
        link('/privacy/', 'Privacy') +
        link('/terms/', 'Terms');
    mkdir(path);
    output(
      '.' + path + 'index.html',
      `<!DOCTYPE html>
<!-- Generated by scripts/build-watch.mjs. Edit scripts/editorial/. -->
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(heading)}</title>
  <meta name="description" content="${escape(intro)}">
  <meta name="robots" content="max-image-preview:large">
  <meta name="theme-color" media="(prefers-color-scheme: light)" content="#fffaf5">
  <meta name="theme-color" media="(prefers-color-scheme: dark)" content="#190f25">
  <link rel="canonical" href="${url}">
${setup ? alternatives : ''}
  <link rel="sitemap" type="application/xml" href="/sitemap.xml">
  <link rel="alternate" type="application/rss+xml" title="TailRove Blog" href="${feed}">
  <link rel="icon" href="/assets/icon.png">
  <link rel="preload" href="/assets/fonts/manrope-latin.woff2" as="font" type="font/woff2" crossorigin>
  <meta property="og:type" content="${main.headline ? 'article' : 'website'}">
  <meta property="og:site_name" content="TailRove">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${escape(heading)}">
  <meta property="og:description" content="${escape(intro)}">
  <meta property="og:image" content="${main.image}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="stylesheet" href="/${version('style.css')}">
  <link rel="stylesheet" href="/${version(journal ? 'journal.css' : 'guide.css')}">
  ${reviewed ? '<link rel="stylesheet" href="/'+version('compare.css')+'">' : ''}
  <script type="application/ld+json">${JSON.stringify(main).replaceAll('<', '\\u003c')}</script>
  <script type="application/ld+json">${JSON.stringify(pageData).replaceAll('<', '\\u003c')}</script>
  <script src="/${version('downloads.js')}" defer></script>${journal ? `
  <script src="/${version('journal.js')}" defer></script>` : ''}${listing ? `
  <script src="/${version('directory.js')}" defer></script>` : ''}
</head>
<body>
<a class="skip" href="${listing || type === 'Blog' ? '#directory' : '#main'}">${skipLabel}</a>
<header class="pinned floating">
  <nav aria-label="TailRove">
    <a class="brand" href="/"><img alt="" src="/assets/mark.webp" width="39" height="39">TailRove</a>
    ${nav.replace('href="' + path + '"', 'aria-current="page" href="' + path + '"')}
  </nav>
</header>
<main id="main">
  ${journal ? (date ? article({ slug: path.split('/')[2], title, intro, date, sections, escape, render, catalog, read, dateLabel }) : journalIndex(escape)) : `<div class="guide-intro"><div>
    ${comparison ? '<a class="compare-back" href="/compare/">← Compare viewers</a>' : ''}
    <h1>${escape(title)}</h1>
    <p>${escape(intro)}</p>
    ${reviewed ? '<p class="byline">By TailRove · '+(comparison?.handsOn?'Connection check and documentation':'Documentation review')+' · <time datetime="'+modified+'">'+dateLabel(modified)+'</time></p>' : ''}
  </div></div>
  <div class="guide${listing ? ' directory' : ''}">
    <aside${compact ? ' class="long-contents"' : ''}>${contents}${compact ? `<details><summary>On this page</summary><ul>${menu}</ul></details>` : ''}</aside>
    <article class="guide-text"${listing ? ' id="directory" tabindex="-1"' : ''}>
      ${comparison ? comparisonTable(comparison,escape) : reviewed ? comparisonLinks(escape) : ''}
      ${body}
${extra ? "      " + extra : ""}
      ${comparison ? '<a class="back" href="/compare/">Compare all viewers</a>' : listing ? '' : `<a class="back" href="${setup ? '/#install' : '/guides/'}">${setup ? download : 'All guides'}</a>`}
    </article>
  </div>`}
</main>
<footer>
  <a class="brand" href="/"><img alt="" src="/assets/mark.webp" width="36" height="36">TailRove</a>
  ${signoff}
</footer>
</body>
</html>
`.replace(/^ +\n/gm, '')
    );
    records.push({ path, title, intro, sections, lang, date, modified });
  }
  const covers = {
    'tailremote-client': 'cover',
    'remote-desktop-for-mac': 'discover',
    'tailscale-remote-desktop': 'routes',
    'multi-monitor-remote-desktop': 'layouts',
    'virtual-display': 'virtual',
    'remote-desktop-audio': 'audio',
    'remote-desktop-keyboard': 'keyboard',
  };
  const cover = (slug) => catalog.find((f) => f.artwork === covers[slug]);
  for (const [slug, title, intro, ...sections] of [...guides, compare, platforms]) {
    add({
      path: '/' + slug + '/',
      title,
      intro,
      sections,
      artwork: cover(slug)?.poster,
      modified: ['compare','tailremote-client'].includes(slug) ? '2026-12-31' : undefined,
      type: slug === 'platforms' ? 'WebPage' : 'Article',
    });
  }
  for (const comparison of comparisons) {
    add({
      path: '/compare/' + comparison.slug + '/',
      title: comparison.title,
      intro: comparison.intro,
      sections: [comparisonRows(comparison), ...comparison.sections],
      artwork: home + '/assets/journal/' + comparison.cover + '-1600.webp',
      modified: '2026-12-31',
      comparison,
    });
  }
  for (const [date, slug, title, intro, ...sections] of posts) {
    add({
      date,
      modified: features[slug].revised || date,
      path: '/blog/' + slug + '/',
      title,
      intro,
      sections,
      type: 'BlogPosting',
      artwork: home + coverArt(slug),
    });
  }
  const list = (entries) =>
    entries
      .map((entry, index) => {
        const [slug, title, intro] = entry;
        const img = cover(slug);
        return `<section class="story">
        <a href="/${slug}/">${img ? `<img alt="" src="${img.preview}" width="416" height="234" ${index ? 'loading="lazy"' : 'fetchpriority="high"'}>` : ''}<h2>${escape(title)}</h2></a>

        <p>${escape(intro)}</p>
      </section>`;
      })
      .join('\n      ');
  add({
    path: '/blog/',
    title: 'TailRove blog',
    intro:
      'Technical guides for TailRemote and TailRove on Mac. Set up remote access, configure multiple displays and diagnose video, input and audio issues.',
    sections: [],
    type: 'Blog',
    artwork: home + coverArt(posts[0][1]),
  });
  add({
    path: '/guides/',
    title: 'Remote desktop guides',
    intro:
      'Start with the Mac you want to reach. Choose a viewer, connect over your network and bring your screens, keyboard and audio with you.',
    sections: [],
    type: 'CollectionPage',
    extra: list(guides),
    toc: [
      ['/setup/', 'Setup in eight languages'],
      ['/compare/', 'Compare viewers'],
      ['/platforms/', 'Available platforms'],
      ['/blog/', 'TailRove blog'],
    ],
  });
  for (const setup of locales) {
    const [lang, , title, intro, host, h, viewer, v, connect, c, warning] = setup;
    const [test, steps, watch] = practice[lang];
    add({
      lang,
      setup,
      path: langPath(lang),
      title,
      intro,
      type: 'WebPage',
      sections: [
        ['host', host, h.replace('TailRemote Server', '[TailRemote Server](https://tailremote.com/)')],
        ['viewer', viewer, v.replace('TailRove', '[TailRove](/#install)')],
        ['connect', connect, c, warning, pairing[lang]],
        ['test', test, steps, '[' + watch + '](/watch/keyboard-shortcuts/)'],
      ],
    });
  }
  output(
    'blog/feed.xml',
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
  <title>TailRove blog</title><link>${home}/blog/</link><description>Remote desktop setup, workflows and performance research.</description>
  <language>en</language><atom:link href="${home + feed}" rel="self" type="application/rss+xml"/>
${posts
  .map(([date, slug, title, description]) => {
    const url = home + '/blog/' + slug + '/';
    return `  <item><title>${escape(title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${new Date(date + 'T00:00Z').toUTCString()}</pubDate><description>${escape(description)}</description></item>`;
  })
  .join('\n')}
</channel></rss>
`
  );
  const measured = summarize(read('blog/lan-vs-tailscale/runs.csv'));
  const english = records.filter((r) => r.lang === 'en' && r.sections.length);
  output(
    'llms-full.txt',
    read('llms.txt').trimEnd() +
      '\n\n' +
      english
        .map(
          ({ path, title, intro, sections }) =>
            '## [' +
            title +
            '](' +
            home +
            path +
            ')\n\n' +
            intro +
            '\n\n' +
            sections
              .map(
                ([id, label, ...paras]) =>
                  (label ? '### ' + label + '\n\n' : '') + paras.join('\n\n').replaceAll('](/', '](' + home + '/') +
                  (path === '/blog/lan-vs-tailscale/' && id === 'measurements' ? '\n\n'+measurementsText(measured) : '')
              )
              .join('\n\n')
        )
        .join('\n\n') +
      '\n\n## Illustrated tutorials (English, AI narration)\n\n' +
      catalog
        .map(
          (f) =>
            '### [' +
            f.title +
            '](' +
            home +
            f.path +
            ')\n\n' +
            f.description +
            '\n\n' +
            f.cues.map((c) => c[2]).join(' ')
        )
        .join('\n\n') +
      '\n'
  );
  return records;
}
