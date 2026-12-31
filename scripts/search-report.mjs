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
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const path = process.argv[2];
  assert.ok(path, 'Pass the private aggregate CSV path');
  console.log(report(readFileSync(path, 'utf8')));
}
