# Search and editorial workflow

The static pages share the existing design. Under `scripts/editorial/`, edit `stories/<slug>.mjs` for article copy, `blog.mjs` for the catalog and related links, `figures.mjs` for interactive figures, `comparisons.mjs` for reviewed comparisons, `guides.mjs` for guides and platform status, `setup.mjs` for setup translations and `lessons.mjs` for watch-page troubleshooting. Keep stable URLs, including watch-page slugs, homepage fragments and media URLs.

1. Add a publication date, slug, title, summary and sections. Register a unique cover key and alt text in `blog.mjs`. Supply 480, 896 and 1600 pixel wide 16:9 WebP images under `site/assets/journal/`. Match the tutorial ID to the film catalog. Place the diagram and tutorial after named sections. Keep draft or private material outside the served tree. Use the real first publication date at launch. Keep original publication dates and slugs. Set `revised` in the article’s feature metadata for substantial later edits. This updates the visible dateline, sitemap and dateModified. Comparison reviews have separate dates in `build.mjs`. Cite vendor documents, disclose the publisher, and distinguish procedures from measured results.
2. Run `node scripts/build-watch.mjs`. Inspect the generated HTML, sitemap, RSS, local language links and plain-text references together. Update `site/llms.txt` by hand when availability or installation changes. Regenerate `llms-full.txt` with the same command.
3. Run `node scripts/build-watch.mjs --check` and `node --test Tests/Website/*.test.mjs website-counter/worker.test.mjs`. The Pages job checks static generation and website tests before uploading. Avoid changing the download counter or installer to track SEO.
4. Preview on loopback from the repository root with `python3 -m http.server --bind 127.0.0.1 --directory site 8080`. Start at http://127.0.0.1:8080/?qa=1 and stop the server after review. Use a browser for XML, captions, actual playback, keyboard navigation and layout checks.
5. Before publication verify app status with the release owner. Match the main FAQ, platform page, policies, mobile help, all download destinations and the short AI guide. Keep translated controls aligned with the shipped UI. Have native speakers review new translations. Do not market test builds as available. Review the native client and server as separate products.

## Discovery after publication and authorization

- Keep the canonical host on HTTPS. Old or www addresses should redirect to the equivalent canonical URL. A sitemap entry itself must return 200 without a redirect. Preserve the existing sitemap URL. Check the host on [Search Console](https://search.google.com/search-console/) before requesting indexing. Submit only changed, useful pages.
- In [Bing Webmaster Tools](https://www.bing.com/webmasters/help/add-and-verify-site-12184f8b), use the verified Search Console property import after owner approval, or choose a manual verification method. Review the requested access. Do not copy credentials or account data into this repository. Inspect https://tailrove.com/sitemap.xml and check crawl results. No Bing verification is implied by site generation.
- For [IndexNow](https://www.indexnow.org/en_gb/documentation), preview the candidate list with `node scripts/search-release.mjs` in a working tree. After a commit, pass `--preview PREVIOUS_LIVE_SHA`. This command does not contact the service. To enable future notifications, explicitly configure the GitHub Actions repository variable INDEXNOW_PUBLIC_KEY with a dedicated public verification value. This value becomes publicly readable. Never use an API key or account secret. Default deployments omit the feature.
- After enabling, a disposable CI checkout writes the verification file into the artifact. A push compares changed HTML against the prior commit. Multiple-commit pushes can exceed checkout depth. In that case the workflow skips notification. From a clean checkout matching production with both commits present, supply the same public environment value and run `node scripts/search-release.mjs --submit PREVIOUS_LIVE_SHA` only after approval. It verifies the key and the exact live HTML before one batch. A 202 receipt can await validation. Submissions cannot ensure indexing. Removed URLs require separate review.
- The optional VERIFY_PUBLISHED_SITE repository variable set to true checks all sitemap destinations after Pages deploys. The standalone command is `node scripts/search-release.mjs --verify`. The read-only search-watch workflow uses the same opt-in for weekly checks. It can also run manually after opt-in. It compares canonical HTML, robots, feed, sitemap and reference text against the checked-out site. It checks legacy root and www redirects including a nested path with a query. No check requests the installer. The CLI retries stale or temporarily unavailable GET responses for up to ten minutes of backoff across a batch. It never retries the IndexNow POST. If public content still differs, check the branch, Pages artifact and cache before considering a manual submission.
- Check crawler access at the edge and origin with the actual webmaster tools. [Google AI search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) uses the normal indexing foundation. Keep [OAI-SearchBot](https://developers.openai.com/api/docs/bots) available for search. A permissive robots.txt alone cannot verify actual crawl success. The text files offer a convenient reference for compatible readers.

## Offline reporting

Keep raw exports and aggregate reports outside the repository. Create a CSV with the header below and one row per nonoverlapping period. Dates use YYYY-MM-DD. Use digits without thousands separators. Leave unavailable numbers blank. Enter zero only when the reporting source explicitly shows zero.

```csv
start,end,google_impressions,google_clicks,google_ai_impressions,bing_ai_citations,bing_cited_pages
```

Run `node scripts/search-report.mjs /path/to/aggregate.csv` for a local Markdown report. Use equal consecutive periods. Track [Bing AI Performance](https://blogs.bing.com/webmaster/2026/2/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview) citations separately from Google AI impressions. Only treat answers linking to the site as observed citations. A referral, a mention and a cited URL describe different events. Do not infer citations from downloads.

### Landing pages

For a second, private CSV, run `node scripts/search-report.mjs --segments /path/to/segments.csv` with this header.

```csv
start,end,path,language,query_group,google_impressions,google_clicks,google_ai_impressions,bing_ai_citations
```

Use a canonical path with a trailing slash. Use the language of the destination. Use `all` for totals, `tailrove` for product queries, `tailremote` for host queries excluding product queries, and `other` for the remaining reported searches. Compare each group only with the same filters and adjacent period of equal length. Do not attribute hidden queries to a group or calculate AI totals from query fragments. Keep source exports, query text, account identifiers and raw diagnostics outside this repository.
