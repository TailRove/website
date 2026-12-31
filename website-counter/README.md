# Website download counts

This optional Cloudflare Worker counts eligible clicks on the Mac installer at
tailrove.com. The website links directly to the installer on downloads.tailrove.com. Older pages link to GitHub. The app, updater,
command-line downloads, and GitHub releases do not call this Worker.

## Deployment order

Apply the additive, idempotent `schema.sql` to the existing D1 database first.
Deploy the worker second, then the website. The old worker rejects the new body.
Legacy pages still contribute to `download_clicks` without a placement. The worker
batches both writes for new pages. Do not add placement counts to total clicks.
The seven fixed labels represent four homepage actions and the setup, switch
and platforms pages. The guide category groups every language.

## Read the counts

In the Cloudflare dashboard, open D1 → tailrove-downloads → Console. Run

```sql
SELECT version, SUM(clicks) AS total, MAX(day_utc) AS last_day
FROM download_clicks GROUP BY version ORDER BY last_day DESC;
```

For daily results, use the Data tab or run

```sql
SELECT day_utc, version, clicks FROM download_clicks ORDER BY day_utc DESC, version;
```

Compare placements within a release, allowing for legacy clicks without placement.

```sql
SELECT day_utc, version, placement, clicks
FROM download_placements ORDER BY day_utc DESC, version, placement;
```

There is no public reporting API or per-click table. The Worker writes only a UTC
day, the published version, a fixed placement category and totals. No user identifier, IP, device or
account is saved in D1. Worker logs and traces are off. The hosting providers
still process standard network requests.

Counts measure clicks, not completed downloads, installations or unique people.
Repeats may count. Privacy signals, blocked storage, script blockers, caching,
request failures, browser compatibility and the shared burst limit can cause
undercounting. Client checks and HTTP headers cannot authenticate a person or
eliminate deliberate forgeries. Do not use these numbers for billing.

## Keep personal and release traffic out

- Open <https://tailrove.com/privacy/#exclude-downloads> once in each regular
  browser profile. Check for the confirmation. Repeat after clearing site
  storage, switching profiles or starting a new private browsing session.
- Use <https://tailrove.com/?qa=1> for manual and automated website tests in
  the same tab. For automation, also block or intercept the counter URL before
  navigation. Never submit production clicks as a release check.
- Keep testing actual downloads via direct installer URLs. Check checksum links
  independently. No app or updater changes are needed.

## Maintain the Worker

Use Node 24 or later and Wrangler 4. From this directory, run
`node --test worker.test.mjs` and `wrangler deploy --dry-run --no-autoconfig`.
Tests run against an in-memory database and the repository's homepage.
The Worker confirms the version against the live homepage, so changing a
release version needs no Worker deployment. Keep the canonical
installer URL and the link pattern in sync with the website.

For an authorized deployment, sign in with Wrangler and confirm the account.
Copy `wrangler.jsonc` to the ignored `wrangler.local.jsonc`. Replace the
placeholder with the existing tailrove-downloads ID from `wrangler d1 list`.
Keep this file and credentials out of Git. For first-time provisioning only,
create the database and apply `schema.sql` to it with Wrangler D1.
Deploy with `wrangler deploy -c wrangler.local.jsonc --no-autoconfig`.
GitHub Pages deploys only the static site. Deploy the Worker separately.
