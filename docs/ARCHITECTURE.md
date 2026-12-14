# Architecture

See [HANDOFF.md](../HANDOFF.md) for the latest changes and rationale and [CLAUDE.md](../CLAUDE.md) for tuning and playtest steps.

## Goals and constraints

- A child of about six plays alone on an iPad. A parent checks on a laptop.
- Learning should feel like a game and never like a test.
- New subjects must plug in without touching the engine.
- Personal use: a static site, no server, no accounts, no dependencies, no build step.
- The code should be easy to read for people and for AI assistants reviewing it.

## How the pieces fit

```
main.js
  loads saved state, applies language, registers screens

core/app.js            go('map', { moduleId })  ->  calls the screen function
screens/*.js           build DOM for one screen, return a cleanup function
core/config.js         development access, bonus interval and difficulty presets
core/session.js        runs one round of questions (subject-agnostic)
core/progress.js       reads saved progress: unlocks, stickers, tricky facts
core/storage.js        the only file that touches localStorage
modules/<subject>/     supplies levels and questions; knows nothing about screens
```

Screens are plain functions `(root, params) => cleanup`. There is no framework and
no virtual DOM; `core/dom.js` has one helper, `h(tag, props, ...children)`.

The main path runs from home to map, play and result. The result can lead
to the next level, the map or an earned bonus. Direct play goes from home
through games to arcade. Other screens include stickers, tricks, parent and the parent-only adventure preview. The browser Back button means "up one level" (see `core/app.js`).

## Module contract

