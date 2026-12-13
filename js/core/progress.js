// Questions the screens ask about saved progress: what is unlocked, how many
// stars, which sticker, which facts are tricky.

import { DEVELOPMENT_OPEN_LEVELS } from './config.js';
import { getSettings, getLevelProgress, getModuleProgress } from './storage.js';
import { THEMES } from './themes.js';
import { shuffle, pick } from './random.js';
import { buildQuestions } from './session.js';

export const levelStars = (mod, level) => getLevelProgress(mod.id, level.id)?.stars || 0;

/** A level opens when the one before it has been finished once. */
export function isUnlocked(mod, index, development=DEVELOPMENT_OPEN_LEVELS) {
  if (development) return true;
  if (index === 0 || levelStars(mod,mod.levels[index]) || getSettings().unlockAll) return true;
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

// The full subject index is stable even when the map shows a single category.
// The themed sets share a few pictures (a crown is both a unicorn and a
// princess sticker), so a slot whose picture is already taken by an earlier
// level gets the next unused one instead. Earlier slots never change.
const stickerSlots = [];
export function stickerFor(index) {
  const sets = [...THEMES.map(theme=>theme.stickers), ['🦊','🐧','🐊','🦜','🐚','🗺️','🧭']];
  const raw = i => { const set = sets[i % sets.length]; return set[Math.floor(i / sets.length) % set.length]; };
  const all = sets.flat();
  for (let i = stickerSlots.length; i <= index; i++) {
    const taken = new Set(stickerSlots);
    const later = new Set(Array.from({length:all.length}, (_, k) => raw(i + 1 + k)));
    stickerSlots.push(taken.has(raw(i))
      ? all.find(s => !taken.has(s) && !later.has(s)) || all.find(s => !taken.has(s)) || raw(i)
      : raw(i));
  }
  return stickerSlots[index];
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

function courseKeys(mod) {
  return trickyKeys(mod.id).filter(key => !mod.category || mod.matchesCategory(key,mod.category));
}

export function reviewAvailable(mod) {
  return typeof mod.questionFromKey === 'function' && courseKeys(mod).length >= REVIEW_MIN;
}

/** A round made of tricky facts, topped up from levels already played. */
export function buildReviewQuestions(mod, length) {
  const questions = shuffle(courseKeys(mod)).slice(0, length)
    .map((key) => mod.questionFromKey(key)).filter(Boolean);
  const played = mod.levels.filter((level) => levelStars(mod, level) > 0);
  // Even with only a few tricky facts available, each route has a fixed length.
  const source = played.length ? played.slice(-3) : [mod.levels[0]];
  if (questions.length < length) {
    const pool = buildQuestions(pick(source),length);
    for(const q of pool) {
      if(questions.length===length) break;
      if(!questions.some(other=>other.key===q.key)) questions.push(q);
    }
    while(questions.length<length) questions.push(pick(source).generate());
  }
  return shuffle(questions);
}
