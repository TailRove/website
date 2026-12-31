// Body copy is plain text with Markdown links. Each section owns a stable anchor.
export const guides = [
  [
    'tailremote-client',
    'TailRemote client for Mac',
    'TailRove is a free, independent Mac app for connecting to TailRemote Server. Keep the server on the remote Mac and use TailRove instead of a browser on the Mac in front of you.',
    [
      'viewer',
      'Which download do I need?',
      'On the Mac in front of you, [install TailRove](/tailremote-client/#switch). On the Mac you control, install [TailRemote Server](https://tailremote.com/). If your browser already shows that desktop, keep your existing server.',
      'In TailRove, choose Set Up Another Mac. AirDrop, Copy Link and the macOS share menu send only the official server website. If you want to control this Mac later, Set Up Remote Access opens the website here. Install the server yourself and return to TailRove to choose Open TailRemote Server. If you hid the suggestion, restore it in Settings → General.',
      'For a new connection, start with [setup on both Macs](/setup/). TailRemote Server shares the desktop. TailRove displays it. Tailscale can connect the computers across networks. These are three separate projects.',
    ],
    [
      'switch',
      'How do I switch from the browser?',
      'Install TailRove on the Mac in front of you while your browser is still connected. You need Apple silicon and macOS 14 or later.',
      'If you use Tailscale, copy the server’s HTTPS address and port. Omit any page fragment. Finish file transfers and disconnect the browser viewer. Leave TailRemote Server running. Paste the address into [Quick Connect](/watch/quick-connect/).',
      'For a trusted LAN, keep the private Direct Network link handy. Finish transfers, disconnect the browser viewer, then open Discover and double-click the verified host. Use the [pairing window](/watch/lan-pairing/) only when the displayed address and port match the server. Keep the link private. [Check the full key](/security/#versions) when prompted. Older servers send the passcode over plain HTTP.',
      'Allow a few seconds for the browser to disconnect. If Discover still shows your old session, refresh it. Check who is connected before taking over. [See our test on two Macs](/compare/tailremote-browser/#observed).',
      'Check the video route in the toolbar. Click the keyboard icon and approve access if prompted. [Try Command-Tab in the window](/watch/keyboard-shortcuts/). You should see the remote app switcher. Press Control-Option-Shift-G to release capture. If a saved address fails, [check the last successful step](/blog/tailremote-connection-troubleshooting/). To go back, disconnect TailRove and reopen your browser bookmark. [Compare both viewers](/compare/tailremote-browser/).',
    ],
    [
      'features',
      'When is a native viewer useful?',
      'Try [sending Command-Tab](/remote-desktop-keyboard/) to the remote Mac or putting [two remote desktops](/multi-monitor-remote-desktop/) on separate monitors. If you only need occasional access from a borrowed computer, the [TailRemote browser viewer](https://tailremote.com/) avoids a viewer installation.',
      'Earlier versions used the name TailRemote Client. If you still have 1.7.2 or earlier, follow the [manual upgrade instructions](/#migration).',
    ],
  ],
  [
    'tailrove-continuity',
    'Switch devices with TailRove Continuity',
    'The TailRove Continuity preview lets you control a remote Mac from one device while you watch the same desktop on another.',
    [
      'requirements',
      'Check your devices first',
      'You need compatible TailRove builds on every device. You can use one Mac viewer, one iPad and one iPhone at a time. The Mac installer does not include the separate iPhone or iPad builds. Check that your mobile app supports Continuity before you start. Windows cannot join. [Check platform availability](/platforms/).',
      'On the Mac you want to control, leave TailRove running alongside TailRemote Server 2.5.1 or later. Sign in to Tailscale with the same account on every device. TailRove uses Tailscale to coordinate control, even when video travels over a [trusted local network](/security/#versions).',
    ],
    [
      'take-control',
      'Move your keyboard and pointer',
      'Connect the first device as usual. It controls the desktop. Open the same Mac in a second compatible viewer. Each device signs in separately. No invitation is needed. When both devices are connected, choose Sessions → Take Control on the second device. The first device keeps showing the desktop.',
      'Each device has its own picture quality and playback settings, including HEVC and HDR where supported. Sessions lists each device once, even when it shows [two displays](/multi-monitor-remote-desktop/). Each additional screen uses another video stream.',
      'Only the device in control can type, use the clipboard, transfer files, request sound or change display settings. Start audio again when you take control. [Grab Audio](/#grab) needs separate permission on the remote Mac.',
    ],
    [
      'leave',
      'Disconnect one viewer',
      'On the device in control, open Sessions, choose Kick beside the device you want to disconnect and confirm. That device can reconnect later. Disconnect the other viewers before [removing a virtual display](/virtual-display/).',
      'If the device in control disconnects, wait two seconds and choose Take Control on a remaining viewer. Sessions disappears when only one viewer remains.',
      'If Tailscale reconnects, TailRove checks for a changed connection and listens for viewers again. If you see a takeover prompt instead of Sessions, check who is connected. A regular connection can still work without the companion. Continuity coordinates compatible viewers only. Other clients can ask the server for access independently.',
    ],
  ],
  [
    'remote-desktop-for-mac',
    'Remote desktop for Mac',
    'To control one Mac from another, run TailRemote Server on the Mac you leave behind. Install the free TailRove viewer on the Apple silicon Mac you take with you.',
    [
      'choose',
      'Choose the right setup',
      'For occasional access on the same network, first check whether [Apple Screen Sharing](/compare/#apple) covers your needs. If you already use TailRemote, start with its browser viewer or connect with [TailRove](/tailremote-client/). TailRove requires TailRemote Server, even if macOS Screen Sharing is enabled. [Watch the Mac tour](/watch/product-tour/).',
      'At an office desk with two monitors, try [one remote desktop per monitor](/multi-monitor-remote-desktop/). From a smaller laptop, use Single and switch screens by number.',
    ],
    [
      'prepare',
      'Before you leave home',
      'Follow the [three setup steps](/setup/). On the host, approve screen access and input. Check that you can open a window and move it from the viewer. Then test again over a different allowed network using [Tailscale](/tailscale-remote-desktop/).',
      'A successful local connection only tests that route. Check power and sleep settings and arrange a recovery method before relying on unattended access. For a Mac mini without a monitor, [test the headless setup](/blog/headless-mac-mini/).',
    ],
    [
      'boundaries',
      'What do I need to pay for?',
      'The Mac viewer is free and open source under [AGPLv3](/terms/). You supply the remote Mac and network. Check the separate services’ terms for your use. For work, check the [office connection checklist](/blog/office-mac-from-home/). See [available platforms](/platforms/) before choosing a viewing device.',
    ],
  ],
  [
    'tailscale-remote-desktop',
    'Mac remote desktop over Tailscale',
    'Connect both Macs to the same Tailscale network. Start TailRemote Server on the remote Mac, then enter its Tailscale HTTPS address in TailRove’s Quick Connect.',
    [
      'route',
      'Connect from home or work',
      'Use a Mac you have permission to control. Confirm that the network policy permits access to the host. Copy the HTTPS address shown by the server, including the port. The default HTTPS port is 7443.',
      'Open [Quick Connect](/watch/quick-connect/) on the viewing Mac. Save the computer after confirming its identity. The Use Tailscale Only option keeps setup and media on Tailscale. Choose it on shared Wi-Fi.',
    ],
    [
      'verify',
      'Did the connection use Tailscale?',
      'Look for Tail in the viewer toolbar. The address used for setup and the path used for video can differ. Open Connection details to check for a direct or relayed path when available. [Compare the indicators](/watch/lan-or-tailscale/).',
      'On your own trusted LAN, [optional pairing](/watch/lan-pairing/) can provide a local route. On compatible servers, [verify the key](/security/#versions) to encrypt local setup. Older servers use HTTP for setup and, by default, for clipboard and files. Requiring HTTPS for transfers alone leaves HTTP setup exposed.',
    ],
    [
      'diagnose',
      'If the host is missing',
      'Confirm that the host is awake and TailRemote Server is listening. A Tailscale peer alone will not appear in Discover. Check the server address, certificate and network permissions before retrying. Keep certificate verification enabled.',
      'If video starts and stops, [inspect the session](/watch/connection-details/) before changing quality. A low frame count on an idle desktop is normal. During motion, [compare frame gaps on LAN and Tailscale](/blog/lan-vs-tailscale/#measurements).',
    ],
  ],
  [
    'multi-monitor-remote-desktop',
    'Use two remote Mac displays',
    'Choose Combined to see two remote displays in one TailRove window. Choose Separate Windows to put each desktop on its own monitor. Single streams only the selected screen.',
    [
      'layout',
      'One laptop or two monitors?',
      'On a laptop, open Displays and select Combined to watch both screens. Click a preview to choose which screen to adjust. For small text, switch to Single and use the numbered buttons.',
      'At a two-monitor desk, choose Separate Windows. Move one viewer to each screen and use full screen in each. The numbered buttons bring the matching window forward. [Build a two-monitor MacBook desk](/blog/macbook-two-monitors/). [Watch both layouts](/watch/multiple-monitors/).',
    ],
    [
      'second',
      'If the host has only one screen',
      'Add [one virtual display](/virtual-display/) to keep the physical desktop available. An iPad already connected to the host through [Sidecar](/watch/ipad-sidecar/) can also serve as an extended display. Sidecar is different from running a viewer on the iPad.',
    ],
    [
      'move',
      'When a window stops at the edge',
      'Viewing both screens and moving windows across them have different requirements. Run TailRove alongside the server on the remote Mac. Approve the viewer in Settings → Access and enable Window Management, Accessibility and cross-display dragging. Keep both Macs on Tailscale.',
      'Test with a regular window. Full-screen apps and Spaces can limit movement. If fine text looks soft across two displays, [compare motion and detail](/watch/motion-and-detail/).',
    ],
  ],
  [
    'virtual-display',
    'Add a virtual display to a remote Mac',
    'TailRove can ask TailRemote Server for one virtual display. Keep the built-in screen as your first desktop and use the virtual one for a second workspace.',
    [
      'create',
      'Choose a size for the second screen',
      'In Single, open Displays → Add virtual display. Select Match local monitor or choose a preset. Select Separate Windows if each desktop has its own physical monitor. [Watch the setup](/watch/virtual-display/).',
      'Select the new preview and open Display settings → Apply Resolution to adjust it later. Retina doubles each pixel dimension. If motion suffers, try a smaller size before raising the streaming target.',
    ],
    [
      'lifetime',
      'Will windows stay there?',
      'With Keep virtual display until disconnect enabled, return to Single on the main screen. The second stream stops and the desktop stays available. A normal disconnect removes this temporary display and returns windows to the main screen.',
      'Remembering the layout and [restoring individual windows](/watch/restore-workspace/) are separate options. Window restoration needs the approved TailRove companion on the host. Some apps restrict repositioning.',
    ],
    [
      'remove',
      'Remove an extra desktop',
      'Check for other users, then choose Remove Virtual Display in Workspace settings. For a [host with no physical display](/blog/headless-mac-mini/), the initial virtual desktop has a different lifetime. Keep a working way back in.',
    ],
  ],
  [
    'remote-desktop-audio',
    'Hear audio from a remote Mac',
    'For normal playback, click the speaker in TailRove. To listen privately and silence the remote output, enable Grab Audio on the remote Mac first.',
    [
      'standard',
      'Play on both Macs',
      'With only TailRemote Server on the host, new computers start muted in the viewer. Start playback with the speaker button. The remote speakers keep playing. Your volume keys change local playback. The Mac viewer does not send microphone audio.',
      'Test with spoken audio. If you hear an echo in the same room, both sets of speakers may be playing. [See standard playback](/watch/remote-audio/).',
    ],
    [
      'grab',
      'Play only here',
      'Run TailRove alongside the server on the host. Keep both Macs on Tailscale. In Settings → Access, approve the viewer and enable Allow Grab Audio. The output device must support mute.',
      'Click the headphones to listen here. This silences the remote output for everyone. The speaker now mutes only local playback. Release the headphones to stop the stream and restore the remote output at its previous volume. [Watch Grab Audio](/watch/grab-audio/).',
    ],
    [
      'trouble',
      'Troubleshoot a missing control',
      'For Combined or Separate Windows, also allow Grab Audio across multiple displays. Both Macs need a local TailRemote address. Test Single first. If video trails audio on an older server, try [Interactive playback](/watch/playback-modes/).',
    ],
  ],
  [
    'remote-desktop-keyboard',
    'Send Mac shortcuts to a remote desktop',
    'Press Control-Option-Shift-G or click the keyboard in TailRove to send system shortcuts to the remote Mac. Capture works in a window and in full screen.',
    [
      'enable',
      'Test with Command-Tab',
      'On the viewing Mac, grant TailRove the requested input permission in Privacy & Security. Look for Device Control and Data Access or Accessibility, depending on macOS. The server’s permission on the remote Mac is separate.',
      'Enable capture and hold Command while tapping Tab. The app switcher should appear on the remote desktop. Release Command to choose the app. [See the shortcut demonstration](/watch/keyboard-shortcuts/) or [verify capture after switching from the browser](/blog/from-browser-to-tailrove/#check).',
    ],
    [
      'pause',
      'Switch back to local apps',
      'Moving out of the viewer or switching apps pauses capture. Returning can resume it. To require a click, open Settings → Input. To turn capture off completely, press Control-Option-Shift-G again.',
      'Changing full-screen mode turns capture off. Re-enable it after the transition. If a local shortcut manager uses the same keys, try the keyboard button first. [Review capture behavior](/watch/pause-keyboard-capture/).',
    ],
    [
      'privacy',
      'Keep clipboard sharing separate',
      'Capturing keys decides where shortcuts go. [Clipboard settings](/watch/shared-clipboard/) decide which text crosses the connection. Review both settings before copying sensitive information.',
    ],
  ],
];

