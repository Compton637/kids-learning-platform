import { installPaint } from './adventure/paint.js';
// Entry point: load saved progress, apply language and theme, register the
// screens, show the home screen.

import { adventurePreview } from './screens/adventurePreview.js';
import { defineScreen, start } from './core/app.js';
import * as storage from './core/storage.js';
import { setLang } from './core/i18n.js';
import { setSoundEnabled } from './core/audio.js';
import { arcadeParent } from './screens/bonus.js';
import { gamesScreen, arcadeScreen } from './screens/games.js';
import { homeScreen } from './screens/home.js';
import { mapScreen } from './screens/map.js';
import { playScreen } from './screens/play.js';
import { resultScreen } from './screens/result.js';
import { stickersScreen } from './screens/stickers.js';
import { tricksScreen } from './screens/tricks.js';
import { parentScreen } from './screens/parent.js';

const { settings } = storage.load();
setLang(settings.lang);
setSoundEnabled(settings.sound);

// The third argument says which screen is "up" from here (used by browser Back).
const toHome = () => ['home', {}];
const toMap = (p) => ['map', { moduleId: p.moduleId, category:p.category }];
defineScreen('home', homeScreen);
defineScreen('map', mapScreen, toHome);
defineScreen('play', playScreen, toMap);
defineScreen('games', gamesScreen, toHome);
defineScreen('arcade', arcadeScreen, arcadeParent);
defineScreen('result', resultScreen, p => ['map', {...toMap(p)[1],fromLevel:p.levelId,returning:p.hero}]);
defineScreen('stickers', stickersScreen, (p) => (p.from === 'map' ? toMap(p) : toHome()));
defineScreen('tricks', tricksScreen, p => p.preview ? ['parent', {}] : toHome());
defineScreen('parent', parentScreen, toHome);
defineScreen('adventurePreview', adventurePreview, () => ['parent',{}]);

// iOS Safari only applies :active (the pressed look of buttons) when a touch
// listener exists somewhere on the page.
document.addEventListener('touchstart', () => {}, { passive: true });
// Older iPads ignore `touch-action` for a two-finger pinch. This is their own
// event for it. The parent corner keeps its zoom.
document.addEventListener('gesturestart', (e) => {
  if (document.body.dataset.screen !== 'parent') e.preventDefault();
});

installPaint();
start('home');
