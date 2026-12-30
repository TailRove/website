# Website artwork

Pages serves the original artwork, search icon and small local mark. Cloudflare R2 serves responsive display images and lesson artwork. The media host caches versioned WebP files in browsers for a year. Keep old folders available for existing links and cached pages. Never replace files in a published folder.

## Refresh only when the artwork changes

Run from the repository root with Node 24. Normal releases and Pages builds do not need Sharp.

```sh
temporary=$(mktemp -d)
mkdir -p "$temporary/scripts" "$temporary/site"
cp scripts/build-web-images.mjs "$temporary/scripts/"
cp -R site/assets site/video "$temporary/site/"
npm install --prefix "$temporary" --no-audit --no-fund --cache "$temporary/npm" sharp@0.35.6
images=$(node "$temporary/scripts/build-web-images.mjs" "$temporary/public")
echo "$images"
```

1. Upload the complete printed directory to the R2 bucket `tailrove` under `web/`. The directory name includes a digest of all generated files. If that directory already exists, verify it instead of overwriting it.
2. Fetch every file from `https://media.tailrove.com/web/<directory>/<filename>`. Compare the bytes with the local output. Check for HTTP 200, `image/webp` and `Cache-Control: max-age=31536000`. Keep this rule scoped to WebP paths starting with `/web/images-` on the media host.
3. Replace the previous `images-<digest>` directory name throughout `site/index.html`. Keep the full-size poster URLs consistent across the page, video metadata and sitemap.
4. Update the local mark, regenerate the static pages and run the checks.

```sh
cp "$images/mark.webp" site/assets/mark.webp
node scripts/build-watch.mjs
node scripts/build-watch.mjs --check
node --test Tests/Website/*.mjs
```

Check the homepage on mobile and desktop, play a lesson, and verify its next preview. Remove only the temporary directory created above when finished. Keep the original artwork in the repository.
