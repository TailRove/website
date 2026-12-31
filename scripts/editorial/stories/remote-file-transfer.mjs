export default [
  '2026-12-31',
  'remote-file-transfer',
  'Transfer files between two Macs with TailRove',
  'Use Finder to send a file to a specific folder, or use the clipboard to paste into an app. TailRove asks you to confirm each transfer.',
  [
    'enable',
    'Check the connection before enabling transfers',
    'Start with a small, non-sensitive file. On the viewing Mac, open **Settings → Privacy** or the saved Mac’s **Computer Settings**. Enable **Allow file and image transfers with confirmation**, then reconnect. Ordinary text copying can work even when this setting is off.',
    'Click a toolbar measurement to check [Connection details](/watch/connection-details/). The LAN badge describes the video path. File names and contents follow the request path, which can be different.',
    'Use Tailscale HTTPS for setup and transfers. On a trusted LAN, [verify the remote Mac’s key](/security/#versions) when prompted. Older servers use unencrypted HTTP by default. With a saved Tailscale address, **Require HTTPS for clipboard and file requests** checks that the HTTPS endpoint belongs to the active session. If verification fails, requests stop. This setting does not encrypt setup on older servers.',
  ],
  [
    'send',
    'Send a file to a remote folder',
    [
      '1. Open the destination folder in remote Finder. Keep the folder visible on the display where you want to drop the file.',
      '2. Drag a local file onto that window. Read the destination in the confirmation sheet. If it names an app or a different folder, cancel and check the target.',
      '3. Confirm the upload. Check that the file appears in the intended folder before repeating a drop. An app can receive a paste instead of a file on disk.',
    ].join('\n'),
    'For a local folder, TailRove skips hidden items and rejects links and packages. Compress a package in Finder first. Leave enough temporary space on the viewing Mac for the largest file in the batch. If a file changes during preparation, select it again.',
  ],
  [
    'paste',
    'Why pasting a screenshot can take two presses',
    'With local paste enabled, copy an image locally. In the viewer, press **Command-V** and approve the transfer. The first press prepares the remote clipboard. It does not give an app that gains focus during the upload permission to receive the image.',
    'Wait for the clipboard to be ready, select the intended remote document and press **Command-V** again. For a screenshot that starts on the remote Mac, save it as a file there and use Finder instead.',
  ],
  [
    'receive',
    'Copy from remote Finder to your Mac',
    'With remote copy enabled, select up to **16 nonempty files** in remote Finder. Press **Command-C**. Review the selection and choose a local folder. To bring back a folder, compress it on the remote Mac first.',
    'The viewer does not overwrite a local file or open the download. It adds the macOS quarantine marker before saving. If an external volume cannot preserve that marker, choose a local folder and retry.',
  ],
  [
    'recover',
    'Recover without uploading a second copy',
    'Cancel stops the remaining work. Completed items stay in place. Retry starts the failed item again. If a connection dropped during the final step, check the destination first. The upload might have finished before the confirmation reached the viewer.',
    'When you finish, turn off transfers and reconnect if you only need text and links. See [file and image controls in TailRove 1.10.3](https://github.com/TailRove/TailRove/blob/v1.10.3/README.md#files-and-images) and [what crosses the connection](/privacy/).',
  ],
];