export const compare = [
  'compare',
  'Which remote desktop fits your Mac?',
  'Already running TailRemote Server? Use a browser for occasional access. Choose TailRove for Mac keyboard shortcuts and a desktop across two displays. You can keep the same server.',
  [
    'browser',
    'TailRove or the TailRemote browser viewer?',
    'The [TailRemote project](https://tailremote.com/apps) offers its browser viewer free of charge. For a quick connection from a computer where you cannot install software, use the [TailRemote browser viewer](https://tailremote.com/). TailRove is an independent, free Mac download. Both approaches can reach the same TailRemote host.',
    'Choose [TailRove](/tailremote-client/) for a saved Mac sidebar, system shortcut capture and separate full-screen windows. Start with [the browser migration checklist](/tailremote-client/#switch) to keep your existing host. [Compare browser and Mac controls](/compare/tailremote-browser/).',
  ],
  [
    'apple',
    'Apple Screen Sharing',
    'If both Macs already use Apple’s built-in Screen Sharing, try that first. [Apple’s High Performance mode](https://support.apple.com/guide/mac-help/mchl1883115d/mac) supports stereo audio and high frame rates on compatible hardware. Check Apple’s virtual display limits if you need a second screen. For an existing TailRemote host, TailRove avoids changing sharing systems. [Compare Apple’s modes with TailRove](/compare/apple-screen-sharing/).',
  ],
  [
    'screens',
    'Screens 5',
    '[Screens display selection](https://help.edovia.com/en/screens-5/features/display-selection) lets you switch Mac displays from several Apple devices. Check support on the VNC server if connecting to a PC. Edovia offers [subscriptions and a one-time purchase](https://help.edovia.com/en/screens-5/faq/s5-pricing). Its [VNC connection does not carry sound](https://help.edovia.com/en-GB/screens-5/faq/audio-video). TailRove cannot open a VNC address. It can show [two TailRemote screens together](/multi-monitor-remote-desktop/).',
  ],
  [
    'jump',
    'Jump Desktop',
    '[Jump Desktop’s Fluid workflow](https://changelog.jumpdesktop.com/new-multi-monitor-experience-for-fluid-4aUVfq) lets you dedicate selected local monitors to remote screens. Jump documents [system shortcuts](https://docs.jumpdesktop.com/viewer/session/system-shortcuts/) and [remote audio](https://docs.jumpdesktop.com/viewer/session/audio/). Check [which plan covers your devices](https://jumpdesktop.com/pricing-plans.html). If your host already runs Fluid, use a compatible client. With TailRemote, choose Separate Windows in TailRove. [Compare virtual display limits](/compare/jump-desktop/).',
  ],
  [
    'anydesk',
    'AnyDesk',
    'For an existing AnyDesk connection, [session controls](https://support.anydesk.com/docs/session-settings) include numbered displays and an option to follow remote window focus. Session permissions govern keyboard control and audio. AnyDesk offers [limited free personal use and professional licenses](https://anydesk.com/en/pricing). TailRove uses its own saved Macs and display previews. An AnyDesk address cannot pair with TailRove.',
  ],
  [
    'teamviewer',
    'TeamViewer',
    '[TeamViewer documents unattended support](https://www.teamviewer.com/en-us/global/support/knowledge-base/teamviewer-remote/remote-control/provide-unattended-remote-support/) with its Host or full client. The [session toolbar](https://www.teamviewer.com/en/global/support/knowledge-base/teamviewer-remote/remote-control/remote-session-toolbar/) supports forwarding key combinations. The [free version](https://www.teamviewer.com/en-us/download/macos/) covers personal use only. Keep that workflow for computers already configured for TeamViewer support. For your own Mac running TailRemote Server, check [network access](/tailscale-remote-desktop/) before leaving it unattended.',
  ],
  [
    'rustdesk',
    'RustDesk',
    '[RustDesk](https://rustdesk.com/docs/en/) offers a free open-source server and a paid professional server for people managing their own infrastructure. On Macs, review [RustDesk’s control and input permissions](https://rustdesk.com/docs/en/client/mac/). TailRove uses a separate TailRemote host on the Mac you control. It does not connect to RustDesk servers.',
  ],
  [
    'chrome',
    'Chrome Remote Desktop',
    'For a one-time support call, [Chrome Remote Desktop](https://support.google.com/chrome/answer/1649523?hl=en) lets someone generate a single-use code and approve the person connecting. A support code grants broad control. Only share it with someone you trust. For occasional access to an existing TailRemote host, open the TailRemote browser viewer. For ongoing access from your own Mac, save the host in TailRove.',
  ],
  [
    'parsec',
    'Parsec',
    'Need three screens from one host at the same time? [Parsec documents Add Screens](https://support.parsec.app/hc/en-us/articles/32381733729044-Multiple-Monitors-and-Virtual-Displays) for Teams and Warp, with per-screen quality settings. Adding a window for an existing monitor and creating a new virtual monitor are separate actions. For a Mac laptop with one built-in screen and one extra desktop, see [TailRove’s physical and virtual layout](/virtual-display/).',
  ],
  [
    'splashtop',
    'Splashtop',
    'If your company already manages Macs through Splashtop, ask which [multi-monitor views](https://www.splashtop.com/features/multi-monitor-remote-desktop) your plan includes. To create a display on the host, check the [Mac Virtual Display requirements](https://support-splashtopbusiness.splashtop.com/hc/en-us/articles/43559930853275-Mac-Virtual-Display), including the Streamer version. TailRove requires a separate TailRemote Server installation. Check with the administrator before adding remote access software.',
  ],
  [
    'test',
    'Compare on the same task',
    'TailRove publishes this guide using the linked providers’ documentation. The [TailRove tour](/watch/product-tour/) shows the Mac workflow. Support for sound and special keys can vary with the host operating system, permissions and plan. Omitted features are unverified. Use the same pair of computers and network. Try switching apps, reading small text, playing speech and recovering after disconnecting. Check licensing for your use directly with each provider. See [what our playback test measures](/blog/playback-buffer/) before comparing numbers.',
  ],
];

