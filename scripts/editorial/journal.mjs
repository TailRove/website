import { nextSteps } from './decisions.mjs';
import { summarize, measurementsFigure, timingFigure, volumeFigure } from './measurements.mjs';
import { posts, features } from './blog.mjs';
import { illustration } from './figures.mjs';

const arrow = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>';
const rss = '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="5" cy="19" r="1.5" fill="currentColor"/><path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16"/></svg>';
const minutes = sections => Math.max(1, Math.ceil(sections.flat().join(' ').replace(/\]\([^)]+\)/g,']').split(/\s+/).length/215));
const image = (key, width) => '/assets/journal/' + key + '-' + width + '.webp';
export const artwork = slug => image(features[slug].key,1600);
function picture({key,alt}, placement) {
  const sizes = {
    feature: '(max-width: 800px) 91vw, (max-width: 1250px) 57vw, 700px',
    cover: '(max-width: 1060px) 100vw, 1040px',
    small: '(max-width: 620px) 90vw, (max-width: 1250px) 45vw, 555px',
    related: '(max-width: 620px) 90vw, 415px',
  };
  const first = ['feature','cover'].includes(placement);
  return `<span class="art"><img src="${image(key,896)}" srcset="${[480,896,1600].map(w=>image(key,w)+' '+w+'w').join(', ')}" sizes="${sizes[placement]}" alt="${placement==='cover'?alt:''}" width="1600" height="900" ${first?'fetchpriority="high"':'loading="lazy" decoding="async"'}></span>`;
}
function teaser([date,slug,title,intro,...sections],placement,escape) {
  const art = features[slug];
  return `<a class="teaser ${placement}" data-topic="${art.category}" href="/blog/${slug}/">
    ${picture(art,placement)}
    <div class="standfirst">
      <h2>${escape(title)}</h2>
      <span class="credit">${art.category} · ${minutes(sections)} min read</span>
      ${placement==='related'?'':'<p>'+escape(intro)+'</p>'}
      ${placement==='feature'?' <span class="read-link">Read article '+arrow+'</span>':''}
    </div>
  </a>`;
}
export function journalIndex(escape) {
  const topics = new Set(['All articles',...posts.map(p=>features[p[1]].category)]);
  return `<div class="journal-home">
    <div class="mast"><h1>TailRove Blog</h1><div class="journal-links"><a class="subscribe" href="/setup/">First connection</a><a class="subscribe" href="/compare/">Compare viewers</a><a class="subscribe" href="/blog/feed.xml">${rss} RSS</a></div></div>
    <div class="topics" role="group" aria-label="Filter articles by topic" hidden>
      ${[...topics].map((t,i)=>`<button type="button" aria-pressed="${i===0}">${t}</button>`).join('')}
    </div>
    <div role="status" class="sr"></div>
    <div class="selection" id="directory" tabindex="-1">
      ${posts.map((p,i)=>teaser(p,i?'small':'feature',escape)).join('\n')}
    </div>
  </div>`;
}
function movie(f,escape) {
  return `<figure class="movie-inset">
    <video aria-label="${escape(f.title)}" width="1280" height="720" controls playsinline preload="none" poster="${f.poster}">
      <source src="${f.source}.mp4" type="video/mp4">
      <source src="${f.source}.webm" type="video/webm">
      <track kind="captions" label="English" srclang="en" src="${f.path}captions.vtt">
      <a href="${f.path}">Watch the tutorial</a>
    </video>
    <figcaption>${escape(f.title)} · ${Math.round(f.duration)} seconds · Illustrated demo with AI narration. <a href="${f.path}#transcript">Transcript</a></figcaption>
  </figure>`;
}
// Articles use the same plain Markdown source for HTML and the text reference.
function block(text, render) {
  const inline = line => render(line)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  const tag = text.startsWith('1. ') ? 'ol' : text.startsWith('- ') ? 'ul' : null;
  if (!tag) return '<p>' + inline(text) + '</p>';
  const items = text.split('\n').map((line, i) => {
    const prefix = tag === 'ol' ? (i + 1) + '. ' : '- ';
    if (!line.startsWith(prefix)) throw new Error('Invalid article list item: ' + line);
    return '<li>' + inline(line.slice(prefix.length)) + '</li>';
  });
  return '<' + tag + '>' + items.join('') + '</' + tag + '>';
}

export function article({slug, title, intro, date, sections, escape, render, catalog, read, dateLabel}) {
  const art=features[slug];
  const film = catalog.find(f=>f.id===art.film);
  const chapters=sections.filter(([,label])=>label).map(([id,label])=>`<a href="#${id}">${escape(label)}</a>`).join('');
  const content=sections.map(([id,label,...text])=>`<section id="${id}">
    ${label?`<h2>${escape(label)}</h2>`:''}
    ${text.map(p=>block(p,render)).join('\n    ')}
    ${art.key==='lan' && id==='cadence'?timingFigure(read('blog/lan-vs-tailscale/timing.csv')):''}
    ${art.key==='lan' && id==='measurements'?measurementsFigure(summarize(read('blog/lan-vs-tailscale/runs.csv'))):''}
    ${art.key==='lan' && id==='usage'?volumeFigure(read('blog/lan-vs-tailscale/runs.csv')):''}
    ${id===art.demo?illustration(art.key,read):''}
    ${id===art.after?movie(film,escape):''}
  </section>`).join('\n');
  return `<article class="longread">
    <div class="headline">
      <h1>${escape(title)}</h1>
      <p>${escape(intro)}</p>
      <div class="dateline"><a href="/blog/">By TailRove</a><span>${art.category}</span>
        <time datetime="${date}">${dateLabel(date)}</time>${art.revised && art.revised!==date?'<span>Updated <time datetime="'+art.revised+'">'+dateLabel(art.revised)+'</time></span>':''}<span>${minutes(sections)} min read</span></div>
    </div>
    <figure class="cover">${picture(art,'cover')}</figure>
    <div class="copy">
      <div class="tools"><details><summary>In this article</summary><div class="story-links">${chapters}</div></details>
      <button class="share" hidden>Copy link</button><span class="sr" role="status"></span></div>
      ${content}
      <p class="next-task"><strong>${escape(nextSteps[slug][0])}</strong> ${escape(nextSteps[slug][1])} <a href="${nextSteps[slug][2]}">${escape(nextSteps[slug][3])} →</a></p>
      <p class="author"><a href="/blog/">All articles</a> · <a href="/blog/feed.xml">Subscribe via RSS</a></p>
    </div>
  </article>
  <aside class="more" aria-label="Related articles"><div><strong>Keep reading</strong><a href="/blog/">All articles ${arrow}</a></div>
    <div class="pair">${art.next.map(p=>teaser(p,'related',escape)).join('')}</div>
  </aside>`;
}
