// The native controls, captions and transcript also work without JavaScript.
const player = document.querySelector('#player');
const start = document.querySelector('.start');
const header = document.querySelector('header');
const preview = document.querySelector('.next img');
preview.addEventListener('error', () => { preview.hidden = true; });
if (preview.complete && !preview.naturalWidth) preview.hidden = true;
function updateHeader() {
  header.classList.toggle('floating', scrollY > 10);
}
updateHeader();
window.addEventListener('scroll', updateHeader, {passive:true});

const retry = document.querySelector('.playback-help button');
const statusText = document.querySelector('.playback-help p');
const transcript = document.querySelector('#transcript');
const read = document.querySelector('.playback-help a');
let pendingTime = cueTime(new URL(location.href));
let attempt = 0;

function unavailable() {
  start.hidden = true;
  retry.hidden = false;
  statusText.textContent = 'The video couldn’t load. Try again or read the transcript.';
}
function play(seconds = 0) {
  const id = ++attempt;
  if (!retry.hidden) player.load();
  pendingTime = seconds;
  player.currentTime = seconds;
  player.focus({preventScroll:true});
  player.play().catch(error => {
    if (id === attempt && error.name !== 'AbortError') unavailable();
  });
}

start.hidden = false;
player.addEventListener('playing', () => {
  start.hidden = true;
  statusText.textContent = '';
  retry.hidden = true;
});
player.addEventListener('error', unavailable);
// With nested sources, some browsers only signal failure on the final source.
player.querySelector('source:last-of-type').addEventListener('error', unavailable);
start.addEventListener('click', () => play(pendingTime));
retry.addEventListener('click', () => play(player.currentTime || pendingTime));
function revealTranscript() {
  if (location.hash === '#transcript') transcript.parentElement.open = true;
}
revealTranscript();
window.addEventListener('hashchange', revealTranscript);
read.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  transcript.parentElement.open = true;
  transcript.focus({preventScroll:true});
});

// Shared transcript links cue the video without autoplaying it.
function cueTime(url) {
  if (!url.searchParams.has('t')) return 0;
  const seconds = Number(url.searchParams.get('t'));
  return Number.isFinite(seconds) && seconds >= 0 ? seconds : 0;
}
if (pendingTime) player.currentTime = pendingTime;
for (const link of document.querySelectorAll('details a')) {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    player.scrollIntoView({block:'center'});
    play(cueTime(new URL(link.href)));
  });
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) player.pause();
});
player.addEventListener('ended', () => {
  if (player.dataset.film === 'pitch') return;
  try {
    const key = 'tailremote.watched.v1';
    const raw = localStorage.getItem(key);
    let saved;
    try { saved = JSON.parse(raw); } catch { /* Repair malformed progress on completion. */ }
    const isLesson = id => typeof id === 'string' && /^[a-z][a-z0-9-]{0,31}$/.test(id) && id !== 'pitch';
    const watched = new Set(Array.isArray(saved) ? saved.filter(isLesson) : []);
    watched.add(player.dataset.film);
    localStorage.setItem(key, JSON.stringify([...watched]));
  } catch { /* Private browsing can disable storage. */ }
});

// Keep the original narration and captions intact, and explain the new opt-in setting.
if (player.dataset.film === 'clipboard') {
  const note = document.createElement('p');
  note.textContent = 'This video shows the default text-only setup. ';
  const link = document.createElement('a');
  link.href = '/#file-transfers';
  link.textContent = 'Learn how to enable file and image transfers';
  note.append(link, '.');
  document.querySelector('.guide').after(note);
}
