// Every figure has usable text without scripts. Buttons appear only when enhanced.
const examples = {
  fix: ['Which check failed?', [
    ['No listing', 'Discover', 'Try the full HTTPS address. If it works, review local discovery and save the working address.'],
    ['No video', 'Video', 'Check for an active viewer, a usable display and permission for the server to record the screen.'],
    ['No control', 'Input', 'Test an ordinary click before checking shortcuts. The server needs permission to control the host.'],
  ]],
  files: ['Where do you want the file?', [
    ['Remote folder', 'Drag|Confirm', 'Drag the file from Finder. Check the folder name and display in the confirmation.'],
    ['Remote app', 'Prepare|Paste', 'Paste once to request the transfer, approve it, then paste into the intended app.'],
    ['Local folder', 'Copy|Save', 'Copy files in remote Finder and choose the local folder on the viewing Mac.'],
  ]],
  lan: ['What does the toolbar tell you?', [
    ['LAN', 'LAN', 'Local video. The session can still use HTTPS for setup. Check both rows in Connection details.'],
    ['Tail · direct', 'Tail', 'Tailscale carries the stream directly between the peers. The connection stays on the tailnet.'],
    ['Tail · relay', 'Relay', 'The badge still reads Tail. A relay forwards traffic between peers. Record this separately from direct connections.'],
  ]],
  desk: ['How the two desktops fit', [
    ['Single','Display 1','One viewer shows the selected desktop. Select a monitor number to switch desktops.'],
    ['Combined','Display 1|Display 2','One viewer shows both remote desktops. Select the one you want to control.'],
    ['Separate Windows','Display 1|Display 2','Each desktop has a viewer window. Put one on each local display.'],
  ]],
  train: ['Which route carries the video?', [
    ['Same LAN','MacBook|Home Mac','On a trusted network, direct media can take the LAN route even if Tailscale arranged the session.'],
    ['Cellular hotspot','MacBook|Home Mac','Connect the viewer through the hotspot and select Use Tailscale Only. The toolbar should show Tail.'],
  ]],
  mini: ['After a normal disconnect', [
    ['Headless Mac','Virtual desktop','With no physical screen, the initial virtual desktop stays available for the next connection.'],
    ['Mac with a monitor','Physical display','A temporary second display closes. The Mac still has its physical screen.'],
  ]],
  office: ['Which Mac plays audio?', [
    ['Standard audio','Home|Office','With viewer audio on and both outputs audible, someone at either desk can hear playback.'],
    ['Grab Audio','Home|Office','When grabbing succeeds and the viewer is unmuted, the office output is silent.'],
    ['Release','Home|Office','The office Mac returns to its earlier output state. Pause playback before releasing control.'],
  ]],
  rack: ['Saved computer status', [
    ['At home','home','Both servers respond on both routes. Open a session to check which route carries the video.'],
    ['Away','away','Both still answer over Tailscale. You can keep using their saved entries.'],
    ['One offline','offline','Build answers over Tailscale. Test has stopped answering. Check that Mac first.'],
  ]],
  browser: ['Where does Command-Tab go?', [
    ['Capture off','Calculator','The local app switcher opens. Calculator runs on the viewing Mac in this example.'],
    ['Capture on','TextEdit','The remote app switcher opens. TextEdit runs on the remote Mac in this example.'],
    ['Pointer outside','Calculator','Move out of the remote desktop and the shortcut returns to this Mac.'],
  ]],
};
function sample(key, data, i) {
  if (key==='rack') return `<img width="708" height="381" alt="${['Build and Test both show LAN + Tail.','Both Macs show Tail.','Build shows Tail and Test shows Offline.'][i]}" src="/assets/journal/${data}.webp" loading="lazy">`;
  const labels = data.split('|');
  if (key==='fix') return '<div class="stages">'+['Discover','Video','Input'].map((step,n)=>
    '<span class="'+(i===n?'current':'')+'">'+(i>n?'✓ ':i===n?'? ':'')+step+'</span>').join('')+'</div>';
  if (key==='files') return '<div class="route"><b>'+labels[0]+'</b><i aria-hidden="true">→</i><b>'+labels[1]+'</b></div>';
  if (key==='lan') return '<div class="route"><b>Viewer</b><i>'+data+'</i><b>Host</b></div>';
  if (key==='train') return `<div class="route"><b>MacBook</b><i>${i?'Tail':'LAN'}</i><b>Home Mac</b></div>`;
  if (key==='browser') return `<div class="keys"><kbd>⌘</kbd><kbd>Tab</kbd><span>→</span><b>${data}</b></div>`;
  if (key==='office') return labels.map((name,n)=>{
    const on=i===0||i-1===n;
    return `<div class="speaker"><svg aria-hidden="true" viewBox="0 0 32 32"><path d="M4 12h6l8-7v22l-8-7H4z"/>${on?'<path d="M22 10q6 6 0 12M26 6q10 10 0 20"/>':'<path d="m22 12 8 8m0-8-8 8"/>'}</svg>${name}<small>${on?(i===2?'Restored':'Playing'):'Silent'}</small></div>`;
  }).join('');
  return `<div class="monitors ${key==='desk'&&i===1?'combined':''}">${labels.map((name,n)=>`<div class="display"><span>${name}</span></div>`).join('')}</div>`;
}
function switcher(key) {
  const [label,cases]=examples[key];
  return `<figure class="experiment ${key}">
    <figcaption>${label}</figcaption>
    <div class="choices" hidden role="group" aria-label="${label}">${cases.map(([name],i)=>`<button type="button" aria-pressed="${i===0}">${name}</button>`).join('')}</div>
    <div aria-live="polite">${cases.map(([name,data,desc],i)=>`<div class="case">
      <strong>${name}</strong><div class="scene">${sample(key,data,i)}</div><p>${desc}</p>
    </div>`).join('')}</div>
    <small>${key==='rack'?'TailRove 1.10.3 sidebar, rendered with example computers.':'Interactive example · Changes here stay on this page.'}</small>
  </figure>`;
}
function chart(read) {
  const rows=read('blog/playback-buffer/results.csv').trim().split('\n').slice(1).map(line=>line.split(','));
  const control=(id,label,opts,chosen)=>`<label>${label}<select id="${id}">${opts.map(n=>`<option${n===chosen?' selected':''}>${n}</option>`).join('')}</select></label>`;
  return `<figure class="experiment chart">
    <figcaption>What did the viewer have to wait for?</figcaption>
    <div class="parameters" hidden>${control('fps','Source FPS',[60,120],60)}${control('delay','Delay (ms)',[0,40,150],40)}</div>
    <div aria-live="polite" aria-atomic="true">${[60,120].flatMap(fps=>[0,40,150].map(delay=> {
      const results=rows.filter(r=>+r[0]===fps && +r[1]===delay);
      const max=Math.ceil(Math.max(...results.map(r=>+r[3]))/10)*10;
      return `<table data-result="${fps}-${delay}"${fps===60&&delay===40?'':' hidden'}>
        <caption>${fps} FPS · ${delay?'six '+delay+' ms delays':'no added delays'} · 30 seconds</caption>
        <thead><tr><th scope="col">Mode</th><th scope="col">Longest gap</th><th scope="col">Mean wait</th></tr></thead>
        <tbody>${results.map(([,,mode,gap,wait])=>`<tr><th scope="row">${mode}</th>${[gap,wait].map(n=>`<td>${n} ms<span style="--size:${100*n/max}%"></span></td>`).join('')}</tr>`).join('')}</tbody>
      </table>`;
    })).join('')}</div>
    <small>Simulated frame scheduling. Bars share a scale within each run. <a href="/blog/playback-buffer/results.csv">All 18 results (CSV)</a></small>
  </figure>`;
}
export function illustration(key,read) {
  return key==='frames' ? chart(read) : switcher(key);
}
