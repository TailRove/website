// Keep requirements and caveats next to the decision they affect.
export const security = [
  'security', 'How TailRove connects to your Mac',
  'On shared Wi-Fi, choose Use Tailscale Only. On a trusted LAN, check how your viewer sends the passcode before you pair.',
  ['session','Which Mac shares its screen?',
    'TailRemote Server shares the desktop. On that Mac, approve Screen Recording to show the screen and Accessibility to control it. Only connect to a computer you have permission to use.',
    'Open TailRove on the Mac in front of you. Its optional keyboard capture needs separate permission there. You can [send Command-Tab](/watch/keyboard-shortcuts/) without changing the server.',
    'You don’t need a TailRove account. The developer does not receive your desktop session. [Read about discovery and local storage](/privacy/#network).'],
  ['route','Setup and video can take different routes',
    'Start with the server’s Tailscale HTTPS address on both shared and private networks. With HTTPS setup and direct media allowed, the picture may still travel over your local network.',
    'Choose Use Tailscale Only to keep the session on Tailscale. The Mac viewer checks where the video travels and stops if it cannot keep that route on Tailscale. Both Macs need access to the same Tailscale network. Tailscale can use [a direct connection or a relay](https://tailscale.com/docs/reference/connection-types).',
    'Open [Connection details](/watch/connection-details/) and compare setup with the media route. The toolbar shows the media route. A LAN badge alone cannot tell you how the app sent your passcode.'],
  ['versions','Direct Network on different server versions',
    'Use Direct Network only on a trusted LAN. In TailRove 1.11.0 for Mac, compatible [TailRemote Server 2.6](https://tailremote.com/changelog) installations offer encrypted local connections (TLS). Check the address and port before you pair. Keep the full link private.',
    'When TailRove shows a key, go to the remote Mac or use a separate Tailscale connection you already trust. On that Mac, open the address shown in the pairing window ending in /api/auth-info. Compare every character of hostKey with the key in TailRove. Confirm only an exact match. If you cannot check it, use Tailscale.',
    'Choose Request Approval on Remote Mac when available, or enter the passcode. A Direct Network link ending in /pair asks for approval. The other Mac can allow one session or grant access for later visits. A one-time approval saves no reusable credential.',
    'TailRove remembers the verified key with a saved pairing. A mismatch stops the connection. It cannot silently switch to HTTP. Only after you independently confirm a legitimate key change, choose Forget LAN Pairings… and verify the new key before reconnecting.',
    'Older servers such as 2.5.1 use plain HTTP for local setup. Someone monitoring that traffic can read the passcode and, by default, clipboard contents, file names and files. [Require HTTPS for transfers](/#secure-transfers) protects transfers alone. Choose Tailscale HTTPS for setup too. Our [earlier measurements](/blog/lan-vs-tailscale/#method) used Server 2.5.1.'],
  ['companion','When do I install TailRove on both Macs?',
    'For screen control, normal audio and one extra virtual display, use TailRove on the viewing Mac and a compatible TailRemote Server on the other Mac.',
    'To [move windows between displays](/multi-monitor-remote-desktop/#move), restore window positions, use numbered desktop shortcuts or [silence the other Mac during playback](/watch/grab-audio/), also run TailRove on the remote Mac. Keep both Macs on Tailscale. Approve your viewer under Settings → Access and enable only the features you need.',
    'For [TailRove Continuity](/tailrove-continuity/), leave TailRove running next to the server. Each device needs its own compatible viewer and the same Tailscale account.',
    'Keep the optional companion separate from the server. Quitting the companion leaves the server running. [Check access and saved pairings](/privacy/#delete).'],
  ['help','Before sharing diagnostics',
    'Copy for AI puts a question and a filtered report on your local clipboard. TailRove does not upload the report to an AI service. Review it before you paste it anywhere.',
    'Remove machine names, IP addresses, pairing links, passcodes and personal screenshots. [Contact support](/support/#contact) for troubleshooting or to report a security concern privately.'],
];

