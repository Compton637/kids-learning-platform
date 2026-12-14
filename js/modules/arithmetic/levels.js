// The arithmetic curriculum, as data.
//
// A "fact" is `{ a, b, op, c, blank }` meaning `a op b = c`, where `blank` says
// which number the child has to find: 'r' (the result c), 'a' or 'b'.
// 'g' asks for the expression matching a picture of equal groups.
//
// Each level has a generator `gen()` that returns one random fact. To add a
// level, append an entry to LEVELS to preserve sticker slots. The categories
// below set the map order. See docs/ARCHITECTURE.md for the reasoning behind the
// progression.

import { randInt as R, pick } from '../../core/random.js';

const add = (a, b, blank = 'r') => ({ a, b, op: '+', c: a + b, blank });
const sub = (a, b, blank = 'r') => ({ a, b, op: '-', c: a - b, blank });
const oneOf = (...makers) => pick(makers)();
const chance = (p) => Math.random() < p;

export const G = {
  // ---- World 1: within 10 (a confident start, then the gaps around it) ----
  add10: () => { const a = R(1, 9); return add(a, R(1, 10 - a)); },
  sub10: () => { const a = R(2, 10); return sub(a, R(1, a)); },
  mix10: () => oneOf(G.add10, G.sub10),
  // Number bonds to ten: 7 + ? = 10. The key that later unlocks "over ten".
  bonds10: () => {
    const a = chance(0.12) ? pick([0, 10]) : R(1, 9);
    return chance(0.75) ? add(a, 10 - a, 'b') : add(10 - a, a, 'a');
  },
  missing10: () => {
    if (chance(0.3)) { const a = R(3, 10); return sub(a, R(1, a - 1), 'b'); } // 9 − ? = 6
    const c = R(3, 10); const x = R(1, c - 1);
    return add(x, c - x, chance(0.75) ? 'b' : 'a');
  },

  // ---- World 2: the teen numbers, without crossing ten ----
  doubles: () => { const n = R(1, 10); return add(n, n); },
  tenplus: () => {
    const n = R(1, 9);
    return oneOf(() => add(10, n), () => add(10, n), () => add(n, 10), () => sub(10 + n, n), () => sub(10 + n, 10));
  },
  add20: () => { // 12 + 5: the ones stay below ten
    const a = R(11, 18); const b = R(1, 20 - a);
    return chance(0.3) ? add(b, a) : add(a, b);
  },
  sub20: () => { const a = R(12, 19); return sub(a, R(1, a - 10)); }, // 17 − 4
  mix20a: () => oneOf(G.tenplus, G.add20, G.add20, G.sub20, G.sub20),

  // ---- World 3: crossing ten ----
  make10: () => { // 9 + 4 and 8 + 5: fill the ten first
    const a = pick([9, 9, 8]); const b = R(11 - a, 9);
    return chance(0.35) ? add(b, a) : add(a, b);
  },
  addcross: () => { const a = R(2, 9); return add(a, R(11 - a, 9)); }, // 7 + 6
  subcross: () => { const a = R(11, 18); return sub(a, R(a - 9, 9)); }, // 13 − 5
  mix20: () => oneOf(G.add10, G.sub10, G.add20, G.sub20, G.addcross, G.addcross, G.subcross, G.subcross),
  missing20: () => {
    if (chance(0.35)) { const a = R(11, 20); return sub(a, R(2, 9), 'b'); } // 14 − ? = 8
    const c = R(11, 20); const x = R(Math.max(1, c - 10), c - 1);
    return add(x, c - x, chance(0.75) ? 'b' : 'a');
  },

  // ---- World 4: tens and ones up to 100, no regrouping yet ----
  tens: () => {
    if (chance(0.5)) { const a = R(1, 9); return add(a * 10, R(1, 10 - a) * 10); } // 20 + 30
    const a = R(2, 10); return sub(a * 10, R(1, a - 1) * 10); // 70 − 20
  },
  tensones: () => { // place value: 30 + 4 = 34, 34 − 4 = 30, 34 − 30 = 4
    const tens = R(2, 9) * 10; const ones = R(1, 9);
    return oneOf(() => add(tens, ones), () => add(tens, ones), () => add(ones, tens),
      () => sub(tens + ones, ones), () => sub(tens + ones, tens));
  },
  add100: () => { const ones = R(1, 8); return add(R(2, 9) * 10 + ones, R(1, 9 - ones)); }, // 23 + 4
  sub100: () => { const ones = R(2, 9); return sub(R(2, 9) * 10 + ones, R(1, ones)); }, // 27 − 4
  tens100: () => { // 34 + 20, 56 − 30
    const ones = R(1, 9);
    if (chance(0.5)) { const t = R(1, 8); return add(t * 10 + ones, R(1, 9 - t) * 10); }
    const t = R(2, 9); return sub(t * 10 + ones, R(1, t - 1) * 10);
  },
  mix100: () => oneOf(G.tens, G.tensones, G.add100, G.sub100, G.tens100),
};

