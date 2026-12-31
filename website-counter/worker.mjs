// Website-only. Never proxy the installer or send request headers to the site.
const site = 'https://tailrove.com';
const endpoint = 'https://counts.tailrove.com/v1/download';
const semver = /^(?:0|[1-9]\d{0,2})\.(?:0|[1-9]\d{0,2})\.(?:0|[1-9]\d{0,2})$/;
const addClick = `INSERT INTO download_clicks (day_utc, version, clicks)
  VALUES (date('now'), ?, 1)
  ON CONFLICT(day_utc, version) DO UPDATE SET clicks = clicks + 1`;

const placements = new Set(['nav','hero','install','footer','guide','switch','platforms']);
const addPlacement = `INSERT INTO download_placements (day_utc, version, placement, clicks)
  VALUES (date('now'), ?, ?, 1)
  ON CONFLICT(day_utc, version, placement) DO UPDATE SET clicks = clicks + 1`;

function response(status) {
  return new Response(null, { status, headers: {
    'Access-Control-Allow-Origin': site,
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  } });
}

function eligible(request) {
  const h = request.headers;
  if (h.get('Origin') !== site || h.get('Sec-Fetch-Site') !== 'same-site' ||
      h.get('Sec-Fetch-Mode') !== 'cors' || h.get('Sec-Fetch-Dest') !== 'empty') return false;
  if (h.get('DNT') === '1' || h.get('Sec-GPC') === '1' || h.has('Authorization') ||
      h.has('Purpose') || h.has('Sec-Purpose') || h.has('X-TailRove-QA')) return false;
  const ua = h.get('User-Agent') || '';
  if (!ua || /bot|spider|crawl|headless|lighthouse|playwright|puppeteer|selenium|curl|wget|python|node|httpclient|github-actions/i.test(ua)) return false;
  return /^text\/plain(?:;\s*charset=utf-8)?$/i.test(h.get('Content-Type') || '') &&
    !h.has('Content-Encoding') && /^(?:[5-9]|1[0-9]|2[01])$/.test(h.get('Content-Length') || '');
}

// Restrict the key space to the real installer. Future versions follow the homepage
// automatically. A stale cache at release time may briefly undercount clicks.
async function advertised(version) {
  const result = await fetch(site + '/', {
    redirect: 'manual',
    cf: { cacheEverything: true, cacheTtl: 60 },
  });
  if (result.status !== 200) return false;
  const link = `https://github.com/TailRove/TailRove/releases/download/v${version}/TailRove-${version}-arm64-notarized.dmg`;
  const installer = `https://downloads.tailrove.com/TailRove-${version}.dmg`;
  const html = await result.text();
  return [link, installer].some(url => html.includes(`href="${url}"`));
}

export default {
  async fetch(request, env) {
    if (request.url !== endpoint || request.method !== 'POST') return response(404);
    if (!eligible(request)) return response(204);
    try {
      // Older cached pages send just the version. Preserve existing totals.
      const parts = (await request.text()).split('|');
      const [version, placement] = parts;
      if (parts.length > 2 || (parts.length === 2 && !placements.has(placement))) return response(204);
      if (!semver.test(version)) return response(204);
      // One shared bucket per location. Never use an IP or a device as the key.
      if (!(await env.BURST.limit({ key: 'downloads' })).success) return response(429);
      if (!await advertised(version)) return response(204);
      const total = env.COUNTS.prepare(addClick).bind(version);
      if (placement) {
        await env.COUNTS.batch([total, env.COUNTS.prepare(addPlacement).bind(version, placement)]);
      } else {
        await total.run();
      }
      return response(204);
    } catch {
      // Drop failures without logging data, queueing events or requesting retries.
      return response(503);
    }
  },
};
