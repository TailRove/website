// Keep dated documentation claims apart from observations made in the lab.
// The same rows feed the HTML comparison and the text reference.
export const comparisons = [
  {
    slug: 'tailremote-browser', target: 'browser', name: 'TailRemote browser viewer',
    title: 'TailRove vs. the TailRemote browser viewer',
    intro: 'Both viewers use the same TailRemote Server. Use the browser for occasional access. Choose TailRove for windowed shortcut capture and separate Mac windows for remote displays.',
    handsOn: true, cover: 'browser', question: 'Can I keep my existing server?',
    columns: ['TailRemote in a browser', 'TailRove for Mac'],
    rows: [
      ['Installation', 'Open the server URL on a trusted device. No viewer installation.', 'Install the free app on an Apple silicon Mac with macOS 14 or later.'],
      ['Session setup', 'Use the server’s HTTPS URL or its Direct Network link on a trusted network.', 'Paste the HTTPS address into Quick Connect. Use the pairing window for Direct Network.'],
      ['System shortcuts', 'Full-screen keyboard locking depends on browser support, permissions and the operating system.', 'Use Control-Option-Shift-G in a window or full screen. The viewing Mac must allow capture.'],
      ['Displays', 'Use the browser’s Displays menu to manage supported virtual displays.', 'View one desktop, combine displays or open a window per display. Add one virtual display on a compatible Mac.'],
      ['Audio', 'The host can stream system sound to the browser.', 'Play the stream locally. To mute the remote output with Grab Audio, also run the approved TailRove companion.'],
      ['Cost', 'Free browser viewer.', 'Free, open-source Mac viewer. Both options need an accessible host.'],
    ],
    sections: [
      ['observed', 'What worked on the same Mac',
        'On December 31, 2026, we opened a Mac running TailRemote Server 2.5.1 in a browser on another Mac. We closed the tab, selected “Use Tailscale Only” in TailRove 1.10.3 and connected to the same desktop. We then disconnected the app and reopened the browser link. Video played in both viewers. The same server handled three separate sessions.',
        'Discover briefly showed our previous browser session after it ended. Waiting a few seconds and refreshing Discover cleared the indicator. If you still see an active session, check who is connected before proceeding.'],
      ['timing', 'Why we did not rank playback speed',
        'In a separate test, we opened the official browser viewer through the Tailscale HTTPS address on TailRemote Server 2.5.1. It showed the same moving pattern used in [our two-Mac test](/blog/lan-vs-tailscale/#measurements). We kept sound off. When we closed the tab, the server reported zero sessions.',
        'The server reported 3456 × 2234 for the browser. Our TailRove 1.10.3 test program received 1920 × 1242. That difference alone makes a speed comparison misleading. We did not measure the browser’s frame timing, media route or shortcut behavior.'],
      ['switch', 'Switch viewers without replacing the host',
        'Install the [Mac viewer](/tailremote-client/#switch) first. Save your server address. Finish any transfers, then disconnect the browser viewer. Keep TailRemote Server running. For a Tailscale connection, enter the same HTTPS address and port in [Quick Connect](/watch/quick-connect/). Save the computer only if you want a persistent entry.',
        'A Direct Network link can contain a passcode. Use the [pairing instructions](/tailremote-client/#switch) on a trusted LAN. The tested 1.10.3 viewer sends local setup and passcodes over plain HTTP. Use Tailscale HTTPS or [verify the key in TailRove 1.11.0](/security/#versions) with a compatible server.',
        'The switch is reversible. Disconnect TailRove and open the original browser bookmark. If another viewer appears connected, check who is using the Mac before taking over.'],
      ['keys', 'Check where Command-Tab goes',
        'Open different applications on the two Macs. In the browser, try Command-Tab in a tab and again in full screen. The [TailRemote changelog](https://tailremote.com/changelog) describes full-screen shortcut locking. Check the switcher on your own browser and macOS version.',
        'In TailRove, activate capture while the viewer is windowed. Keep the pointer over the remote desktop and repeat the shortcut. Then move outside the window to verify that local shortcuts resume. The [keyboard walkthrough](/blog/from-browser-to-tailrove/) covers approval and recovery.'],
      ['displays', 'Test a second screen and remote sound',
        'A virtual display alone is a weak reason to switch. [TailRemote documents browser-based virtual display creation](https://tailremote.com/docs). The decision is how you want to arrange and control the desktops.',
        'For two local monitors, try [Separate Windows](/blog/macbook-two-monitors/) and move each viewer to its own monitor. Test window movement independently. Cross-display dragging needs permissions on a second copy of TailRove on the remote Mac.',
        'If you need audio only at the viewing end, check [Grab Audio requirements](/remote-desktop-audio/#grab). Hearing a stream locally does not establish that the speakers at the host are silent.'],
      ['try', 'Keep your existing server',
        '[Set up the Mac viewer](/tailremote-client/#switch), then [try Command-Tab in a window](/watch/keyboard-shortcuts/). If you can’t install a viewer on this Mac, keep using the browser.'],
      ['evidence', 'Scope and sources',
        'TailRove publishes this comparison. It covers the [free browser viewer](https://tailremote.com/) and [TailRove 1.10.3](https://github.com/TailRove/TailRove/tree/v1.10.3). Browser features can change with the host release. A control listed in current documentation may be absent on an older installation.',
        'The procedures above let you compare behavior. They do not establish a speed advantage for either viewer. For network tests, [check the actual media route](/blog/lan-vs-tailscale/) before comparing results.'],
    ],
  },
  {
    slug: 'apple-screen-sharing', target: 'apple', name: 'Apple Screen Sharing',
    title: 'TailRove vs. Apple Screen Sharing',
    intro: 'Start with Screen Sharing if both Macs already use Apple’s built-in service. Choose TailRove to keep TailRemote Server and extend a physical desktop with a virtual second screen.',
    cover: 'desk', question: 'Do I need a separate Mac viewer?',
    columns: ['Apple Screen Sharing', 'TailRove for Mac'],
    rows: [
      ['Host', 'Enable Screen Sharing on the remote Mac and authorize access.', 'Run TailRemote Server. A Screen Sharing address alone cannot start a TailRove session.'],
      ['Cost', 'Included with macOS. High Performance has hardware and network requirements.', 'The Mac viewer is free. You supply the host and network access.'],
      ['Display model', 'Standard adapts to the connection. High Performance offers one or two virtual displays.', 'Keep physical displays in use. Add one virtual display and view the desktops together or separately.'],
      ['Local visibility', 'High Performance blanks connected hardware displays when you sign in as the current user.', 'Assume the physical screen remains visible. A virtual display does not establish privacy.'],
      ['Audio', 'High Performance supports stereo audio.', 'Receive WebRTC audio. Muting the host output separately requires the approved companion.'],
      ['Network', 'High Performance requires low latency and adequate bandwidth between both Macs.', 'Use Tailscale HTTPS or a trusted local network. Check the selected video route during the session.'],
    ],
    sections: [
      ['mode', 'Separate Standard from High Performance',
        'Apple’s [Screen Sharing options](https://support.apple.com/guide/mac-help/mchl1883115d/mac) describe two different modes. Standard adapts resolution and frame rate to the network. High Performance requires Apple silicon and macOS 14 or later on both Macs.',
        'Apple specifies 75 Mbps for one 4K display and recommends a wired connection for High Performance. Check its network requirements before testing. A result from Standard cannot establish what High Performance would deliver.'],
      ['desk', 'Decide which screens should stay active',
        'For a private session, Apple documents hardware blanking in High Performance when you sign in as the user already logged in. This also prevents someone at the host from using that Mac during the session. Check the signed-in user and mode before relying on blanking.',
        'If you need one physical screen plus a separate desktop, choose [Separate Windows in TailRove](/blog/macbook-two-monitors/). On a Mac with one screen, the viewer can create a second virtual desktop. The remote Mac keeps its physical display. Verify both window positions after reconnecting.',
        'If you need two virtual displays, use Apple’s supported High Performance configuration. TailRove supports one virtual display. Selecting two viewer windows does not raise that limit.'],
      ['test', 'Compare on the same two Macs',
        'In [Apple Screen Sharing](https://support.apple.com/guide/mac-help/mh14066/mac), connect to the authorized host, record the mode and choose the display count where offered. Check the physical screen, open a document and listen to a short clip. Disconnect before changing viewers.',
        'Connect to the same Mac through [TailRemote Server](/setup/). Match the delivered pixel dimensions as closely as possible. Repeat the document, keyboard and audio checks. Record any mismatched resolution or display type before comparing motion.',
        'Test recovery by disconnecting normally and opening the session again. In TailRove, restoring the viewer layout and [restoring application windows](/watch/restore-workspace/) are separate features.'],
      ['try', 'Try an extended desktop',
        'If the built-in service meets your needs, keep it. To keep a physical display active alongside a temporary second desktop, [try the two-monitor walkthrough](/blog/macbook-two-monitors/).'],
      ['evidence', 'Scope and sources',
        'Our test Mac was not listening for Screen Sharing. We left its sharing settings unchanged. We did not test an Apple session, host blanking or audio on that Mac.',
        'TailRove publishes this guide. It compares Apple’s documented modes with the [TailRove 1.10.3 display controls](https://github.com/TailRove/TailRove/blob/v1.10.3/README.md#multiple-monitors). It does not rank throughput or latency. A frame-rate target and an observed presentation rate measure different things.'],
    ],
  },
  {
    slug: 'jump-desktop', target: 'jump', name: 'Jump Desktop',
    title: 'TailRove vs. Jump Desktop for multiple monitors',
    intro: 'Two monitors on your desk may need only one virtual display. Count the usable screens on the remote Mac before you choose a viewer or pay for a plan.',
    cover: 'desk', question: 'How many virtual displays do I need?',
    columns: ['Jump Desktop with Fluid', 'TailRove for Mac'],
    rows: [
      ['Host software', 'Jump Desktop Connect 10 or later for these Fluid controls.', 'TailRemote Server on the Mac you control.'],
      ['Physical monitors', 'Host Displays shows the existing screens in separate windows.', 'Switch displays, combine them in one viewer or open separate windows.'],
      ['Virtual displays', 'One on all plans. Two to four require Teams Enterprise. Intel Mac hosts support up to three.', 'Add one virtual display to a compatible host. Combine it with a physical display.'],
      ['Resolution', 'Use a fixed layout or match the local screens. Matched Virtual Displays disables Retina when matching multiple screens.', 'Choose a virtual resolution or match the local monitor in full screen. Physical display resolution can stay unchanged.'],
      ['Disconnect', 'Keep After Disconnect can retain the virtual screens, subject to host policy.', 'A temporary second screen closes. The initial desktop on a headless Mac can stay available.'],
      ['Viewer cost', 'Individual Mac viewer sold as a one-time purchase. Check plan requirements for multiple virtual displays.', 'Free and open source. Advanced window restoration needs the optional helper in TailRove on the host.'],
    ],
    sections: [
      ['count', 'One laptop at home, two monitors at work',
        'If the remote MacBook already reports a built-in display, one extra desktop gives you two. In TailRove, add a virtual display, choose [Separate Windows](/blog/macbook-two-monitors/) and move the two viewers to different monitors. Check text size on each before entering full screen.',
        'In Jump Desktop, first decide whether you want the existing host displays or a new virtual layout. The [Fluid display menu](https://docs.jumpdesktop.com/viewer/virtual-displays/windows-mac/) offers separate presets. Matching a pair of local monitors creates two virtual screens and requires the appropriate plan.'],
      ['headless', 'What if the host has no monitor?',
        'With zero physical screens, a single virtual desktop gives you one independent workspace. Two local windows looking at that desktop still share the same content. For two independent virtual screens, review the Jump Desktop Enterprise option.',
        'For one remote workspace, [TailRove’s headless setup](/blog/headless-mac-mini/) explains how to prepare a Mac mini and test reconnection before removing the monitor.'],
      ['persistence', 'Check what survives a disconnect',
        'Put a document on the second display and disconnect. Inspect what remains on the host, then reconnect. A persistent display, a restored viewer layout and an application window returning to its previous position are three different outcomes.',
        'Jump Desktop offers a setting to retain virtual displays. In TailRove, [workspace restoration](/watch/restore-workspace/) can return supported windows to a recreated display. Check permissions on the remote Mac before relying on that behavior.'],
      ['try', 'Count the screens you need',
        'For one physical and one virtual desktop, [try Separate Windows](/watch/multiple-monitors/). If your workflow requires two new virtual displays at once, TailRove’s single virtual display limit rules it out.'],
      ['evidence', 'Scope and sources',
        'TailRove publishes this documentation comparison. It covers [TailRove 1.10.3](https://github.com/TailRove/TailRove/tree/v1.10.3) and [Jump Desktop’s Fluid display options](https://docs.jumpdesktop.com/viewer/virtual-displays/windows-mac/). Check [current plans](https://jumpdesktop.com/pricing-plans.html) before purchasing. We did not run a Jump Desktop session. Our test Mac had no standard installation of Jump Desktop Connect.'],
    ],
  },
];

export function comparisonRows(entry) {
  return ['differences', 'At a glance', ...entry.rows.map(([topic, a, b]) =>
    `${topic} — ${entry.columns[0]}: ${a} ${entry.columns[1]}: ${b}`)];
}
export function comparisonTable(entry, escape) {
  const item = ([label, left, right]) => `<div class="difference">
    <h3>${escape(label)}</h3>
    <dl>${[left,right].map((text,i)=>`<div><dt>${escape(entry.columns[i])}</dt><dd>${escape(text)}</dd></div>`).join('')}</dl>
  </div>`;
  return `<section id="differences" class="matrix"><h2>At a glance</h2>
    <div class="pair-names" aria-hidden="true">${entry.columns.map(name=>`<strong>${escape(name)}</strong>`).join('')}</div>
    ${entry.rows.map(item).join('\n')}
  </section>`;
}
export function comparisonLinks(escape) {
  return `<div class="pick-comparison">${comparisons.map(c =>
    `<a href="/compare/${c.slug}/"><span>${escape(c.question)}</span><strong>TailRove vs. ${escape(c.name)} <span aria-hidden="true">→</span></strong></a>`
  ).join('')}</div>`;
}
