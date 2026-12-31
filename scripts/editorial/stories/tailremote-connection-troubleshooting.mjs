export default [
  '2026-12-31',
  'tailremote-connection-troubleshooting',
  'TailRemote won’t connect? Find the failing step',
  'An empty Discover list, a rejected passcode and a black screen have different causes. Start with the last thing that worked on the remote Mac.',
  [
    'discovery',
    'The Mac is missing from Discover',
    'First, check the Mac you want to control. Is it awake? Open TailRemote Server there. Copy its current Tailscale HTTPS address, including the port. A computer can be online in Tailscale while the server is closed.',
    'On the viewing Mac, paste that address into [Quick Connect](/watch/quick-connect/). If the desktop appears, the server and the viewer can already communicate. Save the address. You can investigate discovery without changing a working connection.',
    'For local discovery, check that TailRove has Local Network access in System Settings → Privacy & Security. On a guest network, devices may have internet access without being able to reach each other. If you use a managed network, ask its administrator which connections it allows.',
  ],
  [
    'address',
    'The address fails in Quick Connect',
    'Open the same HTTPS address in the browser on the viewing Mac. If the server page also fails there, compare the entire address, especially the port, with the URL on the host. Check that both devices can reach each other through Tailscale.',
    'If the browser warns about the certificate, stop. Check the Tailscale hostname and the server’s HTTPS status. An IP address in place of the hostname can cause a name mismatch. The [Tailscale HTTPS guide](https://tailscale.com/docs/how-to/set-up-https-certificates) explains how certificates relate to device names.',
    'If the browser reaches the server, close any session you started there. Try the current address in Quick Connect again. When that works but a saved entry fails, compare its addresses in **Edit Computer** before changing any pairing.',
  ],
  [
    'pair',
    'The passcode worked yesterday',
    'On a trusted LAN, open **Options → Pair with LAN…**. Compare the address and port with the Direct Network link on the remote Mac. Paste that link in the pairing window only after both match. A new device at an old address must never receive the old passcode.',
    'TailRove checks the network as well as the computer. A pairing can stop working after a network change. If you see an identity warning, verify the computer independently before saving anything. Treat the full link as a password.',
    'If you have a working Tailscale address, try **Options → Use Tailscale Only** for one connection. Older servers send the passcode and setup over HTTP. If a saved key changes, [check it independently](/security/#versions) before you pair again. The [route guide](/tailscale-remote-desktop/) explains how to keep setup encrypted while allowing local video.',
  ],
  [
    'session',
    'The server answers but there is no desktop',
    [
      '- **Another viewer is active.** Check who is connected before taking over. If it is your own browser session, disconnect there first.',
      '- **The Mac has no displays.** On a headless Mac, review the prompt to create a desktop. If creation fails, reconnect and inspect the display list before trying again. See [headless setup](/blog/headless-mac-mini/).',
      '- **The image is black.** On the host, check [Screen Recording access](https://support.apple.com/guide/mac-help/control-access-to-screen-and-system-audio-recording-mchld6aa7d23/mac) for TailRemote Server. Follow any macOS restart prompt. Test one physical display before adding another.',
      '- **Video startup stalls.** Try one connection over Tailscale only. If video still fails, try H.264 in place of Automatic. Restore the original setting before testing another change.',
    ].join('\n'),
  ],
  [
    'input',
    'Video works but the Mac ignores input',
    'Click a Finder window on the remote desktop. If ordinary clicks and typing fail, check Accessibility for TailRemote Server on the Mac you control. If typing works but Command-Tab switches local apps, check [shortcut capture on the viewing Mac](/remote-desktop-keyboard/). These permissions belong to different apps on different computers.',
    'For [support](/support/), include the last successful step, the exact error without private details, both app versions and whether the browser reached the server. If you connected, include the setup and media route names from Connection details. Remove hostnames, addresses, passcodes and personal files from any example.',
  ],
];
