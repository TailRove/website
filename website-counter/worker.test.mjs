import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import worker from './worker.mjs';

const html = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8');
const release = html.match(/href="https:\/\/downloads\.tailrove\.com\/TailRove-([\d.]+)\.dmg"/)?.[1] ??
  html.match(/href="https:\/\/github\.com\/TailRove\/TailRove\/releases\/download\/v([\d.]+)\/TailRove-\1-arm64-notarized\.dmg"/)[1];
const db = new DatabaseSync(':memory:');
db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
const env = {
  BURST: { limit: async ({ key }) => ({ success: key === 'downloads' }) },
  COUNTS: { prepare: sql => ({ bind: (...args) => ({ run: () => db.prepare(sql).run(...args) }) }) },
};
const endpoint = 'https://counts.tailrove.com/v1/download';
function post(body = release, extra = {}, url = endpoint) {
  return new Request(url, {
    method: 'POST', body, headers: {
      Origin: 'https://tailrove.com', 'Content-Length': String(body.length),
      'Content-Type': 'text/plain;charset=UTF-8', 'User-Agent': 'Mozilla/5.0 Safari/605.1.15',
      'Sec-Fetch-Site': 'same-site', 'Sec-Fetch-Mode': 'cors', 'Sec-Fetch-Dest': 'empty', ...extra,
    },
  });
}

test('only count eligible website clicks against the published DMG', async t => {
  const homepage = t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(url, 'https://tailrove.com/');
    assert.equal(init.headers, undefined);
    assert.equal(init.redirect, "manual");
    return new Response(html);
  });
  const totals = () => db.prepare('SELECT * FROM download_clicks').all();
  for (const headers of [
    { Origin: 'null' }, { Origin: 'https://www.tailrove.com' }, { 'Sec-Fetch-Site': 'cross-site' },
    { 'Sec-Fetch-Dest': 'document' }, { 'Sec-Fetch-Mode': 'navigate' }, { 'X-TailRove-QA': '1' },
    { 'User-Agent': 'HeadlessChrome' }, { 'User-Agent': 'curl/1' }, { 'User-Agent': 'Googlebot' },
    { DNT: '1' }, { 'Sec-GPC': '1' }, { Purpose: 'prefetch' }, { 'Sec-Purpose': 'prefetch' },
    { 'Content-Length': '99999' }, { 'Content-Type': 'application/json' }, { 'Content-Encoding': 'gzip' },
  ]) await worker.fetch(post(release, headers), env);
  for (const text of ['1.0.0-rc.1', 'v1.2.3', '1.2.3\n', '01.02.03', '0.1.0?abc']) await worker.fetch(post(text), env);
  for (const req of [new Request(endpoint), post(release, {}, endpoint + '?qa=1')]) {
    assert.equal((await worker.fetch(req, env)).status, 404);
  }
  assert.equal(homepage.mock.callCount(), 0);
  await worker.fetch(post('999.999.999'), env);
  assert.equal((await worker.fetch(post(), { ...env, BURST: { limit: () => ({ success: false }) } })).status, 429);
  assert.equal((await worker.fetch(post(), { ...env, COUNTS: undefined })).status, 503);
  assert.equal(totals().length, 0);
  const results = await Promise.all(Array.from({ length: 8 }, () => worker.fetch(post(), env)));
  for (const result of results) {
    assert.equal(result.status, 204);
    assert.equal(result.headers.get('Access-Control-Allow-Origin'), 'https://tailrove.com');
    assert.equal(result.headers.get('Set-Cookie'), null);
  }
  const rows = totals();
  assert.equal(rows.length, 1);
  assert.deepEqual({ ...rows[0] }, { day_utc: new Date().toISOString().slice(0,10), version: release, clicks: 8 });
});

test('recognize exact GitHub and website installer paths only', async t => {
  let target;
  t.mock.method(globalThis, 'fetch', async () => new Response(`<a href="${target}">`));
  const primary = 'https://downloads.tailrove.com/TailRove-1.10.2.dmg';
  const github = 'https://github.com/TailRove/TailRove/releases/download/v1.10.2/TailRove-1.10.2-arm64-notarized.dmg';
  let writes = 0;
  const mock = { ...env, COUNTS: { prepare: () => ({ bind: () => ({ run: () => writes++ }) }) } };
  for (target of [primary + '.sha256', primary + '?alt', github.replace('-notarized', ''), primary.replace('downloads.', '')]) {
    await worker.fetch(post('1.10.2'), mock);
  }
  assert.equal(writes, 0);
  for (target of [primary, github]) await worker.fetch(post('1.10.2'), mock);
  assert.equal(writes, 2);
});

test('placement batches preserve historic totals and reject arbitrary payloads', async t => {
  t.mock.method(globalThis, 'fetch', async () => new Response(html));
  db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
  const before = db.prepare('SELECT sum(clicks) AS total FROM download_clicks').get().total ?? 0;
  const dbWithBatch = {...env.COUNTS, batch: async statements => statements.map(s=>s.run())};
  for(const key of ['nav','install','guide','guide','switch','hero','platforms','footer','','unknown','guide|hero','hero?qa','guide/en','hero\n']) {
    assert.equal((await worker.fetch(post(release+'|'+key),{...env,COUNTS:dbWithBatch})).status,204);
  }
  assert.equal(db.prepare('SELECT sum(clicks) AS total FROM download_clicks').get().total,before+8);
  assert.equal(db.prepare('SELECT count(*) AS n FROM download_placements').get().n,7);
  assert.equal(db.prepare("SELECT clicks FROM download_placements WHERE placement='guide'").get().clicks,2);
});
