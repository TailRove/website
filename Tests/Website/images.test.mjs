import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, statSync} from 'node:fs';

const site = new URL('../../site/', import.meta.url);
const read = file => readFileSync(new URL(file, site), 'utf8');
const home = read('index.html');
const sitemap = read('sitemap.xml');
const origin = 'https://tailrove.com/';
const images = home.match(/data-poster="(https:\/\/media\.tailrove\.com\/web\/images-[0-9a-f]{16}\/)cover-1024\.webp"/)[1];
const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([,url]) => url);

test('shared website assets reuse the same cache keys and retain the original favicon', () => {
  const css = home.match(/style\.css\?v=[0-9a-f]{12}/)[0];
  assert.ok(statSync(new URL('assets/mark.webp', site)).size < statSync(new URL('assets/icon.png', site)).size);
  for (const url of pages) {
    assert.ok(url.startsWith(origin));
    const html = read(url.slice(origin.length) + 'index.html');
    assert.ok(html.includes(css), url);
    assert.match(html, /<link rel="icon" href="\/?assets\/icon\.png"/);
    assert.match(html, /<img [^>]*src="\/?assets\/mark\.webp"/);
  }
});

test('responsive landscapes retain local originals and use width-specific variants', () => {
  for (const scene of ['alpine','sunset']) {
    const tag = home.match(/<img [^>]+>/g).find(img => img.includes('assets/' + scene + '.webp'));
    assert.ok(tag.includes('sizes='));
    for (const width of [256,400,560,800,1080]) {
      assert.ok(tag.includes(images + scene + '-' + width + '.webp ' + width + 'w'));
    }
  }
});

test('each watch page shares one poster across the player, preload, structured data and sitemap', () => {
  const posters = new Set();
  for (const url of pages.filter(url => url.startsWith(origin + 'watch/'))) {
    const html = read(url.slice(origin.length) + 'index.html');
    const poster = html.match(/<video [^>]*poster="([^"]+)"/)[1];
    assert.ok(poster.startsWith(images) && poster.endsWith('-1024.webp'));
    assert.ok(html.includes('rel="preload" href="' + poster + '" as="image"'));
    assert.ok(html.includes('"thumbnailUrl": "' + poster + '"'));
    assert.ok(sitemap.includes('<video:thumbnail_loc>' + poster + '</video:thumbnail_loc>'));
    assert.match(html, /<img [^>]*-416\.webp"/);
    posters.add(poster);
  }
  assert.equal(posters.size, 26);
});
