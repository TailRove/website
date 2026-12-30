// Optional artwork refresh only. Regular Pages releases need no image tools.
// Run with Sharp 0.35.6 installed in a temporary copy. See docs/website-images.md.
import {createHash} from 'node:crypto';
import {mkdirSync, readdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';

if (!process.argv[2]) throw new Error('Specify an empty staging directory outside the repository');
const site = fileURLToPath(new URL('../site/', import.meta.url));
const output = resolve(process.argv[2]);
const digest = createHash('sha256');
const files = new Map();
async function encode(source, width, quality, name) {
  const data = await sharp(join(site, source)).resize({width, withoutEnlargement: true})
    .webp({quality, effort:6, smartSubsample:true}).toBuffer();
  if (data.length >= readFileSync(join(site, source)).length) throw new Error('No savings for ' + name);
  files.set(name, data);
  digest.update(name).update(data);
}
for (const scene of ['alpine','sunset']) {
  for (const width of [256,400,560,800,1080]) {
    await encode('assets/' + scene + '.webp', width, 87, scene + '-' + width + '.webp');
  }
}
for (const file of readdirSync(join(site,'video')).filter(f => f.endsWith('.webp')).sort()) {
  const id = file.slice(0,-5);
  for (const [width, quality] of [[128,79], [416,82], [1024,85]]) {
    await encode('video/' + file, width, quality, id + '-' + width + '.webp');
  }
}
// Use a small local logo on all pages, even when the media origin is unavailable.
// Preserve the full-resolution public favicon and social sharing URLs.
await encode('assets/icon.png', 144, 92, 'mark.webp');
const directory = join(output, 'images-' + digest.digest('hex').slice(0,16));
mkdirSync(output, {recursive:true});
mkdirSync(directory);
for (const [file,data] of files) writeFileSync(join(directory,file),data);
console.log(directory);
