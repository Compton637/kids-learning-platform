# Tähtipolku (Star Trail)

**[Claude and other contributors — start with HANDOFF.md](HANDOFF.md)** · [PR #5 changes and rationale](HANDOFF.md#what-changed-in-pr-5) · [Next development ideas](HANDOFF.md#development-beyond-the-artwork) · [Testing checklist](CLAUDE.md#quick-verification)

A small browser learning platform for children of about six. The first subject is
arithmetic. Start with addition or subtraction within ten. Multiplication and
division begin with equal groups and fair shares. The game also includes mixed
addition and subtraction. More subjects can be plugged in later.

**Development build, 14 December 2026** · All 28 levels are open for testing. Start with **Kertolasku → Pesät ja munat** to try the new multiplication lesson. On the map, pick a traveller and tap the gold star to try **Tähtilento**. Use **Vanhemmille → Seikkailujen esikatselu** to watch all 29 crossings. [GitHub Pages](https://compton637.github.io/kids-learning-platform/) follows `main`. To test a branch, [run it locally](#run-it-locally).

For new work, create a fresh branch from the latest `main` and open a new pull request back to `main`.

- Works with touch (iPad), mouse and keyboard.
- Finnish by default, English available in the parent corner.
- The game suggests a different guide each round. You can also pick one on the map.
- Existing saves keep all 27 previous levels and sticker slots. Nests and eggs adds a new sticker.
- No accounts, no tracking, no server. Progress is saved in the browser only.
- No build step and no dependencies: plain HTML, CSS and JavaScript modules.

## How it plays

| Screen | What happens |
| --- | --- |
| Home | Choose a maths path, mini-game or collection. Set mini-game difficulty or toggle sound. |
| Map | Choose a guide, then a numbered stop on the painted path. A banner names each stage and says what its sums share, such as numbers 0–10 or crossing ten. Under each level is one sample sum. All levels are available during development. Normal progression opens the next level on each path after completion. |
| Play | Clear obstacles with correct answers. Use the crystal ball for a picture. |
| Mini-games | Choose a plane and the arithmetic for the stops, then pick a rescue flight, the rocket run or a memory game. |
| Result | Earn stars, gems and a first-completion sticker. Every third level offers a bonus game. |
| Trick book | Watch discovered tricks, surprises and adventures again. |
| Sticker book | One sticker per level, a golden frame for three stars. The cast shares one collection. |
| Parent corner | The gear on the home screen, behind a multiplication question. Progress report, adventure previews, settings and backup. |

Maths questions are untimed. A wrong answer means "try again". After two
misses the game shows a hint. After three it shows the answer to copy.
Finishing a round always earns at least one star.

Most calculations start without a picture. Route stars reflect how often the
child answers correctly on the first try without a hint. Assisted facts are saved
for review. In addition hints up to 20, each unit has its own unnumbered dot.
For 1 + 2 the child sees one dot in the first colour and two in the second.
Dashed outlines show missing units. Red crosses show units taken away.

Number choices stay in order, but the correct one can occupy different
positions. The crystal ball draws attention after a miss. For a calculation such as 8 + 5, its picture
shows the two jumps (+2 to reach 10, then +3). The last number stays blank
until the child solves it. Subtraction follows the same idea in reverse.

For a number answer, type the number and press Enter. Backspace deletes a digit.
Escape goes back.

### Multiplication in pictures

Choose **Kertolasku / Multiplication → Pesät ja munat / Nests and eggs**.
The example shows two nests with three eggs in each. Read **2 × 3** as
“two groups of three”. Tap **Kokeile itse / Your turn** or press Enter.
The example leaves the counter at zero.

For each new picture, choose the expression that matches. The first number
counts nests and the second counts eggs in **one** nest. Use the arrow keys
to move between choices and Enter to answer, or tap a choice. Even with the
number pad selected, these questions have three choices. The nests are part
of the question. The crystal ball shows both numbers and marks that answer as assisted.

Until this level is complete, jumping ahead to a multiplication level starts
with three picture matches. In a mini-game both multiplication stops use
pictures. Once you finish the introduction, later levels go straight to
calculating products. The original picture level stays available to replay.

### Missing numbers

By default, calculations ask for the result, such as **6 + 4 = ?**. To try
**6 + ? = 10**, turn on **Puuttuvat luvut / Missing numbers** in the parent
corner. This changes three levels. Switching it off also keeps older
missing-number questions out of practice rounds. Their history and the
level's stars stay saved.

### Adventures and the trick book

The title screen opens on a mountain castle between the princess and robot.
In play, look for birds over the jungle, light on the lake, shuttles above
the star station, rose petals in the palace gardens and snow over the fjord.
Turn on Reduce Motion for still backgrounds and a brief transition from the moment of contact to the landing.

A fox swings over crocodiles and a unicorn crosses rainbows. The robot can
pull a bridge into place and fly with rocket boots. The princess can ride a
dragon, grow a flower bridge or swing by her braid. The penguin slides on ice
and rides a whale. Replays rotate the cast too. A level takes 5, 8 or 10 correct answers.
Wrong answers keep the character in place. The first obstacle marks the level. Later crossings change order on replays.

Every crossing starts automatically. The answer flies to the guide, the guide
solves the obstacle and the star flies into the next diamond. Watch the robot's
helper drone split a crystal, the fox put a row of turtles to work or the penguin
freeze a wave. Every second answer adds a follower. Tools glow while they hold
the answer, contact throws sparks and each guide leaves a trail of its own. An
answer that is right first time ends with a small flourish that changes from
one landing to the next.

**The end of a level is a show.** The lights earned by the answers dive into a
treasure chest. It shakes and bursts open, the earned stars rise from it and
fireworks fill the sky. Each world adds something of its own: a rainbow and
shooting stars for the unicorn, lanterns and a dragon for the princess, a rocket
launch and a flying saucer for the robot, fireflies and falling hearts for the
fox, northern lights and a leaping whale for the penguin. Three stars show
both. Tap the sky to launch more fireworks. **Jatka / Continue** moves on to the
result at any time. The map remembers who finished each level.

On the robot's magnetic bridge, the princess's drawbridge and the unicorn's
crystal steps, a result from 2 to 10 determines the number of pieces. Try
**2 × 3** and **3 × 2**. Both make six pieces, but the lights show different rows.

### Tähtilento · Star flight

Tap the gold star beside the five guides to practise. Each guide brings a
different flying companion. Move the pointer, drag a finger or use the arrow
keys to steer the star. Aim for the four curved marks that turn turquoise
when you are lined up. The seven rings approach faster as you fly. Easy
gives you gentler turns. Hard spreads the rings further apart and shortens
the flight. Your guide's emblem lights up with the stars you caught.

The same flight appears halfway through animated levels between questions.
Under **Vanhemmille → Tähtilento**, choose every level, every other level
or off. The progress report compares first tries without a hint on the
first question after a flight with first tries on other lesson questions.
These are local counts. They can help you decide how often to offer a flight.
**Seikkailumusiikki / Journey music** adds a quiet tune for each world during
lessons. It starts off and also follows the main sound switch.

**Jatka / Continue** or Escape returns you to the lesson at any time. Each
ring you catch adds one gem when you finish the level. Missing a ring never
changes your maths stars. Review, still journeys and Reduce Motion skip the
flight. Map practice and the parent preview leave all saves untouched.

The last correct answer saves the level immediately. Only completed levels
earn stars. Leaving early keeps fact history but starts the route over next time.
Parents can turn off travel motion. The game also respects reduced motion.

To see any crossing, open the gear, answer the parent question and choose
**Seikkailujen esikatselu / Adventure preview**. Choose a character and then
a scene. You can replay it without using a turn or changing the child's
progress. Drag the time slider, replay at 1×, 0.5× or 0.25×, or choose
**Kuvasarja / Frames** to compare nine moments. With Reduce Motion on you
get three stills. **Loppuhuipennus / Finale** adds the closing celebration.
**Tason loppujuhla / Level ending** plays the full-screen show for one, two or
three stars without playing a lesson.
Try the **Vastaus / Answer** menu on the three counting bridges. The meter
below the scene reports the average and longest frame intervals and the
number of intervals over 25 ms.

The 72 original clips remain available in the optional **Temppukirja / Trick
book**. They never interrupt play. Parents can preview the collection without
affecting the save. All artwork runs locally in the browser.

### Bonus games and direct play

**Every three completed maths levels** earn a game, even across different
paths. Replaying a level counts. Review rounds and mini-games do not. The
result screen offers the reward alongside the normal path controls. The latest
unplayed reward stays under **Minipelit** until completed or replaced by the
next reward. A bonus uses the sums from the level that earned it.

Open **Minipelit / Mini-games** on the home screen to play any game directly.
Choose the arithmetic operation and level for the two maths stops. Best game
stars are saved separately from the maps.

| Home setting | Flight time per leg | Flight help | Rocket stage | Memory |
| --- | --- | --- | --- | --- |
| Helppo / Easy | 29–36 s | Wider openings and a dotted guide | 36 s, rows far apart, fewer UFOs that need one hit | 5 pairs |
| Normaali / Normal | 17–22 s | Former Hard speed and openings | 22 s | 8 pairs |
| Vaikea / Hard | 14–18 s | 25% faster than Normal, tighter openings | 18 s, rows closer together, more comets | 10 pairs |

These are approximate flying times before landing, without collisions. Normal is the
default. The browser remembers your choice for both campaign and direct play.
Each takeoff starts with a 1.5-second **3 → 2 → 1** countdown. You can already
aim during the countdown. The plane starts moving and using fuel after “1”.

- **Pilvipartio / Cloud patrol** has storm fronts to fly over or under, gaps
  between two fronts and a cloud that swells and shrinks.
- **Kidekanjoni / Crystal canyon** has a winding tunnel that narrows and opens
  into caverns with a floating boulder. The far side of a boulder is a second
  way through.
- **Revontuliretki / Polar rescue** combines storms with a narrower ice tunnel.
- **Rakettiretki / Rocket run** flies straight up through asteroids, old
  satellites, comets and UFOs to a space station, with a laser to clear the way.
- **Muistipeli / Matching pairs** deals a different hand of cards each time.
  Turn cards over with a tap, click or Tab and Enter. Pairs found in a row
  are worth one, two, then three gems. Solve a sum at each of two breaks.

No two flights are the same. Each game draws a new layout for its three legs,
which move from day through dusk into night. Every leg has two animals out of
six kinds, ten gems, one big gem worth three, and one power-up:

- Follow the safe line for the easiest gems. Some gems and the big jewel
  need a detour. The power-up sits on the safe line on Easy and off it on
  Normal and Hard.
- A **bubble shield** takes one bump. For a moment afterwards clouds burst on
  touch. A **magnet** pulls nearby gems in for a few seconds.
- A refuelling sum that is right first time, without a hint, gives a
  bubble shield for the next leg. In the memory game it gives a short look at
  every hidden card.

A lesson pays two gems per unaided first try and three per star. Full
mini-games pay the gems collected plus two per unaided maths stop. Using
an earned bonus invitation doubles that whole mini-game payout. Gems are never spent. The total opens five more
planes, at 40, 150, 300, 500 and 750 gems. Choose a plane under **Minipelit**.
A newly opened plane is chosen automatically.

Drag anywhere in the sky or hold the up and down arrow keys. Fly close to the
animals on floating islands. They jump into the two seats behind the pilot.
A bump rewinds a short distance and keeps rescued animals and gems. Two bumps
in a leg slow the plane and show a dotted guide. The pause button lets you take a break.

Each flight has three legs. Bring home at least one passenger on each leg.
When fuel runs out, the plane lands. Answer a question to refuel after the
first two landings. Earn one star for finishing, two for rescuing at least
four animals or three for all six. A wrong answer costs no rescues or stars.

#### Rocket run

- **Touch** · Drag sideways to steer. While dragging, tap **Ammu / Fire**
  with the other hand to shoot straight ahead. A quick tap on the field
  aims the rocket and fires when it reaches that spot.
- **Mouse** · Move over the field to steer and click a target to aim and fire.
- **Keyboard** · Steer with ← and →. Press Space once per shot. P pauses and
  resumes. Enter also works when no button has focus. Fire becomes available
  after the countdown and pauses during docking and maths stops.

- **Asteroids** break with one shot. **Boulders** are larger, take two and
  show a crack after the first. A **belt** fills every lane, so the laser has
  to cut a way through.
- The **golden asteroid** holds a jewel worth three gems. It has to be shot.
  Crashing into it gives nothing.
- **Old satellites** cannot be shot. Fly around them.
- **Comets** cross the screen at a slant from the second stage on Hard and the
  third stage otherwise.
- **UFOs** arrive from the second stage. They keep pace with the rocket and
  drop slime, which can be shot too. Two hits (one on Easy) chase one off and
  pay a gem.
- One power-up floats in each stage: a **bubble shield** that takes one hit or
  a **twin laser** that fires two beams for eight seconds.

The rocket has three hearts in each of its three stages. With none left the
stage starts again a little slower, with the same layout, and the gems from
that attempt are lost. A refuelling sum after the first two stages works as in
the flights, and one that is right first time gives a bubble for the next
stage. Finishing earns one star, losing at most five hearts in the whole game
two, and at most two hearts three. The rocket wears the paint of the chosen
plane. No two games have the same layout.

### On an iPad

Open the link in Safari, tap Share, then "Add to Home Screen". It then opens full
screen like an app. Progress is stored on that iPad; use Export and Import in the
parent corner to move it to another device.

## Run it locally

JavaScript modules need a web server, so opening `index.html` from the file system
does not work. Any static server will do:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
# then open http://127.0.0.1:8000/
```

## Tests

```sh
node tests/arithmetic.test.mjs
node tests/rewards.test.mjs
node tests/adventures.test.mjs
node tests/games.test.mjs
node tests/rocket.test.mjs
node tests/campaign.test.mjs
node tests/expedition.test.mjs
node tests/playback.test.mjs
node tests/spectacle.test.mjs
```

The spectacle suite draws the light of all 29 crossings and 180 level endings on a recording canvas and checks that each replays exactly, shows only the earned stars and limits tapped fireworks. The playback suite tests simulated frames, cancellation, progress tokens and parent statistics. The expedition suite checks 29 crossings, transitions, bridge counts, the artwork, egg counts, sticker identities, route variety, 360 ring courses, steering and gem credit. The other suites check the arithmetic, number ranges, answer choices, reward rotation,
path unlocks, fixed route lengths, backups, scene rendering, bonus progress, legacy saves and release locks. The games suite builds 24 layouts of every flight leg and checks that the safe line is always clear by pointer and by keyboard on all three difficulties, that holding one height never finishes a leg, and how gems, power-ups, rescues, landing and the gem total behave. The rocket suite builds 24 layouts of every stage on each difficulty and flies them with a simulated pilot: a careful pilot always arrives, a rocket that stands still never does, and it checks every hazard, the laser, power-ups, retries and the save. No dependencies.

## Project layout

```
index.html                 one page; every screen renders into #app
art/                       title painting, kingdom map, two panoramas and six sprite sheets
css/                       layout, theme variables and reward player styles
js/main.js                 entry point: registers screens, starts the app
js/core/                   shared engine and arithmetic campaign saves
  config.js                development access, reward frequency and difficulty
  app.js                   screen manager, browser Back handling
  session.js               one round, retries and stars
  storage.js               saved progress (localStorage), export and import
  progress.js              unlocks, stickers, tricky facts, review rounds
  themes.js                themes as data
  i18n.js                  Finnish and English strings
  audio.js                 synthesised sound effects, optional read-aloud
  dom.js, random.js        small helpers
js/screens/                screens and shared question controls
js/games/                  catalogue, flight and rocket simulations, artwork, controls and memory game
js/adventure/              cast, terrain, timeline, answer and star travel, parade
  fx.js, crossfx.js        Canvas effects engine and the light layer of a crossing
  celebration.js           the full-screen level ending
  crossings/               registry and per-guide obstacle scenes
js/rewards/                scenery, characters, animation timelines and player
js/modules/                the subjects
  index.js                 the list of subjects
  arithmetic/              levels.js, questions.js, nests.js, visuals.js, index.js
tests/arithmetic.test.mjs  checks every level
docs/ARCHITECTURE.md       contracts, data format, curriculum reasoning, ideas
```

## Extending it

**Add a level to arithmetic.** In `js/modules/arithmetic/levels.js`, add a generator
to `G` and an entry to `LEVELS`. Append its ID to the appropriate path in `categories`.
Add its number limit to `tests/arithmetic.test.mjs`.

**Add a subject.** Create `js/modules/<name>/index.js` exporting a module object with
the same shape as `js/modules/arithmetic/index.js`, then add it to the array in
`js/modules/index.js`. See the [module contract](docs/ARCHITECTURE.md#module-contract) and [remaining arithmetic assumptions](HANDOFF.md#development-beyond-the-artwork) before reusing the matching controls and campaign rewards.

**Add a traveller.** Follow the [crossing guide](docs/ARCHITECTURE.md#building-a-crossing).
Register the guide and actions in `js/adventure/cast.js` and
`js/adventure/crossings/index.js`. Add poses and anchors in `paint.js`,
scenery in `vistas.js` and the ledge in `route.js`. Check the guide mappings
in `comet.js`, `procession.js`, `js/core/audio.js` and `js/screens/map.js`.
Give each action Finnish and English names in `js/screens/adventurePreview.js`.
Keep lesson IDs independent of the cast.

**Add a language.** Add a block to `STRINGS` and an entry to `LANGS` in
`js/core/i18n.js`, and add that language to the `{ en, fi }` title objects in themes
and modules.

## For AI reviewers

This repository is meant to be read by AI assistants so they can suggest improvements.
Start with [the handoff](HANDOFF.md) and [architecture](docs/ARCHITECTURE.md), then `js/modules/arithmetic/levels.js` (the
curriculum) and `js/screens/play.js` (the main interaction). Useful things to review:

- Is the level progression right for a six-year-old who starts out knowing sums within 10?
- Are the wrong answer choices in `questions.js` the mistakes children really make?
- Is the feedback gentle and motivating enough? What would make a child want to come back?
- What should the next subject be, and does the module contract support it?

Please keep to the constraints: no build step, no dependencies, no network calls,
child-first interaction (large targets, almost no reading), and nothing personal in
the repository.
