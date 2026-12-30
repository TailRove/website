#!/bin/bash
# Build the public download directory outside the checkout. Do not publish app bundles or legacy envelopes.
set -euo pipefail
cd "$(dirname "$0")/.."
[[ $# == 1 && $1 == /* && ! -e "$1" ]] || { echo 'Specify a new absolute staging directory.' >&2; exit 2; }
dest=$1
mkdir -p "$dest/assets"
cp website-downloads/wrangler.jsonc "$dest/"
while read -r digest file; do
    [[ $digest =~ ^[0-9a-f]{64}$ && $file =~ ^TailRove-([0-9]+\.[0-9]+\.[0-9]+)\.dmg$ ]] || exit 1
    version=${BASH_REMATCH[1]}
    source_name="TailRove-$version-arm64-notarized.dmg"
    local_image=".build/developer-id/$version/verified/$source_name"
    image="$dest/assets/$file"
    [[ ! -e "$image" ]]
    if [[ -f "$local_image" ]]; then
        cp -X "$local_image" "$image"
    else
        curl --proto '=https' --proto-redir '=https' --fail --silent --show-error --location --retry 2 \
          --max-time 120 --max-filesize 26214400 -o "$image" \
          "https://github.com/TailRove/TailRove/releases/download/v$version/$source_name"
    fi
    [[ $(stat -f %z "$image") -le 26214400 ]]
    printf '%s  %s\n' "$digest" "$file" >"$image.sha256"
    (cd "$dest/assets" && shasum -a 256 -c "$file.sha256")
    xcrun stapler validate "$image"
    spctl --assess --type open --context context:primary-signature "$image"
    cat >> "$dest/assets/_headers" <<HEADERS
/$file
  Content-Disposition: attachment; filename="$file"
  Content-Type: application/octet-stream
  Cache-Control: public, max-age=86400, immutable
  X-Content-Type-Options: nosniff
/$file.sha256
  Content-Disposition: attachment; filename="$file.sha256"
  Content-Type: text/plain; charset=utf-8
  Cache-Control: public, max-age=86400, immutable
  X-Content-Type-Options: nosniff
HEADERS
done <website-downloads/versions.sha256
[[ -s "$dest/assets/_headers" ]]
