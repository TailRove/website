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
export async function notify(urls, key, request = fetch) {
  if (!urls.length) return;
  validate(key);
  const valid = new Set(pages());
  assert.ok(
    urls.every((url) => valid.has(url)),
    'URL outside current sitemap'
  );
  const exact = async (url, expected) => {
    const response = await request(url, { redirect: 'error', signal: AbortSignal.timeout(15000) });
    assert.equal(response.status, 200);
    assert.ok(
      (await response.text()).trim() === expected.trim(),
      'Live content is stale. Wait for cache refresh.'
    );
  };
  const keyLocation = origin + '/' + key + '.txt';
  await exact(keyLocation, key);
  for (const url of urls) await exact(url, read(file(url)));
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
    for (const url of pages()) {
      const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(15000) });
      assert.equal(response.status, 200, url);
      const html = await response.text();
      assert.ok(html.includes('rel="canonical" href="' + url + '"'), url);
      assert.ok(!/noindex/i.test((response.headers.get('x-robots-tag') || '') + html), url);
    }
    console.log('Live sitemap pages passed status, redirects, robots and canonical checks.');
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
  if (mode === '--submit' && urls.length) console.log('IndexNow status', await notify(urls, key));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
