// Checks every arithmetic level by generating thousands of questions.
// Run with:  node tests/arithmetic.test.mjs
// No dependencies. Exits with code 1 if anything is wrong.

import arithmetic from '../js/modules/arithmetic/index.js';
import { setLang } from '../js/core/i18n.js';
import { parseKey, keyOf, formatFact } from '../js/modules/arithmetic/questions.js';
import { bridgeSteps, renderVisual } from '../js/modules/arithmetic/visuals.js';
import { buildQuestions, createRound, starsFor } from '../js/core/session.js';

let failures = 0;
const check = (ok, message) => { if (!ok) { failures += 1; console.error('FAIL', message); } };

// Small DOM surface for testing the same visual tree that a child sees.
class HintNode {
  constructor() { this.children = []; this.style = {}; this.className = ''; }
  append(...children) { this.children.push(...children); }
  setAttribute(key, value) { this[key] = value; }
  get text() { return this.children.map(c => c instanceof HintNode ? c.text : c).join(''); }
  find(cls) {
    return [ ...(this.className.split(' ').includes(cls) ? [this] : []),
      ...this.children.flatMap(c => c instanceof HintNode ? c.find(cls) : []) ];
  }
}
globalThis.Node = HintNode;
globalThis.document = {documentElement: {}, createElement: () => new HintNode(), createTextNode: String};

for (const [lang,one,many] of [['en','1 egg each','3 eggs each'],['fi','yksi muna','3 munaa']]) {
  setLang(lang);
  for (const [b,expected] of [[1,one],[3,many]]) {
    const q=arithmetic.questionFromKey('2*'+b+'|g');
    const row=arithmetic.matchPrompt(q).find('nest-row')[0];
    check(row.children.length===2 && row['aria-label'].endsWith(expected),lang+' nest description');
  }
}

function checkHint(d, where) {
  const visual = renderVisual(d);
  const {a, b, c, op, blank} = d;
  if (op === '*' || op === '/') {
    const groups = visual.find('basket');
    check(groups.length === (op === '*' ? a : b), where + ' wrong group count');
    check(groups.every(g => !g.text && g.children.length === (op === '*' ? b : c)), where + ' wrong group contents');
  } else if (Math.max(a, b, c) > 20) {
    const units = visual.find('unit').length;
    const removed = visual.find('gone').reduce((n, node) => n + node.find('unit').length, 0);
    check(!/\d/.test(visual.text) && units - removed === c, where + ' wrong base-ten blocks');
  } else {
    const frames = visual.find('tf');
    check(frames.length === (Math.max(a, c) > 10 ? 2 : 1), where + ' wrong frame count');
    check(frames.every(f => !f.text && f.children.length === 10), where + ' labelled or incomplete frame');
    const dots = visual.find('dot');
    const first = op === '+' ? a : c;
    check(dots.length === first + b, where + ' wrong counter total');
    check(dots.every((dot, i) => {
      const expected = i < first ? (op === '+' && blank === 'a' ? 'ghost' : 'A')
        : blank === 'b' ? 'ghost' : op === '+' ? 'B' : 'gone';
      return dot.className === 'dot ' + expected;
    }), where + ' wrong counter colour or style');
  }
}
for (const key of ['1+2|r','0+4|r','10+2|b','7+5|a','8+5|r','13-5|r','8-2|b','6-6|r','4*3|r','12/3|r']) {
  checkHint(parseKey(key), key);
}

// What each level promises about its numbers: [largest number allowed, may the ones cross a ten?]
const LIMITS = {
  nests:16,groups3:15,groups4:24,groups5:40,share3:15,share4:24,share5:40,
  add10: 10, sub10: 10, mix10: 10, bonds10: 10, missing10: 10,
  doubles: 20, tenplus: 20, add20: 20, sub20: 20, mix20a: 20,
  make10: 20, addcross: 20, subcross: 20, mix20: 20, missing20: 20,
  tens: 100, tensones: 100, add100: 100, sub100: 100, tens100: 100, mix100: 100,
};
const NO_REGROUPING = ['add20', 'sub20', 'mix20a', 'tens', 'tensones', 'add100', 'sub100', 'tens100', 'mix100'];
const MUST_CROSS_TEN = ['make10', 'addcross', 'subcross'];

