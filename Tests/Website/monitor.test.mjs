import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkRedirects, verifySite, notify } from '../../scripts/search-release.mjs';
import { comparisons } from '../../scripts/editorial/comparisons.mjs';
import { segments } from '../../scripts/search-report.mjs';
import { summarize } from '../../scripts/editorial/measurements.mjs';

const base = 'https://tailrove.com';
const read = path => readFileSync(new URL('../../site'+path, import.meta.url),'utf8');
const routes = (url,opts) => {
  assert.equal(opts.method,'HEAD');
  assert.equal(opts.redirect,'manual');
  const {pathname,search}=new URL(url);
  return Response.redirect(base+pathname+search,301);
};
const site = (url,opts) => {
  if (opts.method === 'HEAD') return routes(url,opts);
  assert.equal(opts.redirect,'error');
  assert.equal(new URL(url).origin,base);
  const path=new URL(url).pathname;
  return new Response(read(path+(path.endsWith('/')?'index.html':'')));
};

test('post-deployment checks reject stale sitemap, noindex headers and broken redirects',async()=>{
  await verifySite(site);
  await assert.rejects(verifySite((url,opts)=>url.endsWith('.xml')?new Response('old'):site(url,opts)),/stale/);
  await assert.rejects(verifySite((url,opts)=>{
    const response=site(url,opts);
    if(url===base+'/blog/') response.headers.set('x-robots-tag','noindex');
    return response;
  }),/blog/);
  await assert.rejects(checkRedirects(()=>Response.redirect(base+'/',301)),/lost/);
  await assert.rejects(checkRedirects(()=>Response.redirect(base+'/',302)),/permanent/);
});

test('wait for a stale page once per batch, never repeat a post', async()=>{
  const calls=[], waits=[];
  const request=async(url,opts)=>{
    calls.push(url);
    if (opts.method==='POST') return new Response('',{status:503});
    if (url.endsWith('/public-key.txt')) return new Response('public-key');
    if (url.endsWith('/blog/') && waits.length===0) return new Response('',{status:404});
    return site(url,opts);
  };
  await assert.rejects(notify([base+'/',base+'/blog/'],'public-key',request,
    {delays:[10,20],wait:n=>waits.push(n)}),/IndexNow returned 503/);
  assert.deepEqual(waits,[10]);
  assert.deepEqual(calls,[base+'/public-key.txt',base+'/',base+'/blog/',base+'/blog/','https://api.indexnow.org/indexnow']);
});

test('comparison decisions, source notes, accessible labels and reference data agree',()=>{
  const hub=read('/compare/index.html'), reference=read('/llms-full.txt');
  for (const {slug,target,rows,columns} of comparisons) {
    const path='/compare/'+slug+'/';
    const page=read(path+'index.html');
    assert.ok(hub.includes('id="'+target+'"'));
    assert.ok(hub.includes('href="'+path+'"'));
    assert.ok(page.includes('id="evidence"'));
    assert.ok(page.includes('id="differences"'));
    assert.ok(read('/sitemap.xml').includes('<loc>'+base+path+'</loc><lastmod>'));
    assert.ok(reference.includes(base+path));
    assert.equal(page.match(/<dl>/g).length,rows.length);
    for(const name of columns) assert.equal(page.split('<dt>'+name+'</dt>').length,rows.length+1);
    for (const [,left,right] of rows) {
      assert.ok(reference.includes(left) && reference.includes(right),slug);
    }
  }
});

test('segment deltas require the same page, dates, language and query filters',()=>{
  const rows = [
    'start,end,path,language,query_group,google_impressions,google_clicks,google_ai_impressions,bing_ai_citations',
    '2026-12-01,2026-12-05,/setup/,en,tailremote,1,0,0,',
    '2026-12-01,2026-12-05,/setup/,en,other,2,0,,',
    '2026-12-06,2026-12-10,/setup/,en,tailremote,4,0,2,3'
  ].join('\n');
  assert.ok(segments(rows).includes('4 | +3 | 0 | 2 | +2 | 3 | —'));
  assert.throws(()=>segments(rows.replace('other','tailremote')),/Overlapping/);
  assert.throws(()=>segments(rows.replace('/setup/','/setup/?id=1')));
  assert.ok(!segments(rows.replace('12-06','12-07')).includes('+3'));
});


