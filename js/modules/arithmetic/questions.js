// Turns an arithmetic fact `{ a, b, op, c, blank }` into the generic question
// object the engine understands (see docs/ARCHITECTURE.md, "Question contract").

import { matchQuestion } from './nests.js';
import { randInt, shuffle } from '../../core/random.js';

const SIGN = { '+': '+', '-': '−', '*': '×', '/': '÷' }; // show a real minus sign

export const answerOf = (d) => (d.blank === 'r' ? d.c : d.blank === 'a' ? d.a : d.b);

/** Stable id for a fact, used to remember which facts are tricky. "8+5|r" */
export const keyOf = (d) => `${d.a}${d.op}${d.b}|${d.blank}`;

export function parseKey(key) {
  const m = /^(\d+)([+*\/-])(\d+)\|([abrg])$/.exec(key);
  if (!m) return null;
  const a = Number(m[1]); const b = Number(m[3]); const op = m[2];
  const c = { '+':a+b, '-':a-b, '*':a*b, '/':a/b }[op];
  if (m[4] === 'g') return op === '*' && a >= 2 && a <= 4 && b >= 1 && b <= 4
    ? {a,b,op,c,blank:'g'} : null;
  if (op === '*' || op === '/') {
    const groups = op === '*' ? a : b, size = op === '*' ? b : c;
    if (m[4] !== 'r' || groups < 2 || groups > 5 || !Number.isInteger(size) || size < 1 || size > 8) return null;
  }
  return { a, b, op, c, blank:m[4] };
}

function tokens(d) {
  const blank = { blank: true };
  return [
    d.blank === 'a' ? blank : { text: String(d.a), cls: 'a' },
    { text: SIGN[d.op], cls: 'op' },
    d.blank === 'b' ? blank : { text: String(d.b), cls: d.op === '-' ? 'gone' : 'b' }, // red = taken away
    { text: '=', cls: 'op' },
    d.blank === 'r' ? blank : { text: String(d.c), cls: 'c' },
  ];
}

/** "8 + 5 = ?" for the parent report. */
export function formatFact(key) {
  const d = parseKey(key);
  if (!d) return key;
  if (d.blank === 'g') return '🪺 × 🥚 · ' + d.a + ' × ' + d.b;
  const show = (pos, value) => (d.blank === pos ? '?' : value);
  return `${show('a', d.a)} ${SIGN[d.op]} ${show('b', d.b)} = ${show('r', d.c)}`;
}

// 40 backwards would be "04". Only two real digits can be swapped by mistake.
const swapDigits = (n) => (n >= 10 && n < 100 && n % 10 ? (n % 10) * 10 + Math.floor(n / 10) : -1);

/**
 * The right answer plus believable wrong ones, most tempting first:
 * off by one (and, with two-digit numbers, off by ten), then off by two or
 * the wrong sign, then a number from the question or swapped digits.
 * Returned in ascending order so the child can scan them like a number line.
 */
export function makeChoices(d, count = 4) {
  const answer = answerOf(d);
  const top = Math.max(d.a, d.b, d.c);
  const limit = top > 20 ? 100 : top > 10 ? 22 : 12; // a little above the level's range
  const wholeTens = top > 20 && d.a % 10 === 0 && d.b % 10 === 0;
  const step = wholeTens ? 10 : 1;
  // Choose the correct answer's position first. Always taking both neighbours
  // used to make the middle button correct on every first-level addition.
  const below = Math.floor(answer / step);
  const above = Math.floor((limit - answer) / step);
  const left = randInt(Math.max(0, count - 1 - above), Math.min(count - 1, below));
  const otherSign = d.op === '+' ? Math.abs(d.a - d.b) : d.op === '/' ? d.b : d.a + d.b;
  const slips = [otherSign, d.a, d.b, d.c, swapDigits(answer)];
  // With equal groups the tempting mistake is one group or one row too many
  // or too few (4 × 5 = 16, 24, 15 or 25), not a slip in the tens.
  if (d.op === '*') slips.push(d.c - d.a, d.c + d.a, d.c - d.b, d.c + d.b);
  else if (d.op === '/') slips.push(d.c + d.b, d.a - d.b);
  else if (top > 20 && !wholeTens) slips.push(answer - 10, answer + 10);

  function side(direction, needed) {
    if (!needed) return [];
    const nearest = answer + direction * step;
    const pool = [nearest + direction * step, ...slips];
    const options = new Set([nearest]);
    for (const n of shuffle(pool)) {
      if (options.size === needed) break;
      if (n >= 0 && n <= limit && (n - answer) * direction > 0 && n % step === 0) options.add(n);
    }
    // The rank bounds guarantee enough valid steps on each side.
    for (let k = 2; options.size < needed; k++) options.add(answer + direction * k * step);
    return [...options];
  }
  return [...side(-1, left), answer, ...side(1, count - 1 - left)].sort((x, y) => x - y);
}

export function makeQuestion(d, level) {
  if (d.blank === 'g') return matchQuestion(d,keyOf(d));
  return {
    key: keyOf(d),
    answer: answerOf(d),
    tokens: tokens(d),
    input: level.input || 'choice',
    choices: makeChoices(d, level.choices || 4),
    maxLength: 3,
    visual: level.visual || 'hint',
    data: d,
  };
}

/**
 * What the optional "listen" button says. The device voice reads digits as
 * words, so "6 + 2" becomes "kuusi plus kaksi" in Finnish.
 */
export function speech(d, lang) {
  const fi = lang === 'fi';
  if (d.blank === 'g') return fi ? 'Montako pesää näet? Montako munaa on yhdessä pesässä? Valitse kertolasku.'
    : 'How many nests? How many eggs in each nest? Choose the multiplication.';
  const op = { '+':'plus', '-':fi?'miinus':'minus', '*':fi?'kertaa':'times', '/':fi?'jaettuna luvulla':'divided by' }[d.op];
  if (d.blank === 'r') return fi ? `Paljonko on ${d.a} ${op} ${d.b}?` : `What is ${d.a} ${op} ${d.b}?`;
  const left = d.blank === 'a'
    ? `${fi ? 'Jotain' : 'Something'} ${op} ${d.b}`
    : `${d.a} ${op} ${fi ? 'jotain' : 'something'}`;
  return fi ? `${left} on ${d.c}. Mikä luku puuttuu?` : `${left} makes ${d.c}. Which number is missing?`;
}
