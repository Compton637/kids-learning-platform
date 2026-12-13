// The map of one subject: a winding trail of levels grouped into worlds.
// Finished levels show their stars and sticker, the next one has the mascot
// beside it, later ones are locked.

import { h } from '../core/dom.js';
import { go } from '../core/app.js';
import { t, tl } from '../core/i18n.js';
import { upcoming } from '../adventure/cast.js';
import { sfx } from '../core/audio.js';
import { isUnlocked, currentIndex, levelStars, moduleStars, stickerFor, reviewAvailable } from '../core/progress.js';
import { collection } from '../rewards/catalog.js';
import { companion } from '../rewards/player.js';
import { getModule, modules, course } from '../modules/index.js';

const SVG = 'http://www.w3.org/2000/svg';
const ZIGZAG = [50, 74, 50, 26]; // horizontal position of each stop, percent

export const starRow = (count) => h('span', { class: 'stars', 'aria-label': `${count} / 3` },
  [0, 1, 2].map((i) => h('span', { class: i < count ? 'star on' : 'star' }, '★')));

export function mapScreen(root, { moduleId, category }) {
  const subject = getModule(moduleId);
  const mod = course(subject,category);
  const now = currentIndex(mod);
  const total = moduleStars(mod);
  let currentStop = null;

  const stop = (level, index) => {
    const open = isUnlocked(mod, index);
    const stars = levelStars(mod, level);
    const state = !open ? 'locked' : stars ? 'done' : 'open';
    const node = h('button', {
      class: `node ${state}${index === now ? ' current' : ''}`,
      'aria-label': `${t('level')} ${index + 1}: ${tl(level.title)}${open ? '' : ` (${t('locked')})`}`,
      title: tl(level.title),
      onclick: () => {
        if (!open) {
          // A lock is a navigation cue. Show the next playable stop.
          sfx.tap();
          currentStop?.scrollIntoView({ block: 'center' });
          currentStop?.querySelector('.node')?.focus({ preventScroll: true });
          return;
        }
        sfx.tap();
        go('play', { moduleId: mod.id, levelId: level.id, category });
      },
    },
      index === now && h('span', { class: `node-mascot${ZIGZAG[index % ZIGZAG.length] < 50 ? ' on-right' : ''}`, 'aria-hidden': 'true' },
        companion(collection(modules).growth,upcoming().id)),
      open ? String(index + 1) : '🔒',
      stars > 0 && h('span', { class: `node-sticker${stars === 3 ? ' gold' : ''}` }, stickerFor(subject.levels.indexOf(level))));

    const el = h('div', { class: 'stop', style: { marginLeft: `calc(${ZIGZAG[index % ZIGZAG.length]}% - 4.5rem)` } },
      node,
      open && starRow(stars),
      h('span', { class: 'node-ex' }, level.example));
    if (index === now) currentStop = el;
    return el;
  };

  const path = document.createElementNS(SVG, 'path');
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('class', 'trail-line');
  svg.append(path);

  const body = h('div', { class: 'map-body' }, svg);
  for (const world of mod.worlds) {
    if (!mod.levels.some(l=>l.world===world.id)) continue;
    body.append(h('div', { class: 'world-head' },
      h('span', { class: 'world-icon' }, world.icon),
      h('span', { class: 'world-title' }, tl(world.title),
        world.about && h('small', { class: 'world-about' }, tl(world.about)))));
    mod.levels.forEach((level, index) => { if (level.world === world.id) body.append(stop(level, index)); });
  }
  if (now === -1) body.append(h('div', { class: 'map-finish' }, '🏆 ', t('pathDone')));

  root.append(
    h('header', { class: 'topbar' },
      h('button', { class: 'icon-btn', 'aria-label': t('home'), title: t('home'), onclick: () => { sfx.tap(); go('home'); } }, '🏠'),
      h('h1', { class: 'topbar-title' }, mod.icon, ' ', tl(mod.title)),
      h('span', { class: 'chip' }, `⭐ ${total.earned}`),
      h('button', { class: 'icon-btn', 'aria-label': t('stickers'), title: t('stickers'), onclick: () => { sfx.tap(); go('stickers', { from: 'map', moduleId: mod.id, category }); } }, '📒')),
    h('main', { class: 'map' }, body));
  // `root.append(false)` would print the word "false" under the map.
  if (reviewAvailable(mod)) root.append(h('button', {
    class: 'btn review-btn',
    onclick: () => { sfx.tap(); go('play', { moduleId: mod.id, category, review: true }); },
  }, '🔁 ', t('tricky')));

  // Draw the dotted trail through the middle of every level button.
  function drawTrail() {
    const box = body.getBoundingClientRect();
    const points = [...body.querySelectorAll('.node')].map((node) => {
      const r = node.getBoundingClientRect();
      return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top];
    });
    svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
    svg.setAttribute('width', box.width);
    svg.setAttribute('height', box.height);
    let d = '';
    points.forEach(([x, y], i) => {
      if (i === 0) { d = `M ${x} ${y}`; return; }
      const [px, py] = points[i - 1];
      const mid = (py + y) / 2;
      d += ` C ${px} ${mid}, ${x} ${mid}, ${x} ${y}`;
    });
    path.setAttribute('d', d);
  }

  drawTrail();
  if (currentStop) currentStop.scrollIntoView({ block: 'center' });
  window.addEventListener('resize', drawTrail);

  const onKey = (e) => { if (e.key === 'Escape') go('home'); };
  document.addEventListener('keydown', onKey);
  return () => {
    window.removeEventListener('resize', drawTrail);
    document.removeEventListener('keydown', onKey);
  };
}