Register each subject in `js/modules/index.js`. The [handoff](../HANDOFF.md#development-beyond-the-artwork) identifies arithmetic assumptions to address when adding another subject. A subject has this shape.

```js
{
  id: 'arithmetic',                    // key under which progress is saved; never rename
  icon: '🔢',
  title: { en: 'Maths', fi: 'Matikka' },
  worlds: [{ id, icon, about: { en, fi }, title: { en, fi } }],   // groups of levels on the map; `about` says what they share
  levels: [{
    id,                                // key for saved progress; never rename
    world,                             // id of a world
    example: '6 + 2 = ?',              // one sum of the level, shown under it on the map
    title: { en, fi },                 // for the parent report
    generate(),                        // returns one random Question
  }],

  // Optional:
  categories: [{ id, sign, title, levels, ops }], // ordered level IDs and operations for each path
  matchesCategory(key, category),      // filter saved facts for path reviews
  prepareRound(questions),             // optional warm-up, must preserve length
  matchPrompt(question),               // DOM for a picture instead of a token row
  matchExample(),                      // worked example for picture matching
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
  visual: 'intro',         // 'intro' = show the picture once as a worked example on a new level;
                           // 'hint' = never by itself. Either way the crystal ball opens it.
  data: { ... },           // anything the module wants back in renderVisual and speech
}
```

A nest match uses `match: true`, `tokens: []`, `input: 'choice'` and a string
answer such as `'2 × 3'`. The key `2*3|g` records this separately from computing
the product (`2*3|r`). Only 2–4 nests with 1–4 eggs each are valid. Each wrong
choice changes one count by one. The two counts appear with the crystal ball or on
success. The initial picture is the question and earns normal first-try
credit. Arrow keys move among enabled choices and Enter submits one.
The number pad override applies only to numeric questions.

A reading subject could, for example, use tokens `[{ text: '🐱' }, { blank: true }]`
with choices `[{ value: 'kissa', label: 'kissa' }, ...]`. A subject that needs a
different kind of interaction (dragging, tracing) would need a new input type in
`screens/question.js`.

## Round rules (`core/session.js`)

- A round is 8 questions (5, 8 or 10 in settings), without duplicates where possible.
- Calculations usually show numbers first. The crystal ball calls attention to itself
  after a miss or 12 seconds. Two misses open the hint and three show the
  answer to copy. On a first visit an `intro` question in slot one opens
  its visual automatically. This teaching prompt carries no hint penalty.
- A route starting with picture matching before `nests` is complete opens a
  separate 2 × 3 demonstration. It consumes no question and records no fact.
  Mini-game stops skip the demonstration. See [the curriculum](#multiplication-and-review).
- A wrong answer is never punished: the choice fades and the child tries again.
- An answer is "unaided" when it is right first time without asking for help.
- Each correct answer clears exactly one maths obstacle. Assisted facts are saved for review.
- Stars count unaided answers among the original questions:
  85 % or more gives 3, 60 % or more gives 2, anything else gives 1.
  So counting counters gets a child through a level, but three stars need thinking.
- In release mode, finishing a level unlocks the next one regardless of stars.
- A fact becomes "tricky" when it was not unaided, and stops being tricky after two
  unaided answers in a row. Three or more tricky facts make a "tricky ones" button
  appear on that path. Reviews include only operations from the selected path.

## Saved data (`core/storage.js`)

One JSON object in `localStorage` under `starTrail.v1`:

```js
{
  version: 1,
  campaign: { clears: 3, pending: { number: 1, category: 'add', levelId: 'add10' } },
  wallet: { gems: 96, plane: 'berry' }, // gems only grow, `plane` is the chosen skin
  settings: { lang, gameDifficulty, journey, celebrations, sound, speech, childName, missingNumbers, unlockAll, answerMode, roundLength },
  rewards: ['bow', 'catch'], // shared scene IDs, most recent last
  progress: {
    arcade: { levels: { meadow: { stars: 3, plays: 2, best: 31 } }, facts: {} }, // best = most gems in one game
    arithmetic: {
      levels: { add10: { stars: 3, plays: 2, bestUnaided: 0.875, lastPlayed: 1765600000000 } },
      facts:  { '8+5|r': { r: 2, w: 1, s: 2, t: 1765600000000 } },
      // r = unaided answers, w = needed more tries or the picture, s = current unaided streak, t = last seen
    },
  },
}
```

If `localStorage` is unavailable the game runs without saving. The parent corner
can export this object as text and import it on another device. Level ids and
module ids are the keys, so renaming one loses its progress; adding levels is safe.

## Adventures and progress

`course()` projects a module into an ordered path. Its stable module ID and
level IDs still address the same save. `DEVELOPMENT_OPEN_LEVELS` currently opens
all maps and the level picker without changing any saved record. Setting it to
`false` restores the first level, previously completed levels and their immediate
successors on each path. The parent override can still open all levels.
Paths are optional for other modules. The original flat list determines the
parent report and sticker slots, while path order controls the map and Next.

The saved journey counter rotates the suggested traveller on entering play.
The map can override the suggestion for that level. A practice flight on
the map has no access to the reward or completion handlers.
`adventure/cast.js` lists the crossings for each traveller. `plan` offsets
the first crossing by the level's path index. A deterministic shuffle seeded by
the journey deals the other crossings without replacement in each set. The 960 × 348 scene combines the
background layers in `vistas.js`, robot machinery in `engineering.js` and
rides, braid and steps in `fables.js`. Adjacent obstacles use fixed poses.
The active crossing plays for 2.42–3.25 s. `stage.play` calls the optional
frame callback with normalised time. `crossingSound` consumes cues once,
skipping late ones. Stopping the scene cancels future cues.

`screens/adventurePreview.js` selects from the same five routes and 24
character/action combinations. It calls neither `depart` nor the round
and save handlers. Reduced motion uses a still at 49% in preview and the
landing pose in play. The parent celebrations switch controls travel in
rounds independently of the preview.

The midpoint landing in an animated, non-review round invokes
`adventure/comet.js`. A modal canvas owns pointer and arrow input until the
flight ends or is skipped. It projects each ring from the horizon to its
target on the steering plane. A critically damped spring moves the star
and elapsed time drives both projection and collision. The clock stops
while hidden. Unmounting cancels animation without calling the completion
handler. The number of rings caught is kept in memory and passed once to
`recordRound` at level completion. It changes only the gem award.

`adventure/paint.js` installs SVG symbols from six local PNG sheets once at
startup. SVG scenes reference these by ID and the flight canvas uses the
same source rectangles. The cast uses foot anchors and changes pose by
distance travelled. Nests and eggs are separate art so every displayed
count is determined by the question. The sticker catalogue retains its
original keys and indices. The existing trick films use their own jointed
SVG puppets.

The title and panoramic paintings in `art/` sit behind the interface.
`css/starlight.css` positions one of three bands from each landscape
using `data-place`. The two atlases have different band heights. Check
the crop at both edges if replacing either image. Keep painted surfaces
behind the SVG so their coordinates never affect collisions or controls.
The flight and rocket views, their covers and the trick book set the same
attribute. `adventure/vistas.js` moves foreground layers with the camera.
Weather uses CSS only when the system permits motion. Disabling travel
in the parent settings also stops the weather during a round.

Loading or importing an old save discards the obsolete theme preference.
`adventure/route.js` plans one crossing per question. There is no mini-game
state in a regular route.
A route saves on the last correct answer before the landing finishes.
The optional trick book renders all three variations of each discovered
scene. Nothing plays automatically from the book.

## Campaign bonuses and direct mini-games

The final correct answer calls `recordRound` with the category. This saves the
level and increments `campaign.clears` atomically. Every `LEVELS_PER_BONUS`
completions, it stores the most recent invitation with its ordinal, category and
level ID. A reload keeps the invitation. Completing that bonus clears it. An
unrelated direct game leaves it alone. The invitation starts the same arcade
screen as direct play. `screens/bonus.js` validates the saved location, selects
from `games/catalog.js` and sends Back to the correct map. Review practice
does not call this save path. Legacy saves start at zero campaign clears.

The home and mini-game menus share one saved difficulty. This setting changes
the game controls and challenge while leaving the question generator untouched.

The games screen offers every game plus an operation
and an unlocked level. Each game asks for two short pauses. The arcade screen
uses `screens/question.js` and `createRound` to handle the same inputs, hints
and fact records as a regular route. Only a correct answer resumes play.
The game saves its own stars under `progress.arcade.levels` at completion.
These stars cannot unlock maths levels or advance the adventure cast.

- `games/flight.js` owns the flight state. `makeLeg(course, index, challenge,
  seed)` builds a leg from a seeded generator, so one seed is always the same
  sky. Each of the seven bends gets a lane (high, middle or low) and a feature:
  an island, a storm front, a breathing cloud, a gate between two fronts, or
  in tunnels a squeeze or a cavern around a floating obstacle. One centre line,
  `guideY`, places the walls, the islands and the safe side of every obstacle,
  and it is clear at all times on every difficulty. The bends that block a
  straight line always include a high and a low one. Gems, one big gem and one
  power-up are placed on and off that line. Small time steps cap travel
  after a delay. A collision rewinds the plane with its occupied seats and gems
  intact. A bubble shield absorbs one. A landing with no rescues requires
  another attempt at the same leg.
- `games/art.js` draws a retained SVG from the same world coordinates and
  wall samples used for collisions. Resizing changes the visible horizon.
  The two animal records store pickup time and position relative to the cabin.
  A short parabolic hop ends at the assigned seat even when the pilot moves.
  A plane skin from `games/catalog.js` only changes paint and trail. Sparks
  are a fixed pool of nodes, and attributes are written only when they change.
- `games/pilot.js` handles pointer capture, keyboard steering, the frame
  loop, pause on tab changes and the transition from landing to maths.
  During 3 → 2 → 1 the simulation stays ready. Steering can set the initial
  target. No frames advance until the third 500 ms interval has elapsed.
- `games/pairs.js` deals a random hand, locks the board while resolving pairs
  and at two maths stops, and pays more gems for pairs found in a row.
- `games/rocket.js` owns the rocket state. The field is always 600 by 720
  units with seven lanes, so every screen plays the same game.
  `makeStage(index, challenge, seed)` lays out rows at even distances from a
  seeded generator: a scatter with two free lanes, a belt across every lane, a
  wall of satellites, the golden asteroid, two drifting rocks, a comet or a
  saucer. `things` lists the radius and hits of each object. `shoot(run)`
  fires at once and `shoot(run, true)` waits until the rocket is under the
  finger. A hit costs one of three hearts and makes the rocket blink for
  about one row. With no hearts left the phase is `down` and the controller
  builds the same stage again with `assist`, which is 20% slower.
- `games/rocketart.js` draws the rocket in the paint of the chosen plane, the
  objects, three backdrops and the station into one retained SVG with a fixed
  viewBox. Static things sit in one scrolling group and only what is on
  screen is updated. `games/rocketpilot.js` handles the pointer, the keys,
  the frame loop and pauses, and puts messages on the picture so the field
  can use the full height. `games/covers.js` picks the poster and the craft
  for a game, so screens do not need to know which game draws what.
- The rocket captures the first steering pointer. A touch released within
  10 CSS pixels and under 280 ms queues an aimed shot. Moving farther,
  cancelling or losing capture prevents that tap. A second pointer or
  **Ammu / Fire** shoots immediately without retargeting. The mouse steers
  on movement and aims on press. Space ignores repeats. The controller
  clears held input on pause and releases button focus when flight resumes.
  The fire button sits outside the field and is disabled during countdown,
  pause, docking and questions.

All games release their timers and listeners on exit.

`ask(resume)` calls `resume({unaided})`. A game may reward an answer that was
right first time without a hint. Flights and the rocket give a shield for
the next leg or stage. Memory reveals the cards briefly. `finish(stars, text, delay, {gems})` saves the stars and the gems.

### Gems and planes

`recordRound` adds gems in the same write as the round: `GEMS_PER_ANSWER` for
each unaided answer and `GEMS_PER_STAR` for each star in maths, or the gems a
mini-game collected plus its unaided answers. A pending bonus that is played
pays double. Review practice uses `addGems`. The total never falls, and
`planes` in `games/catalog.js` lists what it opens. `screens/bonus.js` draws
the shared reward line for both result screens and selects a newly opened
plane. A backup carries the wallet. Older saves start with none.

## The arithmetic curriculum (`modules/arithmetic/levels.js`)

The starting point is a child who can do easy sums within 10. The order follows
how early arithmetic is usually taught: secure the facts within 10, learn the
number bonds of ten, meet the teen numbers as "ten and some more", then use the
bonds to cross ten, then extend the same ideas to tens and ones.

| # | Level id | Example | New idea | Input | Worked example |
| --- | --- | --- | --- | --- | --- |
| 1 | add10 | 6 + 2 | warm-up, sums to 10 | choices | no |
| 2 | sub10 | 9 − 4 | taking away within 10 | choices | no |
| 3 | mix10 | 7 − 3 | both, from memory | number pad | no |
| 4 | bonds10 | 6 + 4 | sums from 8 to 10 | choices | yes |
| 5 | missing10 | 3 + 5 | mixed results up to 10 | choices | no |
| 6 | doubles | 6 + 6 | doubles up to 10 + 10 | choices | yes |
| 7 | tenplus | 10 + 4 | teen numbers are ten and ones | choices | yes |
| 8 | add20 | 12 + 5 | adding ones to a teen number | choices | yes |
| 9 | sub20 | 17 − 4 | taking ones from a teen number | choices | yes |
| 10 | mix20a | 15 + 3 | practice of 7 to 9 | number pad | no |
| 11 | make10 | 9 + 4 | fill the ten first (with 9 and 8) | choices | yes |
| 12 | addcross | 7 + 6 | any sum that crosses ten | choices | no |
| 13 | subcross | 13 − 5 | taking away across ten | choices | yes |
| 14 | mix20 | 8 + 7 | everything within 20 | number pad | no |
| 15 | missing20 | 8 + 6 | mixed results up to 20 | choices | no |
| 16 | tens | 20 + 30 | whole tens behave like ones | choices | yes |
| 17 | tensones | 30 + 4 | place value | choices | yes |
| 18 | add100 | 23 + 4 | ones onto a two-digit number | choices | no |
| 19 | sub100 | 27 − 4 | ones off a two-digit number | choices | no |
| 20 | tens100 | 34 + 20 | tens on and off a two-digit number | choices | no |
| 21 | mix100 | 45 + 3 | mixed addition and subtraction | number pad | no |
| 22–24 | groups3, groups4, groups5 | 2 × 3 | count every dot in equal groups | choices | yes |
| 25–27 | share3, share4, share5 | 6 ÷ 2 | count one equal share | choices | yes |
| 28 | nests | 2 nests of 3 → 2 × 3 | match equal groups to factors | 3 expressions | separate demo |

The table follows sticker and report order. It shows the default examples.
With `settings.missingNumbers` enabled, rows 4, 5 and 15 instead ask for
an operand, e.g. 6 + ? = 10. The switch defaults to false even for older
saves. The level wrappers in `arithmetic/index.js` adapt examples, titles
and generators together. Varying the default sum in row 4 avoids an answer
that is always ten. Saved `|a` and `|b` facts remain in history. Path reviews
filter them out while the switch is off.

### Multiplication and review

The multiplication path starts with `nests`, then `groups3`, `groups4` and
`groups5`. Until `nests` has stars, `prepareRound` puts up to three picture
matches first when a round would ask for products. It reuses existing
picture questions from reviews before adding fresh ones. The total stays
fixed, so the two mini-game stops are both pictures. Only completing the
introductory level itself ends this warm-up. Division is unaffected.

### Teaching patterns

- **New idea: choices and one worked example. Practice: number pad.** Choosing is
  easier than recalling. An introductory calculation can show its picture on
  the first question. The nest lesson instead starts with a separate example. The mixed levels ask for recall.
- **One unit, one counter.** Addition and subtraction up to 20 use
  ten-frames with unnumbered dots. Each known addend uses its equation
  colour. Grey outlines mark missing parts and red crosses show removals.
  Above 20, use rods of ten and loose units. Multiplication and division
  use unnumbered dots in equal groups.
- **Wrong choices** are the mistakes children make: off by one, the wrong sign, a
  number copied from the question, and for two-digit numbers a slip in the tens.
  Choose a feasible rank for the answer first, then fill positions on either
  side and sort numerically. Choosing both neighbours first made the middle
  button correct on every three-choice addition in level 1.
- The arithmetic visual can show two signed jumps via ten alongside the frames.
  Only use this for a missing result, since the jumps would give away a missing
  operand. The shared play screen marks the solved stage for any subject.
- Levels 16 to 21 avoid regrouping (27 + 5, 32 − 7). That is the natural next world.

## Design decisions for a six-year-old

- Almost no reading is needed: numbers, icons and a few short words.
- Maths uses large touch targets and untimed questions. Flights and the rocket support dragging or arrow keys and pause when the tab loses focus.
- Sound effects are short and soft; the "wrong" sound is not a buzzer.
- Rewards are for finishing and for improving, not for speed. Gems reward
  thinking first: an answer after a requested hint or a wrong try pays none.
- Mini-games may be fast and demanding, since she plays console games. Maths stays untimed.
- Children can count picture hints one unit at a time. Track independent
  first tries separately so parents can see when a fact becomes familiar.
- The read-aloud button is off by default. It uses the device's text-to-speech
  voice, which can sound robotic; there are no recorded voices yet.
- The parent corner is behind a multiplication question.

## Known limits and ideas

- Progress lives in one browser. There is no sync between devices, only export/import.
- No offline support yet (a service worker would add it).
- Not tested on old browsers; it needs a browser from about 2022 or later.
- Ideas: regrouping within 100, a number-line picture, telling the time, a reading subject, recorded Finnish voice clips,
  a daily "three rounds" goal, more sticker rewards, more routes, a third kind of mini-game,
  a parent switch that makes mini-games available only as earned bonuses.
