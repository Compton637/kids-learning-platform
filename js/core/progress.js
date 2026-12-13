// Questions the screens ask about saved progress: what is unlocked, how many
// stars, which sticker, which facts are tricky.

import { getSettings, getLevelProgress, getModuleProgress } from './storage.js';
import { getTheme } from './themes.js';
import { shuffle, pick } from './random.js';
import { buildQuestions } from './session.js';

export const levelStars = (mod, level) => getLevelProgress(mod.id, level.id)?.stars || 0;

/** A level opens when the one before it has been finished once. */
export function isUnlocked(mod, index) {
  if (index === 0 || getSettings().unlockAll) return true;
  return levelStars(mod, mod.levels[index - 1]) > 0;
}

/** Index of the level to play next (first unlocked one without stars), or -1 when all are done. */
export function currentIndex(mod) {
  return mod.levels.findIndex((level, i) => isUnlocked(mod, i) && levelStars(mod, level) === 0);
}

export function moduleStars(mod) {
  const earned = mod.levels.reduce((sum, level) => sum + levelStars(mod, level), 0);
  return { earned, max: mod.levels.length * 3 };
}

/** The sticker for level N comes from the current theme, so each theme has its own set. */
export function stickerFor(index) {
  const stickers = getTheme().stickers;
  return stickers[index % stickers.length];
}

// A fact is "tricky" once it has needed more than one try or the picture, until
// it has been answered unaided twice in a row.
export function trickyKeys(moduleId) {
  const facts = getModuleProgress(moduleId).facts;
  return Object.keys(facts)
    .filter((key) => facts[key].w > 0 && (facts[key].s || 0) < 2)
    .sort((x, y) => facts[y].t - facts[x].t);
}

export const REVIEW_MIN = 3;

export function reviewAvailable(mod) {
  return typeof mod.questionFromKey === 'function' && trickyKeys(mod.id).length >= REVIEW_MIN;
}

/** A round made of tricky facts, topped up from levels already played. */
export function buildReviewQuestions(mod, length) {
  const questions = shuffle(trickyKeys(mod.id)).slice(0, length)
    .map((key) => mod.questionFromKey(key)).filter(Boolean);
  const played = mod.levels.filter((level) => levelStars(mod, level) > 0);
  if (questions.length < length && played.length) {
    const seen = new Set(questions.map((q) => q.key));
    for (let guard = 0; questions.length < length && guard < 200; guard++) {
      const q = buildQuestions(pick(played.slice(-3)), 1)[0];
      if (!seen.has(q.key)) { seen.add(q.key); questions.push(q); }
    }
  }
  return shuffle(questions);
}
