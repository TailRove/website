import assert from 'node:assert/strict';

const header = 'run,setup,media,streams,pane,delivered_pixels,codec,target_fps,elapsed_s,decoded_fps,displayed_fps,decode_ms,rtt_median_ms,rtt_p95_ms,traffic_mbps,gap_p95_ms,gap_max_ms,freezes,rtc_drops,queue_skips,overlay';
const categories = new Set(['setup','media','overlay','delivered_pixels','codec']);
const keys = header.split(',');
const metrics = [
  ['gap_max_ms','Longest gap','ms',1],
  ['gap_p95_ms','95th percentile gap','ms',1],
  ['displayed_fps','Displayed FPS','',1],
  ['decoded_fps','Decoded FPS','',1],
  ['decode_ms','Decode per frame','ms',2],
  ['rtt_median_ms','Median RTT','ms',0],
  ['rtt_p95_ms','95th percentile RTT','ms',0],
  ['traffic_mbps','Traffic','Mbps',2],
  ['freezes','WebRTC freezes','',0],
];
const groups = [[1,1,'Single display'],[2,1,'Dual · physical'],[2,2,'Dual · virtual']];

// Fail closed on private columns, unexpected paths and incomparable trials.
function validatedRows(csv) {
  const [heading,...lines] = csv.trim().split(/\r?\n/);
  assert.equal(heading,header);
  assert.equal(lines.length,30,'Expected ten single and ten dual runs');
  const seen = new Set();
  const rows = lines.map(line=>{
    const values=line.split(',');
    assert.equal(values.length,keys.length);
    const row = Object.fromEntries(keys.map((key,i)=>{
      const raw = values[i];
      if(categories.has(key)) return [key,raw];
      if(!raw && ['queue_skips','rtc_drops','freezes'].includes(key)) return [key,null];
      assert.match(raw,/^\d+(?:\.\d+)?$/,key);
      assert.ok(Number.isFinite(Number(raw)));
      return [key,Number(raw)];
    }));
    assert.equal(row.codec,'H264');
    assert.equal(row.target_fps,60);
    assert.ok(row.elapsed_s>=29 && row.elapsed_s<32);
    assert.match(row.delivered_pixels,/^\d{3,4}x\d{3,4}$/);
    assert.ok(['LAN','Tail'].includes(row.media));
    assert.equal(row.setup,row.media);
    assert.equal(row.overlay,row.media==='LAN'?'na':'direct-sampled');
    assert.ok(Number.isInteger(row.run) && row.run>0);
    assert.ok(groups.some(([streams,pane])=>row.streams===streams && row.pane===pane));
    const id = [row.run,row.streams,row.pane].join('/');
    assert.ok(!seen.has(id),'Duplicate stream');
    seen.add(id);
    return row;
  });
  for (const row of rows.filter(r=>r.streams===2)) {
    assert.ok(rows.some(r=>r.run===row.run && r.streams===2 && r.pane!==row.pane && r.media===row.media),'Missing matching stream');
  }
  return rows;
}

// Add simultaneous streams within a run before finding the median.
export function volumePresets(csv) {
  const rows = validatedRows(csv);
  return [1,2].flatMap(streams => ['LAN','Tail'].map(route => {
    const runs = new Map();
    for (const row of rows.filter(r => r.streams === streams && r.media === route)) {
      runs.set(row.run,(runs.get(row.run) || 0) + row.traffic_mbps);
    }
    assert.equal(runs.size,5);
    const mbps = [...runs.values()].sort((a,b)=>a-b)[2];
    return {streams, route, mbps};
  }));
}

export function volumeFigure(csv) {
  const presets = volumePresets(csv);
  return `<figure class="experiment volume">
    <figcaption>Estimated traffic at a steady rate</figcaption>
    <div class="rate-picker" hidden>
      <label>Test condition<select id="workload">${presets.map(({streams,route,mbps})=>`<option value="${mbps}">${streams===1?'One display':'Two displays'} · ${route==='Tail'?'Tailscale':route}</option>`).join('')}</select></label>
      <label>Minutes<input type="number" id="minutes" min="1" max="1440" step="1" value="60"></label>
      <output for="workload minutes" aria-live="polite"></output>
    </div>
    <small>Five runs per condition, continuous motion, no audio. We add both displays within each run. Multiply median Mbps by seconds and divide by 8,000 for decimal GB. Actual use varies with content, audio and network overhead.</small>
  </figure>`;
}

