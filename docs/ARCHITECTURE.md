# Architecture

Start with the [handoff](../HANDOFF.md) for recent decisions and
[CLAUDE.md](../CLAUDE.md) for tuning and playtests. This guide describes
the running code. The [animation plan](ANIMATION_PLAN.md) records the original
proposal. Paths below are relative to `js/` unless otherwise marked.

- [Subject and question contracts](#module-contract)
- [Saves and migrations](#saved-data)
- [Building or changing a crossing](#building-a-crossing)
- [Star flight and the parent report](#star-flight-and-the-parent-report)
- [Arcade games](#campaign-bonuses-and-direct-mini-games)
- [Arithmetic teaching sequence](#multiplication-and-review)
- [Verification](#verification)

## Goals and constraints

- A six-year-old plays in Safari on an 11-inch iPad Pro. A parent tests in Safari on a Mac. Keep touch and keyboard controls usable independently.
- Learning should feel like a game and never like a test.
- Subjects own their questions. Keep learning rules out of the animation code.
- The static site needs no application server, account, dependency or build step.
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
no virtual DOM. `core/dom.js` supplies `h(tag, props, ...children)` and shared effects.

The main path runs from home to map, play and result. The result can lead
to the next level, the map or an earned bonus. Direct play goes from home
through games to arcade. Other screens include stickers, tricks, parent and the parent-only adventure preview. The browser Back button means "up one level" (see `core/app.js`).

## Module contract

Register each subject in [modules/index.js](../js/modules/index.js).
Use these hooks to keep prompts, counts and speech in the subject. Check
the arithmetic-specific `nests` introduction in `screens/play.js`, labels
in `screens/map.js`, expression formatting in `screens/question.js` and
bonus and game selection before adding another subject.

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
  groupSize(question),                 // optional number of items per group
  quantity(question),                  // optional count after success, 2–10 or null
  matchPrompt(question),               // DOM for a picture instead of a token row
  matchExample(),                      // worked example for picture matching
  renderVisual(question),              // returns a DOM node picturing the question
  speech(question, lang),              // sentence for the read-aloud button
  questionFromKey(key),                // rebuilds a Question; enables "tricky ones" rounds
  formatFact(key),                     // readable form of a key for the parent report
}
```

## Question contract

The [question panel](../js/screens/question.js) reads these fields.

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
- A wrong choice fades and the child tries again without losing progress.
- An answer is "unaided" when it is right first time without asking for help.
- Each correct answer clears exactly one maths obstacle. Assisted facts are saved for review.
- The share of unaided answers determines the stars. A share of at least
  85% earns three stars and at least 60% earns two. Every finish earns one.
- In release mode, finishing a level unlocks the next one regardless of stars.
- A fact becomes "tricky" when it was not unaided, and stops being tricky after two
  unaided answers in a row. Three or more tricky facts make a "tricky ones" button
  appear on that path. Reviews include only operations from the selected path.

## Saved data

`core/storage.js` reads and writes one JSON object under `starTrail.v1`.
This example shows the structure of a save.

```js
{
  version: 1,
  campaign: { clears: 3, pending: { number: 1, category: 'add', levelId: 'add10' } },
  wallet: { gems: 96, plane: 'berry' }, // gems only grow, `plane` is the chosen skin
  settings: {
    lang, gameDifficulty, journey, celebrations, sound, music, flightFrequency,
    speech, childName, missingNumbers, unlockAll, answerMode, roundLength
  },
  practice: {
    afterFlight: { unaided: 2, total: 3 },
    other: { unaided: 16, total: 21 }
  },
  rewards: ['bow', 'catch'], // shared scene IDs, most recent last
  progress: {
    arcade: { levels: { meadow: { stars: 3, plays: 2, best: 31 } }, facts: {} }, // best = most gems in one game
    arithmetic: {
      levels: { add10: { stars: 3, plays: 2, bestUnaided: 0.875, hero: 'fox', lastPlayed: 1765600000000 } },
      facts:  { '8+5|r': { r: 2, w: 1, s: 2, t: 1765600000000 } },
      // r = unaided answers, w = needed more tries or the picture, s = current unaided streak, t = last seen
    },
  },
}
```

If storage is unavailable, the current game still runs in memory. Parents
can export and import saves. Keep module, level, fact and sticker IDs stable.
`merge` fills defaults on load and import, removes the old theme, accepts
music only on an explicit `true` and validates the flight setting and practice
counts. Unknown or absent guide IDs render as a gold star. There is no need
to migrate the save key. `resetProgress` clears scores, rewards, wallet,
campaign and practice counts while retaining settings.

`recordFact` writes when the learner solves a question. Regular lessons
also call `recordPractice` at that point. On the final correct answer,
`recordRound` saves level completion, best stars, best unaided share,
most recent guide, wallet and any new bonus together. Leaving during
the last crossing or the result sequence preserves the award. Earlier
exits keep the individual facts but do not finish the level.

## Adventures and progress

`course()` projects a subject into an ordered path. Its stable module ID and
level IDs still address the same save. `DEVELOPMENT_OPEN_LEVELS` currently opens
all maps and the level picker without changing any saved record. Setting it to
`false` restores the first level, previously completed levels and their immediate
successors on each path. The parent override can still open all levels.
The flat subject list determines report order and sticker slots. The path
order controls the map and Next.

### From an answer to a landing

1. `adventure/cast.js` rotates the suggested guide using `settings.journey`.
   Entering play advances it even if the player picked a guide on the map.
   `plan` in `adventure/route.js` offsets the first crossing by the level
   index and deals the rest in seeded sets without adjacent duplicates.
   The route has one gap per question, including repeats and reviews.
2. `screens/question.js` owns input and calls `onCorrect(result, asked,
   question, source)` once, then blocks input until the next question.
   The source is the solved blank or the selected expression. A miss can
   prompt a sympathetic reaction through `onMiss`. It never advances the route.
3. `screens/play.js` appends `{firstTry, streak, quantity, groupSize}` to the in-memory
   step history. `firstTry` means unaided. Every correct answer launches an
   automatic crossing, including one solved with help. Three consecutive
   unaided answers add sparkles. There is no extra tap or timing requirement.
4. `adventure/delivery.js` measures the answer and header checkpoint in CSS
   pixels. The scene's `project(t)` and SVG `getScreenCTM()` place the
   answer on the moving guide and send the landing star to that checkpoint.
   The overlay updates its measurements on resize. The progress bar fills
   once as the star arrives.
5. `adventure/procession.js` lights a beacon and adds to a constellation on
   each landing. A follower joins every second landing. Earlier followers
   sample the same trajectory at a short delay and catch up before the
   next question. The last crossing adds a constellation finale. These
   details are derived from round history and need no extra save records.

With travel disabled or system Reduce Motion on, play displays the contact
still for 600 ms, then fades to the resting pose. It skips the moving overlay
and midpoint flight. Both paths use the same scoring and progress handlers.
Leaving play stops the animation frame, flight, answer overlay, panel,
music and pending timers.

### Building a crossing

The [registry](../js/adventure/crossings/index.js) maps guide and action IDs
to 29 crossings. Each guide's `route` in [cast.js](../js/adventure/cast.js)
sets the order. Update both lists together and add Finnish and English
preview labels. Small helpers live beside each guide's crossing files.

| Guide | Action IDs in route order |
| --- | --- |
| Fox | `swing`, `stairs`, `trap`, `raft`, `gate`, `mushroom` |
| Unicorn | `rainbow`, `crystal`, `cloud`, `wings`, `gate`, `bubble` |
| Robot | `pulse`, `magnet`, `jet`, `cut`, `grapple` |
| Princess | `dragon`, `bloom`, `braid`, `carpet`, `drawbridge`, `musicbox` |
| Penguin | `whale`, `slide`, `wave`, `raft`, `gate`, `aurora` |

Use `routeScene(hero, segments, index, growth, history)` to construct a clip.
The scene is 960 × 348. Each crossing works in local coordinates with the
departing ledge at `(0, 0)` and the next at `(302, c.dy)`. Positive y goes
down. Keep the end of one clip identical to the start of the next. Neighbouring
props are the same drawing functions evaluated at `t=1` behind the guide
and `t=0` ahead. A solved bridge retains its piece count. An unanswered
one must look the same for every possible answer.

| Entry field | Responsibility |
| --- | --- |
| `emitter`, optional `origin(t,c)` | Identify the part that acts. Use `c.anchor(key,t)` for a body part. A helper such as the robot's drone supplies its own moving origin. |
| `exit` | State what physically happens to the obstacle. Allowed values are `broken`, `moved`, `opened`, `bypassed`, `befriended` and `transformed`. |
| `behind(c)`, `obstacle(c)`, `act(c)`, `front(c)` | Supply the relevant layers around the ledges and traveller. Keep solid props visible until the action accounts for them. |
| `cross(t,c)` | Optionally give a local path with `x`, `y` and `pose` or `lean` overrides. Use the same path for a rider and mount. |
| `beats`, `sound`, `cues` | Override timings in milliseconds, name the contact sound and add timed effects as `[beat, fraction, name]`. |

The context from [timeline.js](../js/adventure/timeline.js) supplies the
stage `c.s`, pose `c.point(t)`, per-beat progress `c.b(name,t)`, stable IDs
`c.uid(key)` and seeded particles `c.effect(...)`. It carries the step, seed,
growth and solved-answer metadata. Keep question text, operands, fact keys
and storage access in the subject or screen. See
[the magnetic bridge](../js/adventure/crossings/robot/magnet.js) for an
example of using a count without revealing it while the child thinks.

### Time, drawing and sound

- [stage.js](../js/rewards/stage.js) builds the SVG once. `clip.mount(host)`
  returns a renderer for normalised time `0…1` that writes changed attributes.
  `clip.still(t)` evaluates the same tracks without a browser. `clip.play`
  advances them with `requestAnimationFrame` and returns a cancel function.
  A track must give the same answer when sampled twice or backwards.
- The beat sequence is `power → ready → act → hit → react → cross → land`.
  `schedule` shortens repeated actions to about 85% with a 2.6 s floor and
  preserves the contact hold. Only the last step adds `finale` (1.48 s).
  The guide and props hold their pose during `hit`. Light, shake and sound
  continue on the original clock. The camera pushes in during preparation
  and follows the guide across the gap.
- [paint.js](../js/adventure/paint.js) defines crops on six local PNG sheets.
  SVG symbols and the Star flight canvas share the crops. Named poses reuse
  the painted frames. The acting pose rotates clipped limbs or heads about
  the same joints used to calculate the anchors. Change the marks and
  visible artwork together. Running uses a six-step cycle tied to distance.
  `cast.js` also attaches earned wings, crown and trail to the traveller.
- [particles.js](../js/adventure/particles.js) samples the spread once per
  seed. Every position, bounce and fade follows from time. Use this for
  shards, dust, splashes, sparks, leaves, smoke and stars. `vistas.js` moves
  the scenery with the camera and route progress. `css/starlight.css` at
  the project root selects panorama bands using `data-place`. Backgrounds
  stay separate from gameplay geometry.
- `score` in `timeline.js` combines shared and per-crossing cues. Contact
  has both a thud and a material sound. Landing notes climb with the step.
  `core/audio.js` synthesises Web Audio effects locally. `crossingSound(clip)`
  consumes each cue once and skips stale cues after a jump in time. Keep
  sound out of the rendering functions so seeking and stills stay silent.
- `settings.music` defaults to `false`. `journeyMusic(hero.id)` plays a quiet
  repeating phrase for that guide only during lessons with sound and music
  enabled. Hiding the tab quiets the music. Screen cleanup disconnects it.

### Canvas light and the level ending

- [fx.js](../js/adventure/fx.js) is a stateless effects engine. `spray`,
  `ring`, `glow`, `rays`, `firework` and `custom` each return
  `{start, end, draw(ctx, time)}` with times in seconds. A particle's position
  comes from its index, a seed and the time, so drawing a moment twice gives
  the same picture. `effects()` holds an ordered list. Glows reuse a small
  cached disc per colour and are blended with `lighter`. Pass `light:false`
  and an `edge` colour for shapes that must read on a bright background.
- [crossfx.js](../js/adventure/crossfx.js) builds the light of a crossing from
  its context: the charge at `c.anchor(c.powerKey)`, contact at `c.origin`,
  a trail along `c.point`, the pickup and landing, a flourish for a first try
  and a fountain for a streak. `c.marks` lists the bursts the crossing placed
  with `c.effect`, and `echo` adds light for each kind. `routeScene` returns
  the list as `clip.fx` and the camera as `clip.view(t)`, in the 960-unit
  scene space. `fxCanvas(host)` owns one `<canvas class="fx-layer">` and is
  driven from the caller's frame callback. It is kept out of `clip.play`, so
  playback, cancellation and stills are unchanged.
- [celebration.js](../js/adventure/celebration.js) has two parts.
  `finaleScene(id, {stars, seed, steps, parade, first}, width, height)` is a
  pure scene: `duration`, sorted `cues` for `show` in
  [audio.js](../js/core/audio.js), the `programme` of spectacles and
  `draw(ctx, time)`. `launch(x, y, time)` adds a tapped shell with a fixed
  birth time. `celebrate(id, options, done)` opens the modal dialog, runs a
  clock that pauses in a hidden tab, rebuilds the layout on resize and calls
  `done` exactly once. It returns a function that closes the show without
  calling `done`, for screen cleanup. The dialog takes its background from
  the same `data-place` rules as the lesson strip.

### Star flight and the parent report

The optional midpoint flight in [comet.js](../js/adventure/comet.js) is
separate from campaign arcade rewards. The parent setting `flightFrequency`
defaults to `always`. `alternate` uses an even number of completed campaign
rounds, beginning with the first round. `off` skips the midpoint flight.
Reviews also skip it. The practice buttons on the map and in the parent
preview are independent of frequency and respect system Reduce Motion.

A modal canvas owns pointer and arrow input. A critically damped spring
follows the target. Each of seven rings is judged against the same centre
and arrival time used to draw it. A catch sends a star to a socket around
the guide's emblem and plays a rising note. The clock stops while hidden.
Completing or skipping returns the number caught so far. The round credits
it once at completion as extra gems. Exiting the screen cancels the flight
without calling completion. Practice flights pay no gems.

`practice.afterFlight` counts the first solved question after returning
from a midpoint flight. `practice.other` counts the other solved lesson
questions. Each stores only `unaided` and `total`. Reviews, arcade stops
and practice flights do not enter these totals. The parent report shows
the counts and rates side by side. They help a parent spot a pattern.
Question difficulty and small samples can also affect the difference.

### Results and map

`screens/result.js` shows the guide and followers, awards stars visually,
counts the saved gems towards the next plane and peels in a first-completion
sticker. Controls work immediately. The screen only animates numbers already
saved. Returning via Map or browser Back passes `fromLevel` and `returning`
so `screens/map.js` can walk the guide along the actual dotted SVG trail to
the next open stop. Completed nodes show their guide's beacon. Resizing stops
the walk and redraws the trail. See `css/homecoming.css` at the project root.

The optional trick book uses separate SVG puppets and plays a discovered
scene only on request. Existing sticker indices and trick IDs stay stable.

## Campaign bonuses and direct mini-games

The final correct answer calls `recordRound` with the category. This saves the
level and increments `campaign.clears` atomically. Every `LEVELS_PER_BONUS`
completions, it stores the most recent invitation with its ordinal, category and
level ID. A reload keeps the invitation. Completing that bonus clears it. An
unrelated direct game leaves it alone. The invitation starts the same arcade
screen as direct play. `screens/bonus.js` validates the saved location, selects
from `games/catalog.js` and sends Back to the correct map. Review practice
does not call this save path. Legacy saves start at zero campaign clears.

The home and mini-game menus share one saved difficulty. It changes the
arcade challenge independently of the selected maths level.

The games screen offers every game plus an operation and an unlocked
level. Each game pauses twice for maths. The arcade screen
uses `screens/question.js` and `createRound` to handle the same inputs, hints
and fact records as a regular route. Only a correct answer resumes play.
The game saves its own stars under `progress.arcade.levels` at completion.
These stars cannot unlock maths levels or advance the adventure cast.

`screens/games.js` passes `ask(resume)` and `finish(stars, text, delay, {gems})`
to each controller. `resume({unaided})` signals whether the child earned the
extra prize. At a fuel stop the hose connects and any correct answer fills
the gauge. Only an unaided answer inflates a shield for the next leg or
stage. Memory briefly reveals unmatched cards for the same achievement.
`finish` saves before displaying the result. In both flying games the HUD
counts each leg once, including while its score moves into the bank.
Controllers release timers, animation frames and listeners on exit.

### Rescue flights

- `games/flight.js` owns the simulation. `makeLeg(course, index, challenge,
  seed)` generates seven bends across high, middle and low lanes. Each
  bend has an island, a storm, a gate or a tunnel feature. `guideY` locates
  walls, islands and safe gaps and stays clear on every difficulty. Every
  layout demands both high and low steering. Small simulation steps limit
  travel after a delay. A collision rewinds the plane with passengers and
  gems intact. A shield absorbs one collision. Landing without an animal
  repeats the same leg.
- `games/art.js` draws one SVG using the same wall samples and coordinates
  as the simulation. Resizing changes the visible horizon. The two animal
  records store pickup times and offsets from the cabin. Each hop stays
  relative to its seat while the user steers. Skins, exhaust, hard-turn
  trails and dust are visual. A gem scores at pickup and then flies to the
  measured counter position. Its arrival bumps the counter.
- `games/pilot.js` handles pointer capture, keyboard steering and pause on
  tab changes. During the three 500 ms countdown beats, steering can set
  the initial target while the simulation waits. After touchdown, the plane
  settles against the runway. The passengers jump to their families one at
  a time during the existing 1.05 s pause. The controller advances only this
  reunion animation once parked.

### Memory

`games/pairs.js` deals a shuffled hand and blocks input while resolving a
miss or showing a maths stop. Matches in a row pay one, two, then three gems
each. A fixed shelf reserves a place for each pair before play. The game
generates fresh SVG copies with unique paint IDs, measures the two cards and
shelf destination, then animates the copies. Matched cards stay visible in
the grid. Streaks leave a trail and the last pair starts a wave through the
cards. Reduced motion fills the shelf immediately.

### Rocket run

- `games/rocket.js` owns a 600 × 720 field with seven lanes. Seeded
  `makeStage(index, challenge, seed)` builds scatters, belts, satellites,
  gold, drifting rocks, comets and saucers. `things` lists collider radii
  and hit counts. After a hit the rocket blinks for about one row. Losing
  all three hearts puts it in `down`. The same stage restarts with `assist`,
  which is 20% slower.
- `games/rocketpilot.js` captures the first steering pointer. A touch
  released within 10 CSS pixels and under 280 ms queues `shoot(run, true)`
  for when the rocket reaches that position. Dragging farther, cancelling
  or losing capture prevents the tap. A second pointer, the **Ammu / Fire**
  button or Space shoots immediately without retargeting. The mouse steers
  on movement and aims on press. Space ignores repeats. Pause clears held
  input and resume releases button focus. The separate fire button is
  disabled during countdown, pause, docking and questions.
- `games/rocketart.js` draws the field in a retained SVG. A chased saucer
  leaves the collision model immediately. A separate departure animation
  starts at its last position, drops the earned gem and plays a boing.
  Breaking a large asteroid pauses the entire simulation for 40 ms while
  accepting input. Discarding that time prevents a jump through a hazard
  on the next frame. The ring and tumbling chips have no collisions.
  Reduced motion skips the hold and these effects.
- During docking, the station port and rocket nose meet at y = 400.
  Retro-thrusters slow the approach, clamps extend, lights change in order
  and the occupant waves. This happens inside the existing 1.8 s docking
  phase. `games/covers.js` selects each game's poster and craft.

### Gems and planes

`recordRound` adds `GEMS_PER_ANSWER` for each unaided answer. Lessons
also pay `GEMS_PER_STAR` per star plus one gem per caught ring. Arcade
games add their collected gems. A pending bonus that is played
pays double. Review practice uses `addGems`. The total never falls, and
`planes` in `games/catalog.js` lists what it opens. `screens/bonus.js` draws
the shared reward line for both result screens and selects a newly opened
plane. A backup carries the wallet. Older saves start with none.

## The arithmetic curriculum (`modules/arithmetic/levels.js`)

The game starts with easy sums within ten. Children learn pairs that make
ten, see teen numbers as ten and some more, then use those pairs to
cross ten. Later levels apply the same ideas to tens and ones.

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
saves. The level wrappers in `modules/arithmetic/index.js` adapt examples, titles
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

### Turning a solved result into a count

`modules/arithmetic/index.js` supplies `quantity(q)` only for a whole-number
result from 2 through 10 with `blank === 'r'`. For example, solving
`4 + 2 = ?` can assemble six magnetic plates, six drawbridge planks or six
crystal steps. The number changes the spacing and timing of pieces inside
the action. The overall duration stays fixed. Missing operands, nest
expressions, other values and subjects without this hook use the standard
scene. Building an obstacle from a future question would give away its
answer, so play supplies the quantity only after a correct response.
For products in this range, `groupSize(q)` supplies the second factor.
[groups.js](../js/adventure/crossings/groups.js) separates the sections
into coloured groups and draws one row of lights for each group.

### Teaching patterns

- **Teach with choices and practise with the number pad.** Choosing is
  easier than recalling. An introductory calculation can show its picture on
  the first question. The nest lesson instead starts with a separate example. The mixed levels ask for recall.
- **One unit, one counter.** Addition and subtraction up to 20 use
  ten-frames with unnumbered dots. Each known addend uses its equation
  colour. Grey outlines mark missing parts and red crosses show removals.
  Above 20, use rods of ten and loose units. Multiplication and division
  use unnumbered dots in equal groups.
- **Wrong choices** model common errors such as counting one too far,
  using the wrong sign, copying an operand or miscalculating the tens.
  Choose a feasible rank for the answer first, then fill positions on either
  side and sort numerically. Choosing both neighbours first made the middle
  button correct on every three-choice addition in level 1.
- The arithmetic visual can show two signed jumps via ten alongside the frames.
  Only use this for a missing result, since the jumps would give away a missing
  operand. The shared play screen marks the solved stage for any subject.
- Levels 16 to 21 avoid regrouping (27 + 5, 32 − 7). That is the natural next world.

## Design decisions for a six-year-old

- Numbers and icons keep reading to a minimum. Use short words in both languages.
- Maths uses large touch targets and untimed questions. Rescue flights and
  the rocket support dragging or arrow keys and pause when the tab loses focus.
- A soft cue invites a retry after a mistake.
- A child can take time to think. Gems for an answer depend on solving it
  unaided. A requested hint or a wrong try still lets the child progress.
- Children can count picture hints one unit at a time. Track independent
  first tries separately so parents can see when a fact becomes familiar.
- The read-aloud button is off by default. It uses the device's text-to-speech
  voice. The game has no prerecorded voice clips.
- The parent corner is behind a multiplication question.

## Verification

Run the Node suites from the repository root. They need no installed packages.

```sh
for t in tests/*.test.mjs; do node "$t" || exit 1; done
```

| Suite in `tests/` | What it checks |
| --- | --- |
| [spectacle](../tests/spectacle.test.mjs) | The effects engine, the light of all 29 crossings and the level ending for every guide, star count and six seeds in landscape and portrait: finite numbers and opacity in range on a recording canvas, exact replay, an end to every effect, a flourish for first tries, sorted cues with a sound each, one rising light per answer, only the earned stars, both spectacles reachable and a limit on tapped shells. |
| [playback](../tests/playback.test.mjs) | Simulated frame callbacks, answer and star destinations across a resize, cancellation, scrubbing, first-try counters and save migration. |
| [expedition](../tests/expedition.test.mjs) | Sheet dimensions, crops, registry coverage, source alignment in the emitted SVG, solid prop visibility, contact holds and sounds, countable pieces and cues for 2–10, no early answer reveal, repeat and finale durations, deterministic seeking and continuity across ledges. Also checks Star flight courses, steering and gem credit. |
| [adventures](../tests/adventures.test.mjs) and [arithmetic](../tests/arithmetic.test.mjs) | Curriculum and review filters, missing-number settings, nest warm-ups, hints, route length, scoring and generated questions. |
| [campaign](../tests/campaign.test.mjs) and [rewards](../tests/rewards.test.mjs) | Bonus invitations, release locks, older saves, stickers and trick rewards. |
| [games](../tests/games.test.mjs) and [rocket](../tests/rocket.test.mjs) | Seeded courses, control and collision rules, pickup and recovery behaviour, memory hands and arcade saves. |

Use the parent [adventure preview](../js/screens/adventurePreview.js) to inspect
the actual clips without advancing the journey, recording answers or paying
gems. The three bridges default to five. Choose 2–10, 2 × 3 or 3 × 2 to change the example. Compare ordinary and final crossings,
scrub silently, replay at full, half or quarter speed, or inspect nine stills.
The anchors view overlays the same body marks used by the renderer. With
Reduce Motion on, the preview offers three stills and the anchor view.

After playback the meter reports mean and worst frame intervals and the
number above 25 ms. Measure in Safari on the target devices. Automated
checks cannot judge whether a hand touches a tool convincingly or whether
a six-year-old can follow the action. Try a full lesson, a hint and a retry,
a midpoint flight, a return to the map and an early exit. Check touch and
keyboard separately, including drag, Space and the rocket fire button.
Compare sound off, the optional music on and system Reduce Motion.

## Known limits and ideas

- Progress lives in a single browser profile. Use export and import to transfer it.
- The game has no offline cache. Serve the static files over HTTP or HTTPS.
- Future work could cover regrouping within 100, a number line, telling the
  time, reading or recorded voice clips. Keep personal material out of this
  public repository.
