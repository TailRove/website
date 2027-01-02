---
name: install-tailrove
description: Install and verify the stable TailRove viewer on an Apple silicon Mac. Use for client installation requests, not for hosting a desktop or installing TailRemote Server.
---

# Install TailRove for Mac

Install the viewer only on the Mac the user selected. Do not change the remote Mac, install a server, enroll in a network or enable remote control.

## Check this Mac

- Require macOS 14 or later (`sw_vers -productVersion`) and Apple silicon (`sysctl -n hw.optional.arm64` returns `1`). Stop on an unsupported Mac.
- Check /Applications and ~/Applications for TailRove.app and TailRemote Client.app. Check the installed version and signing identity before choosing an update path. Leave active sessions alone. Never run the two copies together.
- An existing public TailRove 1.8.0 or later may still have the old filename. If it is already current, report that and stop. Otherwise use **TailRove → Check for Updates…**. Public versions 1.8.0 through 1.10.2 receive 1.10.3 from the original feed even if they skipped versions. After installing 1.10.3, check again if a newer stable release exists. Future checks use TailRove/TailRove. After the first launch of 1.9.4 or later, check for TailRove.app in the same folder. Verify the updated version and identity. The viewer may retain the old filename if the new name is occupied or a safe rename is unavailable. Leave any other copy alone.
- For TailRemote Client 1.7.2 or earlier, follow the [manual migration](https://tailrove.com/#migration). Quit the old viewer including its menu bar item when idle. Install the verified TailRove.app in the same Applications directory. Preserve the older copy, saved computers, pairing files and settings. Verify the new copy before the user retires the old one.
- TailRove Dev.app is a separate development build, not the public viewer. Keep development builds and user settings intact. If a development build occupies /Applications, use ~/Applications for the public build. Never overwrite a conflicting app.

## Get the stable release

Confirm the latest stable release in [GitHub’s public release metadata](https://api.github.com/repos/TailRove/TailRove/releases/latest). Require the repository TailRove/TailRove and a published stable tag of the form `vX.Y.Z` with numeric components. Never downgrade an installed viewer.

For v1.12.0, use the [Mac installer](https://github.com/TailRove/TailRove/releases/download/v1.12.0/TailRove-1.12.0-arm64-notarized.dmg) and [matching checksum](https://github.com/TailRove/TailRove/releases/download/v1.12.0/TailRove-1.12.0-arm64-notarized.dmg.sha256). If unavailable, use the [GitHub release](https://github.com/TailRove/TailRove/releases/tag/v1.12.0). For a newer stable release, use its GitHub assets.

On GitHub, select only `TailRove-X.Y.Z-arm64-notarized.dmg` and `TailRove-X.Y.Z-arm64-notarized.dmg.sha256` for the selected version. The GitHub asset ending in `-arm64.dmg` is for the legacy updater. Never use it for a manual installation.

For v1.12.0, `TailRove-1.12.0-arm64-notarized.dmg` must be exactly 10,431,638 bytes with SHA-256 `fd43e335a8f087df141d7144d1102c4ddb0add25a1f2fff8fd49c6468b34bd9d`. Verify the download against the size and digest of the corresponding notarized GitHub asset. Each checksum file must match the basename from its own host. Stop on any discrepancy.

Use a fresh private temporary directory. Download the installer and checksum from the same source over HTTPS, following only HTTPS redirects. Keep macOS quarantine metadata intact. Do not use a third-party mirror or run downloaded scripts.

## Verify before installing

Stop on any unexpected name, version, signature, digest or verification failure. Never execute the checksum file or use it as shell input.

1. Require a single SHA-256 digest and the exact DMG basename in the checksum file. Compare it with `shasum -a 256` of the downloaded DMG. Match the notarized GitHub release asset digest before opening the file.
2. Run `codesign --verify --strict` on the DMG. Check that `codesign -d --verbose=4` reports identifier `com.mriverodorta.TailRemoteClient.release`.
3. Check the signing certificate for **both** the DMG and the app. In a fresh temporary directory per check, use `codesign -d --extract-certificates "$artifact"` with the absolute artifact path. Run `shasum -a 256 codesign0` on the extracted leaf certificate. Require this release certificate fingerprint from the [client README](https://github.com/TailRove/TailRove#install-the-stable-release), ignoring case and colons:

   `BC:4C:55:DC:4A:C0:5F:80:35:79:22:5A:AD:EA:B8:4E:B9:4D:0D:3C:98:25:7A:02:89:ED:93:D9:0D:B8:71:6E`

4. Create an empty temporary mount point. Use `diskutil image attach --readOnly --nobrowse --mountPoint "$mount" "$dmg"` or, on older systems, `hdiutil attach -readonly -nobrowse -mountpoint "$mount" "$dmg"`. Inspect **TailRove.app** there. Verify its certificate as above and run `codesign --verify --deep --strict` on the bundle. In Contents/Info.plist require CFBundleIdentifier `com.mriverodorta.TailRemoteClient` and CFBundleShortVersionString equal to the selected version without the leading v.

5. Check Gatekeeper before copying. Run `spctl --assess --type open --context context:primary-signature -vv "$dmg"` on the disk image and `spctl --assess --type execute -vv "$app"` on the mounted app. Require Notarized Developer ID for both.

## Install and finish

1. Copy the verified app with Finder or `ditto` to an unused destination in /Applications or ~/Applications. Do not use sudo. Verify the installed bundle again, including its signature, signer, version and Gatekeeper assessment.
2. On success or failure, eject only the volume you mounted with `diskutil eject "$mount"`. Confirm detachment before removing your temporary directory. Keep any pre-existing apps and data.
3. Open only the verified installed viewer. Never disable Gatekeeper, remove quarantine or change trust settings. Stop on any warning.
4. Report the installed path, version, verification result and any pending approval. Confirm launch only if observed. Point to [connection instructions](https://tailrove.com/#remote-setup). Leave permissions, pairing and transfer settings to the user unless separately requested. Installation does not authorize taking over a session, reversing control or creating a virtual display. Leave desktop order sharing and inactive desktop previews off unless separately requested. Do not change existing permissions. Viewing a display preview needs no extra Screen Recording permission. [Inactive desktop capture](https://tailrove.com/privacy/#previews) requires separate consent and Screen Recording for TailRove on the remote Mac. Never ask for passwords, passcodes or pairing links in chat.
