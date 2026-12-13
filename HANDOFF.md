# Handoff, 13 December 2026

Written by Claude for whoever continues from here: ChatGPT, another assistant or a person. It covers the second pull request, the reasons behind each change, how the pictures and animations are built, and what is still open.

This page is a snapshot. The living pages are:

| Page | Use it for |
| --- | --- |
| [CLAUDE.md](CLAUDE.md) | The current decisions in one table, where to tune each one, and the manual verification steps. Despite its name it is the shared page for every contributor. Update it when behaviour changes. |
| [README.md](README.md) | What the player sees and does, game by game. |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | The subject contract, the curriculum, the save format and how each game is put together. |

## Where things stand

- `main` holds everything described here. [Pull request #1](https://github.com/Compton637/kids-learning-platform/pull/1) was the adventure and mini-game rework. [Pull request #2](https://github.com/Compton637/kids-learning-platform/pull/2) is the work on this page.
- GitHub Pages serves `main` at https://compton637.github.io/kids-learning-platform/ and redeploys about a minute after a push.
- The game has 27 arithmetic levels on five paths and five mini-games: three rescue flights, the rocket run and a memory game.
- All six test suites pass. Browser checks were done in headless Chromium only. **Nobody has tested on the physical iPad or in Safari yet.**
- The private preview that CLAUDE.md mentions in its last section was not touched. It is behind `main` now.

## What the owner asked for

These came from the owner during this work. They explain most of the choices below.

- The child must have to think. A picture is help, never a way to count out the answer. This is why an answer with the picture open pays no gems.
- She plays console games and handles real game mechanics. The mini-games may be detailed and demanding. The old flight was called repetitive because it was the same clouds every time.
- The platform should be intuitive, varied enough to stay interesting, and make her want to come back to the maths.
- Every number on screen has to explain itself. A bare "0–10" on a banner next to a bare "9 − 4" under a level read like two unrelated sums.
- Finnish first. If anything is ever spoken aloud it must sound natural, so device text-to-speech stays off by default.
- She plays by touch on an iPad. The owner tests with a mouse and keyboard, so both always have to work.
- Personal use, no accounts, nothing to install. The repository is public so that several assistants can read it. Keep names, photos, save backups and other family details out of it.

## What changed in pull request #2 and why

### Bugs fixed first

| Bug | Fix | Where |
| --- | --- | --- |
| Two levels gave the same sticker. | Every level has its own. The first 24 are unchanged, so old saves keep their stickers. | [progress.js](js/core/progress.js) |
| Multiplication and division offered wrong answers nobody would pick (4 × 5 with "2"). | Choices come from the neighbouring tables. | [questions.js](js/modules/arithmetic/questions.js) |
| Sound could stay silent on an iPad after a call or an app switch. | The audio context is resumed whenever it is not running. | [audio.js](js/core/audio.js) |
| A two-finger touch could zoom the page in the middle of a game. | Pinch is blocked outside the parent area. | [main.js](js/main.js), [styles.css](css/styles.css) |
| Maps without a review round showed the word "false". | The review button is only added when there is one. | [map.js](js/screens/map.js) |

### Flights are different every time

Each leg used to be a fixed course. `makeLeg` now builds it from a seed: lanes, storm fronts to pass over or under, a cloud that swells and shrinks, gaps between two fronts, tunnel squeezes, and caverns with a floating boulder and a second way round it. One seed lays out all three legs, which go from day through dusk into night. Six kinds of animals wait on the islands.

Two promises keep a random layout fair, and the tests hold both for 24 seeds per leg: the line `guideY` is always clear on every difficulty, by pointer and by keyboard, and holding one height never finishes a leg.

### Gems and planes tie maths to the games

Before, maths and games only met at the bonus invitation. Now both pay into one total:

- Maths pays 2 gems for each answer that is right first time without the picture, and 3 per star.
- A game pays what was collected in it. A bonus game that was earned with three levels pays double.
- The total is never spent and never falls. It opens five more planes at 40, 150, 300, 500 and 750. Nothing can be bought, so nothing can be lost or regretted.
- A sum at a game stop that is right first time gives a prize inside the game: a bubble shield for the next leg or stage, or a short look at the hidden cards.

Rates are in [config.js](js/core/config.js), the wallet in [storage.js](js/core/storage.js), planes in [catalog.js](js/games/catalog.js), and the reward line on result screens in [bonus.js](js/screens/bonus.js). The parent area has a button that adds 100 gems for testing.

### Memory game

A random hand each game, cards that turn over, look-alike cards on Hard, and pairs found in a row pay one, two, then three gems. See [pairs.js](js/games/pairs.js).

### The map says what its numbers mean

Banners now say in words what the sums of a stage share ("Luvut 0–10", "Kymmenylitys"). The chip under a level is one sample sum written as a question ("9 − 4 = ?"). The words are in `WORLDS` and each level's `example` in [levels.js](js/modules/arithmetic/levels.js).

### Rocket run, a second kind of action game

The owner asked for more variety and suggested it: a rocket that flies upwards, avoids asteroids, other space objects and hostile aliens, and shoots a laser with the space bar or a tap. What was built, and why:

| Choice | Reason |
| --- | --- |
| A fixed field of 600 by 720 units with seven lanes, as tall as the screen allows. | An iPad, a laptop and a phone play exactly the same game, and a simulated pilot can test it. |
| A tap first slides the rocket under the finger and then fires. | "Tap the asteroid to shoot it" needs no explanation. A second finger fires without steering. |
| The space bar fires once per press. | The same effort as a tap. Holding the key would make the keyboard far easier than touch. |
| Asteroids break, boulders take two hits, a belt fills every lane. | Shooting has to matter. A belt cannot be dodged. |
| Old satellites cannot be shot. | Steering has to matter too. From Normal up, shooting from one spot never clears a stage. |
| The golden asteroid holds a jewel, and crashing into it gives nothing. | A reason to aim at one particular thing. |
| UFOs keep pace and drop slime from stage two. Comets cross at a slant in stage three, and already in stage two on Hard. | Each stage adds one new idea. |
| Three hearts per stage. With none left the same layout starts again 20% slower. | Failing costs a little and teaches the layout. It never ends the game or the maths. |
| Stars count hearts lost in the whole game. | Finishing always earns one star. Three stars are worth replaying for. |
| Messages and the one button sit on the picture. | Nothing below the field takes height away from it. |

The rules are in [rocket.js](js/games/rocket.js), the drawings in [rocketart.js](js/games/rocketart.js), input and effects in [rocketpilot.js](js/games/rocketpilot.js). [covers.js](js/games/covers.js) picks the poster and the craft for a game, so screens do not need to know which game draws what. The game shelf now shows three games to a row.

## How the pictures and animations are built

There are no image files. Everything is SVG text built in JavaScript, and all sound is synthesised.

### The shared toolkit

[stage.js](js/rewards/stage.js) has small helpers that return SVG strings: `path`, `line`, `oval`, `dot`, `star`, `glint`, `group`, `repeat`, and `at(x, y, scale, rotation, scaleY)` for a transform. `stage()` gives one drawing its own gradient ids through `s.gradient(colors, horizontal)` and wraps the result with `s.compose(art, viewBox)`.

Two ways of animating are built on it:

- **Timelines** for reward scenes, tricks and the adventure cast. `s.move` and `s.fade` take a function of time from 0 to 1, and `compose(...).play(host, ms)` runs them. These live in [js/rewards](js/rewards) and [js/adventure](js/adventure).
- **Retained scenes** for the action games. The whole picture is built once as a string. Parts that move are wrapped in `<g data-part="name">`. `mount(view, run, quiet, plane)` looks the parts up once and returns `{draw, burst, dispose}`. `draw()` runs every frame and only writes `transform`, `opacity` and whether a part is shown, and only when the value changed.

### Where each picture is

| Picture | File | Notes |
| --- | --- | --- |
| Plane, animals, islands, storms, boulder, gems, power-ups, runway, three places at three times of day | [art.js](js/games/art.js) | World height is 520 units. The viewBox width follows the shape of the screen. Layers `clouds`, `ridges`, `hills` and `trees` scroll at different speeds. |
| Rocket, asteroids, satellite, comet, saucer, slime, laser, station, three space backdrops | [rocketart.js](js/games/rocketart.js) | Fixed viewBox of 600 by 720. Layers `far`, `mid` and `near`. Static things sit in one `world` group that scrolls. |
| Paint for the six planes | `planes` in [catalog.js](js/games/catalog.js) | `body` and `trim` gradients, a mark, a horn, glints and a trail. The plane and the rocket both read it. |
| Memory cards | [pairs.js](js/games/pairs.js), [games.css](css/games.css) | The flip turns a card edge-on and swaps the sides, because `backface-visibility` is unreliable inside buttons on iPad Safari. |
| Posters on the shelf and result cards | `cover` in [covers.js](js/games/covers.js) | 740 by 420. The shelf crops to the middle band, so keep the subject there. |
| Layout, HUD chips, buttons, overlays | [games.css](css/games.css), [styles.css](css/styles.css) | Pulses and screen shake use `element.animate` in the controllers. |
| Sounds | `sfx` in [audio.js](js/core/audio.js) | `tone` and `sweep` on Web Audio. No audio files. |

### How an effect gets triggered

A simulation knows nothing about pictures. `tick(run, seconds, axis, emit)` calls `emit` with an event name such as `gem`, `boom`, `crack`, `zap`, `pop`, `bump` or `dock`. The controller ([pilot.js](js/games/pilot.js) or [rocketpilot.js](js/games/rocketpilot.js)) turns each event into a sound, a burst of sparks, a pulse on the HUD, a shake or a short message. A new effect usually only needs a new reaction to an event that already exists.

Sparks are a fixed pool of nodes. `scene.burst(x, y, count, reach)` reuses them, so an explosion never creates DOM nodes during play.

### Rules that keep the games fair and fast

- **Draw to the size the simulation uses.** A collision is a circle or a line in the simulation, not the picture. The rocket's hull is two circles (`hull` in rocket.js) and every object has a radius in `things`. Flight obstacles get their sizes in flight.js. If a drawing grows, change the number too and run the tests.
- **Keep each drawing around its own origin.** The controllers place parts by their centre, and the rocket's nose is where the laser starts.
- **Keep the part names.** `ship`, `flame`, `bubble`, `twin`, `world`, `obj3`, `gem2` and the others are looked up by name. Rocket objects also carry `data-kind`, which lets a browser test read the picture.
- **Nested parts.** The rocket scene hides parts with `display` because a crack inside an asteroid has to vanish with it. The flight scene uses `visibility`, which is fine there because nothing it hides has a tagged child.
- **Reduced motion.** `stillMode()` reads the system setting. Scenes then get `quiet`: no parallax, spinning or sparks. Anything that matters for play must still be visible.
- **Cost.** A frame took 16.7 ms in headless Chromium on Hard with about 1,200 SVG nodes. No SVG filters are used, and their cost on an iPad has not been measured. Measure before adding blur or glow.
- **Never put meaning only in motion or colour.** Messages are short, in Finnish and English, and the HUD repeats what matters.

### Where better graphics would show most

These are plain today and safe to improve without touching the rules:

- Rocket explosions are a ring of glints and a few stone chips. The saucer simply slides in and spins away. Docking is a slide to the station. The space clouds are flat ellipses.
- Flight scenery, the landing and the gem pickup are simple, and the plane has one pose apart from its tilt.
- The home, map and result screens are mostly still.
- Sounds are single tones and sweeps. There is no music.

## Simulations and tests

Each action game is a pure simulation that runs in Node, so the tests can play it.

```sh
for t in tests/*.test.mjs; do node "$t"; done
```

Promises the tests hold. Keep them true:

- Flights: `guideY` is always clear, and holding one height never finishes a leg.
- Rocket: a careful simulated pilot reaches the station on every layout losing at most two hearts, a rocket that stands still never does, and from Normal up neither does one that only shoots.
- Pictures: no drawing contains `NaN`, `undefined` or `Infinity`, for every plane, poster and scene.
- Saves: gems only grow, a closed plane cannot be flown, and older saves load.

For the screen, serve the folder with `python3 -m http.server 8000 --bind 127.0.0.1` and follow the seven steps in [CLAUDE.md](CLAUDE.md#quick-verification). Browser automation needs forced clicks, because animated buttons never count as stable.

## Choices that still wait for the owner

Nothing here was confirmed. Ask before building on them, and expect them to change after the child has played.

- Gem rates and the five plane thresholds.
- A newly opened plane is selected automatically.
- Rocket: three hearts per stage, the star rule, tap to aim and fire, one shot per press of the space bar, and its place as second in the bonus rotation.
- On Easy, a bubble shield can carry a plane through one cloud front without steering, and a rocket that only shoots from the middle can finish a stage with one star.
- All 27 levels are open while the family tests (`DEVELOPMENT_OPEN_LEVELS`).

## Not done

- Testing on the iPad itself, and playtesting with the child. Difficulty was tuned against simulated pilots, not a six-year-old.
- Ideas that were offered and not built: a parent switch for "mini-games only as earned bonuses", a daily goal or streak, and offline use.
- A second subject. The [module contract](docs/ARCHITECTURE.md#module-contract) is ready for one. Bonuses currently use arithmetic levels.

## Working on it

- Start from the latest `main` on a fresh branch and open a pull request. The owner merges unless they ask otherwise.
- To try a branch without merging it, open `https://raw.githack.com/Compton637/kids-learning-platform/<branch or full commit id>/index.html`. The branch form can lag behind a push for a while. The commit form is always current. It keeps its own save, separate from the live site.
- No build step and no dependencies. Plain ES modules run as they are.
- Keep save ids stable: the key `starTrail.v1`, level ids, game ids (`meadow`, `canyon`, `arctic`, `rocket`, `pairs`) and plane ids.
- Every new text needs Finnish and English.
- When behaviour changes, update the affected row in CLAUDE.md and the player instructions in the README.
