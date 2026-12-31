export default [
  '2026-12-31',
  'office-mac-from-home',
  'Access your office Mac from home with TailRove',
  'Connect over Tailscale, limit clipboard transfers and verify where audio plays. The viewer’s mute button and Grab Audio control different outputs.',
  [
    'office',
    'Configure the office Mac before leaving',
    'Use this setup only on devices and networks your workplace approves. Keep TailRemote Server running on the office Mac. Install TailRove on the Mac you’ll use at home. The [setup guide](/setup/) covers the permissions for each Mac.',
    'Standard remote access includes video, keyboard, mouse and audio playback. To silence the office speakers remotely with **Grab Audio**, also run TailRove on the office Mac. You can configure that permission separately from window management.',
  ],
  [
    'rehearsal',
    'Verify the route from outside the office LAN',
    [
      '1. Connect both Macs to the approved Tailscale network. Save the office Mac in TailRove using the Tailscale HTTPS address and port shown by the server.',
      '2. Open **Computer Settings** for the office Mac. Under **Connection**, select **Tailscale only** to keep setup and media on Tailscale. **Options → Use Tailscale Only** applies to just one connection.',
      '3. Move the viewing Mac to another approved network and reconnect. Check for **Tail** beside the computer name. Click a performance reading to verify the setup and media routes.',
    ].join('\n'),
    'If the session works only in the office, check [Tailscale connectivity](/tailscale-remote-desktop/) and the office Mac’s sleep settings before relying on unattended access.',
  ],
  [
    'home',
    'Set clipboard and transfer permissions',
    'Review **Privacy** for the saved Mac. Text and link transfers have separate controls for each direction. If you only need to paste into the office Mac, disable transfers back to the viewing Mac.',
    'Test with a short, non-sensitive string in TextEdit. [Text copy and paste](/watch/shared-clipboard/) works independently of [keyboard capture](/remote-desktop-keyboard/). A remote copy can take a moment to reach the local clipboard.',
    'Files and images require a separate opt-in. If permitted, enable **Allow file and image transfers with confirmation** and reconnect. TailRove asks for confirmation on each transfer.',
  ],
  [
    'headphones',
    'Control the office speakers',
    'With only the server on the office Mac, the **speaker** button starts or stops playback on the viewing Mac. The office speakers keep their current state. Turning down your local volume cannot silence them.',
    'To use [Grab Audio](/watch/grab-audio/), both Macs need Tailscale and their local TailRemote addresses. The office output must support mute. Test with a short, non-sensitive clip while you can check both outputs.',
    [
      '1. In TailRove on the office Mac, open **Settings → Access**. Select the approved viewer and enable **Allow Grab Audio**. For simultaneous displays, also enable **Allow Grab Audio across multiple displays**.',
      '2. In the viewer, click the **headphones** button. Blue indicates active control. Confirm that the office output is silent and local playback is audible.',
      '3. Click the **speaker** button to mute local playback while retaining control. Use the viewing Mac’s volume keys to adjust playback volume.',
      '4. Pause the clip and click the headphones again. This releases control and restores the office output’s previous mute state.',
    ].join('\n'),
  ],
  [
    'finish',
    'Check the output after disconnecting',
    'With Grab Audio available, the speaker button stays disabled until you take control. If the headphones button is missing, check the approved viewer, the output device and the [remote audio requirements](/remote-desktop-audio/#trouble).',
    'After an interruption, check the remote output separately from the stream status. The companion normally restores the output after four seconds without renewal. If the output device changed or the companion stopped, verify mute directly on the office Mac.',
  ],
];
