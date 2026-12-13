// A theme is one plain object: colours, a mascot, a goal, decorations, and a
// set of stickers. To add a theme, add an object to THEMES. Nothing else changes.
//
// Sticker N is earned by finishing level N of a subject, so every theme needs
// at least as many stickers as the longest subject has levels (24 is plenty for now).

export const THEMES = [
  {
    id: 'unicorn',
    name: { en: 'Unicorns', fi: 'Yksisarviset' },
    mascot: '🦄',
    mascotFacesLeft: true, // flipped on the progress track so it walks toward the goal
    goal: '🏰',
    decor: ['🌈', '⭐', '☁️', '🌸', '✨', '💖', '☁️', '🦋'],
    sparkles: ['⭐', '✨', '💖', '🌟'],
    confetti: ['⭐', '💖', '🌈', '✨', '🦄', '🌸'],
    stickers: ['🦄', '🌈', '🌸', '🦋', '🧚', '🍭', '👑', '🔮', '🎠', '🧁', '💎', '🌙',
      '🦢', '🎀', '🏰', '🐉', '🧜‍♀️', '🍓', '🌷', '💖', '🐞', '🌺', '🍰', '🌟'],
    colors: {
      bg1: '#ffe0f2', bg2: '#e2dcff', ink: '#43245f', inkSoft: '#8468a3',
      primary: '#a855f7', primaryDark: '#7e22ce', accent: '#ff6fb5', accentDark: '#d9488f',
      a: '#ff6fb5', b: '#7c6bff',
    },
  },
  {
    id: 'ocean',
    name: { en: 'Ocean', fi: 'Meri' },
    mascot: '🐬',
    mascotFacesLeft: true,
    goal: '🏝️',
    decor: ['🐠', '🐚', '🌊', '🐙', '⭐', '🐟', '🦀', '🐳'],
    sparkles: ['💧', '✨', '🐚', '⭐'],
    confetti: ['🐠', '🐚', '⭐', '🐬', '🌊', '✨'],
    stickers: ['🐬', '🐠', '🐙', '🐚', '🦀', '🐳', '🐢', '🦈', '🐡', '🦑', '🦞', '⚓',
      '🏝️', '🌊', '⛵', '🐟', '🦐', '🧜‍♀️', '🔱', '🐋', '🐧', '🦩', '🌴', '🐊'],
    colors: {
      bg1: '#d6f4ff', bg2: '#c9e4ff', ink: '#0f3a5c', inkSoft: '#4f7896',
      primary: '#0ea5e9', primaryDark: '#0369a1', accent: '#ff9f43', accentDark: '#d97a1c',
      a: '#ff9f43', b: '#0ea5e9',
    },
  },
  {
    id: 'space',
    name: { en: 'Space', fi: 'Avaruus' },
    mascot: '🚀',
    mascotFacesLeft: false,
    goal: '🪐',
    decor: ['⭐', '🌙', '✨', '🛸', '🌟', '☄️', '⭐', '👽'],
    sparkles: ['⭐', '✨', '🌟', '💫'],
    confetti: ['⭐', '🚀', '🌟', '🪐', '✨', '👽'],
    stickers: ['🚀', '🪐', '🌍', '🌙', '⭐', '☄️', '👽', '🛸', '🛰️', '👩‍🚀', '🌞', '🌌',
      '🔭', '🤖', '👾', '🌠', '🌑', '🌕', '💫', '🌟', '⚡', '🧑‍🚀', '🌎', '🌛'],
    colors: {
      bg1: '#dcd9ff', bg2: '#bfc8ff', ink: '#1e1b4b', inkSoft: '#5b5a94',
      primary: '#6366f1', primaryDark: '#4338ca', accent: '#f59e0b', accentDark: '#b45309',
      a: '#f59e0b', b: '#6366f1',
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
  drawDecor();
  return current;
}

// Fixed, pleasant positions for the drifting background emoji (percent of the screen).
const SPOTS = [[6, 12], [88, 8], [14, 78], [92, 70], [48, 4], [72, 88], [3, 45], [96, 38]];

function drawDecor() {
  const layer = document.getElementById('decor');
  if (!layer) return;
  layer.replaceChildren(...current.decor.slice(0, SPOTS.length).map((emoji, i) => {
    const el = document.createElement('span');
    el.textContent = emoji;
    el.style.left = `${SPOTS[i][0]}%`;
    el.style.top = `${SPOTS[i][1]}%`;
    el.style.animationDelay = `${-i * 1.3}s`;
    el.style.fontSize = `${2 + (i % 3) * 0.7}rem`;
    return el;
  }));
}
