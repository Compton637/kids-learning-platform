# Tähtipolku (Star Trail)

A small browser learning platform for children of about six. The first subject is
arithmetic. Start with addition or subtraction within ten. Multiplication and
division begin with equal groups and fair shares. The game also includes mixed
addition and subtraction. More subjects can be plugged in later.

**Play it:** https://compton637.github.io/kids-learning-platform/

- Works with touch (iPad), mouse and keyboard.
- Finnish by default, English available in the parent corner.
- Each new round brings a different character and landscape.
- The 21 original level IDs retain their progress. Six new levels cover multiplication and division.
- No accounts, no tracking, no server. Progress is saved in the browser only.
- No build step and no dependencies: plain HTML, CSS and JavaScript modules.

## How it plays

| Screen | What happens |
| --- | --- |
| Home | Choose a maths path, mini-game or collection. Toggle sound here. |
| Map | Each path starts open. Complete a level to unlock the next one on that path. |
| Play | Clear obstacles with correct answers. Use the bulb for a picture. |
| Mini-games | Choose the arithmetic for the stops, then pick a rescue flight or a memory game. |
| Result | One to three stars, and a new sticker the first time a level is finished. |
| Trick book | Watch discovered tricks, surprises and adventures again. |
| Sticker book | One sticker per level, a golden frame for three stars. The cast shares one collection. |
| Parent corner | The gear on the home screen, behind a multiplication question. Progress report, settings, backup. |

Maths questions are untimed. A wrong answer only means "try again",
the picture appears by itself after two misses, the answer is shown after three, and
finishing a round always earns at least one star.

It also rewards thinking over counting. A question usually starts without a picture. Route stars
count only the answers that were right the first time without opening the picture,
and assisted facts are saved for review on the relevant paths. In the picture of a
sum, the first number is one solid block with its numeral on it, so the total cannot
be found by counting every counter: the child has to count on from the first number
or see how the counters fill the ten.

The answer buttons stay in numerical order, but the correct number can occupy
different positions.  The bulb
draws attention after a miss. For a calculation such as 8 + 5, its picture
shows the two jumps (+2 to reach 10, then +3). The last number stays blank
until the child solves it. Subtraction follows the same idea in reverse.

Keyboard: type the number and press Enter. Backspace deletes, Escape goes back.

### Adventures and the trick book

A fox swings across a jungle river, a unicorn bounds over rainbows, a robot
uses a jetpack, a princess rides a flying carpet and a penguin slides on ice.
Replays rotate the cast too. A level takes 5, 8 or 10 correct answers.
Wrong answers keep the character in place. Regular paths have no mini-games.

The last correct answer saves the level immediately. Only completed levels
earn stars. Leaving early keeps fact history but starts the route over next time.
Parents can turn off travel motion. The game also respects reduced motion.

The 72 original clips remain available in the optional **Temppukirja / Trick
book**. They never interrupt play. Parents can preview the collection without
affecting the save. All artwork runs locally in the browser.

### Minipelit / Mini-games

Choose an operation and an unlocked level for the two maths stops. All four
games are open from the start. Best stars are saved separately from the maps.

- **Pilvipartio / Cloud patrol** has storm clouds with alternating openings.
- **Kidekanjoni / Crystal canyon** has a winding tunnel.
- **Revontuliretki / Polar rescue** combines storms with a narrower ice tunnel.
- **Muistipeli / Matching pairs** has five shuffled pairs. Turn over two cards
  at a time with a tap, click or Tab and Enter. Solve a sum after pairs two
  and four. Nine or fewer turns earn three stars, up to 13 earn two.

Drag anywhere in the sky or hold the up and down arrow keys. Fly through
animal bubbles and steer around hazards. A bump rewinds a short distance
and keeps rescued animals. Two bumps in a leg slow the plane and show a
dotted guide. Select **Hidas lento / Slower flight** to get help from the start.
Use the pause button to take a break.

Each flight has three legs. Rescue at least one animal per leg. When fuel runs
out the plane lands. Solve a maths problem to refill before taking off again.
The last landing saves one star for finishing, two for rescuing at least six
animals or three for all nine. A wrong answer costs no rescues or stars.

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
node tests/rewards.test.mjs
node tests/adventures.test.mjs
node tests/games.test.mjs
```

These check the arithmetic, number ranges, answer choices, reward rotation,
path unlocks, fixed route lengths, backups, scene rendering, steering, collisions, rescues and landing. No dependencies.

## Project layout

```
index.html                 one page; every screen renders into #app
css/                       layout, theme variables and reward player styles
js/main.js                 entry point: registers screens, starts the app
js/core/                   the engine, knows nothing about arithmetic
  app.js                   screen manager, browser Back handling
  session.js               one round, retries and stars
  storage.js               saved progress (localStorage), export and import
  progress.js              unlocks, stickers, tricky facts, review rounds
  themes.js                themes as data
  i18n.js                  Finnish and English strings
  audio.js                 synthesised sound effects, optional read-aloud
  dom.js, random.js        small helpers
js/screens/                screens and shared question controls
js/games/                  flight simulation, artwork, controls and memory game
js/adventure/              cast, terrain and obstacle motion
js/rewards/                scenery, characters, animation timelines and player
js/modules/                the subjects
  index.js                 the list of subjects
  arithmetic/              levels.js (curriculum), questions.js, visuals.js, index.js
tests/arithmetic.test.mjs  checks every level
docs/ARCHITECTURE.md       contracts, data format, curriculum reasoning, ideas
```

## Extending it

**Add a level to arithmetic.** In `js/modules/arithmetic/levels.js`, add a generator
to `G` and an entry to `LEVELS`. Append its ID to the appropriate path in `categories`.
Add its number limit to `tests/arithmetic.test.mjs`.

**Add a subject.** Create `js/modules/<name>/index.js` exporting a module object with
the same shape as `js/modules/arithmetic/index.js`, then add it to the array in
`js/modules/index.js`. Home, map, play, stickers and the parent report pick it up
with no other change. The contract is in `docs/ARCHITECTURE.md`.

**Add a traveller.** Add a character and action sequence to `js/adventure/cast.js`
and a palette and scenery to `js/adventure/route.js`. Keep lesson IDs independent
of the cast.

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
