// Dry-run by default. Only exact, changed, published HTML is eligible for IndexNow.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const origin = 'https://tailrove.com';
const read = (file) => readFileSync('site/' + file, 'utf8');
const pages = () => [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const file = (url) => url.slice(origin.length + 1) + 'index.html';
export function plan(paths, urls = pages()) {
  const set = new Set(paths);
  return urls.filter((url) => {
    const parsed = new URL(url);
    assert.equal(parsed.origin, origin);
    assert.equal(url, origin + parsed.pathname);
    assert.match(parsed.pathname, /^\/(?:[a-z0-9-]+\/)*$/);
    return set.has('site/' + file(url));
  });
}
function validate(key) {
  assert.ok(/^[a-zA-Z0-9-]{8,128}$/.test(key || ''), 'Configure a valid public IndexNow verification value');
}
// Retry only stale or temporarily unavailable GETs. One time budget for the
// whole batch prevents a large rollout from waiting for each page in turn.
const cacheDelays = [15000, 45000, 120000, 180000, 240000];
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
export async function checkPublished(entries, request, {delays = [], wait = sleep} = {}) {
  const pending = new Map(entries);
  for (const delay of [0, ...delays]) {
    if (delay) await wait(delay);
    for (const [url, expected] of pending) {
      const response = await request(url, {redirect:'error', signal:AbortSignal.timeout(15000)});
      if ([404, 502, 503, 504].includes(response.status)) {
        await response.body?.cancel();
        continue;
      }
      assert.equal(response.status, 200, url);
      const body = await response.text();
      if (body.trim() !== expected.trim()) continue;
      if (url.endsWith('/')) {
        assert.ok(body.includes('rel="canonical" href="' + url + '"'), url);
        assert.ok(!/noindex/i.test((response.headers.get('x-robots-tag') || '') + body), url);
      }
      pending.delete(url);
    }
    if (!pending.size) return;
  }
  throw new Error('Live content is stale or unavailable: ' + [...pending.keys()].join(', '));
}

export async function checkRedirects(request = fetch) {
  // Never follow a returned location or request an installer.
  for (const host of ['www.tailrove.com', 'tailremoteclient.com', 'www.tailremoteclient.com']) {
    for (const path of ['/', '/watch/quick-connect/?qa=1']) {
      let current = 'https://' + host + path;
      const target = origin + path;
      for (let hop = 0; hop < 2 && current !== target; hop++) {
        const r = await request(current, {method:'HEAD', redirect:'manual', signal:AbortSignal.timeout(15000)});
        assert.ok([301,308].includes(r.status), current + ' expected permanent redirect');
        const next = r.headers.get('location');
        assert.ok(next === target || next === 'https://www.tailrove.com' + path ||
          next === 'https://tailremoteclient.com' + path, current + ' lost its destination or query');
        current = next;
      }
      assert.equal(current, target);
    }
  }
}

export async function verifySite(request = fetch, options) {
  const entries = ['sitemap.xml', 'robots.txt', 'llms.txt', 'llms-full.txt', 'blog/feed.xml']
    .map(path => [origin + '/' + path, read(path)]);
  for (const url of pages()) entries.push([url, read(file(url))]);
  await checkPublished(entries, request, options);
  await checkRedirects(request);
}


export async function notify(urls, key, request = fetch, options) {
  if (!urls.length) return;
  validate(key);
  const valid = new Set(pages());
  assert.ok(
    urls.every((url) => valid.has(url)),
    'URL outside current sitemap'
  );
  const keyLocation = origin + '/' + key + '.txt';
  await checkPublished([[keyLocation, key], ...urls.map(url => [url, read(file(url))])], request, options);
  const response = await request('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: 'tailrove.com', key, keyLocation, urlList: urls }),
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
  });
  assert.ok([200, 202].includes(response.status), 'IndexNow returned ' + response.status);
  return response.status;
}

async function main() {
  const key = process.env.INDEXNOW_PUBLIC_KEY;
  const [mode = '--preview', base] = process.argv.slice(2);
  if (mode === '--prepare') {
    validate(key);
    // Only in a disposable CI checkout. The key is public by design.
    assert.equal(process.env.GITHUB_ACTIONS, 'true');
    writeFileSync('site/' + key + '.txt', key, { flag: 'wx' });
    return;
  }
  if (mode === '--verify') {
    await verifySite(fetch, {delays:cacheDelays});
    console.log('Published sitemap, pages, references, feed and redirects match.');
    return;
  }
  assert.ok(['--preview', '--submit'].includes(mode));
  if (mode === '--submit') assert.ok(base, 'Supply the previous published SHA');
  if (base) assert.match(base, /^[a-f0-9]{7,40}$/);
  const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).split('\n');
  const paths = git('diff', '--name-only', base || 'HEAD', '--', 'site/');
  if (!base) paths.push(...git('ls-files', '--others', '--exclude-standard', 'site/'));
  const urls = plan(paths);
  console.log(urls.length + ' changed canonical pages', urls.join('\n'));
  if (mode === '--submit' && urls.length) console.log('IndexNow status', await notify(urls, key, fetch, {delays:cacheDelays}));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
