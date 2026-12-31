// Add an intent-specific check below each player, then reuse the maintained Mac instructions.
const checks = {
  pitch: [
    'setup',
    'Set up both Macs',
    'Try one screen before adding a second. Check the pointer, keyboard and route separately.',
  ],
  discover: [
    'tailremote-client',
    'Choose the right client',
    'A Mac can appear in Tailscale without running TailRemote Server. Try the server address in Quick Connect to distinguish missing discovery from a missing service.',
  ],
  quick: [
    'tailscale-remote-desktop',
    'Check your network route',
    'Use the server address, including its port. Keep a Direct Network pairing link out of the machine-name field and use it only on a trusted LAN.',
  ],
  pair: [
    'compare/tailremote-browser',
    'Compare the two viewers',
    'If the address or port differs, stop and verify the host. A new address is a reason to check the computer before reusing a passcode.',
  ],
  routes: [
    'tailscale-remote-desktop',
    'Connect outside your home',
    'After changing networks, confirm the badge again. A saved address tells you how setup started, while the badge tells you where media travels.',
  ],
  recovery: [
    'blog/first-tailremote-connection',
    'Test access before you travel',
    'Retry the original route first. If the session starts but input stays paused, check whether the viewer is still verifying the display size.',
  ],
  wake: [
    'blog/headless-mac-mini',
    'Prepare an unattended Mac',
    'Test sleep and wake while you still have physical access. A saved computer alone cannot relay a wake request across networks.',
  ],
  library: [
    'remote-desktop-for-mac',
    'Plan your Mac setup',
    'For a home Mac and an office Mac, pin both and check the selected address before opening a second window. A green status dot confirms reachability only.',
  ],
  preferences: [
    'blog/playback-buffer',
    'Understand playback delays',
    'Try a per-computer playback override for a single remote Mac. Reopen its settings and compare the value with the shared default before changing the rest of your library.',
  ],
  keyboard: [
    'remote-desktop-keyboard',
    'Test Command-Tab remotely',
    'Check the toolbar after changing full-screen mode. If the local app switcher appears, enable capture again before trying the shortcut.',
  ],
  release: [
    'remote-desktop-keyboard',
    'Check your keyboard settings',
    'To prevent capture from resuming as you move between monitors, turn it off completely before leaving the viewer.',
  ],
  clipboard: [
    'remote-desktop-keyboard',
    'Separate keyboard and clipboard controls',
    'Test with a short, harmless sentence in each direction. If typing works but paste fails, review transfer permissions before changing keyboard capture.',
  ],
  fit: [
    'virtual-display',
    'Set a virtual resolution',
    'Compare the delivered picture with the requested resolution. A matching physical display can stay active without a new virtual desktop.',
  ],
  screens: [
    'multi-monitor-remote-desktop',
    'Choose a layout',
    'A numbered button does different things in Single and Separate Windows. Check the layout before assuming the other stream closed.',
  ],
  layouts: [
    'multi-monitor-remote-desktop',
    'Set up a two-monitor desk',
    'When one desktop looks too small, place each viewer on its own monitor. Test window movement separately from display selection.',
  ],
  virtual: [
    'virtual-display',
    'Manage the second screen',
    'If Add is unavailable, check for a virtual desktop from a previous session. Review other active sessions before removing it.',
  ],
  sidecar: [
    'platforms',
    'Check iPad support',
    'Make sure the host extends its desktop to the iPad. Mirroring the same picture cannot create a separate workspace.',
  ],
  windows: [
    'multi-monitor-remote-desktop',
    'Move windows across screens',
    'Start with a regular, movable window outside full screen. If only one app refuses to move, check that app’s window restrictions.',
  ],
  workspace: [
    'virtual-display',
    'Manage display lifetime',
    'Try switching back before disconnecting. A hidden desktop can keep its windows even when its video stream has stopped.',
  ],
  restore: [
    'virtual-display',
    'Check workspace requirements',
    'Test layout restoration first, then individual windows. The second step needs permission on the host even if the display layout already returns.',
  ],
  playback: [
    'blog/playback-buffer',
    'Read the frame scheduling experiment',
    'Compare the same moving scene with audio off. Playback timing and streaming quality control different parts of the connection.',
  ],
  motion: [
    'multi-monitor-remote-desktop',
    'Choose screens for your desk',
    'Compare the same text in Single and Combined. A change in delivered pixels can affect readability even when desktop resolution stays fixed.',
  ],
  diagnostics: [
    'blog/playback-buffer',
    'Run a repeatable comparison',
    'A network round trip does not measure click-to-picture delay. Record the route, screen count and workload alongside every reading.',
  ],
  audio: [
    'remote-desktop-audio',
    'Choose where audio plays',
    'Test with a spoken clip and check both sets of speakers. Standard playback can leave the host audible to people nearby.',
  ],
  grab: [
    'remote-desktop-audio',
    'Check audio permissions',
    'Test with a single screen before using a group. Multi-display permission is separate from the first audio approval.',
  ],
  updates: [
    'tailremote-client',
    'Understand the name change',
    'Check the installed version before upgrading. The oldest TailRemote Client builds need a manual installation.',
  ],
};
// Crops of the tagged Mac controls with inert example data, never session evidence.
const examples = {
  pair: ['pair',656,330,'Pairing sheet with an example Studio Mac and an empty passcode field.',
    'Compare the address and port with the host before pasting a Direct Network link. Choose HTTPS + direct media to avoid sending a LAN passcode.'],
  screens: ['display',224,64,'The display strip with display 1 selected and display 2 available.',
    'The resolution belongs to the selected display. The arrow opens display options.'],
  diagnostics: ['connection',410,254,'Connection details with Tailscale setup, LAN media and HTTPS transfers.',
    'Read Session setup and Media route separately. Here the server uses Tailscale for setup and the LAN for video.'],
  grab: ['access',468,180,'Allow Grab Audio enabled for one display. Multiple displays have a separate switch.',
    'On the remote Mac, open Settings → Access and select an approved viewer. Grant only the permissions you need.'],
  clipboard: ['files',500,318,'Privacy controls for clipboard directions, HTTPS and transfers with confirmation.',
    'Check both clipboard directions. File transfers have their own switch. Reconnect after changing transfer settings.'],
};
function controlExample(id) {
  if (!examples[id]) return '';
  const [name,width,height,alt,caption]=examples[id];
  const path='/assets/controls/'+name+'.webp';
  return `<figure class="reference">
        <a href="${path}" aria-label="Enlarge ${alt}"><img src="${path}" width="${width}" height="${height}" loading="lazy" decoding="async" alt="${alt}"></a>
        <figcaption>${caption} <small>TailRove 1.10.3 controls with example settings. Select to enlarge.</small></figcaption>
      </figure>`;
}


