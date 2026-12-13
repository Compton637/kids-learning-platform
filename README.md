# Tähtipolku (Star Trail)

A small browser learning platform for children of about six. The first subject is
arithmetic: adding and taking away, starting within 10 and growing gently to 100.
It is a game with a map, stars, stickers and a friendly mascot, and it is built so
that more subjects can be plugged in later.

**Play it:** https://compton637.github.io/kids-learning-platform/

- Works with touch (iPad), mouse and keyboard.
- Finnish by default, English available in the parent corner.
- Three themes: unicorns, ocean, space.
- No accounts, no tracking, no server. Progress is saved in the browser only.
- No build step and no dependencies: plain HTML, CSS and JavaScript modules.

## How it plays

| Screen | What happens |
| --- | --- |
| Home | Tap the subject card to play. Pick a theme, open the sticker book, switch sound. |
| Map | A trail of 21 levels in four worlds. A level opens when the one before it is finished. |
| Play | Eight questions, shown as numbers only. Tap an answer or type the number. A lightbulb opens a picture (ten-frames, base-ten blocks) when help is needed. |
| Result | One to three stars, and a new sticker the first time a level is finished. |
| Sticker book | One sticker per level, a golden frame for three stars. Each theme has its own set. |
| Parent corner | The gear on the home screen, behind a multiplication question. Progress report, settings, backup. |

It is deliberately gentle: there is no timer, a wrong answer only means "try again",
the picture appears by itself after two misses, the answer is shown after three, and
finishing a round always earns at least one star.

It also rewards thinking over counting. A question starts without a picture. Stars
count only the answers that were right the first time without opening the picture,
and a question answered with help comes back later in the round. In the picture of a
sum, the first number is one solid block with its numeral on it, so the total cannot
be found by counting every counter: the child has to count on from the first number
or see how the counters fill the ten.

Keyboard: type the number and press Enter. Backspace deletes, Escape goes back.

### On an iPad

Open the link in Safari, tap Share, then "Add to Home Screen". It then opens full
screen like an app. Progress is stored on that iPad; use Export and Import in the
parent corner to move it to another device.

## Run it locally

JavaScript modules need a web server, so opening `index.html` from the file system
does not work. Any static server will do:

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

## Tests

```sh
node tests/arithmetic.test.mjs
```

This generates thousands of questions per level and checks the arithmetic, the
number ranges each level promises, and the answer choices. No dependencies.

## Project layout

```
index.html                 one page; every screen renders into #app
css/styles.css             all styles; colours come from theme variables
js/main.js                 entry point: registers screens, starts the app
js/core/                   the engine, knows nothing about arithmetic
  app.js                   screen manager, browser Back handling
  session.js               one round: retries, repeats, stars
  storage.js               saved progress (localStorage), export and import
  progress.js              unlocks, stickers, tricky facts, review rounds
  themes.js                themes as data
  i18n.js                  Finnish and English strings
  audio.js                 synthesised sound effects, optional read-aloud
  dom.js, random.js        small helpers
js/screens/                home, map, play, result, stickers, parent
js/modules/                the subjects
  index.js                 the list of subjects
  arithmetic/              levels.js (curriculum), questions.js, visuals.js, index.js
tests/arithmetic.test.mjs  checks every level
docs/ARCHITECTURE.md       contracts, data format, curriculum reasoning, ideas
```

## Extending it

**Add a level to arithmetic.** In `js/modules/arithmetic/levels.js`, add a generator
to `G` and an entry to `LEVELS`. Its position in `LEVELS` is its position on the map.
Add its number limit to `tests/arithmetic.test.mjs`.

**Add a subject.** Create `js/modules/<name>/index.js` exporting a module object with
the same shape as `js/modules/arithmetic/index.js`, then add it to the array in
`js/modules/index.js`. Home, map, play, stickers and the parent report pick it up
with no other change. The contract is in `docs/ARCHITECTURE.md`.

**Add a theme.** Add an object to `THEMES` in `js/core/themes.js`.

**Add a language.** Add a block to `STRINGS` and an entry to `LANGS` in
`js/core/i18n.js`, and add that language to the `{ en, fi }` title objects in themes
and modules.

## For AI reviewers

This repository is meant to be read by AI assistants so they can suggest improvements.
Start with `docs/ARCHITECTURE.md`, then `js/modules/arithmetic/levels.js` (the
curriculum) and `js/screens/play.js` (the main interaction). Useful things to review:

- Is the level progression right for a six-year-old who starts out knowing sums within 10?
- Are the wrong answer choices in `questions.js` the mistakes children really make?
- Is the feedback gentle and motivating enough? What would make a child want to come back?
- What should the next subject be, and does the module contract support it?

Please keep to the constraints: no build step, no dependencies, no network calls,
child-first interaction (large targets, almost no reading), and nothing personal in
the repository.
