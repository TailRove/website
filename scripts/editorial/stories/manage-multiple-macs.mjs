export default [
  '2026-12-31',
  'manage-multiple-macs',
  'Manage multiple Macs in TailRove',
  'Save each Mac once, check its available routes and open independent sessions. Learn when an address change requires verification or a new pairing.',
  [
    'save',
    'Identify each Mac by its server address',
    'Two Macs can advertise the same name. Before saving either one, compare the Tailscale HTTPS address with the address shown by TailRemote Server on that computer.',
    [
      '1. In **Discover**, open the computer’s three-dot menu and choose **Save as Computer…**. If the host is missing, use **Quick Connect → Save Computer** with its verified HTTPS address.',
      '2. Give each entry a distinct local name, such as Build or Test. Verify the destination before clicking **Save**.',
      '3. Select the [saved computer](/watch/saved-macs/) once to inspect its routes. Double-click to connect using its saved preferences.',
    ].join('\n'),
    'Different names for the same endpoint still share pairing, connection and playback preferences. Use separate entries for different computers. Quick Connect alone leaves the address out of recent history.',
  ],
  [
    'route',
    'Interpret the sidebar indicators',
    'The sidebar reports which services responded during the last check. A green dot means at least one route answered. You may still need to authenticate or pair.',
    [
      '- **LAN + Tail** means both routes responded. During a session, check the [toolbar badge](/watch/lan-or-tailscale/) for the actual video route.',
      '- **LAN** or **Tail** means only that route responded. A LAN entry can appear before you have paired on the current network.',
      '- **Checking…** means the initial check is pending. **Offline** means neither route responded.',
    ].join('\n'),
    'With the sidebar visible, TailRove checks about every 25 seconds. It keeps the last confirmed result during a refresh and rechecks after six seconds before dropping a route. Refresh Discover after a network change. [Status checks](https://github.com/TailRove/TailRove/blob/v1.10.3/README.md#connect) use no passcode and start no session.',
  ],
  [
    'windows',
    'Connect to two hosts at once',
    'From the library, choose **File → New TailRove Window** or press **Command-N**. Connect to another saved Mac in that window. Each session has its own keyboard state and playback controls. TailRove blocks a second connection when it identifies the same host through another address.',
    'To change a single Mac, select it and open **Settings**. For example, choose Interactive for a development Mac and Smooth for a playback Mac. **Use Defaults** clears [that computer’s overrides](/watch/per-mac-settings/).',
  ],
  [
    'recover',
    'Recover an offline Mac',
    'If one Mac remains online, compare the two hosts on the same route. A working Tailscale connection to Build narrows the problem to Test or its access rules. It tells you nothing about whether Test has power.',
    'If you configured [Wake on LAN](/watch/wake-on-lan/) while the host was awake, use **Options → Wake on LAN** on the original network. Refresh and reconnect to verify the result. For a Mac that responds without showing a desktop, use the [headless display checks](/blog/headless-mac-mini/#trouble).',
  ],
  [
    'address',
    'Handle a changed address or identity',
    'Leave the LAN address blank in **Edit Computer** if you want TailRove to learn address changes from the Tailscale host. A manual address must match the host’s active Direct Network listener.',
    'If a known device ID changes or disappears, TailRove stops the connection. Verify the host independently before replacing the profile. A familiar display name alone cannot establish identity.',
    'Removing an entry preserves its LAN pairings. To revoke stored access for that destination and its aliases, choose **Options → Forget LAN Pairings…** before removing the last entry.',
  ],
];
