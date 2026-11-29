// PROTOTYPE - NOT FOR PRODUCTION
/**
 * update-check.js — tells a player on a cached old copy that a newer build is online.
 *
 * The running build is the <meta name="build"> stamp in index.html; the published build is
 * version.json. tools/deploy-lantern-hop.sh writes the same stamp into both copies in dist/ on
 * every deploy. The working folder stays "dev", which turns the check off (local play, Live Server).
 * On a stamped build this checks version.json past the browser cache on load, every minute and
 * whenever the page comes back into view. When the two differ it shows one button; pressing it
 * re-fetches the game's files past the cache, then reloads. Offline, the check fails quietly.
 */
(function () {
  'use strict';
  if (!location.protocol.startsWith('http')) return; // opened as a file: nothing to compare against
  const meta = document.querySelector('meta[name="build"]');
  const running = meta ? meta.content : '';
  if (!running || running === 'dev') return;
  // Every file the game loads. Re-fetching them with cache:'reload' replaces the browser's stored copies.
  const FILES = ['./', 'index.html', 'config.js', 'update-check.js', 'vendor/swipe-fullscreen.js', 'manifest.webmanifest'];
  const EVERY_MS = 60 * 1000;
  let latest = '', button = null, busy = false;

  /** Asks the server for the published build, past every cache. Resolves '' when offline. */
  async function published() {
    try {
      const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
      if (!r.ok) return '';
      return String((await r.json()).build || '');
    } catch (e) { return ''; }
  }

  /** Compares the published build with this page's and shows the button when they differ. */
  async function check() {
    if (busy) return;
    const b = await published();
    if (b && b !== running) { latest = b; show(); }
  }

  function show() {
    if (button) return;
    button = document.createElement('button');
    button.type = 'button';
    button.textContent = '✨ 有新版本 · 點我更新';
    Object.assign(button.style, {
      position: 'fixed', left: '50%', top: 'calc(env(safe-area-inset-top, 0px) + 10px)', transform: 'translateX(-50%)',
      zIndex: 10001, padding: '10px 18px', border: '2px solid #ffd27a', borderRadius: '999px',
      background: 'rgba(11,8,20,.92)', color: '#ffd27a', font: 'bold 16px "Microsoft JhengHei","PingFang TC","Noto Sans TC",sans-serif',
      boxShadow: '0 4px 18px rgba(0,0,0,.5)', cursor: 'pointer', touchAction: 'manipulation',
    });
    button.addEventListener('click', update);
    document.body.appendChild(button);
  }

  /** Refreshes the cached files, then opens the page at a new address so the browser cannot reuse the old one. */
  async function update() {
    if (busy) return;
    busy = true;
    button.textContent = '更新中…';
    await Promise.all(FILES.map(f => fetch(f, { cache: 'reload' }).catch(() => null)));
    const q = new URLSearchParams(location.search);
    q.set('v', latest);
    location.replace(location.pathname + '?' + q.toString() + location.hash);
  }

  setTimeout(check, 3000); // after the game has started, so the first frame is never held up
  setInterval(check, EVERY_MS);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
  addEventListener('pageshow', e => { if (e.persisted) check(); }); // came back from the back/forward cache
  window.updateCheck = { running: () => running, check, show }; // for a check run or the console
})();
