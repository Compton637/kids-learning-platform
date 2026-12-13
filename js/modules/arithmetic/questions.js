// Turns an arithmetic fact `{ a, b, op, c, blank }` into the generic question
// object the engine understands (see docs/ARCHITECTURE.md, "Question contract").

import { shuffle } from '../../core/random.js';

const SIGN = { '+': '+', '-': '−' }; // show a real minus sign

export const answerOf = (d) => (d.blank === 'r' ? d.c : d.blank === 'a' ? d.a : d.b);

/** Stable id for a fact, used to remember which facts are tricky. "8+5|r" */
export const keyOf = (d) => `${d.a}${d.op}${d.b}|${d.blank}`;

export function parseKey(key) {
  const m = /^(\d+)([+-])(\d+)\|([abr])$/.exec(key);
  if (!m) return null;
  const a = Number(m[1]); const b = Number(m[3]); const op = m[2];
  return { a, b, op, c: op === '+' ? a + b : a - b, blank: m[4] };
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
  const show = (pos, value) => (d.blank === pos ? '?' : value);
  return `${show('a', d.a)} ${SIGN[d.op]} ${show('b', d.b)} = ${show('r', d.c)}`;
}

const swapDigits = (n) => (n >= 10 && n < 100 ? (n % 10) * 10 + Math.floor(n / 10) : -1);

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
  const tensSlips = top > 20 && !wholeTens ? [answer - 10, answer + 10] : [];
  const pool = [
    ...shuffle([answer - step, answer + step, ...tensSlips]),
    ...shuffle([answer - 2 * step, answer + 2 * step, d.op === '+' ? Math.abs(d.a - d.b) : d.a + d.b]),
    ...shuffle([d.a, d.b, d.c, swapDigits(answer)]),
  ];
  const out = new Set([answer]);
  for (const n of pool) {
    if (out.size >= count) break;
    if (Number.isInteger(n) && n >= 0 && n <= limit && (!wholeTens || n % 10 === 0)) out.add(n);
  }
  for (let k = 3; out.size < count; k++) { // top up if the pool ran dry
    for (const n of [answer + k * step, answer - k * step]) if (n >= 0 && out.size < count) out.add(n);
  }
  return [...out].sort((x, y) => x - y);
}

export function makeQuestion(d, level) {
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
  const op = d.op === '+' ? 'plus' : fi ? 'miinus' : 'minus';
  if (d.blank === 'r') return fi ? `Paljonko on ${d.a} ${op} ${d.b}?` : `What is ${d.a} ${op} ${d.b}?`;
  const left = d.blank === 'a'
    ? `${fi ? 'Jotain' : 'Something'} ${op} ${d.b}`
    : `${d.a} ${op} ${fi ? 'jotain' : 'something'}`;
  return fi ? `${left} on ${d.c}. Mikä luku puuttuu?` : `${left} makes ${d.c}. Which number is missing?`;
}
