// Home: the mascot, one big card per subject, theme picker, sticker book,
// sound switch and the (gated) parent corner.

import { h, burstFrom } from '../core/dom.js';
import { go, refresh } from '../core/app.js';
import { t, tl } from '../core/i18n.js';
import { THEMES, getTheme, applyTheme } from '../core/themes.js';
import { getSettings, setSetting } from '../core/storage.js';
import { sfx, setSoundEnabled } from '../core/audio.js';
import { moduleStars } from '../core/progress.js';
import { collection } from '../rewards/catalog.js';
import { companion } from '../rewards/player.js';
import { modules } from '../modules/index.js';

export function homeScreen(root) {
  const settings = getSettings();
  const theme = getTheme();

  const mascot = h('button', {
    class: 'hero-mascot',
    'aria-label': tl(theme.name),
    onclick: () => {
      sfx.correct();
      mascot.classList.remove('spin');
      void mascot.offsetWidth; // restart the animation
      mascot.classList.add('spin');
      burstFrom(mascot, theme.sparkles, 14);
    },
  }, theme.id === 'unicorn' ? companion(collection(modules).growth) : theme.mascot);

  const subjectCard = (mod) => {
    const stars = moduleStars(mod);
    return h('button', {
      class: 'subject',
      onclick: () => { sfx.tap(); go('map', { moduleId: mod.id }); },
    },
      h('span', { class: 'subject-icon' }, mod.icon),
      h('span', { class: 'subject-text' },
        h('span', { class: 'subject-title' }, tl(mod.title)),
        h('span', { class: 'subject-stars' }, `⭐ ${stars.earned} / ${stars.max}`)),
      h('span', { class: 'subject-go' }, '▶'));
  };

  const themeButton = (th) => h('button', {
    class: `theme-chip${th.id === theme.id ? ' on' : ''}`,
    'aria-label': tl(th.name),
    'aria-pressed': String(th.id === theme.id),
    title: tl(th.name),
    onclick: () => {
      setSetting('theme', th.id);
      applyTheme(th.id);
      sfx.tap();
      refresh();
    },
  }, th.mascot);

  const soundBtn = h('button', {
    class: 'icon-btn',
    'aria-label': t('sound'),
    title: t('sound'),
    onclick: () => {
      const on = !getSettings().sound;
      setSetting('sound', on);
      setSoundEnabled(on);
      soundBtn.textContent = on ? '🔊' : '🔇';
      sfx.tap();
    },
  }, settings.sound ? '🔊' : '🔇');

  root.append(h('main', { class: 'home' },
    h('header', { class: 'home-head' },
      h('h1', { class: 'title' }, t('appName')),
      settings.childName && h('p', { class: 'hello' }, t('hello', { name: settings.childName }))),
    mascot,
    h('div', { class: 'subjects' }, modules.map(subjectCard)),
    h('div', { class: 'theme-row', role: 'group', 'aria-label': t('theme') }, THEMES.map(themeButton)),
    h('footer', { class: 'home-tools' },
      h('button', { class: 'btn white', onclick: () => { sfx.tap(); go('stickers'); } }, '📒 ', t('stickers')),
      h('button', { class: 'btn white', onclick: () => { sfx.tap(); go('tricks'); } }, '🎬 ', t('trickBook')),
      soundBtn,
      h('button', {
        class: 'icon-btn quiet', 'aria-label': t('parents'), title: t('parents'),
        onclick: () => go('parent'),
      }, '⚙️'))));
}
