// The arithmetic subject. This object is everything the engine knows about it;
// see docs/ARCHITECTURE.md ("Module contract") for what each field means.

import { LEVELS, WORLDS, categories } from './levels.js';
import { makeQuestion, parseKey, formatFact, speech } from './questions.js';
import { nestPrompt } from './nests.js';
import { renderVisual } from './visuals.js';

import { getSettings, getLevelProgress } from '../../core/storage.js';
import { buildQuestions } from '../../core/session.js';

// Keep the same levels, scores and stickers as the family changes the setting.
const direct = {
  bonds10: {example:'6 + 4 = ?',title:{fi:'Summat 8–10', en:'Sums from 8 to 10'}},
  missing10: {example:'3 + 5 = ?',title:{fi:'Laske kymmeneen asti',en:'Results up to 10'}},
  missing20: {example:'8 + 6 = ?',title:{fi:'Laske kahteenkymmeneen asti',en:'Results up to 20'}},
};
const useDirect = level => direct[level.id] && !getSettings().missingNumbers;

// Only solved results count pieces. Expressions and missing operands
// carry their own meaning and use the standard choreography.
function quantity(q) {
  return q.data.blank==='r' && Number.isInteger(q.answer) && q.answer>=2 && q.answer<=10 ? q.answer : null;
}

export default {
  id: 'arithmetic',
  icon: '🔢',
  title: { en: 'Maths', fi: 'Matikka' },
  worlds: WORLDS,
  categories,
  matchesCategory(key,category) {
    const d=parseKey(key);
    return !!d && category.ops.includes(d.op) && (getSettings().missingNumbers || !['a','b'].includes(d.blank));
  },
  levels: LEVELS.map((level) => ({
    ...level,
    get example() { return useDirect(level) ? direct[level.id].example : level.example; },
    get title() { return useDirect(level) ? direct[level.id].title : level.title; },
    generate() {
      const d=level.gen();
      if(useDirect(level)) {
        d.blank='r';
        if(level.id==='bonds10') {
          // A constant answer of 10 would let a child skip the addition.
          d.c=8+Math.floor(Math.random()*3);
          d.a=Math.floor(Math.random()*(d.c+1));
          d.b=d.c-d.a;
        }
      }
      return makeQuestion(d,level);
    },
  })),

  // During development older saves and direct play can jump past level one.
  // Teach groups first within the chosen round, keeping its length unchanged.
  prepareRound(questions) {
    if (!questions.some(q=>q.data.op==='*' && !q.match) || getLevelProgress('arithmetic','nests')?.stars) return questions;
    // Keep the learner's own tricky pictures in review. Only fill empty
    // warm-up slots with new pictures, without repeating a selected fact.
    const count=Math.min(3,questions.length);
    const pictures=questions.filter(q=>q.match).slice(0,count);
    if (pictures.length<count) {
      const pool=buildQuestions(this.levels.find(l=>l.id==='nests'),count);
      for (const q of pool) {
        if (pictures.length===count) break;
        if (!pictures.some(p=>p.key===q.key)) pictures.push(q);
      }
    }
    return pictures.concat(questions.filter(q=>!pictures.includes(q))).slice(0,questions.length);
  },

  quantity,
  groupSize(q) {
    // Keep the order taught with the nests: a groups of b objects.
    return q.data.op==='*' && quantity(q) ? q.data.b : null;
  },

  matchPrompt: q=>nestPrompt(q.data),
  matchExample: ()=>nestPrompt({a:2,b:3},true),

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
