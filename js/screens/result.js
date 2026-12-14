import { token } from '../adventure/paint.js';
// End of a round: stars pop in one by one, a new sticker appears the first
// time a level is finished, and big buttons lead on.

import { h, confetti, burstFrom } from '../core/dom.js';
import { go } from '../core/app.js';
import { bonusMeter, invitation, gemReward } from './bonus.js';
import { levelStars } from '../core/progress.js';
import { t } from '../core/i18n.js';
import { getTheme } from '../core/themes.js';
import { sfx } from '../core/audio.js';
import { stickerFor } from '../core/progress.js';
import { companion } from '../rewards/player.js';
import { collection } from '../rewards/catalog.js';
import { getModule, modules, course } from '../modules/index.js';

export function resultScreen(root, p) {
  const subject = getModule(p.moduleId);
  const mod = course(subject,p.category);
  const where = { moduleId:mod.id, category:p.category };
  const theme = getTheme();
  const { growth } = collection(modules);
  const index = mod.levels.findIndex((l) => l.id === p.levelId);
  const next = !p.review && index >= 0 ? mod.levels[index + 1] : null;
  const finishedAll = !p.review && index === mod.levels.length - 1 && mod.levels.every(l=>levelStars(mod,l));
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  const stars = [0, 1, 2].map(() => h('span', { class: 'big-star',innerHTML:token('goldStar') }));
  const sticker = p.firstCompletion && index >= 0
    ? h('div', { class: 'sticker-reveal' },
      h('span', { class: 'sticker-new',innerHTML:token(stickerFor(subject.levels.indexOf(mod.levels[index]))) }),
      h('span', { class: 'sticker-label' }, t('newSticker')))
    : null;

  const playAgain = () => go('play', { ...where, levelId: p.levelId, review: p.review });
  const playNext = () => go('play', { ...where, levelId: next.id });
  const toMap = () => go('map', where);
  const ticket=p.bonus && invitation(p.bonus);
  const primary = ticket ? ()=>ticket.click() : next ? playNext : toMap;

  root.append(h('main', { class: 'result',dataset:{place:p.hero} },
    h('div', { class: 'result-card'+(ticket?' has-bonus':'') },
      h('div', { class: 'result-mascot' }, companion(growth,p.hero)),
      h('h1', { class: 'result-title' }, finishedAll ? t('pathDone') : t('levelDone')),
      h('div', { class: 'big-stars', 'aria-label': `${p.stars} / 3` }, stars),
      sticker,
      gemReward(p),
      ticket || (!p.review && mod.id==='arithmetic' && bonusMeter()),
      h('div', { class: 'result-actions' },
        next && h('button', { class: ticket?'btn white':'btn big', onclick: () => { sfx.tap(); playNext(); } }, t('next'), ' ▶'),
        h('button', { class: `btn ${next || ticket ? 'white' : 'big'}`, onclick: () => { sfx.tap(); toMap(); } }, h('span',{innerHTML:token('🗺')}), t('map')),
        h('button', { class: 'btn white', onclick: () => { sfx.tap(); playAgain(); } }, '↻ ', t('again'))))));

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
  reveal();
  const onKey = (e) => {
    if (e.key === 'Enter' && e.target?.tagName !== 'BUTTON') { e.preventDefault(); primary(); }
    else if (e.key === 'Escape') toMap();
  };
  document.addEventListener('keydown', onKey);
  return () => {
    document.removeEventListener('keydown', onKey);
    timers.forEach(clearTimeout);
  };
}
