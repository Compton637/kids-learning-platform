# Tähtipolku · Handoff for Claude and other contributors

**14 December 2026 · [PR #3](https://github.com/Compton637/kids-learning-platform/pull/3) · [Play the main build](https://compton637.github.io/kids-learning-platform/)**

Start from the latest `main` on a fresh branch. Read [AGENTS.md](AGENTS.md) for the repository rules and [CLAUDE.md](CLAUDE.md) for tuning controls and the Safari checklist. Use the [README](README.md) for player instructions and [architecture](docs/ARCHITECTURE.md) for the curriculum, question format and save schema. The [earlier handoff](https://github.com/Compton637/kids-learning-platform/blob/47d1e8a21363ddb2a445ff17b490ebf71cac6950/HANDOFF.md) preserves the detailed history of PRs #2 and #3.

This is a Finnish-first learning game for a six-year-old. The next contributor can work across teaching, game design, controls, accessibility, performance and art. **The main opportunity in the animation is to show the guide solving the obstacle.** A child should be able to tell what blocked the path, what the guide did and why it is safe to cross. The arithmetic stays untimed, with little reading and a gentle retry.

## Try these three things first

1. **Vanhemmille → Seikkailujen esikatselu** opens the same renderer as a lesson. Compare the robot’s **Magneettisilta** and **Rakettikengät** with the princess’s **Lohikäärme** and **Taikaletti**. All 24 guide and crossing combinations are available. Switching scenes cancels playback. The preview leaves scores, gems, fact history and guide rotation alone.
2. **Kertolasku → Pesät ja munat** on a fresh save shows an unscored example. Try a mistake, the crystal ball and a correct answer. Then inspect a later multiplication level before and after finishing the introduction.
3. **Map → gold star** opens a practice flight with no payout. Compare it with the flight after the third answer of a five-question animated lesson. Catch one ring, select **Jatka** and finish the lesson. Only completion credits the ring.

## What changed and why

### Learning and feedback

- **Find the result first.** A child who can solve `6 + 4 = ?` may still be learning what `4 + ? = 10` asks. **Vanhemmille → Puuttuvat luvut** defaults to off, including on older saves. [Arithmetic](js/modules/arithmetic/index.js) adapts the examples, titles, questions and review eligibility for `bonds10`, `missing10` and `missing20`. Totals of 8–10 in `bonds10` prevent guessing 10 every time. Old facts remain saved for when a parent switches the setting on.
- **See equal groups before calculating a product.** Two nests of three model `2 × 3`. In [nests.js](js/modules/arithmetic/nests.js) each egg is placed separately from the question data. The first factor counts nests, the second counts eggs in one nest. Each distractor changes one count. Reversed pairs or equivalent products would make the choice ambiguous. The three expressions remain available in number-pad mode and work with arrows and Enter.
- **Practise the right skill.** Seeing the nests is part of the task. Revealing counts or retrying makes an answer assisted. [Fact keys](js/modules/arithmetic/questions.js) distinguish recognising `4*3|g` from computing `4*3|r`, so reviews can revisit the actual difficulty. [The question panel](js/screens/question.js) serves both lessons and game stops. In a normal calculation, each unit in a ten-frame has an unnumbered counter.
- **Keep all 28 levels testable.** Until `nests` has stars, `prepareRound` puts up to three picture matches before product questions, retaining missed pictures in reviews and keeping the round length fixed. Both stops of a multiplication mini-game therefore use pictures. Completing the introductory level itself ends this warm-up. Division is unchanged.

### Journeys, practice and rewards

The painted map connects the levels. A guide choice applies to one round so a favourite is easy to find and the rotation continues. [The cast](js/adventure/cast.js) shares the same maths progress. [The route planner](js/adventure/route.js) uses the level index for the first obstacle, then varies the order between visits without repeating adjacent actions. This gives a familiar opening and variety on replays.

| Guide | What happens after a correct answer |
| --- | --- |
| Robot | Two pulses crack a crystal, a magnet extends a bridge, rocket boots clear a gap, or a beam separates a hatch. |
| Princess | A dragon swoops down, flowers form a bridge, the braid catches a hook, a carpet lifts off, or crystal steps appear. |
| Fox | A vine swing, steps, a trap, a raft and a gate form the jungle route. |
| Unicorn | Rainbow, crystal steps, a cloud bounce, wings and a gate form the sky route. |
| Penguin | A whale ride, ice slide, crystal steps, raft and gate form the ice route. |

[Star flight](js/adventure/comet.js) gives a short, skippable coordination challenge at the midpoint. Steer through seven rings with touch, mouse or arrows. **Jatka** or Escape keeps the rings already caught. Misses have no penalty. Reviews and lessons with motion disabled skip it. The separate full mini-games are still available directly and as a reward every third completed arithmetic level, including replays.

[Rocket controls](js/games/rocketpilot.js) separate steering from firing because trying to do both with one drag caused accidental shots. One finger drags while another can use **Ammu**. A short tap on the field still aims and fires. A keyboard uses ←/→, Space once per shot and P to pause. Difficulty changes the action independently of the selected maths level.

## Where to improve the animation

**Start with [the animation plan](docs/ANIMATION_PLAN.md).** It reviews all 24 crossings against the owner's feedback that the animations are plain and sometimes illogical, sets rules for cause and effect, lists techniques with timings, redesigns each crossing and proposes an order of work. Nothing in it is built yet. The notes below describe the code as it stands.

**A useful first comparison is the magnetic bridge and the dragon.** The bridge moves in four sections, the field reaches the leading edge and the click coincides with the latch. The dragon currently moves as a single painted image with a change of position, angle and size. An independently moving wing, a dip as the rider lands and a push into the next climb could give the dragon weight. Check that the rider stays seated and lands on the same ledge where the next question begins. These are suggestions for a future pass.

| Work area | Implementation and constraints |
| --- | --- |
| Guide poses | [paint.js](js/adventure/paint.js) maps six transparent sheets in [art/](art/) to crops. [cast.js](js/adventure/cast.js) selects five poses per guide. Frame 0 is rest, 1–3 are steps and 4 is airborne. The last coordinate in a pose crop anchors the feet horizontally. Check foot contact across frames, even when hair or a cape changes the bounding box. |
| Timing and camera | [route.js](js/adventure/route.js) uses a 960 × 348 scene. Time `t` runs from 0 to 1. Travel `u(t)` starts after the setup. The pulse, magnet and light beam wait until 49% so the child sees the cause before the crossing. Durations range from 2.42 to 3.25 seconds. Keep neighbouring obstacles still and match the last frame to the next start. |
| Effects and sound | [engineering.js](js/adventure/engineering.js) handles machinery, exhaust and fragments. [fables.js](js/adventure/fables.js) handles companions, braid, steps and trails. [stage.js](js/rewards/stage.js) calls [crossingSound](js/core/audio.js) from the same clock, so a change in timing should update both contact and sound. Check cancellation, mute and Reduce Motion. |
| Setting and interface | [vistas.js](js/adventure/vistas.js) layers atmospheric movement over panoramic backgrounds. [starlight.css](css/starlight.css) and [expedition.css](css/expedition.css) load after the base styles. Test the actual lesson and the parent preview. Keep the question, hints and answers easy to read while the camera moves. |
| Shared art | [index.html](index.html) defines the sheets. SVG uses `sprite` and Canvas uses `stamp` with the same crop data. If a sheet changes, update its dimensions and crop rectangles together. Verify there is no bleed from adjacent frames. Keep nests and eggs separate, and check all 28 pins. The [trick book](js/rewards/) retains its own jointed films. |
| Full mini-games | [Flight artwork](js/games/art.js) and [rocket artwork](js/games/rocketart.js) build SVG scenes once and update named parts. [Flight](js/games/flight.js) and [rocket](js/games/rocket.js) own hit areas and movement. Keep the visible edges aligned with those areas. Verify both input methods and every difficulty after resizing a craft or obstacle. |

For a new crossing, add the action to the relevant route in [cast.js](js/adventure/cast.js), name it in both languages in [adventurePreview.js](js/screens/adventurePreview.js), then wire its motion, obstacle and sound into the timeline. Check the resting obstacle in the distance, the active crossing and the frame just after landing. A still preview samples 49% of the action. With motion off, lesson play shows the landing.

## Development beyond the artwork

- **Teaching.** Start in [levels.js](js/modules/arithmetic/levels.js), [questions.js](js/modules/arithmetic/questions.js) and [visuals.js](js/modules/arithmetic/visuals.js). Check whether wrong choices reveal a real misunderstanding. A useful playtest is whether a child can recognise four groups of three without the count hint, then solve a small product. Observe whether a midpoint flight helps the return to maths or breaks concentration.
- **Progress.** [The session](js/core/session.js) records a fact when solved. [Play](js/screens/play.js) saves the round on the last correct answer, before the final landing. Exiting early retains fact practice. [Storage](js/core/storage.js) credits stars, gems, rings and bonus eligibility together. A five-question round with four independent answers earns two stars and 14 gems before rings. Review earns answer gems only and never advances the bonus counter. Full games save under `arcade`.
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

Open [the local game](http://127.0.0.1:8000/) and use [the nine manual checks](CLAUDE.md#quick-verification). Test Finnish and English, touch and keyboard, motion on and off, and an older save as well as a fresh one. Save data belongs to each browser origin. The owner-only preview is a separate deployment. For static copies include `index.html`, `manifest.webmanifest`, `icons/`, `css/`, `js/` and the complete `art/` directory.

- **14 December.** All seven Node suites passed on the PR #3 game code with Node 24.24.0. They cover arithmetic, campaigns, saves, adventures, reward scenes, 360 ring courses, rescue flights and rocket stages. [Tests](tests/) include checks for picture counts, distinct stickers, reachable courses and gem credit.
- **13 December.** The [PR verification notes](https://github.com/Compton637/kids-learning-platform/pull/3) report 506 checks in a temporary macOS Safari 27.2 harness with isolated storage. Coverage included both languages, several screen sizes, all 24 preview choices, reduced motion, sound, keyboard, synthetic pointers and refuelling. The harness was temporary, so the repository suites alone do not reproduce the Safari run.
- **Open.** Test on a physical 11-inch iPad Pro in Safari. Try steering and firing simultaneously, releasing one finger while moving the other, rotating, returning after an audio interruption and playing with a hardware keyboard. Check frame pacing on a busy crossing and how easy it is to resume the maths. Simulated input leaves those questions open.

For the next change, update this handoff, the relevant decision in [CLAUDE.md](CLAUDE.md) and the [player instructions](README.md). Open a pull request against `main` and leave merging to the owner unless asked.