export const platforms = [
  'platforms',
  'Platforms and pricing',
  'The Mac viewer is free and open source. iPhone and iPad require a separate app. Windows is in development, with Linux planned next.',
  [
    'mac',
    'Mac · free',
    'Use an Apple silicon Mac running macOS 14 or later. No TailRove subscription or account is required. You provide the remote computer and network. Run [TailRemote Server](https://tailremote.com/) on the Mac you want to control. [Set up both Macs](/setup/).',
    'Using an Intel Mac? The native viewer requires Apple silicon. Try [the browser viewer](/compare/tailremote-browser/) from your trusted computer.',
  ],
  [
    'mobile',
    'iPhone and iPad · separate app',
    'One purchase is planned for both compatible devices using the same Apple Account. There is no TailRove subscription. [See purchase details](/terms/#mobile). Testers can read the [touch, keyboard and pointer instructions](/support/#mobile). The Mac installer will not run on iPhone or iPad.',
    '[TailRove Continuity](/tailrove-continuity/) requires compatible builds on every device. The Mac installer does not include the mobile app.',
    'Extending a Mac display with [Sidecar](/watch/ipad-sidecar/) uses an iPad as a monitor. That works independently of the TailRove mobile app.',
  ],
  [
    'windows',
    'Windows · in development',
    'Windows pricing and a release date have not been announced. There is no public TailRove installer for Windows yet. If your remote computer already runs TailRemote Server, check its [browser viewer](https://tailremote.com/) for access from a Windows computer.',
  ],
  [
    'linux',
    'Linux · planned',
    'Work on the Linux viewer is planned after Windows. No Linux package, price or release date is available.',
  ],
  [
    'updates',
    'Follow releases',
    'Add the [Mac release feed](https://github.com/TailRove/TailRove/releases.atom) to your feed reader or [follow the repository](https://github.com/TailRove/TailRove). Existing Mac users can choose TailRove → Check for Updates….',
    'For availability across all platforms, add the [platform updates feed](/platforms/feed.xml) to your RSS reader. For technical articles, [subscribe to the blog](/blog/feed.xml).',
  ],
];
