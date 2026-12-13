// The screen manager. A screen is a function `(root, params) => cleanup?`
// that builds its DOM inside `root`. `go(name, params)` swaps screens.
//
// The browser's Back button means "up one level" (play -> map -> home), which
// is what a parent on a laptop expects. A round in progress is never restored.
// To get that, the app keeps exactly one extra history entry (a "guard")
// whenever it is not on the home screen, and treats popping it as "go up".

import { clearFx } from './dom.js';
import { stopSpeaking } from './audio.js';

const screens = new Map();
let cleanup = null;
let current = { name: null, params: {} };
let guard = false;        // true while the extra history entry exists
let droppingGuard = false; // true while our own history.back() is in flight

/** `up(params)` returns the `[name, params]` of the screen one level up, or nothing for the top. */
export function defineScreen(name, render, up) {
  screens.set(name, { render, up });
}

function show(name, params) {
  if (cleanup) {
    try { cleanup(); } catch (err) { console.error(err); }
    cleanup = null;
  }
  clearFx();
  stopSpeaking();
  const root = document.getElementById('app');
  root.replaceChildren();
  document.body.dataset.screen = name;
  window.scrollTo(0, 0);
  current = { name, params: params || {} };
  cleanup = screens.get(name).render(root, current.params) || null;
}

function syncGuard() {
  const top = !screens.get(current.name).up;
  try {
    if (!top && !guard) { history.pushState({ guard: true }, ''); guard = true; }
    else if (top && guard && !droppingGuard) { droppingGuard = true; history.back(); }
  } catch { /* sandboxed frames may refuse history calls; the app works without them */ }
}

export function go(name, params = {}) {
  show(name, params);
  syncGuard();
}

/** Draw the current screen again (after a language or theme change). */
export function refresh() {
  show(current.name, current.params);
}

export function start(name) {
  window.addEventListener('popstate', () => {
    guard = false;
    if (droppingGuard) { // we popped the guard ourselves: not a Back press
      droppingGuard = false;
      syncGuard();       // the child may already have tapped into another screen
      return;
    }
    const up = screens.get(current.name).up;
    if (!up) return;
    const [parent, params] = up(current.params);
    show(parent, params);
    syncGuard();
  });
  show(name, {});
}
