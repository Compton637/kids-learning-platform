# Tähtipolku · Handoff for Claude and other contributors

**14 December 2026 · [PR #5 implementation](https://github.com/Compton637/kids-learning-platform/pull/5) · [PR #4 design review](https://github.com/Compton637/kids-learning-platform/pull/4) · [Play the main build](https://compton637.github.io/kids-learning-platform/)**

Start a fresh branch from the latest `main` and open a new pull request. PR #5 includes the design review from PR #4. The review describes the game **before** the rebuild. Use this handoff and the [architecture guide](docs/ARCHITECTURE.md) for current behaviour.

Tähtipolku teaches a six-year-old through short, untimed arithmetic rounds. Finnish is the default language. Keep English available, reading demands low and retries gentle. The target devices are an 11-inch iPad Pro (M5) with touch or a Magic Keyboard and a 16-inch MacBook Pro (M5 Pro) with a trackpad and keyboard. Both use Safari.

## What changed in PR #5

| Change | Why it matters | Where to start |
| --- | --- | --- |
| Reworked 24 crossings and added a wrist grapple, music box, mushroom, bubble and aurora. | A child should see who acted, what moved and why the path is clear, even with sound off. | [Crossing registry](js/adventure/crossings/index.js) and [timing](js/adventure/timeline.js) |
| The solved answer travels to the guide. Three bridges build the solved count and show equal groups for small products. | The maths has a visible consequence. The bridge must look the same for every possible answer until the question is solved. | [Subject hooks](js/modules/arithmetic/index.js) and [grouped lights](js/adventure/crossings/groups.js) |
| Every second answer adds a follower. Each landing lights a beacon and advances the constellation. The result and map carry the celebration forward. | The child can see progress without reading a counter. A hint or retry still moves the guide after success. | [Procession](js/adventure/procession.js), [result](js/screens/result.js) and [map](js/screens/map.js) |
| Rescue landings, rocket docking, memory matches and Star flight gained visual and sound feedback. | The player can see where a pickup or match went. Keep the existing collision, rescue and scoring rules when adjusting art. | [Mini-games](js/games/) and [Star flight](js/adventure/comet.js) |
| Parents can compare scenes, adjust midpoint flights, enable music and compare first tries after a flight with other answers. | Families can tune interruptions and check how easily a child returns to maths. The comparison is descriptive and stays on the device. | [Preview](js/screens/adventurePreview.js), [parent controls](js/screens/parent.js) and [saved data](docs/ARCHITECTURE.md#saved-data) |

**Owner choices.** Keep crossings automatic. Include the helper drone, followers and count-linked bridges. Music starts off. Keep all 28 levels open during development. The game still uses the original painted sheets. [Remaining art choices](#remaining-art-choices) explains the trade-offs.

**Scope for the next contributor.** Work can include [teaching, progression, accessibility, controls and future subjects](#development-beyond-the-artwork) as well as artwork. Read [AGENTS.md](AGENTS.md) for project rules, [CLAUDE.md](CLAUDE.md) for the decision table and manual checks, and the [README](README.md) for the player's view. The [previous handoff](https://github.com/Compton637/kids-learning-platform/blob/62813dcfd193daf161095e11b2da06cc4688f94b/HANDOFF.md) records the state after PR #3.

## Try these three things first

1. **Vanhemmille → Seikkailujen esikatselu** opens the same renderer as a lesson. Compare the robot’s **Magneettisilta** and **Rakettikengät** with the princess’s **Lohikäärme** and **Taikaletti**. All 29 choices are available. Try 0.25× playback, drag the slider, open **Kuvasarja** or **Kiintopisteet** and toggle **Loppuhuipennus**. On a counting bridge, compare **Vastaus → 2 × 3** with **3 × 2**. Switching scenes cancels playback. The preview leaves scores, gems, fact history and guide rotation alone.
2. **Kertolasku → Pesät ja munat** on a fresh save shows an unscored example. Try a mistake, the crystal ball and a correct answer. Then inspect a later multiplication level before and after finishing the introduction.
3. **Map → gold star** opens a practice flight with no payout when system Reduce Motion is off. Set **Tähtilento → Joka tasolla** and compare it with the flight after the third answer of a five-question animated lesson. Catch one ring, select **Jatka** and finish the lesson. Only completion credits the ring.

## Learning decisions carried forward from PR #3

- **Find the result first.** A child who can solve `6 + 4 = ?` may still be learning what `4 + ? = 10` asks. **Vanhemmille → Puuttuvat luvut** defaults to off, including on older saves. [Arithmetic](js/modules/arithmetic/index.js) adapts the examples, titles, questions and review eligibility for `bonds10`, `missing10` and `missing20`. Totals of 8–10 in `bonds10` prevent guessing 10 every time. Old facts remain saved for when a parent switches the setting on.
- **See equal groups before calculating a product.** Two nests of three model `2 × 3`. In [nests.js](js/modules/arithmetic/nests.js) each egg is placed separately from the question data. The first factor counts nests, the second counts eggs in one nest. Each distractor changes one count. Reversed pairs or equivalent products would make the choice ambiguous. The three expressions remain available in number-pad mode and work with arrows and Enter.
- **Practise the right skill.** Seeing the nests is part of the task. Revealing counts or retrying makes an answer assisted. [Fact keys](js/modules/arithmetic/questions.js) distinguish recognising `4*3|g` from computing `4*3|r`, so reviews can revisit the actual difficulty. [The question panel](js/screens/question.js) serves both lessons and game stops. In a normal calculation, each unit in a ten-frame has an unnumbered counter.
- **Keep all 28 levels testable.** Until `nests` has stars, `prepareRound` puts up to three picture matches before product questions, retaining missed pictures in reviews and keeping the round length fixed. Both stops of a multiplication mini-game therefore use pictures. Completing the introductory level itself ends this warm-up. Division is unchanged.

## Journeys, practice and rewards

The painted map connects the levels. A guide choice applies to one round so a favourite is easy to find and the rotation continues. [The cast](js/adventure/cast.js) shares the same maths progress. [The route planner](js/adventure/route.js) uses the level index for the first obstacle, then varies the order between visits without repeating adjacent actions. This gives a familiar opening and variety on replays.

| Guide | What happens after a correct answer |
| --- | --- |
| Robot | A lens on a helper drone sends sonic rings into a crystal or cuts a hatch. A hand magnet builds a bridge. Rocket boots and a wrist grapple clear gaps. |
| Princess | A whistle calls a dragon. Seeds grow lilies, a braid catches a ring, a carpet unrolls, a winch lowers a drawbridge and a music box builds a path. |
| Fox | The fox catches a vine over a crocodile, calls turtles, triggers a plate, rolls a log, unlocks a temple door and bounces on a mushroom. |
| Unicorn | The horn draws a rainbow, raises crystals or changes clouds. Wings fold after flight. The unicorn kicks a gem into water or rides a bubble. |
| Penguin | The penguin calls a whale, slides on its belly, freezes a wave, sails an ice floe, breaks an ice wall with a snowball or rides the aurora. |

[Star flight](js/adventure/comet.js) gives a short, skippable coordination challenge at the midpoint. Steer through seven rings with touch, mouse or arrows. **Jatka** or Escape keeps the rings already caught. Misses have no penalty. Reviews and lessons with motion disabled skip it. The separate full mini-games are still available directly and as a reward every third completed arithmetic level, including replays.

[Rocket controls](js/games/rocketpilot.js) separate steering from firing because trying to do both with one drag caused accidental shots. One finger drags while another can use **Ammu**. A short tap on the field still aims and fires. A keyboard uses ←/→, Space once per shot and P to pause. Difficulty changes the action independently of the selected maths level.

## How the crossings work

The [original design review](docs/ANIMATION_PLAN.md) describes the earlier game. Its central problem was that the character stood still while the blockage went away. Watch a crossing with the sound off. A child should be able to point to the tool or action that opened the path.

1. **Keep the maths in the subject.** [Play](js/screens/play.js) passes the solved count and optional group size to a scene only after success. [Delivery](js/adventure/delivery.js) projects from the solved blank or the selected nest expression to the guide, then from the next star to a header diamond. Counted sections never reveal the answer early. For `2 × 3` the bridge shows two groups of three lights. An expression match, missing operand, result outside 2–10 or subject without the hook gets the ordinary scene.
2. **Use one clock.** [Timeline](js/adventure/timeline.js) groups power, preparation, action, impact, response, travel and landing into millisecond windows. The world holds briefly on contact. Local light, shake and [sound](js/core/audio.js) follow the same timetable. The first use of a crossing takes 3.03–3.52 seconds. Repeats within that round take about 15% less with a floor of 2.6 seconds. A finale adds 1.48 seconds. The next question waits another 250 ms. With travel off or Reduce Motion on, contact holds for 600 ms and dissolves into the landing.
3. **Keep the art attached.** [Paint](js/adventure/paint.js) records crop bounds and pose landmarks for the existing paintings. [Cast](js/adventure/cast.js) clips moving joints, tails, capes and a scarf from those paintings. A six-phase stride reuses three painted steps with lift and bounds. The dragon and whale move in parts. Tools, break states, new scenery, feathers and particle effects use SVG. This preserves the guides' appearance and avoids downloading another set of sheets.
4. **Build a whole journey.** [Route](js/adventure/route.js) keeps the 960 × 348 camera and renders past and future ledges at their resting positions. [Procession](js/adventure/procession.js) lights a beacon and adds a star to a constellation each step. A follower joins every second answer. The finale brings the parade together. First-try runs get extra sparkles with no change in payout. A mistake leaves progress intact.
5. **Leave the controls alone during crossings.** The guide starts moving after a correct answer without asking for a second tap. Parents can choose a midpoint flight every level (default), on alternate levels or never. Alternation uses the number of completed campaign rounds across paths, including replays. Quitting early does not advance it. The separate bonus game still comes every three completions. [Storage](js/core/storage.js) keeps separate totals for the first solved question after returning and for all other regular lesson questions. A skipped flight still counts as a return. Small samples and different question mixes make this a descriptive comparison only. No individual flight log is saved.

To add a crossing, create one module in [crossings](js/adventure/crossings/), register it in [index.js](js/adventure/crossings/index.js), add its ID to [cast.js](js/adventure/cast.js) and its two labels to [the preview](js/screens/adventurePreview.js). Follow the [entry contract](docs/ARCHITECTURE.md#building-a-crossing). Keep resting props stable and use the exact emitter anchor for the effect. [Stage](js/rewards/stage.js) mounts once for playback or scrubbing. [Particles](js/adventure/particles.js) derives movement from time and seed. Never build a new DOM tree on each frame.

### Other reward moments

- The [result](js/screens/result.js) animates the parade, sticker, star stamps and gem counter. The [map](js/screens/map.js) walks the guide along the actual path and marks the level with its beacon. Older completions retain their stars and use a gold marker until replayed.
- [Rescue flights](js/games/art.js) add trails, a landing sequence and passenger reunions. [Rocket Run](js/games/rocketart.js) adds debris, saucer reactions and docking details. [Memory](js/games/pairs.js) collects matches on a shelf. Star flight puts rings into a growing emblem. Retain the hit areas, control rules and payout checks below.
- [Homecoming](css/homecoming.css) and [motion](css/motion.css) load after [expedition](css/expedition.css). Keep the lesson still enough to concentrate once the next question appears.

### Remaining art choices

The new scenes adapt the 24 original actions and add one extra for each guide. This implementation combines the connected phases of PR #4 in one playable change. The original design document also suggests alternative scenes, extra poses and new paintings. The existing five paintings per guide remain the source. A painted seated pose, bespoke running frames and painted wing layers could improve the artwork further. Test them against the anchor view and compare foot contact and rider placement before replacing the current layers. The [trick book](js/rewards/) retains its separate films.

## Development beyond the artwork

### Useful next checks

- **Can the child explain the scene?** At normal speed with sound muted, try the sonic drill, the dragon and the whale. Ask what let the traveller cross. If a moment is unclear, inspect the contact pose and the effect’s starting point before adding detail.
- **Does a flight interrupt learning?** Compare a five-question round with and without a midpoint flight. Watch how easily the child recognises the next task. The [parent report](js/screens/parent.js) groups answered questions, including those from unfinished lessons. It excludes reviews and full mini-games.
- **Are the controls comfortable?** Compare one-finger steering, a second finger on **Ammu**, and arrows with Space. Test a rotation and a background interruption. A held key or released finger must not leave the craft moving or firing.
- **Can the family resume?** Check a prior save and a fresh save separately. Confirm best stars, sticker slots, gems, plane selection and a pending bonus survive a reload and an export/import round trip. Use synthetic data for tests.

### Where to make changes

- **Teaching.** Start in [levels.js](js/modules/arithmetic/levels.js), [questions.js](js/modules/arithmetic/questions.js) and [visuals.js](js/modules/arithmetic/visuals.js). Check whether wrong choices reveal a real misunderstanding. A useful playtest is whether a child can recognise four groups of three without the count hint, then solve a small product. Observe whether a midpoint flight helps the return to maths or breaks concentration.
- **Progress.** [The session](js/core/session.js) records a fact when solved. [Play](js/screens/play.js) saves the round on the last correct answer, before the final landing. Exiting early retains fact practice. [Storage](js/core/storage.js) credits stars, gems, rings and bonus eligibility together. A five-question round with four independent answers earns two stars and 14 gems before rings. Review earns answer gems only and never advances the bonus counter. Full games save under `arcade`. Each unaided maths stop adds two gems to the collected total. An earned bonus doubles both amounts.
- **Compatibility.** Preserve `starTrail.v1`, module, level, game and plane IDs, and the flat level order. `nests` was appended in storage and put first on the multiplication path to preserve all 27 previous sticker positions. Add new levels at the end of the flat list and order them through categories. [DEVELOPMENT_OPEN_LEVELS](js/core/config.js) keeps all levels playable during development without granting stars. The normal unlock rules are in [progress.js](js/core/progress.js).
- **A future subject.** Start with [the module contract](docs/ARCHITECTURE.md#module-contract) and [registry](js/modules/index.js). Some shared screens still assume arithmetic. [Play](js/screens/play.js) checks `nests` and displays `2 × 3`, [the map](js/screens/map.js) special-cases its label and [the panel](js/screens/question.js) splits expressions at ` × `. Move subject-specific formatting and examples behind module hooks before reusing matching for words. [Games](js/screens/games.js), [bonus tickets](js/screens/bonus.js) and storage currently use arithmetic levels. Decide how a new subject earns and resumes a bonus before changing that logic.
- **Tuning.** Gem rates, aircraft unlock thresholds, automatic plane selection and rocket difficulty are adjustable design choices. Keep maths untimed and let a retry advance the same question. Use an isolated test save and keep personal information, exported saves and private preview addresses out of the public repository.

## What to preserve in the games

- [Rescue flights](js/games/flight.js) use seeded layouts. The safe line `guideY` must stay clear on touch and keyboard at each difficulty. Holding a fixed height must fail. Preserve the two passenger seats and keep the rescued animals visible.
- [Rocket run](js/games/rocket.js) uses a 600 × 720 field with seven lanes. A careful pilot can pass. Standing still must fail. On Normal and Hard, firing from one spot must also fail. Three lost hearts restart the same layout more slowly so the player can learn it.
- [Memory](js/games/pairs.js) keeps the board through a maths stop. Each full game has two stops. Solving one unaided gives a temporary shield or a peek at the hidden cards. Mini-game stars and full-game scores stay separate from lesson stars.
- Keep the moving parts in the SVG scenes named consistently. The controllers reuse them each frame. Trigger effects from existing simulation events and cancel timers, animation frames and input handlers when leaving a screen. Keep essential information visible without sound or motion.

## Verification

Run from the root with a recent Node version and Python 3. The game itself has no build step, external packages, analytics, accounts or remote model calls.

```sh
for t in tests/*.test.mjs; do node "$t" || exit 1; done
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local game](http://127.0.0.1:8000/) and use [the ten manual checks](CLAUDE.md#quick-verification). Test Finnish and English, touch and keyboard, motion on and off, and an older save as well as a fresh one. Save data belongs to each browser origin. The owner-only preview is a separate deployment. For static copies include `index.html`, `manifest.webmanifest`, `icons/`, `css/`, `js/` and the complete `art/` directory.

- **This implementation.** All eight Node suites passed, including 290 route clips, 261 adjacent transitions, and simulated playback and cancellation for 29 crossings. An offline SVG check rendered contact and travel for all 29. The local browser showed the Finnish controls, a 1194 × 834 nine-frame grid, and the multiplication example, hint and answer. Its display callbacks stalled, so an isolated test page supplied a simulated frame clock. A five-question robot lesson with a retry returned from Star flight, paid two stars, marked the map and reported 1/1 after flight and 3/4 otherwise. The frame meter also reported the supplied 40 ms intervals correctly. These checks do not establish device performance. The test clock is absent from the game.
- **14 December, previous build.** All seven Node suites passed on the PR #3 game code with Node 24.24.0. They cover arithmetic, campaigns, saves, adventures, reward scenes, 360 ring courses, rescue flights and rocket stages. [Tests](tests/) include checks for picture counts, distinct stickers, reachable courses and gem credit.
- **13 December.** The [PR verification notes](https://github.com/Compton637/kids-learning-platform/pull/3) report 506 checks in a temporary macOS Safari 27.2 harness with isolated storage. Coverage included both languages, several screen sizes, all 24 preview choices, reduced motion, sound, keyboard, synthetic pointers and refuelling. The harness was temporary, so the repository suites alone do not reproduce the Safari run.
- **Open.** Test on a physical 11-inch iPad Pro in Safari. Try steering and firing simultaneously, releasing one finger while moving the other, rotating, returning after an audio interruption and playing with a hardware keyboard. Repeat on the MacBook in Safari with the trackpad and keyboard. On both devices, compare the dragon and magnetic bridge at 1× and with Finale enabled. Record the average frame interval, worst interval and number over 25 ms from the preview. Check that the next question accepts input after landing. Earlier Safari checks cover PR #3 only.

The game saves to this browser and site address. A private preview, GitHub Pages and localhost each have their own progress. Updating `main` does not refresh the separate private preview. Do not copy test fixtures or family saves into a deployment.

For the next change, update this handoff, the relevant decision in [CLAUDE.md](CLAUDE.md) and the [player instructions](README.md). Open a pull request against `main` and leave merging to the owner unless asked.
