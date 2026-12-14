import { token } from '../adventure/paint.js';
// The sticker book: one sticker per finished level, a golden frame for three
// stars. Stickers not yet earned show as shadows, so there is something to
// look forward to. All characters share the book.

import { h, burstFrom } from '../core/dom.js';
import { go } from '../core/app.js';
import { t, tl } from '../core/i18n.js';
import { getTheme } from '../core/themes.js';
import { sfx } from '../core/audio.js';
import { levelStars, stickerFor } from '../core/progress.js';
import { modules } from '../modules/index.js';

export function stickersScreen(root, { from, moduleId, category }) {
  const theme = getTheme();
  const back = () => go(from === 'map' ? 'map' : 'home', { moduleId, category });

  const page = (mod) => {
    const earned = mod.levels.filter((level) => levelStars(mod, level) > 0).length;
    return h('section', { class: 'sticker-page' },
      h('h2', { class: 'sticker-head' }, tl(mod.title),
        h('span', { class: 'chip' }, `${earned} / ${mod.levels.length}`)),
      h('div', { class: 'sticker-grid' }, mod.levels.map((level, index) => {
        const stars = levelStars(mod, level);
        const tile = h('button', {
          class: `sticker${stars ? ' got' : ''}${stars === 3 ? ' gold' : ''}`,
          'aria-label': `${t('level')} ${index + 1}`,
          onclick: () => {
            if (!stars) return;
            sfx.star(index % 4);
            burstFrom(tile, theme.sparkles, 8);
          },
        }, h('span', { class: 'sticker-emoji', innerHTML:token(stickerFor(index)) }));
        return tile;
      })));
  };

  root.append(
    h('header', { class: 'topbar' },
      h('button', { class: 'icon-btn', 'aria-label': t('back'), title: t('back'), onclick: () => { sfx.tap(); back(); } }, '←'),
      h('h1', { class: 'topbar-title' }, t('stickers'))),
    h('main', { class: 'stickers' }, modules.map(page)));

  const onKey = (e) => { if (e.key === 'Escape') back(); };
  document.addEventListener('keydown', onKey);
  return () => document.removeEventListener('keydown', onKey);
}