export const press = [
  'press','TailRove press kit',
  'TailRove is a free, open-source Mac viewer for TailRemote Server. Use keyboard shortcuts in a window or spread a remote desktop across two monitors.',
  ['facts','Product facts',
    'TailRove runs on Apple silicon with macOS 14 or later. Install the separate [TailRemote Server](https://tailremote.com/) on the Mac you want to control. Connect over Tailscale or a trusted local network. [Check current platform availability and pricing](/platforms/).',
    'TailRove is an independent project. TailRemote and Tailscale do not sponsor or endorse it. The [Mac source](https://github.com/TailRove/TailRove) is available under AGPLv3. See the [release history](https://github.com/TailRove/TailRove/releases) and [Mac installation instructions](/setup/).'],
  ['artwork','Icon and artwork',
    'Save the [TailRove icon](/assets/icon.png) or the [two-display illustration](/assets/share.png). The illustration shows an example workspace. Please identify it as an illustration.',
    '[Watch the display control](/multi-monitor-remote-desktop/#toolbar-demo) or [download the 16-second clip](/video/display-controls.mp4). The following images show individual controls from TailRove 1.10.3, rendered with sample settings. They contain no customer data.'],
  ['review','Try it on your own desk',
    'Already using TailRemote in a browser? [Keep the server and switch viewers](/tailremote-client/#switch). With capture on, press Command-Tab in a normal window. Move the pointer outside the viewer and repeat. Check which Mac switches apps.',
    'If you have two monitors, [add a virtual display](/blog/macbook-two-monitors/) to a single-screen Mac. Choose Separate Windows. Try a disconnect and reconnect before evaluating the layout.',
    'Our [20-session study and data](/blog/lan-vs-tailscale/) cover one pair of Macs on one network. Use the results to reproduce the experiment. They cannot predict performance over the internet.'],
  ['contact','Contact and feedback',
    'For interviews or product questions, [contact the project](/support/#contact). To describe your own experience, [send private feedback](/support/#feedback).'],
];

export const installers = {
  en: 'Download for Mac', es: 'Descargar para Mac', de: 'Für Mac laden',
  'pt-BR': 'Baixar para Mac', fr: 'Télécharger pour Mac', ja: 'Mac 版をダウンロード',
  'zh-Hans': '下载 Mac 版', ko: 'Mac용 다운로드',
};

export const nextSteps = {
  'lan-vs-tailscale': ['Compare your routes', 'Use the same moving clip and resolution on both routes. Record the media path and longest pause for each run.', '/watch/connection-details/', 'Find the readings'],
  'tailremote-connection-troubleshooting': ['Still stuck?', 'Tell support the last successful step, app versions and any error message. Remove addresses, names and secrets.', '/support/#contact', 'Get help'],
  'remote-file-transfer': ['Test with a disposable file', 'Send a short text file to an empty folder. Confirm the destination before sharing anything private.', '/security/#versions', 'Check transfer protection'],
  'macbook-two-monitors': ['Try one screen per monitor', 'Start with the physical screen, add one virtual display and choose Separate Windows.', '/watch/multiple-monitors/', 'Watch the layout change'],
  'first-tailremote-connection': ['Before you leave', 'Try another network. Confirm that you can see the desktop, switch apps and reconnect.', '/blog/tailremote-connection-troubleshooting/', 'Find the first failing step'],
  'from-browser-to-tailrove': ['Switch back to your own keyboard', 'Press Control-Option-Shift-G to release capture. If you see Limited capture, check permissions before trying again.', '/remote-desktop-keyboard/', 'Check shortcut permissions'],
  'playback-buffer': ['Compare the simulation with a live session', 'The model isolates timing. Our two-Mac tests also include video delivery and decoding.', '/blog/lan-vs-tailscale/#measurements', 'Inspect the measurements'],
  'office-mac-from-home': ['Before leaving the office', 'Confirm authorization, restrict transfers and check both sets of speakers. Grab Audio needs a companion on the office Mac.', '/security/#companion', 'Check companion permissions'],
  'headless-mac-mini': ['Before unplugging the monitor', 'Test wake, restart and sign-in separately while you still have physical access. Keep a local recovery option.', '/watch/wake-on-lan/', 'Check wake options'],
  'manage-multiple-macs': ['Retiring a Mac?', 'Use Forget LAN Pairings before removing the final saved entry. Removing the row alone preserves the pairing.', '/privacy/#delete', 'Review stored access'],
};
