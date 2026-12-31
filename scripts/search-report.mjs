// Offline only. Work with aggregate data outside site/ and source control.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const date = (s) => {
  assert.match(s, /^\d{4}-\d{2}-\d{2}$/);
  const t = Date.parse(s);
  assert.equal(new Date(t).toISOString().slice(0, 10), s);
  return t / 86400000;
};
function count(n) {
  if (n === '') return null;
  assert.match(n, /^\d+$/);
  assert.ok(Number.isSafeInteger(Number(n)));
  return Number(n);
}
const shown = (x) => (x === null ? '—' : x);
const change = (now, then) => {
  if (now === null || then == null) return '—';
  return (now > then ? '+' : '') + (now - then);
};
export function report(csv) {
  const [header, ...lines] = csv.trim().split(/\r?\n/);
  assert.equal(
    header,
    'start,end,google_impressions,google_clicks,google_ai_impressions,bing_ai_citations,bing_cited_pages'
  );
  assert.ok(lines.length, 'Add a period');
  const rows = lines
    .map((line) => {
      const [start, end, ...metrics] = line.split(',');
      const days = date(end) - date(start) + 1;
      assert.ok(days > 0);
      assert.equal(metrics.length, 5);
      return { start, end, days, values: metrics.map(count) };
    })
    .sort((a, b) => a.start.localeCompare(b.start));
  const out = [
    '# TailRove search visibility',
    '',
    '| Period | Google impressions | Change | Clicks | Google AI impressions | Bing AI citations | Change | Cited pages |',
    '|---|---:|---:|---:|---:|---:|---:|---:|',
  ];
  for (const [i, row] of rows.entries()) {
    const prev = rows[i - 1];
    if (prev) assert.ok(row.start > prev.end, 'Overlapping periods');
    const ref = prev && row.days === prev.days && date(row.start) - date(prev.end) === 1 ? prev.values : [];
    const [imp, clicks, ai, cites, pages] = row.values;
    out.push(
      '| ' +
        [
          row.start + ' to ' + row.end,
          imp,
          change(imp, ref[0]),
          clicks,
          ai,
          cites,
          change(cites, ref[3]),
          pages,
        ]
          .map(shown)
          .join(' | ') +
        ' |'
    );
  }
  out.push(
    '',
    'Only consecutive periods of equal length show a change. A dash means unavailable. Google AI impressions can overlap web impressions. Bing citations count references, not clicks.'
  );
  return out.join('\n');
}

// One known page, language and query group per row. Do not sum overlapping
// dimensions or assume that unreported search queries have no impressions.
export function segments(csv) {
  const [header,...lines]=csv.trim().split(/\r?\n/);
  assert.equal(header,'start,end,path,language,query_group,google_impressions,google_clicks,google_ai_impressions,bing_ai_citations');
  assert.ok(lines.length,'Add a segment');
  const rows=lines.map(line=>{
    const [start,end,path,language,group,...values]=line.split(',');
    assert.equal(values.length,4);
    assert.match(path,/^\/(?:[a-z0-9-]+\/)*$/);
    assert.match(language,/^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/);
    assert.match(group,/^(all|tailrove|tailremote|other)$/);
    const days=date(end)-date(start)+1;
    assert.ok(days>0);
    return {start,end,days,key:[path,language,group].join(' · '),values:values.map(count)};
  }).sort((a,b)=>a.key.localeCompare(b.key)||a.start.localeCompare(b.start));
  const prior=new Map();
  const out=[
    '# Visibility by landing page',
    '',
    '| Page · language · query group | Period | Google web | Change | Clicks | Google AI | Change | Bing citations | Change |',
    '|---|---|---:|---:|---:|---:|---:|---:|---:|',
  ];
  for (const row of rows) {
    const last=prior.get(row.key);
    if(last) assert.ok(row.start>last.end,'Overlapping periods for '+row.key);
    const previous=last && last.days===row.days && date(row.start)===date(last.end)+1 ? last.values : [];
    const [web,clicks,ai,bing]=row.values;
    out.push('| '+[row.key,row.start+' to '+row.end,web,change(web,previous[0]),clicks,ai,change(ai,previous[2]),bing,change(bing,previous[3])].map(shown).join(' | ')+' |');
    prior.set(row.key,row);
  }
  return out.concat('','A dash means unknown. Compare each segment with itself. Do not add query groups, AI impressions or citations to web totals.').join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const grouped = process.argv[2] === '--segments';
  const path = process.argv[grouped ? 3 : 2];
  assert.ok(path, 'Pass the private aggregate CSV path');
  console.log((grouped ? segments : report)(readFileSync(path, 'utf8')));
}