for (const level of arithmetic.levels) {
  const seen = new Set();
  const positions = Array(level.choices).fill(0);
  for (let i = 0; i < 3000; i++) {
    const q = level.generate();
    const d = q.data;
    const where = `${level.id}: ${formatFact(q.key)}`;
    if (!seen.has(q.key)) checkHint(d, where);
    seen.add(q.key);
    positions[q.choices.indexOf(q.answer)]++;
    if (level.id==='nests') {
      check(q.match && q.answer===d.a+' × '+d.b, where+' wrong expression');
      check(q.choices.includes(q.answer) && new Set(q.choices).size===3,where+' missing or duplicate options');
      check(q.choices.filter(label=>label.split(' × ').reduce((x,y)=>x*y,1)===d.c).length===1,where+' ambiguous product');
      check(arithmetic.questionFromKey(q.key)?.answer===q.answer,where+' lost picture key');
      continue;
    }
    const bridge = bridgeSteps(d);
    const crosses = (d.a < 10 && d.c > 10) || (d.a > 10 && d.c < 10);
    const needsBridge = ['+','-'].includes(d.op) && d.blank === 'r' && d.b < 10 && crosses && Math.max(d.a, d.c) <= 20;
    check(!!bridge === needsBridge, where + ' incorrect hint type');
    if (bridge) {
      check(d.a + bridge[0] === 10 && 10 + bridge[1] === d.c, where + ' wrong steps via ten');
      check(Math.abs(bridge[0]) + Math.abs(bridge[1]) === d.b, where + ' jumps change direction');
    }

    check(({'+':d.a+d.b, '-':d.a-d.b, '*':d.a*d.b, '/':d.a/d.b})[d.op] === d.c, `${where} arithmetic is wrong`);
    check([d.a, d.b, d.c].every((n) => Number.isInteger(n) && n >= 0), `${where} has a negative or non-integer number`);
    check(Math.max(d.a, d.b, d.c) <= LIMITS[level.id], `${where} goes above ${LIMITS[level.id]}`);
    check(q.answer === (d.blank === 'r' ? d.c : d.blank === 'a' ? d.a : d.b), `${where} answer does not match the blank`);
    check(q.tokens.filter((tok) => tok.blank).length === 1, `${where} must have exactly one blank`);

    check(q.choices.includes(q.answer), `${where} choices miss the answer`);
    check(new Set(q.choices).size === q.choices.length, `${where} choices repeat`);
    check(q.choices.length === level.choices, `${where} has ${q.choices.length} choices, wanted ${level.choices}`);
    check(q.choices.every((n) => Number.isInteger(n) && n >= 0), `${where} has a bad choice`);
    check(q.choices.every((n, j) => j === 0 || q.choices[j - 1] < n), `${where} choices are not ascending`);

    check(keyOf(parseKey(q.key)) === q.key, `${where} key does not round-trip`);
    const again = arithmetic.questionFromKey(q.key);
    check(again && again.answer === q.answer, `${where} cannot be rebuilt from its key`);

    const bigger = d.op === '+' ? d.c : d.a; // the whole
    const part = d.b;
    if (NO_REGROUPING.includes(level.id)) {
      const onesOk = d.op === '+' ? (d.a % 10) + (d.b % 10) <= 10 : (d.a % 10) >= (d.b % 10);
      check(onesOk, `${where} needs regrouping, which this level should avoid`);
    }
    if (MUST_CROSS_TEN.includes(level.id)) {
      const small = d.op === '+' ? Math.max(d.a, d.b) : d.c;
      check(bigger > 10 && small < 10 && part < 10, `${where} should cross ten`);
    }
  }
  check(positions.every(n => n > 0), level.id + ' has an answer button that is never correct');
  if (level.id === 'add10') {
    check(positions.every(n => n >= 750 && n <= 1250), 'first-level position bias: ' + positions);
  }
  check(seen.size >= 8, `${level.id} only has ${seen.size} different questions`);
  const round = buildQuestions(level, 8);
  check(new Set(round.map((q) => q.key)).size === 8, `${level.id} repeated a question inside one round`);
  console.log(`${level.id.padEnd(10)} ${String(seen.size).padStart(4)} different questions, e.g. ${[...seen].slice(0, 4).map(formatFact).join('   ')}`);
}

// Help and instant recall stay distinct, with a fixed number of stops.
const practice = createRound('test', [
  { key: 'first', answer: 4, choices: [3,4,5], repeatChoices: () => [4,5,6] },
  { key: 'second', answer: 2 },
  { key: 'third', answer: 1 },
]);
check(!practice.answer(4, true).unaided, 'help was counted as independent recall');
practice.answer(2);
check(practice.answer(1).done && practice.result().unaided === 2, 'assisted answers moved the finish line');
check(practice.progress === 1 && !practice.answer(1).correct,'duplicate completion');

check(starsFor(8, 8) === 3 && starsFor(7, 8) === 3 && starsFor(6, 8) === 2 && starsFor(5, 8) === 2 && starsFor(4, 8) === 1 && starsFor(0, 8) === 1, 'star thresholds changed');
check(new Set(arithmetic.levels.map((l) => l.id)).size === arithmetic.levels.length, 'level ids must be unique');
check(arithmetic.levels.every((l) => arithmetic.worlds.some((w) => w.id === l.world)), 'every level needs a known world');
// The map shows a world's subject in words and each level's example as a question.
check(arithmetic.worlds.every((w) => w.about?.fi && w.about?.en), 'every world says what its sums share');
check(arithmetic.levels.every((l) => /=/.test(l.example) && /\?/.test(l.example)), 'every example reads as a question');

if (failures) { console.error(`\n${failures} check(s) failed`); process.exit(1); }
console.log('\nAll arithmetic checks passed.');
