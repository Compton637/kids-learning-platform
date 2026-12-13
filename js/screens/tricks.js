import { getTheme } from '../core/themes.js';
import { performanceTitle } from '../rewards/performances.js';
import { h } from '../core/dom.js';
import { go } from '../core/app.js';
import { t, tl } from '../core/i18n.js';
import { modules } from '../modules/index.js';
import { collection, rainbowHair, tricks, surprises, tales, catalog } from '../rewards/catalog.js';
import { picture, showMovie, companion } from '../rewards/player.js';

export function tricksScreen(root, { preview = false }) {
  const { known, growth } = collection(modules);
  const close = () => go(preview ? 'parent' : 'home');
  let dispose;
  function tile(item) {
    const title = tl(performanceTitle(item,getTheme().id));
    const open = preview || known.has(item.id);
    // In the parent preview show each story's transformation even on a fresh save.
    const look = preview && item.id === 'reef' ? { ...growth, hair: rainbowHair } : growth;
    return h('button', { class: 'film-tile', disabled: !open,
      'aria-label': title + (open ? '' : ' · ' + t('locked')),
      onclick: () => { dispose = showMovie(item, look); } },
      open ? picture(item, look) : h('span', { class: 'film film-lock' }, '🔒'),
      h('span', { class: 'film-name' }, open && '▶ ', title));
  }
  const section = (name, list) => h('section', null,
    h('h2', null, t(name)), h('div', { class: 'film-grid' }, list.map(tile)));
  root.append(h('header', { class: 'topbar' },
    h('button', { class: 'icon-btn', 'aria-label': t('back'), onclick: close }, '←'),
    h('h1', { class: 'topbar-title' }, t(preview ? 'previewTricks' : 'trickBook')),
    !preview && h('span', { class: 'chip' }, catalog.filter(item => known.has(item.id)).length + ' / ' + catalog.length)),
    h('main', { class: 'album' },
      h('div', { class: 'album-intro' }, companion(growth), h('p', null, t(preview ? 'previewNote' : 'trickHint'))),
      section('littleTricks', tricks), section('surprises', surprises), section('stories', tales)));
  const onKey = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  return () => { dispose?.(); document.removeEventListener('keydown', onKey); };
}