const further = {
  recovery: ['tailremote-connection-troubleshooting','Find the failing connection step'],
  clipboard: ['remote-file-transfer','Transfer files with confirmation'],
  discover: ['tailremote-connection-troubleshooting','Check a missing Mac'],
  library: ['manage-multiple-macs','Manage independent sessions'],
  preferences: ['manage-multiple-macs','Choose settings for each Mac'],
  layouts: ['macbook-two-monitors','Use a remote Mac with two monitors'],
  grab: ['office-mac-from-home','Check the office speakers'],
  keyboard: ['from-browser-to-tailrove','Verify which Mac receives Command-Tab'],
  routes: ['lan-vs-tailscale','Compare routes on the same network'],
};
export function lesson(page, id) {
  const [path, label, check] = checks[id];
  let body =
    '<p>Install TailRove on your Apple silicon Mac running macOS 14 or later. On the Mac you want to control, run TailRemote Server with Screen Recording and Accessibility permission.</p><p>Connect both Macs to the same Tailscale network. Open Discover or enter the server’s HTTPS address in Quick Connect. Use Direct Network only on a trusted LAN. <a href="/security/#versions">Verify the key</a> if prompted. Older servers send passcodes over HTTP.</p>';
  if (id !== 'pitch') {
    const source = page.split('data-films="' + id + '">')[1].split('</article>')[0];
    body = source
      .replace(/<h3>.*?<\/h3>/, '')
      .replace(/<p class="watch-link">.*?<\/p>/, '')
      .replace(/<h4[^>]*>/g, '<h3>')
      .replaceAll('</h4>', '</h3>')
      .replaceAll('href="#', 'href="/#')
      .trim()
      .replace(/<h3>[^<]+<\/h3>\s*$/, '');
  }
  return `<section class="instructions"><h2>${id === 'pitch' ? 'Start your first session' : 'On your Mac'}</h2>
        ${body}
        ${controlExample(id)}
        <h3>What to check</h3><p>${check} <a href="/${path}/">${label}</a>.</p>
        ${further[id] ? '<p><a href="/blog/'+further[id][0]+'/">'+further[id][1]+'</a></p>' : ''}
      </section>`.replace(/^ +\n/gm, '');
}
