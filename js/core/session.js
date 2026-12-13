// One round of questions. This is subject-agnostic: it only needs question
// objects with `key` and `answer` (see docs/ARCHITECTURE.md).
//
// Rules, chosen to be gentle but to reward thinking:
//   - A wrong answer costs nothing visible. The child simply tries again.
//   - After 2 misses the screen shows the picture, after 3 it shows the answer.
//   - An answer is "unaided" when it is right on the first try and the picture
//     was not open. Only unaided answers count toward stars.
//   - A question that was not unaided comes back once, a few questions later,
//     giving a second chance to do it mentally while it is fresh.

import { recordFact } from './storage.js';

const MAX_REPEATS = 3;

/** Ask a level for `length` questions, avoiding duplicates where it can. */
export function buildQuestions(level, length) {
  const seen = new Set();
  const out = [];
  while (out.length < length) {
    let q = level.generate();
    for (let tries = 0; tries < 30 && seen.has(q.key); tries++) q = level.generate();
    seen.add(q.key);
    out.push(q);
  }
  return out;
}

export function starsFor(unaided, total) {
  const ratio = total ? unaided / total : 0;
  return ratio >= 0.85 ? 3 : ratio >= 0.6 ? 2 : 1; // finishing always earns a star
}

export function createRound(moduleId, questions) {
  const queue = questions.map((q) => ({ ...q, repeat: false }));
  const total = queue.length;
  let index = 0;
  let tries = 0;
  let unaided = 0;
  let repeats = 0;

  return {
    get current() { return queue[index]; },
    /** 0..1, how far along the track the mascot is. */
    get progress() { return index / queue.length; },

    /** `helped` = the picture was open when she answered. */
    answer(value, helped = false) {
      const q = queue[index];
      if (String(value) !== String(q.answer)) {
        tries += 1;
        return { correct: false, tries, showVisual: tries >= 2, showAnswer: tries >= 3 };
      }
      const alone = tries === 0 && !helped;
      if (!q.repeat) {
        if (alone) unaided += 1;
        recordFact(moduleId, q.key, alone);
        if (!alone && repeats < MAX_REPEATS) {
          const repeat = { ...q, repeat: true };
          if (q.repeatChoices) repeat.choices = q.repeatChoices();
          queue.splice(Math.min(queue.length, index + 3), 0, repeat);
          repeats += 1;
        }
      }
      index += 1;
      tries = 0;
      return { correct: true, unaided: alone, done: index >= queue.length };
    },

    result() {
      return { stars: starsFor(unaided, total), unaided, total };
    },
  };
}
