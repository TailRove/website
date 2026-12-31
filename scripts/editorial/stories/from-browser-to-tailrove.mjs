export default [
  '2026-12-31',
  'from-browser-to-tailrove',
  'How to send Command-Tab to a remote Mac',
  'In TailRove, press Control-Option-Shift-G to enable keyboard capture. Keep the pointer over the remote desktop and press Command-Tab.',
  [
    'bookmark',
    'Why typing works but Command-Tab stays local',
    'Ordinary typing and system shortcuts follow different paths. You can type into a remote document while Command-Tab still opens the app switcher on your local Mac.',
    'TailRove keeps system shortcuts local by default. Enable **keyboard capture** to send them to the remote Mac while the viewer has focus. If you use the TailRemote browser viewer, you can switch to the native Mac app without changing the server.',
  ],
  [
    'save',
    'Connect with the same TailRemote Server',
    'Install [TailRove for Mac](/#install) on the computer you’re using. It requires Apple silicon and macOS 14 or later. Finish any transfers and disconnect the browser session before connecting from TailRove.',
    [
      '- **Tailscale HTTPS address.** Paste the server’s address, including the port, into [Quick Connect](/watch/quick-connect/). Choose **Use Tailscale Only** to keep this session on Tailscale.',
      '- **Direct Network link.** On a trusted private network, double-click the server in [Discover](/watch/discover-a-mac/). Check the address and port in the [pairing window](/watch/lan-pairing/) before pasting the link there. Keep the link private. [Compare the full key](/security/#versions) if prompted. Older servers use plain HTTP.',
    ].join('\n'),
    'After closing the tab, give the server a few seconds. Refresh Discover. If a session remains active, confirm who’s connected before taking over. You can switch back to the browser after disconnecting TailRove.',
  ],
  [
    'check',
    'Verify shortcut capture',
    'Use different apps on each Mac so you can identify the switcher. For example, open Calculator locally and TextEdit remotely.',
    [
      '1. Click inside the remote desktop. Hold Command and tap Tab. With capture off, look for Calculator in the local switcher.',
      '2. Return to TailRove. Click the keyboard icon or press **Control-Option-Shift-G**, the default shortcut.',
      '3. If macOS asks for permission, allow TailRove on the viewing Mac under **Privacy & Security → Device Control and Data Access**. Earlier versions call this **Accessibility**. Activate capture again.',
      '4. Check that the keyboard icon is blue. Keep the pointer over the remote desktop and repeat Command-Tab. Select TextEdit and confirm that its window comes forward on the remote Mac.',
    ].join('\n'),
    'The [keyboard capture demo](/watch/keyboard-shortcuts/) shows the toolbar in both viewing modes. Entering or leaving full screen clears capture. Enable it again after the transition.',
  ],
  [
    'pause',
    'Pause, resume or release capture',
    'Move the pointer outside the viewer to [pause capture](/watch/pause-keyboard-capture/). Move it back over the remote desktop to resume. If another window covers that area, click the remote desktop to restore focus.',
    'To require a click each time, disable **Settings → Input → Resume capture on pointer entry**. To release capture completely, click the blue keyboard icon or use the capture shortcut again.',
    'If the icon is blue but a particular shortcut still acts locally, check for **Limited capture**, Secure Input or another utility handling that key first. The [keyboard troubleshooting guide](/remote-desktop-keyboard/) covers these cases.',
  ],
];
