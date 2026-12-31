import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { plan, notify } from '../../scripts/search-release.mjs';
import { report } from '../../scripts/search-report.mjs';

const root = new URL('../../site/', import.meta.url);
const read = (file) => readFileSync(new URL(file, root), 'utf8');
const home = 'https://tailrove.com';
const sitemap = read('sitemap.xml');
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => {
  assert.equal(new URL(url).origin, home);
  assert.equal(new URL(url).pathname, url.slice(home.length));
  assert.ok(url.endsWith('/'));
  return url.slice(home.length);
});
const html = new Map(paths.map((path) => [path, read('.' + path + 'index.html')]));
const data = (page) => JSON.parse(page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const links = (page, path) =>
  Array.from(page.matchAll(/<a [^>]*?href="([^"]+)"/g), (m) => new URL(m[1], home + path));

test('every static page is canonical, crawlable and reachable by HTML links', () => {
  const files = readdirSync(root, { recursive: true })
    .filter((p) => p.endsWith('index.html'))
    .map((p) => '/' + p.slice(0, -10));
  assert.deepEqual(paths.toSorted(), files.toSorted());
  assert.equal(html.size, paths.length);
  const titles = new Set(),
    descriptions = new Set();
  const reachable = new Set(['/']);
  for (const path of reachable) {
    const page = html.get(path);
    assert.ok(page, path);
    assert.equal(page.match(/<h1\b/g)?.length, 1, path);
    assert.equal(page.match(/<link rel="canonical"/g)?.length, 1, path);
    assert.ok(page.includes('rel="canonical" href="' + home + path + '"'), path);
    assert.ok(page.includes('property="og:url" content="' + home + path + '"'), path);
    assert.match(page, /property="og:image" content="https:\/\//);
    assert.doesNotMatch(
      page,
      /noindex|nofollow|localhost|127\.0\.0\.1|tailremoteclient\.com|mriverodorta\/TailRove/i,
      path
    );
    assert.match(page, /src="\/?downloads.js\?v=[a-f0-9]+"/);
    titles.add(page.match(/<title>([^<]+)<\/title>/)[1]);
    descriptions.add(page.match(/<meta name="description" content="([^"]+)"/)[1]);
    for (const [,json] of page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      assert.equal(JSON.parse(json)['@context'], 'https://schema.org');
    }
    assert.equal(data(page)['@context'], 'https://schema.org');
    for (const url of links(page, path)) {
      if (url.origin !== home) continue;
      const target = html.get(url.pathname);
      if (target) {
        reachable.add(url.pathname);
        if (url.hash)
          assert.ok(
            target.includes('id="' + decodeURIComponent(url.hash.slice(1)) + '"'),
            path + ' → ' + url.href
          );
      } else {
        assert.ok(statSync(new URL('.' + decodeURIComponent(url.pathname), root)).isFile(), url.href);
      }
    }
  }
  assert.deepEqual(reachable, new Set(paths));
  assert.equal(titles.size, paths.length);
  assert.equal(descriptions.size, paths.length);
  assert.match(
    read('robots.txt'),
    /User-agent: \*\s+Allow: \/\s+Sitemap: https:\/\/tailrove\.com\/sitemap\.xml/
  );
});

test('each localized setup guide offers the same language set and a self-reference', () => {
  const variants = paths.filter((path) => path.endsWith('/setup/'));
  assert.equal(variants.length, 8);
  for (const path of variants) {
    const page = html.get(path);
    const refs = new Map(
      [...page.matchAll(/rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map(([, lang, url]) => [
        lang,
        url,
      ])
    );
    assert.equal(refs.size, variants.length + 1);
    assert.equal(refs.get('x-default'), home + '/setup/');
    for (const alternate of variants) {
      const code = html.get(alternate).match(/<html lang="([^"]+)"/)[1];
      assert.equal(refs.get(code), home + alternate);
      assert.ok(page.includes('href="' + alternate + '" lang="' + code + '"'));
    }
    assert.match(page, /Use Tailscale Only/);
    assert.match(page, /Direct Network/);
  }
});

test('RSS, article dates, publisher and the AI reference stay in sync', () => {
  const feed = read('blog/feed.xml');
  const full = read('llms-full.txt');
  assert.ok(full.startsWith(read('llms.txt').trimEnd()));
  const posts = paths.filter((path) => path.startsWith('/blog/') && path !== '/blog/');
  assert.deepEqual(
    [...feed.matchAll(/<guid>([^<]+)<\/guid>/g)].map((m) => m[1]).sort(),
    posts.map((p) => home + p).sort()
  );
  for (const path of posts) {
    const post = data(html.get(path));
    assert.equal(post['@type'], 'BlogPosting');
    assert.equal(post.publisher.name, 'TailRove');
    assert.ok(feed.includes(new Date(post.datePublished).toUTCString()));
    assert.ok(
      sitemap.includes('<loc>' + home + path + '</loc><lastmod>' + post.datePublished + '</lastmod>')
    );
    assert.ok(full.includes(home + path));
  }
  for (const [, ref] of full.matchAll(/\]\(https:\/\/tailrove\.com(\/[^)]*)\)/g)) {
    const u = new URL(ref, home);
    if (!html.has(u.pathname)) assert.ok(statSync(new URL('.' + u.pathname, root)).isFile(), ref);
    if (u.hash) assert.ok(html.get(u.pathname).includes('id="' + u.hash.slice(1) + '"'), ref);
  }
});

test('26 watch pages have instructions, accessible transcripts and stable player deep links', () => {
  const watch = paths.filter((p) => p.startsWith('/watch/'));
  assert.equal(watch.length, 26);
  for (const path of watch) {
    const page = html.get(path);
    const video = data(page).mainEntity;
    assert.equal(video['@type'], 'VideoObject');
    assert.ok(video.transcript.length > 80);
    assert.match(page, /class="instructions"[\s\S]*What to check/);
    assert.match(page, /kind="captions"/);
    assert.ok(page.includes('id="player"'));
    assert.doesNotMatch(page, /<h3>[^<]+<\/h3>\s*<h3>/);
  }
  const tour = '/watch/product-tour/';
  const clips = data(html.get(tour)).mainEntity.hasPart;
  assert.ok(clips.length > 1);
  let start = 0;
  for (const clip of clips) {
    assert.equal(clip.startOffset, start);
    assert.ok(clip.endOffset > start);
    assert.equal(clip.url, home + tour + '?t=' + start + '#player');
    start = clip.endOffset;
  }
  assert.equal(start, 216);
});

test('IndexNow excludes unrelated files, previews and URLs outside the current sitemap', async () => {
  assert.deepEqual(
    plan(['site/index.html', 'site/blog/index.html', 'site/assets/share.png', 'site/gone/index.html']),
    [home + '/', home + '/blog/']
  );
  assert.throws(() => plan([], ['https://example.org/']));
  assert.throws(() => plan([], [home + '/?qa=1']));
  const unexpected = () => {
    throw Error('Network should stay idle');
  };
  assert.equal(await notify([], null, unexpected), undefined);
  await assert.rejects(notify([home + '/'], null, unexpected), /Configure/);
  await assert.rejects(notify(['https://example.org/'], 'test-only', unexpected), /outside/);
});
test('IndexNow submits once only after the public verification file and page match', async () => {
  const urls = [home + '/blog/'];
  let posts = 0;
  const simulate = (key, body) => async (url, opts) => {
    assert.equal(opts.redirect, 'error');
    if (url === home + '/test-only.txt') return new Response(key);
    if (url === urls[0]) return new Response(body);
    assert.equal(url, 'https://api.indexnow.org/indexnow');
    assert.equal(opts.method, 'POST');
    assert.deepEqual(JSON.parse(opts.body).urlList, urls);
    posts++;
    return new Response('', { status: 202 });
  };
  await assert.rejects(notify(urls, 'test-only', simulate('wrong', 'stale')), /stale/);
  await assert.rejects(notify(urls, 'test-only', simulate('test-only', 'stale')), /stale/);
  assert.equal(posts, 0);
  assert.equal(await notify(urls, 'test-only', simulate('test-only', html.get('/blog/'))), 202);
  assert.equal(posts, 1);
});

test('offline search reporting preserves unknowns, separates AI and only compares like periods', () => {
  const csv =
    'start,end,google_impressions,google_clicks,google_ai_impressions,bing_ai_citations,bing_cited_pages\n' +
    '2026-10-01,2026-10-02,30,1,7,,\n2026-10-03,2026-10-04,40,2,4,9,5';
  assert.ok(report(csv).includes('40 | +10 | 2 | 4 | 9 | — | 5'));
  assert.ok(report(csv + '\n2026-10-05,2026-10-06,20,0,0,10,5').includes('20 | -20 | 0 | 0 | 10 | +1 | 5'));
  assert.ok(report(csv.replace('10-03', '10-04')).includes('40 | — | 2'));
  assert.throws(() => report(csv.replace('10-03', '10-02')), /Overlapping/);
  assert.throws(() => report(csv.replace('30,1', 'N/A,1')));
});

test('pairing warnings precede the private link and both routes have a success check', () => {
  const main = html.get('/');
  const install = main.split('id="install"')[1].split('</section>')[0];
  assert.match(install, /Apple silicon.*macOS 14.*href="#verify-download"/);
  assert.match(install, /Use Tailscale Only[\s\S]+<b>Tail<\/b>[\s\S]+unencrypted HTTP[\s\S]+IP address and port[\s\S]+<b>LAN<\/b>/);
  for (const [path, page] of html) {
    if (!path.endsWith('/setup/')) continue;
    const steps = page.split('id="connect"')[1].split('</section>')[0];
    assert.match(steps, /<h3>Tailscale<\/h3>[\s\S]*Quick Connect.*Tail[\s\S]*<h3>LAN<\/h3>[\s\S]*HTTP[\s\S]*Direct Network.*Discover.*IP.*LAN/, path);
  }
});

test('the homepage search includes all setup languages, guides and articles with its published headline', () => {
  const main = html.get('/');
  const index = new Map(JSON.parse(main.match(/id="reading-index">([^<]*)<\/script>/)[1]));
  const expected = paths.filter(path => !path.startsWith('/watch/') &&
    !['/', '/blog/', '/guides/', '/privacy/', '/terms/', '/support/'].includes(path));
  assert.deepEqual(new Set(index.keys()), new Set(expected));
  for (const [path, title] of index) assert.equal(data(html.get(path)).name, title, path);
  assert.equal(main.match(/class="lesson-jump"/g).length, 2);
  assert.ok(main.indexOf('id="install"') < main.indexOf('id="whats-new"'));
  assert.ok(main.indexOf('id="current-updates"') < main.indexOf('id="migration"'));
  assert.match(main, /href="#current-updates"/);
  assert.match(html.get('/blog/'), /href="#directory">Skip to articles/);
  assert.match(html.get('/guides/'), /href="#directory">Skip to guides/);
});

test('watch pages have a recovery action and an immediately accessible transcript', () => {
  for (const [path, page] of html) {
    if (!path.startsWith('/watch/')) continue;
    assert.match(page, /class="nav-download" href="\/#install">Mac setup<\/a>/, path);
    assert.match(page, /role="status"><\/p>\s*<button[^>]+>Retry video<\/button>/, path);
    assert.match(page, /href="#transcript">Read transcript[\s\S]*class="instructions"[\s\S]*<summary id="transcript">/, path);
  }
});
