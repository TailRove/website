# TailRove website

[tailrove.com](https://tailrove.com/) · [Mac app and source](https://github.com/TailRove/TailRove) · [Homebrew tap](https://github.com/TailRove/homebrew-tap)

The public website, video guides, website download counter and installer hosting definitions live here. The Mac app and in-app updater ship from the [Mac repository](https://github.com/TailRove/TailRove/releases).

## Review a change

From the repository root, run these checks with Node.js.

```sh
node scripts/build-watch.mjs --check
node --test Tests/Website/*.test.mjs website-counter/worker.test.mjs
```

Run `node scripts/build-watch.mjs` after changing video pages or their shared navigation. Commit the generated pages. [Image refresh instructions](docs/website-images.md) cover artwork changes.

## Publish a release

1. Verify the signed public GitHub release and its checksum. Preserve every entry in [the installer list](website-downloads/versions.sha256) and append the new digest with its short filename.
2. Follow the [download hosting guide](website-downloads/README.md). Confirm the public installer and its checksum before updating links.
3. Update the website, guides, search and machine-readable release information in `site/`. Test with `?qa=1` to exclude test clicks. Keep Cloudflare credentials and account identifiers outside this repository.
4. After checks pass, push to main. GitHub Pages publishes only `site/`. Verify the live homepage, links, guides, download and HTTPS. The [optional website counter](website-counter/README.md) deploys separately.

The website moved from the [original source tree](https://github.com/TailRove/TailRove/tree/v1.10.3/site). Its existing license and attribution continue to apply.

[Editorial, search checks and reporting](docs/search.md) cover the blog, guides, video lessons, languages and optional discovery workflow.
