// The directory, every comparison and each transcript remain available without JS.
function toggles(group, onSelect) {
  const buttons = [...group.querySelectorAll('button')];
  const select = current => {
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button === current)));
    onSelect(buttons.indexOf(current), current.textContent);
  };
  for (const button of buttons) button.addEventListener('click', () => select(button));
  select(buttons[0]);
  group.hidden = false;
}

const topics = document.querySelector('.topics');
if (topics) {
  const items = [...document.querySelectorAll('[data-topic]')];
  const status = document.querySelector('.journal-home [role=status]');
  toggles(topics, (index, topic) => {
    let total = 0;
    for (const item of items) {
      item.hidden = index > 0 && item.dataset.topic !== topic;
      if (!item.hidden) total++;
    }
    // Keep a complete row after filtering, including the wide lead story.
    const rest = [...items].filter(item => !item.hidden && !item.classList.contains('feature'));
    const solo = rest.length % 2 === 1 ? rest.at(-1) : null;
    for (const item of items) item.classList.toggle('solo', item === solo);
    status.textContent = total === 1 ? '1 article' : total + ' articles';
  });
}
for (const choices of document.querySelectorAll('.choices')) {
  const cases = choices.parentElement.querySelectorAll('.case');
  toggles(choices, index => cases.forEach((sample, i) => sample.hidden = i !== index));
}
const parameters = document.querySelector('.parameters');
if (parameters) {
  const update = () => {
    const value = document.querySelector('#fps').value + '-' + document.querySelector('#delay').value;
    document.querySelectorAll('[data-result]').forEach(t => t.hidden = t.dataset.result !== value);
  };
  parameters.addEventListener('change', update);
  update();
  parameters.hidden = false;
}

const share = document.querySelector('.share');
if (share && navigator.clipboard?.writeText) {
  share.hidden = false;
  let timer;
  share.addEventListener('click', async () => {
    clearTimeout(timer);
    const status = share.nextElementSibling;
    try {
      await navigator.clipboard.writeText(location.origin + location.pathname);
      share.textContent = 'Copied';
      status.textContent = 'Article link copied';
    } catch {
      status.textContent = 'Copy the link from the address bar.';
      share.textContent = 'Use address bar';
    }
    timer = setTimeout(() => {
      share.textContent = 'Copy link';
      status.textContent = '';
    }, 3000);
  });
}
const toc = document.querySelector('.tools details');
if (toc) {
  const chapters = toc.querySelector('.story-links');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let animation;
  let destination;
  function finish() {
    toc.open = !toc.hasAttribute('data-closing');
    toc.removeAttribute('data-closing');
    animation?.cancel();
    animation = null;
    // Let the article settle before the browser calculates the anchor position.
    if (destination) location.assign(destination);
    destination = null;
  }
  function toggle(open, hash) {
    destination = hash;
    toc.toggleAttribute('data-closing', !open);
    if (reduced.matches || !chapters.animate) return finish();
    if (animation) return animation.reverse();
    // Native details hides its contents immediately on close. Keep it open while sliding.
    toc.open = true;
    const folded = {height: '0px', opacity: 0};
    const expanded = {height: chapters.getBoundingClientRect().height + 'px', opacity: 1};
    animation = chapters.animate(open ? [folded, expanded] : [expanded, folded], {
      duration: 260, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'both'
    });
    animation.onfinish = finish;
  }
  toc.querySelector('summary').addEventListener('click', event => {
    event.preventDefault();
    toggle(!toc.open || toc.hasAttribute('data-closing'));
  });
  chapters.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (toc.hasAttribute('data-closing')) destination = link.hash;
    else toggle(false, link.hash);
  });
}
const film = document.querySelector('.movie-inset video');
if (film) {
  document.addEventListener('visibilitychange', () => { if (document.hidden) film.pause() });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && !document.fullscreenElement && !document.pictureInPictureElement) film.pause();
    }).observe(film);
  }
}

const rates = document.querySelector('.rate-picker');
if (rates) {
  const workload = rates.querySelector('select');
  const minutes = rates.querySelector('input');
  const output = rates.querySelector('output');
  function showVolume() {
    const rate = Number(workload.value);
    output.value = minutes.value && minutes.validity.valid
      ? (rate * minutes.valueAsNumber * 60 / 8000).toFixed(2) + ' GB at ' + rate.toFixed(2) + ' Mbps'
      : 'Enter 1 to 1,440 whole minutes.';
  }
  rates.addEventListener('input', showVolume);
  rates.addEventListener('change', showVolume);
  showVolume();
  rates.hidden = false;
}
