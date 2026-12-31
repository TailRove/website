// Optional statistics. The browser always follows the direct installer link.
(() => {
  'use strict';
  if (location.origin !== 'https://tailrove.com' || window.top !== window) return;

  const exclusion = 'tailrove.excludeDownloads';
  const qa = 'tailrove.downloadQA';
  const release = /^https:\/\/downloads\.tailrove\.com\/TailRove-(\d+\.\d+\.\d+)\.dmg$/;
  const githubRelease = /^https:\/\/github\.com\/TailRove\/TailRove\/releases\/download\/v(\d+\.\d+\.\d+)\/TailRove-\1-arm64-notarized\.dmg$/;
  const automated = /bot|crawler|spider|headless|lighthouse|pagespeed|playwright|puppeteer|selenium|prerender|preview|curl\/|wget\//i;
  const testPage = new URLSearchParams(location.search).has('qa');
  if (testPage) {
    try { sessionStorage.setItem(qa, '1'); } catch { /* This page remains excluded. */ }
  }

  function privacySignal() {
    return navigator.globalPrivacyControl === true ||
      [navigator.doNotTrack, window.doNotTrack, navigator.msDoNotTrack].some(value => value === 1 || value === '1' || value === 'yes');
  }

  // Some browsers allow reads but silently discard writes. Never interpret a
  // storage failure as permission. No identifier or click history is stored.
  function usable(storage) {
    const key = 'tailrove.downloadCheck';
    storage.setItem(key, '1');
    const ok = storage.getItem(key) === '1';
    storage.removeItem(key);
    return ok && storage.getItem(key) === null;
  }

  // Fixed categories only. No URL, language, referrer or campaign identifier.
  const path = location.pathname.replace(/index\.html$/, '');
  const allowed = path === '/' ? ['nav','hero','install','footer'] :
    /^\/(?:de\/|es\/|fr\/|ja\/|ko\/|pt-br\/|zh-hans\/)?setup\/$/.test(path) ? ['guide'] :
    path === '/tailremote-client/' ? ['switch'] : path === '/platforms/' ? ['platforms'] : [];

  function count(event) {
    if (!event.isTrusted || event.defaultPrevented || event.button !== 0 ||
        document.visibilityState !== 'visible' || !navigator.userActivation?.isActive) return;
    const link = event.target.closest?.('a.download, a.nav-download');
    const href = link?.getAttribute('href');
    const version = href && (release.exec(href) ?? githubRelease.exec(href))?.[1];
    const placement = link?.dataset?.placement;
    if (!version || !allowed.includes(placement)) return;
    try {
      if (testPage || navigator.webdriver || !navigator.userAgent || automated.test(navigator.userAgent) ||
          privacySignal() || sessionStorage.getItem(qa) !== null ||
          localStorage.getItem(exclusion) !== null || !usable(sessionStorage) || !usable(localStorage)) return;
      // A string body gives text/plain;charset=UTF-8 without custom headers.
      fetch('https://counts.tailrove.com/v1/download', {
        method: 'POST', body: version + '|' + placement, mode: 'cors', credentials: 'omit',
        referrerPolicy: 'no-referrer', redirect: 'error', keepalive: true
      }).catch(() => {});
    } catch { /* No retries or fallback tracking. */ }
  }

  if (allowed.length) {
    window.addEventListener('click', count);
    return;
  }

  const button = document.getElementById('download-preference');
  const status = document.getElementById('download-status');
  if (!button || !status) return;

  let excludeNext = true;
  function render() {
    try {
      const excluded = localStorage.getItem(exclusion) !== null;
      excludeNext = !excluded;
      button.hidden = false;
      button.textContent = excluded ? 'Remove browser exclusion' : 'Exclude this browser';
      status.textContent = excluded ? 'This browser is excluded from download counts.' :
        testPage || sessionStorage.getItem(qa) !== null ? 'Counting is off for this test session.' :
        privacySignal() ? 'Your browser’s privacy signal turns counting off.' :
        'This browser has no saved exclusion.';
    } catch {
      status.textContent = 'Storage is unavailable. Clicks are skipped when the site cannot check your preference.';
      button.hidden = true;
    }
  }

  function save(exclude) {
    try {
      if (exclude) localStorage.setItem(exclusion, '1');
      else localStorage.removeItem(exclusion);
      if (localStorage.getItem(exclusion) !== (exclude ? '1' : null)) throw new Error();
    } catch {
      try { sessionStorage.setItem(qa, '1'); } catch { /* Storage blocked. */ }
      status.textContent = 'Could not save the change. Try again with site storage enabled.';
      button.hidden = false;
      excludeNext = exclude;
      button.textContent = exclude ? 'Retry exclusion' : 'Retry removing exclusion';
      return;
    }
    render();
  }

  function preferenceLink() {
    if (location.hash !== '#exclude-downloads') return render();
    save(true);
    // Reloading after the user deliberately reverses the choice must not undo it.
    history.replaceState(history.state, '', '#download-statistics');
    document.getElementById('download-statistics').scrollIntoView();
  }
  button.addEventListener('click', () => save(excludeNext));
  window.addEventListener('hashchange', preferenceLink);
  window.addEventListener('pageshow', event => { if (event.persisted) preferenceLink(); });
  window.addEventListener('storage', event => {
    if (event.key === exclusion || event.key === null) render();
  });
  preferenceLink();
})();
