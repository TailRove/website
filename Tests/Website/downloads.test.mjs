// Run from the repository root: node --test Tests/Website/downloads.test.mjs
// Synthetic events and a local fetch spy only. This fixture never contacts a server.
import {createHash} from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read = file => readFileSync(new URL('../../site/' + file, import.meta.url), 'utf8');
const code = read('downloads.js');
const home = read('index.html');
const privacy = read('privacy/index.html');
const origin = 'https://tailrove.com';
const version = home.match(/"softwareVersion": "([\d.]+)"/)[1];
const dmg = 'https://downloads.tailrove.com/TailRove-' + version + '.dmg';
const githubDmg = 'https://github.com/TailRove/TailRove/releases/download/v' + version +
  '/TailRove-' + version + '-arm64-notarized.dmg';
const publishedDmg = version === "1.12.0" ? githubDmg : dmg;
const release = 'https://github.com/TailRove/TailRove/releases/tag/v' + version;
const script = '/downloads.js?v=' + createHash('sha256').update(code).digest('hex').slice(0,12);

function store() {
  const values = new Map();
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key),
    values
  };
}

function page(path = '/', options = {}) {
  const localStorage = options.local ?? store();
  const sessionStorage = options.session ?? store();
  const location = new URL(path, origin);
  const events = {};
  const requests = [];
  const button = {addEventListener(name, fn) { events.button = fn; }};
  const status = {};
  const document = {
    visibilityState: 'visible',
    getElementById(id) {
      return {'download-preference': button, 'download-status': status, 'download-statistics': {scrollIntoView() {}}}[id];
    }
  };
  const window = {addEventListener(name, fn) { events[name] = fn; }};
  window.top = options.frame ? {} : window;
  const navigator = {userAgent: 'Mozilla/5.0 Safari/605.1.15', userActivation: {isActive: true}};
  const fetch = (url, init) => {
    requests.push({url, ...init});
    return Promise.reject(new Error('Offline'));
  };
  const history = {replaceState(_state, _title, hash) {location.hash = hash;}};
  runInNewContext(code, {window, location, navigator, document, URLSearchParams, history,
    localStorage, sessionStorage, fetch: options.fetch ?? fetch});
  const click = (href = dmg, overrides = {}) => events.click?.({
    isTrusted: true, button: 0,
    target: {closest: () => href && {dataset:{placement:'hero'},getAttribute: () => href}}, ...overrides
  });
  return {click, requests, events, status, button, localStorage, sessionStorage, location, window, navigator, document};
}

test('installer digest and displayed size agree across the release instructions and manifest', () => {
  const filename = publishedDmg.split('/').at(-1);
  const manifest = readFileSync(new URL('../../website-downloads/versions.sha256', import.meta.url), 'utf8');
  const matches = manifest.trim().split(/\r?\n/).filter(line => line.endsWith('  ' + filename));
  const digest = publishedDmg === githubDmg
    ? 'fd43e335a8f087df141d7144d1102c4ddb0add25a1f2fff8fd49c6468b34bd9d'
    : matches[0]?.split('  ')[0];
  assert.equal(matches.length, publishedDmg === githubDmg ? 0 : 1);
  assert.match(digest, /^[0-9a-f]{64}$/);
  const verification = read('SKILL.md').split('\n').find(line => line.includes('`' + filename + '`'));
  assert.ok(verification?.includes(digest));
  assert.ok(verification.includes(githubDmg.split('/').at(-1)));
  const bytes = Number(verification.match(/([\d,]+) bytes/)[1].replaceAll(',', ''));
  assert.ok(Number.isSafeInteger(bytes) && bytes > 0);
  const size = (bytes / 1e6).toFixed(1) + ' MB';
  assert.ok(home.includes('"fileSize": "' + size + '"'));
  assert.ok(home.includes(version + ' · Apple silicon · macOS 14+ · ' + size));
});

