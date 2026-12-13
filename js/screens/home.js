import { games, planeFor } from '../games/catalog.js';
import { planeArt } from '../games/art.js';
import { h } from '../core/dom.js';
import { go } from '../core/app.js';
import { t, tl } from '../core/i18n.js';
import { applyTheme } from '../core/themes.js';
import { cast } from '../adventure/cast.js';
import { difficultyOptions } from '../core/config.js';
import { getCampaign, getSettings, getWallet, setSetting } from '../core/storage.js';
import { gemIcon } from './bonus.js';
import { sfx, setSoundEnabled } from '../core/audio.js';
import { moduleStars } from '../core/progress.js';
import { collection } from '../rewards/catalog.js';
import { companion } from '../rewards/player.js';
import { modules, course } from '../modules/index.js';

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
  // Rotate the backdrop too. The full team is always visible.
  applyTheme(['unicorn','princess','robot'][settings.journey%3]);
  const growth = collection(modules).growth;
  const arcade = moduleStars({id:'arcade',levels:games});
  const crew = h('div',{class:'crew','aria-hidden':'true'},
    ...[4,3,0,1,2].map(i=>companion({...growth,friend:false},cast[i].id)));

  function paths(subject) {
    return (subject.categories || [null]).map(category=>{
      const mod = course(subject,category?.id);
      const stars = moduleStars(mod);
      return h('button', {class:'operation '+(category?.id || ''),
        onclick:()=>{sfx.tap(); go('map',{moduleId:subject.id,category:category?.id});}},
        h('span',{class:'op-symbol'},mod.icon),
        h('span',{class:'op-text'},tl(mod.title),
          h('span',{class:'op-stars'},icon('star'),stars.earned+' / '+stars.max)),
        icon('play'));
    });
  }

  const choices=difficultyOptions.map((option,i)=>h('button',{
    'aria-pressed':String(settings.gameDifficulty===option.id),
    onclick:()=>{
      setSetting('gameDifficulty',option.id);
      choices.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
      sfx.tap();
    }
  },h('span',{class:'speed-bars','aria-hidden':'true'},[0,1,2].map(n=>h('i',{class:n<=i?'lit':''}))),tl(option.title)));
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
    crew,
    h('div',{class:'operations'},modules.flatMap(paths),
      h('button',{class:'operation games',onclick:()=>{sfx.tap(); go('games');}},
        h('span',{class:'op-symbol',innerHTML:planeArt(planeFor(getWallet())),'aria-hidden':'true'}),
        h('span',{class:'op-text'},t('games'),
          h('span',{class:'op-stars'},icon('star'),arcade.earned+' / '+arcade.max,
            h('span',{class:'op-gems','aria-label':tl({fi:'Timantit',en:'Gems'})+' '+getWallet().gems},gemIcon(),getWallet().gems),
            getCampaign().pending && h('span',{'aria-label':t('bonus')},'🎁'))),icon('play'))),
    h('div',{class:'difficulty-switch',role:'group','aria-label':t('gameDifficulty')},
      h('span',{},t('gameDifficulty')),choices),
    h('footer', { class: 'home-tools' },
      h('button', { class: 'btn white', onclick: () => { sfx.tap(); go('stickers'); } }, icon('sticker'), t('stickers')),
      h('button', { class: 'btn white', onclick: () => { sfx.tap(); go('tricks'); } }, icon('book'), t('trickBook')))));
}
