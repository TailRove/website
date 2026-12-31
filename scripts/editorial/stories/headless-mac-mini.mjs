export default [
  '2026-12-31',
  'headless-mac-mini',
  'Set up a headless Mac mini with TailRemote',
  'Verify remote control with a monitor attached, then disconnect it and test the virtual desktop. Isolate display problems from sleep and network failures.',
  [
    'prepare',
    'Establish a working connection first',
    'TailRove can request a 1920 × 1080 virtual desktop when TailRemote Server reports no displays. First confirm that the mini accepts video and input connections with a monitor attached.',
    [
      '1. Sign in on the mini, start [TailRemote Server](https://tailremote.com/) and grant it Screen Recording and Accessibility. Leave the mini awake.',
      '2. [Install TailRove](/setup/) on the viewing Mac. Connect both Macs to the same Tailscale network.',
      '3. In **Quick Connect**, enter the mini’s Tailscale HTTPS address and port. Choose **Save Computer** so you can repeat the test against the same host.',
    ].join('\n'),
  ],
  [
    'attached',
    'Check video and control independently',
    'Select the saved mini and choose **Options → Use Tailscale Only**. Keep the viewer windowed. Full-screen display matching can create a virtual screen, which would change the conditions of this test.',
    'Open TextEdit on the mini. Type a few characters through the viewer and confirm they appear on both screens. A live desktop with no input points to a different problem from a missing picture. Check the server’s Accessibility permission before removing the monitor.',
  ],
  [
    'test',
    'Connect with no monitor attached',
    [
      '1. Disconnect the viewer using the red power button. Keep the mini signed in and running.',
      '2. Unplug the monitor from the mini. Reconnect using **Use Tailscale Only** again.',
      '3. If TailRove offers to create a virtual desktop, confirm the request. Open **Displays** and verify that it lists the virtual screen.',
      '4. Type in TextEdit again. Disconnect and reconnect once more to check that the desktop remains available.',
    ].join('\n'),
  ],
  [
    'disconnect',
    'Why the virtual display stays active',
    'Removing the mini’s only desktop would leave the next session without a display. TailRove therefore leaves this initial virtual desktop available after a normal disconnect.',
    'A [temporary second display](/virtual-display/) works differently. If the remote Mac has a physical screen, the viewer can remove the extension it created at disconnect. Keep that distinction in mind when comparing two Macs in the same library.',
  ],
  [
    'trouble',
    'If the creation prompt never appears',
    [
      '- **The mini is offline.** Check power, network access and whether TailRemote Server is running. TailRove must receive the host’s display list before it can offer a desktop.',
      '- **A display already appears.** Select its number and test it. A display adapter or an existing virtual desktop can keep the list populated.',
      '- **No displays appear.** Confirm both server permissions, end competing sessions and check that the session is unlocked. The host must support virtual displays.',
      '- **Creation could not be confirmed.** Reconnect and inspect the display list before trying again. The screen may already exist.',
    ].join('\n'),
    'The [eligibility checks](https://github.com/TailRove/TailRove/blob/v1.10.3/Packages/TailRoveCore/Sources/TailRoveCore/Protocol.swift#L132-L137) run before the prompt. After approval, the [session code](https://github.com/TailRove/TailRove/blob/v1.10.3/Sources/Session.swift#L496-L514) checks the host again and looks for the new display.',
  ],
  [
    'idle',
    'Test sleep and restart separately',
    'Repeat the connection after the mini has been idle long enough to sleep. If you use [Wake on LAN](/watch/wake-on-lan/), confirm that the server responds after the request. Sending a wake packet alone cannot confirm that the mini woke up.',
    'Test a restart while you still have physical access. A successful reconnect after sleep does not establish that you can unlock the Mac after a restart. Keep a local recovery option until you’ve verified both cases.',
  ],
];
