# Architecture

## Goals and constraints

- A child of about six plays alone on an iPad. A parent checks on a laptop.
- Learning should feel like a game and never like a test.
- New subjects must plug in without touching the engine.
- Personal use: a static site, no server, no accounts, no dependencies, no build step.
- The code should be easy to read for people and for AI assistants reviewing it.

## How the pieces fit

```
main.js
  loads saved state, applies language and theme, registers screens

core/app.js            go('map', { moduleId })  ->  calls the screen function
screens/*.js           build DOM for one screen, return a cleanup function
core/session.js        runs one round of questions (subject-agnostic)
core/progress.js       reads saved progress: unlocks, stickers, tricky facts
core/storage.js        the only file that touches localStorage
modules/<subject>/     supplies levels and questions; knows nothing about screens
```

Screens are plain functions `(root, params) => cleanup`. There is no framework and
no virtual DOM; `core/dom.js` has one helper, `h(tag, props, ...children)`.

Screen flow: `home -> map -> play -> result -> (next level | map)`, plus `stickers`
and `parent`. The browser Back button means "up one level" (see `core/app.js`).

## Module contract

A subject is one object, registered in `js/modules/index.js`:

```js
{
  id: 'arithmetic',                    // key under which progress is saved; never rename
  icon: '🔢',
  title: { en: 'Maths', fi: 'Matikka' },
  worlds: [{ id, icon, range, title: { en, fi } }],   // groups of levels on the map
  levels: [{
    id,                                // key for saved progress; never rename
    world,                             // id of a world
    example: '6 + 2',                  // shown under the level on the map
    title: { en, fi },                 // for the parent report
    generate(),                        // returns one random Question
  }],

  // Optional:
  renderVisual(question),              // returns a DOM node picturing the question
  speech(question, lang),              // sentence for the read-aloud button
  questionFromKey(key),                // rebuilds a Question; enables "tricky ones" rounds
  formatFact(key),                     // readable form of a key for the parent report
}
```

## Question contract

This is all the play screen needs, and it is not specific to arithmetic:

```js
{
  key: '8+5|r',            // stable id of the fact, used for statistics
  answer: 13,              // compared as a string, so text answers work too
  tokens: [                // what to draw; exactly one token is the blank
    { text: '8', cls: 'a' }, { text: '+', cls: 'op' }, { text: '5', cls: 'b' },
    { text: '=', cls: 'op' }, { blank: true },
  ],
  input: 'choice',         // 'choice' = tap an answer, 'pad' = type digits
  choices: [11, 12, 13, 14],   // values, or { value, label } objects for non-numbers
  maxLength: 3,            // most digits the pad accepts
  visual: 'always',        // 'always' = picture on screen, 'hint' = behind the lightbulb
  data: { ... },           // anything the module wants back in renderVisual and speech
}
```

A reading subject could, for example, use tokens `[{ text: '🐱' }, { blank: true }]`
with choices `[{ value: 'kissa', label: 'kissa' }, ...]`. A subject that needs a
different kind of interaction (dragging, tracing) would need a new input type in
`screens/play.js`.

## Round rules (`core/session.js`)

- A round is 8 questions (5, 8 or 10 in settings), without duplicates where possible.
- A wrong answer is never punished: the choice fades and the child tries again.
- After 2 misses the picture is shown. After 3 the answer is shown to copy.
- A question that needed more than one try returns once, three questions later
  (at most 3 such repeats per round).
- Stars count first-try answers among the original questions:
  85 % or more gives 3, 60 % or more gives 2, anything else gives 1.
- Finishing a level unlocks the next one, whatever the stars.
- A fact becomes "tricky" when it needs more than one try, and stops being tricky
  after two first-try answers in a row. Three or more tricky facts make a
  "tricky ones" button appear on the map; that round mixes them with questions
  from the last levels played.

## Saved data (`core/storage.js`)

One JSON object in `localStorage` under `starTrail.v1`:

```js
{
  version: 1,
  settings: { lang, theme, sound, speech, childName, unlockAll, answerMode, roundLength },
  progress: {
    arithmetic: {
      levels: { add10: { stars: 3, plays: 2, bestFirstTry: 0.875, lastPlayed: 1765600000000 } },
      facts:  { '8+5|r': { r: 2, w: 1, s: 2, t: 1765600000000 } },
      // r = right on first try, w = needed more tries, s = current first-try streak, t = last seen
    },
  },
}
```

