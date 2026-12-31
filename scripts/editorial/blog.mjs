import fix from './stories/tailremote-connection-troubleshooting.mjs';
import files from './stories/remote-file-transfer.mjs';
import lan from './stories/lan-vs-tailscale.mjs';
import desk from './stories/macbook-two-monitors.mjs';
import browser from './stories/from-browser-to-tailrove.mjs';
import train from './stories/first-tailremote-connection.mjs';
import mini from './stories/headless-mac-mini.mjs';
import office from './stories/office-mac-from-home.mjs';
import rack from './stories/manage-multiple-macs.mjs';
import frames from './stories/playback-buffer.mjs';

// Display order. Feed GUIDs and article URLs come from the original slugs.
export const posts = [lan, fix, files, desk, train, browser, frames, office, mini, rack];
export const features = {
  [lan[1]]: {
    key: 'lan', category: 'Engineering', next: [frames, train],
    alt: 'A yellow Ethernet cable connected to a network switch beside a Mac mini.',
    film: 'diagnostics', after: 'run', demo: 'path',
  },
  [fix[1]]: {
    key: 'fix', category: 'Getting started', next: [train, lan],
    alt: 'An unplugged Ethernet cable next to a Mac mini on a wooden desk.',
    film: 'recovery', after: 'session', demo: 'discovery',
  },
  [files[1]]: {
    key: 'files', category: 'Workspaces', next: [browser, lan],
    alt: 'Two prints of a yellow house by the coast beside a memory card and a closed laptop.',
    film: 'clipboard', after: 'paste', demo: 'enable',
  },
  [desk[1]]: {
    key: 'desk', category: 'Workspaces', next: [office, frames],
    alt: 'Concert program layout and marked proof on two monitors beside a closed laptop.',
    film: 'layouts', after: 'place', demo: 'local',
  },
  [train[1]]: {
    key: 'train', category: 'Getting started', next: [browser, office],
    alt: 'A laptop and phone on a train table beside rain-streaked glass.',
    film: 'routes', after: 'route', demo: 'outside',
  },
  [browser[1]]: {
    key: 'browser', category: 'Getting started', next: [train, desk],
    alt: 'A hand holds a train station photograph beside a MacBook showing a close-up of the station clock.',
    film: 'keyboard', after: 'check', demo: 'bookmark',
  },
  [frames[1]]: {
    key: 'frames', category: 'Engineering', next: [lan, desk],
    alt: 'A farmhouse comes into focus beyond blurred fence posts from a moving train.',
    film: 'diagnostics', after: 'live', demo: 'result',
  },
  [office[1]]: {
    key: 'office', category: 'Workspaces', next: [desk, train],
    alt: 'Headphones hang on a chair in an empty editing studio with two speakers.',
    film: 'grab', after: 'headphones', demo: 'home',
  },
  [mini[1]]: {
    key: 'mini', category: 'Home lab', next: [rack, desk],
    alt: 'A desktop computer on a shelf beside a disconnected HDMI cable.',
    film: 'wake', after: 'trouble', demo: 'test',
  },
  [rack[1]]: {
    key: 'rack', category: 'Home lab', next: [mini, train],
    alt: 'Two nearly identical computers labeled Build and Test with masking tape.',
    film: 'library', after: 'save', demo: 'route',
  },
};
