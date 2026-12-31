import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, statSync} from 'node:fs';
import {posts, features} from '../../scripts/editorial/blog.mjs';

const site = new URL('../../site/', import.meta.url);
const read = name => readFileSync(new URL(name, site), 'utf8');
const anchors = {
  'macbook-two-monitors': ['local', 'place', 'leave'],
  'from-browser-to-tailrove': ['bookmark', 'save', 'check'],
  'first-tailremote-connection': ['host', 'outside', 'handoff'],
  'headless-mac-mini': ['prepare', 'test', 'trouble'],
  'manage-multiple-macs': ['save', 'route', 'recover'],
  'office-mac-from-home': ['office', 'home', 'finish'],
  'playback-buffer': ['result', 'method', 'live', 'measure'],
};

test('blog index, chapter links, feed and social cards agree', () => {
  const index = read('blog/index.html');
  const feed = read('blog/feed.xml');
  const slugs = new Set(posts.map(p => p[1]));
  const covers = new Set();
  assert.equal(slugs.size, posts.length);
  for (const slug of Object.keys(anchors)) assert.ok(slugs.has(slug), slug);
  for (const slug of slugs) {
    const url = `https://tailrove.com/blog/${slug}/`;
    const page = read(`blog/${slug}/index.html`);
    assert.ok(index.includes(`href="/blog/${slug}/"`));
    assert.ok(feed.includes(`<guid>${url}</guid>`));
    assert.ok(page.includes(`rel="canonical" href="${url}"`));
    assert.equal(page.match(/<h1>/g)?.length, 1);
    const ids = [...page.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
    assert.equal(ids.length, new Set(ids).size);
    for (const id of anchors[slug] || []) assert.ok(ids.includes(id), slug + '#' + id);
    for (const [,id] of page.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(id), id);
    for (const [,next] of page.matchAll(/href="\/blog\/([^"/]+)\/"/g)) {
      assert.ok(slugs.has(next) && next !== slug, next);
    }
    const {key, film, alt} = features[slug];
    assert.ok(alt && !covers.has(key));
    covers.add(key);
    for (const size of [480,896,1600]) {
      const file = `assets/journal/${key}-${size}.webp`;
      assert.ok(page.includes(file) && index.includes(file));
      assert.ok(statSync(new URL(file,site)).size > 0);
    }
    assert.ok(page.includes(`property="og:image" content="https://tailrove.com/assets/journal/${key}-1600.webp"`));
    assert.match(page, /<video [^>]*controls [^>]*preload="none"/);
    assert.ok(page.includes(`/videos/${film}.mp4`));
    const [,path] = page.match(/<track kind="captions" [^>]*src="\/([^"]+\/)captions.vtt"/);
    assert.match(read(path+'captions.vtt'), /^WEBVTT/);
    assert.ok(page.includes(`href="/${path}#transcript"`));
    assert.match(read(path+'index.html'), /id="transcript"/);
  }
});

test('the comparison tables contain every simulated gap and wait value', () => {
  const page = read('blog/playback-buffer/index.html');
  const rows = read('blog/playback-buffer/results.csv').trim().split(/\r?\n/).slice(1);
  const tables = new Map([...page.matchAll(/<table data-result="([^"]+)"[^>]*>([\s\S]+?)<\/table>/g)]
    .map(([,key,body]) => [key, body]));
  assert.equal(tables.size, 6);
  assert.equal(rows.length, 18);
  for (const line of rows) {
    const [fps, delay, mode, gap, wait] = line.split(',');
    const table = tables.get(fps + '-' + delay);
    const row = table.split('</tr>').find(r => r.includes(`>${mode}</th>`));
    assert.deepEqual([...row.matchAll(/<td>([\d.]+) ms/g)].map(m=>m[1]), [gap, wait]);
  }
});

test('article instructions render as native lists with working chapter links', () => {
  for (const [, slug, , , ...sections] of posts) {
    const page = read('blog/' + slug + '/index.html');
    const copy = page.split('<div class="copy">')[1].split('</article>')[0];
    assert.doesNotMatch(copy, /\*\*|`|\]\(/, slug);
    for (const [id, heading, ...blocks] of sections) {
      if (heading) assert.ok(copy.includes('href="#' + id + '"'), slug + '#' + id);
      const section = copy.split('<section id="' + id + '">')[1].split('</section>')[0];
      for (const [prefix, tag] of [['1. ', 'ol'], ['- ', 'ul']]) {
        const expected = blocks.filter(block => block.startsWith(prefix)).map(block => block.split('\n').length);
        const lists = [...section.matchAll(new RegExp('<' + tag + '>(.*?)</' + tag + '>', 'gs'))];
        assert.deepEqual(lists.map(m => m[1].split('<li>').length - 1), expected, slug + '#' + id);
      }
    }
  }
});