test('four direct download anchors stay in sync with the published version and settings', () => {
  const links = [...home.matchAll(/<a class="(?:nav-)?download" href="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(links, Array(4).fill(publishedDmg));
  assert.ok(home.includes('"downloadUrl": "' + publishedDmg + '"'));
  assert.ok(home.includes('href="' + publishedDmg + '.sha256"'));
  assert.ok(home.includes('href="' + release + '">Download from GitHub</a>'));
  for (const file of ['SKILL.md', 'llms.txt']) {
    assert.ok(read(file).includes(publishedDmg + '.sha256'), file);
    assert.ok(read(file).includes(release), file);
  }
  const watched = readdirSync(new URL('../../site/watch/', import.meta.url), {withFileTypes:true})
    .filter(entry => entry.isDirectory()).map(entry => 'watch/' + entry.name + '/');
  for (const dir of ['', 'privacy/', 'support/', 'terms/', ...watched]) {
    const html = read(dir + 'index.html');
    assert.equal(html.split('<script src="' + script + '" defer>').length, 2, dir);
    const qa = page('/' + dir + '?qa=1');
    const after = page('/', {session:qa.sessionStorage});
    after.click();
    assert.deepEqual(after.requests, [], dir);
  }
  assert.match(home, /href="\/privacy\/#download-statistics"/);
  for (const id of ['download-status','download-preference','exclude-downloads','download-statistics']) {
    assert.ok(privacy.includes('id="' + id + '"'));
  }
});

test('only version and approved button category leave the page, with no credentials, referrer or retry', async () => {
  const p = page('/?source=example#install');
  assert.equal(p.requests.length, 0);
  p.click();
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(p.requests, [{url:'https://counts.tailrove.com/v1/download', method:'POST',
    body:version+"|hero", mode:'cors', credentials:'omit', referrerPolicy:'no-referrer', redirect:'error', keepalive:true}]);
  assert.equal(p.localStorage.values.size + p.sessionStorage.values.size, 0);
  assert.doesNotThrow(() => page('/', {fetch() { throw new Error('blocked'); }}).click());
});

test('a direct GitHub installer fallback honors the same exclusions as the download host', () => {
  const p = page();
  p.click(githubDmg);
  assert.deepEqual(p.requests.map(r => r.body), [version+"|hero"]);
  const local = store();
  page('/privacy/#exclude-downloads', {local});
  for (const excluded of [page('/?qa=1'),page('/',{local})]) {
    excluded.click(githubDmg);
    assert.deepEqual(excluded.requests, []);
  }
});

test('no synthetic, cancelled, hidden, inactive or non-download clicks', () => {
  const p = page();
  for (const href of [null, release, dmg+'.sha256', dmg+'?test', dmg+'#fragment',
    dmg.replace('tailrove.com','tailrove.com.invalid'), dmg.replace('https:', 'http:'),
    dmg.replace(version, 'latest'), dmg.replace(version, version+'-rc.1'),
    dmg.replace(version, version+'-arm64-notarized'),
    githubDmg.replace('/TailRove/TailRove/', '/mriverodorta/TailRove/'),
    githubDmg.replace('github.com','github.com.invalid'), githubDmg.replace('-notarized',''),
    githubDmg.replace('/v'+version+'/', '/v0.0.0/'), githubDmg+'.sha256']) p.click(href);
  for (const event of [{isTrusted:false},{defaultPrevented:true},{button:1},{button:2}]) p.click(dmg,event);
  p.document.visibilityState = 'hidden';
  p.click();
  p.document.visibilityState = 'visible';
  p.navigator.userActivation.isActive = false;
  p.click();
  delete p.navigator.userActivation;
  p.click();
  assert.deepEqual(p.requests, []);
});

test('automation, privacy signals, QA, frames and other hosts are excluded', () => {
  for (const env of [{webdriver:true},{globalPrivacyControl:true},{doNotTrack:'1'},{msDoNotTrack:'yes'},
    ...['','Chrome-Lighthouse','Googlebot','HeadlessChrome','Playwright','TestCrawler'].map(userAgent => ({userAgent}))]) {
    const p = page();
    Object.assign(p.navigator, env);
    p.click();
    assert.deepEqual(p.requests, []);
  }
  const legacy = page();
  legacy.window.doNotTrack = '1';
  for (const p of [legacy, page('/',{frame:true}),page('http://tailrove.com/'),page('https://www.tailrove.com/'),
    page('http://localhost/'),page('https://tailrove.com.invalid/'),page('/watch/product-tour/')]) {
    p.click();
    assert.deepEqual(p.requests, []);
  }
  const qa = page('/?qa=1');
  qa.click();
  const after = page('/', {session:qa.sessionStorage});
  after.click();
  assert.deepEqual([...qa.requests,...after.requests], []);
  assert.equal(qa.localStorage.values.size,0);
});

test('one-click exclusion, reload, open tabs, clear and same-page fragment', () => {
  const local = store();
  const homeTab = page('/', {local});
  const settings = page('/privacy/#exclude-downloads', {local});
  assert.match(settings.status.textContent, /browser is excluded/);
  assert.equal(settings.location.hash, '#download-statistics');
  assert.deepEqual([...local.values.values()], ['1']);
  homeTab.click();
  const reopened = page('/', {local});
  reopened.click();
  assert.deepEqual([...homeTab.requests, ...reopened.requests], []);
  settings.events.button();
  assert.equal(local.values.size,0);
  homeTab.click();
  assert.equal(homeTab.requests.length,1);
  settings.events.button();
  assert.equal(local.values.size,1);
  settings.events.button();
  settings.location.hash = '#exclude-downloads';
  settings.events.hashchange();
  assert.match(settings.status.textContent, /browser is excluded/);
});

test('storage failures and unknown flags never count or falsely confirm an exclusion', () => {
  const fail = () => { throw new Error('storage denied'); };
  for (const key of ['local','session']) {
    for (const broken of [{getItem:fail},{setItem:fail},{removeItem:fail},{setItem() {}},{getItem:()=> 'invalid'}]) {
      const p = page('/', {[key]:{...store(),...broken}});
      p.click();
      assert.deepEqual(p.requests, []);
    }
  }
  const session = store();
  const failed = page('/privacy/#exclude-downloads', {local:{...store(),setItem:fail},session});
  assert.match(failed.status.textContent, /Could not save/);
  const homeTab = page('/', {session});
  homeTab.click();
  assert.deepEqual(homeTab.requests, []);
});

test('first connection stays visible and advanced setup is optional', () => {
  const setup = home.match(/<section class="setup" id="install">([\s\S]*?)<\/section>/)[1];
  const steps = setup.match(/<ol>([\s\S]*?)<\/ol>/)[1].split(/<li[ >]/).slice(1);
  assert.equal(steps.length, 3);
  assert.match(steps[0], /TailRove.*[\s\S]*Applications/);
  assert.match(steps[1], /id="remote-setup"[\s\S]*TailRemote Server/);
  assert.match(steps[2], /Discover/);
  for (const id of ['connection-help','verify-download','agent-install']) {
    assert.ok(setup.includes('<details id="' + id + '">'));
  }
  assert.ok(setup.includes('href="/watch/quick-connect/"'));
  assert.ok(setup.includes('shasum -a 256 -c ' + publishedDmg.split('/').at(-1) + '.sha256'));
  assert.ok(!setup.split('<details')[0].includes('shasum'));
});

test('Homebrew stays optional and its tap link never counts as an installer download', () => {
  const tap = 'https://github.com/TailRove/homebrew-tap';
  const command = 'brew install --cask tailrove/tap/tailrove';
  const setup = home.match(/<section class="setup" id="install">([\s\S]*?)<\/section>/)[1];
  const option = setup.match(/<details id="homebrew">([\s\S]*?)<\/details>/)[1];
  assert.ok(setup.indexOf(command) > setup.indexOf('</ol>'));
  assert.ok(option.includes('<code>' + command + '</code>'));
  assert.match(option, /class="command">.*<button type="button".*>Copy command<\/button>/);
  assert.ok(option.includes('href="' + tap + '"'));
  assert.match(option, /TailRemote Server/);
  assert.match(option, /Check for Updates/);
  assert.ok(read('llms.txt').includes(command));
  const p = page('/#homebrew');
  p.click(tap);
  assert.deepEqual(p.requests, []);
});

test('real installer buttons send only their fixed category and honor exclusions', () => {
  const pages = ['/', '/tailremote-client/', '/platforms/', ...['','es/','fr/','de/','ko/','zh-hans/','pt-br/','ja/'].map(prefix=>'/'+prefix+'setup/')];
  for (const path of pages) {
    const buttons = [...read(path.slice(1)+'index.html').matchAll(/href="([^"]+)" data-placement="([^"]+)"/g)];
    assert.equal(buttons.length, path==='/' ? 4 : 1, path);
    for (const [,href,placement] of buttons) {
      assert.equal(href,publishedDmg);
      const target = {closest:()=>({getAttribute:()=>href,dataset:{placement}})};
      const normal=page(path);
      normal.click(href,{target});
      assert.deepEqual(normal.requests.map(r=>r.body),[version+'|'+placement]);
      const local=store();
      page('/privacy/#exclude-downloads',{local});
      for (const excluded of [page(path+'?qa=1'),page(path,{local})]) {
        excluded.click(href,{target});
        assert.equal(excluded.requests.length,0);
      }
    }
  }
});