test('all 20 measured sessions agree with the HTML, CSV, structured data and text summary',()=>{
  const path='/blog/lan-vs-tailscale/';
  const html=read(path+'index.html');
  const csv=read(path+'runs.csv');
  const text=read('/llms-full.txt');
  const groups=summarize(csv);
  const dataset=JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]).hasPart;
  assert.equal(dataset.distribution.contentUrl,base+path+'runs.csv');
  assert.equal(dataset.distribution.encodingFormat,'text/csv');
  assert.ok(html.includes('id="measurements"'));
  assert.equal(groups.length,3);
  for (const {label,results} of groups) {
    assert.ok(text.includes(label));
    for(const {cells} of results)for(const {median,range} of cells) {
      assert.ok(text.includes(median+' ['+range+']'));
      assert.ok(html.includes('<td>'+median+'<small>'+range+'</small></td>'));
    }
  }
  const peaks=groups[0].results[0].cells;
  assert.deepEqual(peaks.map(cell=>cell.median),['171.5','177.0']);
  for (const {median} of peaks) assert.ok(html.includes('<strong>'+median+' ms'));
  assert.throws(()=>summarize(csv.replace('direct-sampled','unverified')));
  assert.throws(()=>summarize(csv.replace('1920x1242','640x414')));
  assert.throws(()=>summarize(csv.replace('run,setup','run,private,setup')));
  assert.throws(()=>summarize(csv.trim().split('\n').slice(0,-1).join('\n')));
});

test('the timing graphic separates ping runs from controls and preserves missing intervals',()=>{
  const path='/blog/lan-vs-tailscale/';
  const rows=read(path+'timing.csv').trim().split('\n').slice(1).map(line=>line.split(','));
  const page=read(path+'index.html');
  const median=values=>{
    const sorted=values.toSorted((a,b)=>a-b);
    return (sorted[Math.floor((sorted.length-1)/2)] + sorted[Math.floor(sorted.length/2)])/2;
  };
  const chart=page.split('<figure class="experiment cadence">')[1].split('</figure>')[0];
  const svg=Array.from(chart.matchAll(/<svg[^>]*>(.*?)<\/svg>/g),m=>m[1]);
  assert.equal(svg.length,2);
  for (const [idx,count] of [57,57,66,58].entries()) {
    const id=String(101+idx), events=rows.filter(r=>r[0]===id);
    assert.equal(events.length,count);
    // CSV times have four decimal places. Subtract integer ticks before rounding milliseconds.
    const start=events.map(r=>Math.round(10000*Number(r[3])));
    const spacing=median(start.slice(1).map((t,i)=>(t-start[i])/10));
    assert.ok(page.includes(Math.round(spacing)+' ms'));
    if(idx>=2) continue;
    const burst=median(events.filter(r=>r[5]!=='').map(r=>Number(r[5])));
    assert.ok(page.includes(burst.toFixed(2)+' ms'));
    assert.equal(svg[idx].match(/<rect /g).length,start.filter(t=>t<50000).length);
  }
  assert.equal(rows.filter(r=>r[1]==='Tail'&&r[5]==='').length,1);
  const streams=read(path+'runs.csv').trim().split('\n').slice(1).map(line=>line.split(','));
  assert.ok(streams.every(r=>Number(r[17])>0 && r[18]==='0'));
  for(const route of ['LAN','Tail']) {
    const sums=new Map();
    for(const row of streams.filter(r=>r[2]===route && r[3]==='2')) {
      sums.set(row[0],(sums.get(row[0])||0)+Number(row[14]));
    }
    assert.equal(sums.size,5);
    assert.ok(page.includes(median([...sums.values()]).toFixed(2)+' Mbps'));
  }
});

test('versioned control examples use local images and keep the main player first',()=>{
  for(const slug of ['lan-pairing','connection-details','switch-displays','grab-audio','shared-clipboard']){
    const page=read('/watch/'+slug+'/index.html');
    const mark=page.indexOf('<figure class="reference">');
    assert.ok(mark>page.indexOf('</video>'));
    const figure=page.slice(mark,page.indexOf('</figure>',mark));
    assert.match(figure,/TailRove 1\.10\.3 controls with example settings/);
    const [_,path]=figure.match(/href="(\/assets\/controls\/[a-z]+\.webp)"/);
    assert.ok(figure.includes('src="'+path+'"'));
    assert.match(figure,/loading="lazy".+alt="[^"]+"/);
    assert.ok(read(path).startsWith('RIFF'));
  }
});