// `about` says in words what the sums of a world have in common. It sits under
// the world's name on the map. A bare range such as "0–10" beside an example
// such as "9 − 4" read like two sums.
export const WORLDS = [
  { id: 'w10', icon: '🌸', about: { en: 'Numbers 0–10', fi: 'Luvut 0–10' }, title: { en: 'Flower Meadow', fi: 'Kukkaniitty' } },
  { id: 'w20', icon: '☁️', about: { en: 'Numbers 10–20', fi: 'Luvut 10–20' }, title: { en: 'Cloud Hills', fi: 'Pilvikukkulat' } },
  { id: 'bridge', icon: '🌈', about: { en: 'Crossing ten', fi: 'Kymmenylitys' }, title: { en: 'Rainbow Bridge', fi: 'Sateenkaarisilta' } },
  { id: 'w100', icon: '🏰', about: { en: 'Numbers 20–100', fi: 'Luvut 20–100' }, title: { en: 'Castle of Big Numbers', fi: 'Suurten lukujen linna' } },
];

// input:   'choice' = tap one of a few answers (new ideas), 'pad' = type the number (practice)
// choices: how many answers to offer in choice mode
// visual:  The picture is never on screen by default: thinking comes first. It opens from
//          the lightbulb, or by itself after two misses.
//          'intro' = this level teaches a new idea, so the very first question of a
//                    level not finished yet shows the picture as an example
//          'hint'  = no example
// example: one sum of the level, shown under it on the map so no reading is needed.
//          It is written as a question ("9 − 4 = ?") so it cannot be taken for a range.
export const LEVELS = [
  { id: 'add10', world: 'w10', example: '6 + 2 = ?', gen: G.add10, input: 'choice', choices: 3, visual: 'hint',
    title: { en: 'Adding up to 10', fi: 'Yhteenlasku 0–10' } },
  { id: 'sub10', world: 'w10', example: '9 − 4 = ?', gen: G.sub10, input: 'choice', choices: 3, visual: 'hint',
    title: { en: 'Taking away within 10', fi: 'Vähennyslasku 0–10' } },
  { id: 'mix10', world: 'w10', example: '7 − 3 = ?', gen: G.mix10, input: 'pad', choices: 4, visual: 'hint',
    title: { en: 'Plus and minus within 10', fi: 'Plus ja miinus 0–10' } },
  { id: 'bonds10', world: 'w10', example: '6 + ? = 10', gen: G.bonds10, input: 'choice', choices: 4, visual: 'intro',
    title: { en: 'Friends of 10', fi: 'Kymppiparit' } },
  { id: 'missing10', world: 'w10', example: '3 + ? = 8', gen: G.missing10, input: 'choice', choices: 4, visual: 'hint',
    title: { en: 'Missing numbers within 10', fi: 'Puuttuva luku 0–10' } },

  { id: 'doubles', world: 'w20', example: '6 + 6 = ?', gen: G.doubles, input: 'choice', choices: 4, visual: 'intro',
    title: { en: 'Doubles', fi: 'Tuplat' } },
  { id: 'tenplus', world: 'w20', example: '10 + 4 = ?', gen: G.tenplus, input: 'choice', choices: 4, visual: 'intro',
    title: { en: 'Ten and some more', fi: 'Kymmenen ja lisää' } },
  { id: 'add20', world: 'w20', example: '12 + 5 = ?', gen: G.add20, input: 'choice', choices: 4, visual: 'intro',
    title: { en: 'Adding within 20', fi: 'Yhteenlasku 10–20' } },
  { id: 'sub20', world: 'w20', example: '17 − 4 = ?', gen: G.sub20, input: 'choice', choices: 4, visual: 'intro',
    title: { en: 'Taking away within 20', fi: 'Vähennyslasku 10–20' } },
  { id: 'mix20a', world: 'w20', example: '15 + 3 = ?', gen: G.mix20a, input: 'pad', choices: 4, visual: 'hint',
    title: { en: 'Plus and minus within 20', fi: 'Plus ja miinus 10–20' } },

  { id: 'make10', world: 'bridge', example: '9 + 4 = ?', gen: G.make10, input: 'choice', choices: 4, visual: 'intro',
    title: { en: 'Over ten with 9 and 8', fi: 'Kympin yli luvuilla 9 ja 8' } },
  { id: 'addcross', world: 'bridge', example: '7 + 6 = ?', gen: G.addcross, input: 'choice', choices: 4, visual: 'hint',
    title: { en: 'Adding over ten', fi: 'Yhteenlasku kympin yli' } },
  { id: 'subcross', world: 'bridge', example: '13 − 5 = ?', gen: G.subcross, input: 'choice', choices: 4, visual: 'intro',
    title: { en: 'Taking away over ten', fi: 'Vähennyslasku kympin yli' } },
  { id: 'mix20', world: 'bridge', example: '8 + 7 = ?', gen: G.mix20, input: 'pad', choices: 4, visual: 'hint',
    title: { en: 'Everything within 20', fi: 'Kaikki laskut 0–20' } },
  { id: 'missing20', world: 'bridge', example: '8 + ? = 14', gen: G.missing20, input: 'choice', choices: 4, visual: 'hint',
    title: { en: 'Missing numbers within 20', fi: 'Puuttuva luku 0–20' } },

  { id: 'tens', world: 'w100', example: '20 + 30 = ?', gen: G.tens, input: 'choice', choices: 4, visual: 'intro',
    title: { en: 'Whole tens', fi: 'Täydet kympit' } },
  { id: 'tensones', world: 'w100', example: '30 + 4 = ?', gen: G.tensones, input: 'choice', choices: 4, visual: 'intro',
    title: { en: 'Tens and ones', fi: 'Kympit ja ykköset' } },
  { id: 'add100', world: 'w100', example: '23 + 4 = ?', gen: G.add100, input: 'choice', choices: 4, visual: 'hint',
    title: { en: 'Adding ones to big numbers', fi: 'Ykkösten lisääminen' } },
  { id: 'sub100', world: 'w100', example: '27 − 4 = ?', gen: G.sub100, input: 'choice', choices: 4, visual: 'hint',
    title: { en: 'Taking ones from big numbers', fi: 'Ykkösten vähentäminen' } },
  { id: 'tens100', world: 'w100', example: '34 + 20 = ?', gen: G.tens100, input: 'choice', choices: 4, visual: 'hint',
    title: { en: 'Adding and taking tens', fi: 'Kymppien lisääminen ja vähentäminen' } },
  { id: 'mix100', world: 'w100', example: '45 + 3 = ?', gen: G.mix100, input: 'pad', choices: 4, visual: 'hint',
    title: { en: 'Everything within 100', fi: 'Kaikki laskut 0–100' } },
];
// Inverse pairs use the same picture. Start with small, countable sets.
function groupedLevel(op, maxGroups, maxSize, example, fi, en) {
  const multiply = op === '*';
  const world = multiply ? 'groups' : 'share';
  return {
    id: world + maxGroups, world, example: example + ' = ?', title: {fi,en},
    input: 'choice', choices: maxGroups < 5 ? 3 : 4, visual: 'intro',
    gen() {
      const groups = R(2,maxGroups), size = R(1,maxSize);
      return multiply ? {a:groups, b:size, op, c:groups*size, blank:'r'}
        : {a:groups*size, b:groups, op, c:size, blank:'r'};
    },
  };
}

