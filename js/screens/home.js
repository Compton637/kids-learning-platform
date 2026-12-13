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

import { star, path, line, oval, glint, turn, group, repeat } from '../rewards/stage.js';

const icons = {
  star: star(0,-1,.86),
  shine: glint(-5,2,.92,'#ffdb54')+glint(8,-8,.45,'#fff'),
  play: path('M-7 -11 Q-7 -15 -3 -12 L12 -2 Q15 0 12 3 L-3 13 Q-7 15 -7 11Z','currentColor'),
  book: path('M-14 -12 Q-6 -15 0 -10 Q6 -15 14 -12 V11 Q6 8 0 13 Q-6 8 -14 11Z','#ddc9ff','currentColor',2.4)
    +line('M0 -9 V12 M-10 -6 L-5 -5 M5 -5 L10 -6 M-10 0 L-5 1 M5 1 L10 0','currentColor',2),
  sticker: oval(0,0,14,14,'#fff1c4','currentColor',2.3)+star(0,-1,.61),
  cog: repeat(8,i=>group(turn(i*45),line('M0 -13V-10','currentColor',5)))
    +oval(0,0,9,9,'none','currentColor',5),
  check: line('M-10 0 L-3 8 L11 -8','#fff',5),
  sound: line('M5 -6 Q11 0 5 6 M10 -11 Q20 0 10 11','currentColor',3),
  mute: line('M5 -5 L14 5 M5 5 L14 -5','currentColor',3),
};
function icon(key) {
  const el = h('span',{class:'home-icon','aria-hidden':'true'});
  const speaker = key==='sound'||key==='mute' ? path('M-15 -5H-9L0 -13V13L-9 5H-15Z','currentColor') : '';
  el.innerHTML = '<svg viewBox="-18 -18 36 36" stroke-linecap="round" stroke-linejoin="round">'+speaker+icons[key]+'</svg>';
  return el;
}

export function homeScreen(root) {
  const settings = getSettings();
  const theme = getTheme();

  const growth = collection(modules).growth;
  const mascot = h('button', {
    class: 'hero-mascot',
    'aria-label': tl(theme.name) + ' ✨',
    onclick: () => {
      sfx.correct();
      mascot.classList.remove('spin');
      void mascot.offsetWidth; // restart the animation
      mascot.classList.add('spin');
      burstFrom(mascot, theme.sparkles, 14);
    },
  }, companion(growth));

  const subjectCard = (mod) => {
    const stars = moduleStars(mod);
    return h('button', {
      class: 'subject',
      onclick: () => { sfx.tap(); go('map', { moduleId: mod.id }); },
    },
      h('span', { class: 'subject-go' }, icon('play')),
      h('span', { class: 'subject-text' },
        h('span', { class: 'subject-title' }, tl(mod.title)),
        h('span', { class: 'subject-stars' }, icon('star'), `${stars.earned} / ${stars.max}`)));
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
      root.querySelector?.('.theme-chip.on')?.focus({preventScroll:true});
    },
  }, companion({},th.id), h('span',{ class:'theme-label' },tl(th.name)),
    th.id === theme.id && h('span',{class:'selected-mark'},icon('check')));

  const soundBtn = h('button', {
    class: 'icon-btn',
    'aria-label': t('sound'),
    title: t('sound'),
    'aria-pressed': String(settings.sound),
    onclick: () => {
      const on = !getSettings().sound;
      setSetting('sound', on);
      setSoundEnabled(on);
      soundBtn.replaceChildren(icon(on ? 'sound' : 'mute'));
      soundBtn.setAttribute('aria-pressed',String(on));
      sfx.tap();
    },
  }, icon(settings.sound ? 'sound' : 'mute'));

  root.append(h('main', { class: 'home' },
    h('div', { class:'home-settings' }, soundBtn,
      h('button', { class: 'icon-btn', 'aria-label': t('parents'), title: t('parents'),
        onclick: () => go('parent') }, icon('cog'))),
    h('header', { class: 'home-head' },
      h('h1', { class: 'title' }, icon('shine'), t('appName'), icon('shine')),
      settings.childName && h('p', { class: 'hello' }, t('hello', { name: settings.childName }))),
    mascot,
    h('div', { class: 'subjects' }, modules.map(subjectCard)),
    h('div', { class: 'theme-row', role: 'group', 'aria-label': t('theme') }, THEMES.map(themeButton)),
    h('footer', { class: 'home-tools' },
      h('button', { class: 'btn white', onclick: () => { sfx.tap(); go('stickers'); } }, icon('sticker'), t('stickers')),
      h('button', { class: 'btn white', onclick: () => { sfx.tap(); go('tricks'); } }, icon('book'), t('trickBook')))));
}
