import { h } from '../core/dom.js';
import { t, tl } from '../core/i18n.js';
import { getTheme } from '../core/themes.js';
import { sfx } from '../core/audio.js';
import { film } from './tricks.js';
import { duration } from './catalog.js';
import { portrait } from '../adventure/cast.js';
import { characterArt, friendArt } from './characters.js';
import { performanceTitle } from './performances.js';

export const stillMode = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function companion(growth, theme = getTheme().id) {
  const icon = h('span', { class: 'pony-art', 'aria-hidden': 'true' });
  if (theme === 'fox' || theme === 'penguin') {
    icon.innerHTML = portrait(theme);
    return icon;
  }
  icon.innerHTML = characterArt(theme, growth);
  if (growth.friend) {
    const friend = h('span', { class: 'pony-friend' });
    friend.innerHTML = friendArt(theme);
    icon.append(friend);
  }
  return icon;
}

function filmFrame(tag,theme) {
  return h(tag,{class:'film',dataset:{place:theme || 'unicorn'}});
}

export function picture(item, growth, theme) {
  const host = filmFrame('span',theme);
  host.innerHTML = film(item, growth, theme).still(item.poster);
  return host;
}

// A native dialog traps focus, supports Escape, and returns focus on close.
// On screen changes disposal is silent, so it cannot advance a different round.
export function showMovie(item, growth, { theme }) {
  const ms = duration(item);
  const scene = film(item, growth, theme);
  const host = filmFrame('div',theme);
  const replay = h('button', { class: 'btn white', onclick: play }, '↻ ', t('again'));
  const close = h('button', { class: 'btn', onclick: leave }, t('close'));
  const title = tl(performanceTitle(item,theme));
  const modal = h('dialog', { class: 'cinema', 'aria-label': title,
    oncancel: e => { e.preventDefault(); leave(); },
    onkeydown: e => e.stopPropagation() },
    h('h2', null, title), host, h('div', { class: 'film-tools' }, replay, close));
  let stop;
  function dispose() {
    stop?.();
    if (modal.open) modal.close();
    modal.remove();
  }
  function leave() {
    if (!modal.open) return;
    dispose();
  }
  function play() {
    stop?.();
    sfx.correct();
    if (stillMode()) {
      host.innerHTML = scene.still(item.poster);
      replay.hidden = true;
      return;
    }
    stop = scene.play(host, ms, () => {
      sfx.sticker();
    });
  }
  document.body.append(modal);
  modal.showModal();
  close.focus();
  play();
  return dispose;
}