If `localStorage` is unavailable the game runs without saving. The parent corner
can export this object as text and import it on another device. Level ids and
module ids are the keys, so renaming one loses its progress; adding levels is safe.

## The arithmetic curriculum (`modules/arithmetic/levels.js`)

The starting point is a child who can do easy sums within 10. The order follows
how early arithmetic is usually taught: secure the facts within 10, learn the
number bonds of ten, meet the teen numbers as "ten and some more", then use the
bonds to cross ten, then extend the same ideas to tens and ones.

| # | Level id | Example | New idea | Input | Picture |
| --- | --- | --- | --- | --- | --- |
| 1 | add10 | 6 + 2 | warm-up, sums to 10 | choices | always |
| 2 | sub10 | 9 − 4 | taking away within 10 | choices | always |
| 3 | mix10 | 7 − 3 | both, from memory | number pad | hint |
| 4 | bonds10 | 6 + ? = 10 | pairs that make ten | choices | always |
| 5 | missing10 | 3 + ? = 8 | the unknown can be anywhere | choices | hint |
| 6 | doubles | 6 + 6 | doubles up to 10 + 10 | choices | always |
| 7 | tenplus | 10 + 4 | teen numbers are ten and ones | choices | always |
| 8 | add20 | 12 + 5 | adding ones to a teen number | choices | always |
| 9 | sub20 | 17 − 4 | taking ones from a teen number | choices | always |
| 10 | mix20a | 15 + 3 | practice of 7 to 9 | number pad | hint |
| 11 | make10 | 9 + 4 | fill the ten first (with 9 and 8) | choices | always |
| 12 | addcross | 7 + 6 | any sum that crosses ten | choices | hint |
| 13 | subcross | 13 − 5 | taking away across ten | choices | always |
| 14 | mix20 | 8 + 7 | everything within 20 | number pad | hint |
| 15 | missing20 | 8 + ? = 14 | missing numbers within 20 | choices | hint |
| 16 | tens | 20 + 30 | whole tens behave like ones | choices | always |
| 17 | tensones | 30 + 4 | place value | choices | always |
| 18 | add100 | 23 + 4 | ones onto a two-digit number | choices | hint |
| 19 | sub100 | 27 − 4 | ones off a two-digit number | choices | hint |
| 20 | tens100 | 34 + 20 | tens on and off a two-digit number | choices | hint |
| 21 | mix100 | 45 + 3 | everything so far | number pad | hint |

Patterns behind the table:

- **New idea: choices plus a picture. Practice: number pad plus a hint.** Choosing
  is easier than recalling, so new ideas start with choices and visible counters.
  The mixed levels ask for recall.
- **Pictures.** Up to 20 the picture is a ten-frame, which makes "how many more to
  ten" visible; this is what makes 8 + 5 become 10 + 3. Above 20 the picture is
  base-ten blocks. The first number, the second number and the things taken away
  have the same colours in the equation and in the picture.
- **Wrong choices** are the mistakes children make: off by one, the wrong sign, a
  number copied from the question, and for two-digit numbers a slip in the tens.
  Choices are shown in ascending order.
- Levels 16 to 21 avoid regrouping (27 + 5, 32 − 7). That is the natural next world.

## Design decisions for a six-year-old

- Almost no reading is needed: numbers, icons and a few short words.
- Large touch targets, no drag gestures, no double taps, no timers.
- Sound effects are short and soft; the "wrong" sound is not a buzzer.
- Rewards are for finishing and for improving, not for speed.
- The read-aloud button is off by default. It uses the device's text-to-speech
  voice, which can sound robotic; there are no recorded voices yet.
- The parent corner is behind a multiplication question.

## Known limits and ideas

- Progress lives in one browser. There is no sync between devices, only export/import.
- No offline support yet (a service worker would add it).
- Not tested on old browsers; it needs a browser from about 2022 or later.
- Ideas: regrouping within 100, a number-line picture, multiplication as repeated
  addition, telling the time, a reading subject, recorded Finnish voice clips,
  a daily "three rounds" goal, more sticker rewards, more themes.