export function summarize(csv) {
  const rows = validatedRows(csv);
  return groups.map(([streams,pane,label])=>{
    const trials=rows.filter(row=>row.streams===streams && row.pane===pane);
    assert.equal(new Set(trials.map(row=>row.delivered_pixels)).size,1,'Mixed resolutions');
    const pixels=trials[0].delivered_pixels.replace('x',' × ');
    const results=metrics.map(([key,name,unit,digits])=>{
      const cells=['LAN','Tail'].map(route=>{
        const values=trials.filter(row=>row.media===route).map(row=>row[key]).sort((a,b)=>a-b);
        assert.equal(values.length,5);
        if(values.includes(null)) return {median:'—',range:'Unavailable'};
        const format=value=>value.toFixed(digits);
        return {median:format(values[2]),range:format(values[0])+'–'+format(values[4])};
      });
      return {name,unit,cells};
    });
    return {label,pixels,results};
  });
}

export function measurementsFigure(groups) {
  return `<figure class="experiment readings">
    <figcaption>Five 30-second runs per route</figcaption>
    <div class="choices" hidden role="group" aria-label="Choose the display to compare">
      ${groups.map(({label})=>'<button type="button">'+label+'</button>').join('')}
    </div>
    <div aria-live="polite">
      ${groups.map(({label,pixels,results})=>`<div class="case">
        <table>
          <caption>${label} · ${pixels} pixels<br>Median with minimum–maximum below</caption>
          <thead><tr><th scope="col">Per stream</th><th scope="col">LAN</th><th scope="col">Tailscale</th></tr></thead>
          <tbody>${results.map(({name,unit,cells})=>`<tr><th scope="row">${name}${unit?' ('+unit+')':''}</th>${cells.map(({median,range})=>`<td>${median}<small>${range}</small></td>`).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>`).join('')}
    </div>
    <small>The physical and virtual displays ran together in the ten dual sessions. <a href="runs.csv">Download all runs (CSV)</a></small>
  </figure>`;
}
export function measurementsText(groups) {
  return groups.map(({label,pixels,results})=> label+' ('+pixels+' pixels). LAN / direct Tailscale, median [minimum–maximum] of five runs. '+
    results.map(({name,unit,cells})=>name+(unit?' ('+unit+')':'')+' '+cells.map(c=>c.median+' ['+c.range+']').join(' / ')).join('. ')+'.').join('\n\n');
}

export function timingFigure(csv) {
  const [header,...lines]=csv.trim().split(/\r?\n/);
  assert.equal(header, 'run,route,profile,gap_start_s,decoded_gap_ms,next_5_intervals_total_ms,lan_probe_count_in_gap,median_lan_probe_ms');
  const rows=lines.map(line=>{
    const [run,route,profile,...values]=line.split(',');
    assert.equal(values.length,5);
    assert.ok(['101','102','103','104'].includes(run));
    assert.equal(route,run==='102'?'Tail':'LAN');
    assert.equal(profile,run==='104'?'Smooth':'Interactive');
    for (const value of values) assert.match(value,/^(?:\d+(?:\.\d+)?)?$/);
    const [start,gap]=values.map(Number);
    assert.ok(gap>80 && start>=0 && start<30);
    return {route,start,gap,run};
  });
  assert.equal(rows.filter(row=>row.run==='103').length,66);
  assert.equal(rows.filter(row=>row.run==='104').length,58);
  const tracks=['LAN','Tail'].map(name=>{
    const events=rows.filter(row=>row.route===name && ['101','102'].includes(row.run));
    assert.equal(events.length,57);
    const marks=events.filter(e=>e.start<5).map(e=>`<rect x="${e.start*1000}" y="0" width="${e.gap}" height="40"/>`).join('');
    return `<p>${name==='LAN'?'LAN':'Direct Tailscale'}</p><svg aria-hidden="true" viewBox="0 0 5000 40" preserveAspectRatio="none">${marks}</svg>`;
  });
  return `<figure class="experiment cadence">
    <figcaption>Gaps over 80 ms in the first five seconds</figcaption>
    ${tracks.join('')}
    <div aria-hidden="true">${Array.from({length:6},(_,i)=>'<span>'+i+' s</span>').join('')}</div>
    <small>Each bar spans one gap between decoded frames. Both runs showed an interruption about every half second. The runs started separately. <a href="timing.csv">All four timing runs (CSV)</a></small>
  </figure>`;
}