WORLDS.push(
  {id:'groups', icon:'🍒', about:{fi:'2–5 ryhmää',en:'2 to 5 groups'}, title:{fi:'Yhtä suuret ryhmät',en:'Equal groups'}},
  {id:'share', icon:'🍊', about:{fi:'Jaetaan 2–5 osaan',en:'Into 2 to 5 shares'}, title:{fi:'Jaetaan tasan',en:'Fair shares'}},
);
LEVELS.push(
  groupedLevel('*',3,5,'2 × 3','Kaksi tai kolme ryhmää','Two or three groups'),
  groupedLevel('*',4,6,'4 × 3','Neljään ryhmään asti','Up to four groups'),
  groupedLevel('*',5,8,'5 × 6','Viiteen ryhmään asti','Up to five groups'),
  groupedLevel('/',3,5,'6 ÷ 2','Jaa kahdelle tai kolmelle','Share between two or three'),
  groupedLevel('/',4,6,'12 ÷ 4','Jaa enintään neljälle','Share with up to four'),
  groupedLevel('/',5,8,'30 ÷ 5','Jaa enintään viidelle','Share with up to five'),
  // Appending preserves every existing sticker slot. Path order puts it first.
  {id:'nests',world:'groups',example:'🪺 × 🥚 = ?',title:{fi:'Pesät ja munat',en:'Nests and eggs'},
    input:'choice',choices:3,visual:'match',
    gen:()=>{const a=R(2,4), b=R(1,4); return {a,b,c:a*b,op:'*',blank:'g'};}},

);

// Keep the original order and IDs for saved stars, stickers and reports.
export const categories = [
  { id:'add', sign:'+', ops:['+'], title:{fi:'Plus',en:'Addition'},
    levels:['add10','bonds10','doubles','add20','make10','addcross','add100'] },
  { id:'sub', sign:'−', ops:['-'], title:{fi:'Miinus',en:'Subtraction'},
    levels:['sub10','sub20','subcross','sub100'] },
  { id:'mul', sign:'×', ops:['*'], title:{fi:'Kertolasku',en:'Multiplication'},
    levels:['nests','groups3','groups4','groups5'] },
  { id:'div', sign:'÷', ops:['/'], title:{fi:'Jakolasku',en:'Division'},
    levels:['share3','share4','share5'] },
  { id:'mixed', sign:'±', ops:['+','-'], title:{fi:'Plus ja miinus',en:'Mixed addition and subtraction'},
    levels:['mix10','missing10','tenplus','mix20a','mix20','missing20','tens','tensones','tens100','mix100'] },
];
