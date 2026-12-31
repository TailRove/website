export default [
  '2026-12-31',
  'first-tailremote-connection',
  'Test your first TailRemote connection over Tailscale',
  'Verify remote access before you leave the local network. Check the server address, the video route and keyboard input from a second network.',
  [
    'host',
    'Prepare the two Macs',
    'The host runs [TailRemote Server](https://tailremote.com/). The viewing Mac runs [TailRove](/setup/). Use two different computers for this test. TailRemote refuses a connection back to the same Mac.',
    [
      '1. Start the server and grant it Screen Recording and Accessibility on the host. Leave the host awake.',
      '2. Connect both Macs to the same Tailscale network. Confirm that the viewing Mac has permission to reach the host.',
      '3. Copy the Tailscale HTTPS address shown by the server. Include its port, normally 7443. Keep any Direct Network link private because it can contain a passcode.',
    ].join('\n'),
  ],
  [
    'address',
    'Save the HTTPS endpoint',
    'On the viewing Mac, open [Quick Connect](/watch/quick-connect/), paste the HTTPS address and choose **Save Computer**. Verify the name and address, then click **Save**.',
    'If you already have a saved entry, select it once to inspect its addresses. An entry marked **Local network only** needs the Tailscale address before you can use it remotely. Edit the existing entry to add that address.',
    'Choose **Options → Use Tailscale Only** and connect. This overrides the saved route for one connection. Confirm that you can open an app on the host and type into a blank document.',
  ],
  [
    'route',
    'Check setup and video separately',
    'Click a performance reading in the toolbar to open [Connection details](/watch/connection-details/). The setup route describes how the session started. The [LAN or Tail badge](/watch/lan-or-tailscale/) beside the computer name describes the current WebRTC media path.',
    [
      '- **Tail** means the video travels over Tailscale. Check this when testing access from another network.',
      '- **LAN** means the video travels over the local network. HTTPS setup can still allow direct media.',
      '- **…** means WebRTC hasn’t identified the path yet. Wait for a reading before drawing conclusions.',
    ].join('\n'),
    'Only pair on a trusted LAN. [Check the server key](/security/#versions) when TailRove asks. Older servers use plain HTTP for local setup and passcodes, and by default for clipboard and file transfers. You can run this entire test without pairing.',
  ],
  [
    'outside',
    'Repeat from a separate network',
    [
      '1. Disconnect the session. Leave the host on its original network.',
      '2. Switch the viewing Mac to a cellular hotspot. Confirm Tailscale is connected again.',
      '3. Select the same saved Mac and choose **Use Tailscale Only** again. Verify the **Tail** badge, a live desktop and a successful keystroke.',
    ].join('\n'),
    'A successful second connection shows that access works independently of the original LAN. A green sidebar dot alone only confirms that the service answered.',
  ],
  [
    'handoff',
    'Diagnose a failed connection',
    '**The server disappears from Discover.** Try the saved HTTPS address directly. Check the host’s power, Tailscale access rules and the port shown by TailRemote. Local discovery can disappear when you change networks.',
    '**The server answers but video never starts.** Check host permissions and active sessions. If WebRTC is still checking paths after seven seconds and neither video nor controls has started, TailRove can retry once within the original 15-second setup window.',
    '**The stream drops after a network change.** [Automatic recovery](/watch/reconnect/) can retry after one, two and four seconds. If it fails, use the [route checks](/tailscale-remote-desktop/#diagnose) before changing a working LAN pairing.',
  ],
];
