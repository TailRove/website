# Manual Mac downloads

Append one SHA-256 line per Apple-stapled public installer to `versions.sha256`. Use the short filename. Keep earlier entries so existing links still work. The updater uses GitHub independently. The release process must keep both GitHub filenames and their matching checksums.

On the release Mac, choose a new staging path outside the repository. Run `website-downloads/prepare.sh "$stage"` from the repository root. This copies verified images or retrieves the matching public GitHub assets. It checks the pinned digest, Apple ticket, Gatekeeper and the 25 MiB file limit. Only static DMG files and matching checksums go to the download host.

After preparation succeeds, run `wrangler deploy --dry-run --no-autoconfig` inside that staging directory. Review the account, domain and file list before deploying with `wrangler deploy --no-autoconfig`. Check the public filename, digest, Apple tickets and website links before publishing the website. Remove the staging directory afterward. Never commit installers or Cloudflare credentials.
