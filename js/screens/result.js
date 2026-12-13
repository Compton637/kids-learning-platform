// End of a round: stars pop in one by one, a new sticker appears the first
// time a level is finished, and big buttons lead on.

import { h, confetti, burstFrom } from '../core/dom.js';
import { go } from '../core/app.js';
import { t } from '../core/i18n.js';
import { getTheme } from '../core/themes.js';
import { sfx } from '../core/audio.js';
import { stickerFor } from '../core/progress.js';
import { showMovie, companion, stillMode } from '../rewards/player.js';
import { collection } from '../rewards/catalog.js';
import { getSettings } from '../core/storage.js';
import { getModule, modules } from '../modules/index.js';

export function resultScreen(root, p) {
  const mod = getModule(p.moduleId);
  const theme = getTheme();
  const { growth } = collection(modules);
  const index = mod.levels.findIndex((l) => l.id === p.levelId);
  const next = !p.review && index >= 0 ? mod.levels[index + 1] : null;
  const finishedAll = !p.review && index === mod.levels.length - 1;
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  const stars = [0, 1, 2].map(() => h('span', { class: 'big-star' }, '★'));
  const sticker = p.firstCompletion && index >= 0
    ? h('div', { class: 'sticker-reveal' },
      h('span', { class: 'sticker-new' }, stickerFor(index)),
      h('span', { class: 'sticker-label' }, t('newSticker')))
    : null;

  const playAgain = () => go('play', { moduleId: mod.id, levelId: p.levelId, review: p.review });
  const playNext = () => go('play', { moduleId: mod.id, levelId: next.id });
  const toMap = () => go('map', { moduleId: mod.id });
  const primary = next ? playNext : toMap;

  root.append(h('main', { class: 'result' },
    h('div', { class: 'result-card' },
      h('div', { class: 'result-mascot' }, theme.id === 'unicorn' ? companion(growth) : theme.mascot),
      h('h1', { class: 'result-title' }, finishedAll ? t('allDone') : t('levelDone')),
      h('div', { class: 'big-stars', 'aria-label': `${p.stars} / 3` }, stars),
      sticker,
      h('div', { class: 'result-actions' },
        next && h('button', { class: 'btn big', onclick: () => { sfx.tap(); playNext(); } }, t('next'), ' ▶'),
        h('button', { class: `btn ${next ? 'white' : 'big'}`, onclick: () => { sfx.tap(); toMap(); } }, '🗺️ ', t('map')),
        h('button', { class: 'btn white', onclick: () => { sfx.tap(); playAgain(); } }, '🔁 ', t('again'))))));

  function reveal() {
    sfx.win();
    confetti(theme.confetti, finishedAll ? 70 : 36);
    for (let i = 0; i < p.stars; i++) {
      later(() => {
        stars[i].classList.add('on');
        sfx.star(i);
        burstFrom(stars[i], theme.sparkles, 6);
      }, 500 + i * 450);
    }
    if (sticker) later(() => { sticker.classList.add('show'); sfx.sticker(); }, 700 + p.stars * 450);
  }
  let dispose;
  if (p.reward && getSettings().celebrations && !stillMode() && typeof HTMLDialogElement !== 'undefined') {
    dispose = showMovie(p.reward, growth, { round: true, onExit: reveal });
  } else reveal();

  const onKey = (e) => {
    if (e.key === 'Enter' && e.target?.tagName !== 'BUTTON') { e.preventDefault(); primary(); }
    else if (e.key === 'Escape') toMap();
  };
  document.addEventListener('keydown', onKey);
  return () => {
    document.removeEventListener('keydown', onKey);
    dispose?.();
    timers.forEach(clearTimeout);
  };
}
