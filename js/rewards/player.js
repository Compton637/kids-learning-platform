import { h } from '../core/dom.js';
import { t, tl } from '../core/i18n.js';
import { getTheme } from '../core/themes.js';
import { sfx } from '../core/audio.js';
import { film } from './tricks.js';
import { duration, tales } from './catalog.js';
import { characterArt, friendArt } from './characters.js';
import { performanceTitle } from './performances.js';

export const stillMode = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function companion(growth, theme = getTheme().id) {
  const icon = h('span', { class: 'pony-art', 'aria-hidden': 'true' });
  icon.innerHTML = characterArt(theme, growth);
  if (growth.friend) {
    const friend = h('span', { class: 'pony-friend' });
    friend.innerHTML = friendArt(theme);
    icon.append(friend);
  }
  return icon;
}

export function picture(item, growth) {
  const host = h('span', { class: 'film' });
  host.innerHTML = film(item, growth, getTheme().id).still(item.poster);
  return host;
}

// The solved equation stays in view. The answer area keeps its dimensions.
export function celebrate(answers, item, growth, onComplete) {
  const host = h('div', { class: 'trick-stage', 'aria-hidden': 'true' });
  const scene = film(item, growth, getTheme().id);
  answers.append(host);
  answers.classList.add('celebrating');
  const stop = scene.play(host, duration(item), onComplete);
  return () => {
    stop();
    host.remove();
    answers.classList.remove('celebrating');
  };
}

// A native dialog traps focus, supports Escape, and returns focus on close.
// On screen changes disposal is silent, so it cannot advance a different round.
export function showMovie(item, growth, { round = false, onExit } = {}) {
  const ms = round && !tales.includes(item) ? 4500 : duration(item);
  const scene = film(item, growth, getTheme().id);
  const host = h('div', { class: 'film' });
  const replay = h('button', { class: 'btn white', onclick: play }, '↻ ', t('again'));
  const close = h('button', { class: 'btn', onclick: leave }, round ? t('next') + ' ▶' : t('close'));
  const title = tl(performanceTitle(item,getTheme().id));
  const modal = h('dialog', { class: 'cinema', 'aria-label': title,
    oncancel: e => { e.preventDefault(); leave(); },
    onkeydown: e => e.stopPropagation() },
    h('h2', null, title), host, h('div', { class: 'film-tools' }, replay, close));
  let stop, timer;
  function dispose() {
    stop?.();
    clearTimeout(timer);
    if (modal.open) modal.close();
    modal.remove();
  }
  function leave() {
    if (!modal.open) return;
    dispose();
    onExit?.();
  }
  function play() {
    clearTimeout(timer);
    stop?.();
    sfx.correct();
    if (stillMode()) {
      host.innerHTML = scene.still(item.poster);
      replay.hidden = true;
      return;
    }
    stop = scene.play(host, ms, () => {
      sfx.sticker();
      if (round) timer = setTimeout(leave, 350);
    });
  }
  document.body.append(modal);
  modal.showModal();
  close.focus();
  play();
  return dispose;
}
