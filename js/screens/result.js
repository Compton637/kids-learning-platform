// The round and its prizes are already saved. Leaving during the celebration
// cancels the presentation only, and the buttons are live from the first frame.
import { token } from '../adventure/paint.js';
import { portrait } from '../adventure/cast.js';
import { follower } from '../adventure/procession.js';
import { h, confetti } from '../core/dom.js';
import { go } from '../core/app.js';
import { bonusMeter, invitation, gemReward } from './bonus.js';
import { levelStars, stickerFor } from '../core/progress.js';
import { getSettings } from '../core/storage.js';
import { t } from '../core/i18n.js';
import { getTheme } from '../core/themes.js';
import { sfx } from '../core/audio.js';
import { stillMode } from '../rewards/player.js';
import { friendArt } from '../rewards/characters.js';
import { collection } from '../rewards/catalog.js';
import { getModule, modules, course } from '../modules/index.js';
import { nextPlane } from '../games/catalog.js';

function celebration(id, growth, count) {
  const friends = Array.from({length:count}, (_,i) => h('span', {
    class:'cheering-friend', style:{'--lag':(440+95*i)+'ms'},
    innerHTML:'<svg viewBox="-20 -20 40 40">'+follower(id)+'</svg>',
  }));
  const middle = Math.ceil(friends.length/2);
  return h('div', {class:'result-mascot','aria-hidden':'true'},
    h('div', {class:'parade-side'}, friends.slice(0,middle)),
    h('span', {class:'pony-art',innerHTML:portrait(id,growth,'cheer')},
      growth.friend && h('span',{class:'pony-friend',innerHTML:friendArt(id)})),
    h('div', {class:'parade-side'}, friends.slice(middle)));
}

// Keep the accessible label at the final award. Count the visible gain and
// plane meter in step without touching the actual wallet or opening planes.
function countGems(reward, {gems,had}, later) {
  const gain = reward.querySelector('.gem-gain');
  const label = [...gain.childNodes].find(n => n.nodeType===Node.TEXT_NODE);
  const bar = reward.querySelector('.plane-progress i');
  const total = reward.querySelector('.plane-meter small');
  const plane = nextPlane(had+gems);
  function show(n) {
    label.textContent = '+'+n;
    if(bar && total && plane) {
      total.textContent = (had+n)+' / '+plane.cost;
      bar.style.transform = 'scaleX('+((had+n)/plane.cost).toFixed(3)+')';
    }
  }
  show(0);
  const interval = Math.min(115, 1450/gems);
  for(let n=1;n<=gems;n++) later(() => {
    show(n);
    if(n===gems) gain.classList.add('paid');
    sfx.tap();
  }, 620+n*interval);
}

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
  const animated = getSettings().celebrations && !stillMode();
  const reward = gemReward(p);

  const stars = [-1, 0, 1].map(side => h('span', {class:'big-star'},
    h('span', {class:'star-slot',innerHTML:token('goldStar')}),
    h('span', {class:'star-prize',style:{'--side':side},innerHTML:token('goldStar')})));
  const sticker = p.firstCompletion && index >= 0
    ? h('div', { class: 'sticker-reveal' },
      h('span', { class: 'sticker-new',innerHTML:token(stickerFor(subject.levels.indexOf(mod.levels[index]))) }),
      h('span', { class: 'sticker-label' }, t('newSticker')))
    : null;

  const playAgain = () => go('play', { ...where, levelId: p.levelId, review: p.review });
  const playNext = () => go('play', { ...where, levelId: next.id });
  const toMap = () => go('map', {...where,fromLevel:p.levelId,returning:p.hero});
  const ticket=p.bonus && invitation(p.bonus);
  const primary = ticket ? ()=>ticket.click() : next ? playNext : toMap;

  root.append(h('main', { class: 'result',dataset:{place:p.hero,motion:animated?'on':'off'} },
    h('div', { class: 'result-card'+(ticket?' has-bonus':'') },
      celebration(p.hero,growth,p.parade),
      h('h1', { class: 'result-title' }, finishedAll ? t('pathDone') : t('levelDone')),
      h('div', { class: 'big-stars', 'aria-label': `${p.stars} / 3` }, stars),
      sticker,
      reward,
      ticket || (!p.review && mod.id==='arithmetic' && bonusMeter()),
      h('div', { class: 'result-actions' },
        next && h('button', { class: ticket?'btn white':'btn big', onclick: () => { sfx.tap(); playNext(); } }, t('next'), ' ▶'),
        h('button', { class: `btn ${next || ticket ? 'white' : 'big'}`, onclick: () => { sfx.tap(); toMap(); } }, h('span',{innerHTML:token('🗺')}), t('map')),
        h('button', { class: 'btn white', onclick: () => { sfx.tap(); playAgain(); } }, '↻ ', t('again'))))));

  function reveal() {
    sfx.win();
    if(!animated) {
      stars.slice(0,p.stars).forEach(star=>star.classList.add('on'));
      sticker?.classList.add('show');
      return;
    }
    if(finishedAll) confetti(theme.confetti,28);
    if(reward) countGems(reward,p,later);
    // Star flight takes 440 ms before the squash, dust ring and chime.
    stars.slice(0,p.stars).forEach((star,i)=>{
      later(()=>star.classList.add('on'), 150+i*360);
      later(()=>sfx.star(i), 590+i*360);
    });
    if(sticker) later(()=>{ sticker.classList.add('show'); sfx.sticker(); }, 500+p.stars*360);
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
