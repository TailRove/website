import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { volumePresets } from '../../scripts/editorial/measurements.mjs';

const root = new URL('../../site/', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const home = read('index.html');
const installer = home.match(/"downloadUrl":\s*"([^"]+)"/)[1];

test('promote the right answer above incidental matches in tutorials', () => {
  const source = read('app.js');
  const index = home.match(/id="reading-index">([^<]+)<\/script>/)[1];
  const search = runInNewContext(
    source.slice(source.indexOf('const reading = ['),source.indexOf('function highlight(')) +
      'q => readingResults(normalize(q), normalize(q).split(" ")).find(row => row.primary)?.link.href',
    { select: () => ({ textContent:index }), document:{ createElement:() => ({}) } }
  );
  const tasks = {
    '/tailremote-client/':['tailremote','tail remote','TailRemote Client','tailremote.com','TailRemote app','tailremote mac','tail remote desktop','bookmark'],
    '/tailremote-client/#viewer':['tailremote download','which Mac','server','AirDrop','Set Up Another Mac'],
    '/platforms/':['pricing','price','free','subscription','Windows','iPhone','iPad','Linux'],
    '/platforms/#mobile':['TailRemote iOS'],
    '/platforms/#mac':['Intel'],
    '/platforms/#updates':['release feed'],
    '/terms/#mac':['open source'],
    '/privacy/':['privacy'],
    '/security/':['safe','security'],
    '/tailrove-continuity/':['Continuity','Take Control','Sessions','switch devices'],
    '/security/#versions':['2.6.1','host key','verify host key','request approval','Direct TLS'],
    '/security/#route':['Tailscale only'],
    '/security/#companion':['both Macs'],
    '/press/':['press kit'],
    '/setup/':['download','install','setup'],
    '/setup/#host':['permissions'],
    '/compare/tailremote-browser/':['no browser','browser'],
    '/compare/apple-screen-sharing/':['Apple Screen Sharing'],
    '/compare/jump-desktop/':['Jump Desktop'],
    '/compare/':['Screens 5','AnyDesk'],
    '/blog/headless-mac-mini/':['Mac mini','headless'],
    '/blog/lan-vs-tailscale/':['LAN vs Tailscale'],
    '/blog/remote-file-transfer/':['transfer files','copy files'],
    '/blog/tailremote-connection-troubleshooting/':['connection failed','certificate'],
    '/blog/from-browser-to-tailrove/':['browser keyboard'],
    '#current-updates':['TailRemote Client update'],
    '#verify-download':['verify download'],
    '#homebrew':['install with homebrew']
  };
  for (const [path,queries] of Object.entries(tasks)) {
    const [page,hash] = path.split('#');
    const html = read(page.slice(1)+'index.html');
    if (hash) assert.ok(html.includes('id="'+hash+'"'),path);
    for (const q of queries) assert.equal(search(q),path,q);
  }
  for (const q of ['command tab','two monitors','virtual display','audio','Tailscale','low latency']) {
    assert.equal(search(q),undefined,'keep tutorials first for '+q);
  }
});

test('the viewer installer precedes disconnection and each translation links directly to it', () => {
  const guide = read('tailremote-client/index.html').split('id="switch"')[1].split('</section>')[0];
  assert.ok(guide.includes(installer) && guide.indexOf(installer)<guide.indexOf('disconnect'));
  const setup = [...read('sitemap.xml').matchAll(/<loc>https:\/\/tailrove\.com\/([^<]*setup\/)<\/loc>/g)];
  assert.equal(setup.length,8);
  for (const [,path] of setup) {
    const page = read(path+'index.html');
    assert.ok(page.includes('href="'+installer+'" data-placement="guide"'));
    assert.match(page,/href="https:\/\/tailremote\.com\//);
  }
});

test('platform notifications link to current availability and identify each release', () => {
  const feed = read('platforms/feed.xml');
  const page = read('platforms/index.html');
  const ids = new Set([...feed.matchAll(/<guid isPermaLink="false">([^<]+)<\/guid>/g)].map(m=>m[1]));
  assert.equal(ids.size,4);
  assert.ok(feed.includes(installer.match(/TailRove-([\d.]+)(?:-arm64-notarized)?\.dmg/)[1]));
  for (const target of ['mac','mobile','windows','linux']) {
    assert.ok(page.includes('id="'+target+'"'));
    assert.ok(feed.includes('<link>https://tailrove.com/platforms/#'+target+'</link>'));
  }
});

test('guide previews use their own images and the control recording has a text alternative', () => {
  const files = readdirSync(new URL('assets/share/', root)).filter(name=>name.endsWith('.jpg'));
  assert.ok(files.length >= 9);
  for (const file of files) {
    const page = read(file.slice(0,-4)+'/index.html');
    for (const label of ['og:image','twitter:image']) {
      assert.ok(page.includes(label+'" content="https://tailrove.com/assets/share/'+file+'"'),file);
    }
  }
  const guide = read('multi-monitor-remote-desktop/index.html');
  assert.match(guide,/<video [^>]*aria-describedby="toolbar-text"[^>]*display-controls\.mp4"/);
  assert.match(guide,/<figcaption id="toolbar-text">[^<]+example displays/);
});

test('traffic uses the median of per-run totals, counting both simultaneous streams', () => {
  const rates = volumePresets(read('blog/lan-vs-tailscale/runs.csv'));
  assert.deepEqual(rates.map(r=>r.mbps.toFixed(3)), ['6.813','6.849','15.177','15.270']);
  assert.equal((rates[2].mbps * 3600 / 8000).toFixed(2),'6.83');
});
