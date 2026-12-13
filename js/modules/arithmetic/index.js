// The arithmetic subject. This object is everything the engine knows about it;
// see docs/ARCHITECTURE.md ("Module contract") for what each field means.

import { LEVELS, WORLDS, categories } from './levels.js';
import { makeQuestion, parseKey, formatFact, speech } from './questions.js';
import { renderVisual } from './visuals.js';

export default {
  id: 'arithmetic',
  icon: '🔢',
  title: { en: 'Maths', fi: 'Matikka' },
  worlds: WORLDS,
  categories,
  matchesCategory(key,category) { return category.ops.includes(parseKey(key)?.op); },
  levels: LEVELS.map((level) => ({
    ...level,
    generate: () => makeQuestion(level.gen(), level),
  })),

  /** A picture of the question (ten-frames or base-ten blocks). */
  renderVisual: (question) => renderVisual(question.data),

  /** The sentence the "listen" button reads aloud. */
  speech: (question, lang) => speech(question.data, lang),

  /** Rebuild a question from its key, so tricky facts can be asked again. */
  questionFromKey(key) {
    const fact = parseKey(key);
    return fact ? makeQuestion(fact, { input: 'choice', choices: 4, visual: 'hint' }) : null;
  },

  /** Human-readable form of a fact key for the parent report. */
  formatFact,
};
