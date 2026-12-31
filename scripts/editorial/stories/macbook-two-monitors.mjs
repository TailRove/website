export default [
  '2026-12-31',
  'macbook-two-monitors',
  'How to use two monitors with a remote Mac',
  'Put one remote desktop on each local monitor. If the remote Mac has only one screen, add a virtual display and keep the built-in display active.',
  [
    'local',
    'Count local and remote displays separately',
    'Two local monitors give TailRove space for two windows. The remote Mac also needs two desktops if you want each window to show different content.',
    'On the viewing Mac, drag a Finder window between monitors. If both screens show the same window in the same position, switch from mirroring to an extended desktop. A MacBook display and one external monitor work too.',
    'After you [connect to the host](/setup/), click the arrow beside the resolution to open **Displays**. Each number identifies a screen the remote Mac reports. A numbered placeholder can mean that screen has no active video stream.',
  ],
  [
    'place',
    'Open one viewer per monitor',
    [
      '1. Move the main viewer to the monitor that should show the remote Mac’s main desktop. For two full-screen viewers, take this window full screen first.',
      '2. Open **Displays → Separate Windows**. With one physical screen on the host, TailRove can create one [virtual display](/virtual-display/) for the second window. With two physical screens, use the existing pair.',
      '3. Position the second viewer on the other monitor. To resize a virtual desktop, select its preview, open **Display settings**, choose a size and click **Apply Resolution**.',
      '4. Put a different app on each remote desktop. Confirm that typing follows the selected viewer. Use **Control-Command-1** and **Control-Command-2** to bring each window forward.',
    ].join('\n'),
    'Use **Combined** to fit both desktops into one window. Switching between [Combined and Separate Windows](/watch/multiple-monitors/) reuses both video streams. **Single** keeps just the selected stream.',
  ],
  [
    'move',
    'Align the screens and move windows',
    '**Workspace settings → Arrangement → Arrange** changes how TailRove positions the screens in Combined view. The host keeps its own macOS display arrangement.',
    'If a dragged window stops at the display boundary, check the remote companion. Viewing two desktops works with TailRemote Server alone. [Dragging a window between them](/multi-monitor-remote-desktop/#move) also needs TailRove running on the remote Mac.',
    'On that Mac, grant TailRove Accessibility access and enable **Settings → Access → Move windows on this Mac**. For the approved viewer, enable **Allow workspace restore and cross-display dragging**. Both clients use Tailscale for this control even when video uses LAN.',
  ],
  [
    'pixels',
    'Check why text looks softer on two screens',
    'Open [Connection details](/watch/connection-details/) and compare **Native pixels** with **Delivered pixels** for each display. The first value describes the desktop. The second tells you how many pixels the video carries.',
    'Two 2560 × 1600 displays total 8,192,000 pixels. That exceeds the [eight-million-pixel threshold in TailRove 1.10.3](https://github.com/TailRove/TailRove/blob/v1.10.3/Sources/DisplayGroup.swift#L97-L106). With motion optimization enabled, TailRove requests smaller video frames while keeping the remote desktop resolution unchanged.',
    'For sharper text, return to **Single**. In **Workspace settings → Streaming settings**, turn off **Optimize multiple displays for motion**. Reopen both screens and compare delivered pixels and displayed FPS during the same activity. [Higher detail](/watch/motion-and-detail/) can increase bandwidth and decoding work.',
  ],
  [
    'leave',
    'Choose what persists after disconnect',
    [
      '- **Keep virtual display until disconnect** keeps the second desktop available when you switch to Single. Reopen the second stream to see its windows again.',
      '- **Remember display layout** restores the viewer arrangement on reconnect when compatible displays are available.',
      '- **Restore window positions on reconnect** uses the approved remote companion to move eligible, still-open windows back to the recreated desktop.',
    ].join('\n'),
    'Disconnect from the main viewer to close the group. After a normal disconnect, TailRove removes the temporary extension it created. If the network fails during cleanup, inspect **Displays** before adding another screen. The [workspace tutorial](/watch/restore-workspace/) shows the reconnect sequence.',
  ],
];
