import { scenery } from '../rewards/scenery.js';

// The theme changes presentation only. World and sticker slots share progress.
const world = (icon,fi,en) => ({icon,title:{fi,en}});
export const THEMES = [
  {
    id: 'unicorn',
    name: { en: 'Unicorns', fi: 'Yksisarviset' },
    mascot: '🦄',
    goal: '🏰',
    sparkles: ['⭐', '✨', '💖', '🌟'],
    confetti: ['⭐', '💖', '🌈', '✨', '🦄', '🌸'],
    stickers: ['🦄', '🌈', '🌸', '🦋', '🧚', '🍭', '👑', '🔮', '🎠', '🧁', '💎', '🌙',
      '🦢', '🎀', '🏰', '🐉', '🧜‍♀️', '🍓', '🌷', '💖', '🐞', '🌺', '🍰', '🌟'],
    colors: {
      bg1: '#ffe0f2', bg2: '#e2dcff', ink: '#43245f', inkSoft: '#70518d',
      primary: '#8442eb', primaryDark: '#5521a9', accent: '#ff6fb5', accentDark: '#d9488f',
      a: '#ff6fb5', b: '#7c6bff',
    },
  },
  {
    id: 'princess', name: { en: 'Princesses', fi: 'Prinsessat' }, mascot: '👸', goal: '👑',
    sparkles: ['✨','🌸','💎','💖'], confetti: ['🌸','👑','💖','⭐','🌹','💎'],
    stickers: ['👑','🌹','🎀','💎','🦢','🏰','👸','🌷','🐸','🪭','🎻','💌',
      '🪷','🍰','💍','🧚','🦋','👗','🪄','💐','🎠','🪞','🧁','💖'],
    worlds: {
      w10: world('🌹','Ruusutarha','Rose Garden'), w20: world('🦢','Joutsenlampi','Swan Lake'),
      bridge: world('💎','Timanttisilta','Diamond Bridge'), w100: world('👑','Kultainen palatsi','Golden Palace'),
    },
    colors: {
      bg1: '#ffead9', bg2: '#ffe1ea', ink: '#612140', inkSoft: '#8a4264',
      primary: '#d52e6f', primaryDark: '#971c56', accent: '#e38031', accentDark: '#a85319',
      a: '#ef5890', b: '#199d99',
    },
  },
  {
    id: 'robot', name: { en: 'Robots', fi: 'Robotit' }, mascot: '🤖', goal: '⚡',
    sparkles: ['⚡','✨','⭐','💫'], confetti: ['⭐','⚙️','🚀','⚡','🪐','🤖'],
    stickers: ['🤖','⚡','🔧','🚀','🛸','⚙️','🦾','🪐','🛠️','🛰️','💡','🔋',
      '🕹️','👾','💻','📡','🌍','🧲','🛞','🔩','🔭','⭐','🧑‍🚀','🏆'],
    worlds: {
      w10: world('🔧','Robottipaja','Robot Workshop'), w20: world('⚡','Sähkökaupunki','Electric City'),
      bridge: world('🛰️','Kuurata','Moon Orbit'), w100: world('🚀','Tähtiasema','Star Station'),
    },
    colors: {
      bg1: '#d8f6ff', bg2: '#c4d6ff', ink: '#132d63', inkSoft: '#385586',
      primary: '#235edb', primaryDark: '#183589', accent: '#f49524', accentDark: '#b75812',
      a: '#f2952e', b: '#2285ea',
    },
  },
];

let current = THEMES[0];

export const getTheme = () => current;

export function applyTheme(id) {
  current = THEMES.find((th) => th.id === id) || THEMES[0];
  const root = document.documentElement;
  root.dataset.theme = current.id;
  const c = current.colors;
  const vars = {
    '--bg1': c.bg1, '--bg2': c.bg2, '--ink': c.ink, '--ink-soft': c.inkSoft,
    '--primary': c.primary, '--primary-dark': c.primaryDark,
    '--accent': c.accent, '--accent-dark': c.accentDark, '--a': c.a, '--b': c.b,
  };
  for (const [name, value] of Object.entries(vars)) root.style.setProperty(name, value);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', c.bg1);
  const layer = document.getElementById('decor');
  if (layer) layer.innerHTML = scenery(current.id);
  return current;
}
