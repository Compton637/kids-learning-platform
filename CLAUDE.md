# Tähtipolku development handoff

Updated 13 December 2026 for varied flights, gems, power-ups and planes to collect.

## Start here

Start each new change on a fresh branch from the latest `origin/main`. Run the tests and open a new pull request targeting `main` for review. Leave merging to the project owner unless explicitly asked to merge. [Pull request #1](https://github.com/Compton637/kids-learning-platform/pull/1) records the original adventure and mini-game changes.

The [README](README.md) explains the player experience. [Architecture](docs/ARCHITECTURE.md) covers the subject contract, curriculum and save format.

This is a Finnish-first game for a six-year-old who knows simple addition and subtraction. English can be selected in the parent area. She plays by touch on an iPad and a parent tests with a mouse and keyboard. Keep reading demands low and maths untimed. The runtime uses plain ES modules, original SVG artwork and local sound. No build step, accounts, API keys, model calls or analytics are needed.

## Latest decisions and where to change them

| Question | Current behaviour and reason | Source |
| --- | --- | --- |
| Why are all levels open? | The family needs to test any of the 27 missions. `DEVELOPMENT_OPEN_LEVELS` bypasses the lock check without creating fake progress. Set it to `false` for normal progression. | [Config](js/core/config.js), [unlock logic](js/core/progress.js) |
| What selects difficulty? | Home and the game picker share `settings.gameDifficulty`. It changes speed, route clearance, memory deck size and card exposure time. The chosen maths level controls the sums independently so a confident pilot can still practise small numbers. | [Config](js/core/config.js), [home](js/screens/home.js), [game screens](js/screens/games.js) |
| When is a game offered? | Every third completed arithmetic level across paths, including replays. A learner can repeat a favourite level and still earn a turn. Incomplete rounds, review and game questions never increment this count. | [Save transaction](js/core/storage.js), [play](js/screens/play.js), [results](js/screens/result.js) |
| How does the bonus work? | The result offers a full game between levels. The child can keep doing maths or launch the reward. The most recent unplayed invitation also appears in Mini-games. The two stops use the arithmetic level that earned it. Back returns to that map and the result offers the next level if available. | [Invitation and return path](js/screens/bonus.js), [rotation and course data](js/games/catalog.js) |
| How do hints work? | Use a separate unnumbered dot for each unit in both parts of an addition. Mixing a numeral with dots made the quantities hard to compare. Keep the two jumps through ten outside the grid. The same renderer handles campaign questions and game stops. | [Visuals](js/modules/arithmetic/visuals.js), [tests](tests/arithmetic.test.mjs) |
| How does the map read? | A banner names a stage and says in words what its sums share ("Luvut 0–10", "Kymmenylitys"). The circle is the level's number on that path and the chip under it is one sample sum written as a question ("9 − 4 = ?"). A bare range beside a bare example read like two sums. | [Worlds and examples](js/modules/arithmetic/levels.js), [map](js/screens/map.js) |
| Why is every flight different? | The old fixed courses became repetitive for a child who plays console games. `makeLeg` now builds each leg from a seed: lanes, storm fronts, a breathing cloud, gates, tunnel squeezes and caverns with a floating boulder. `guideY` is always clear by pointer and keyboard on all difficulties, and holding one height never finishes a leg. Keep both true when adding a feature. The tests check 24 seeds per leg. | [Simulation](js/games/flight.js), [tests](tests/games.test.mjs) |
| What are gems for? | They tie maths to the games. Maths pays 2 per answer that is right first time without the picture and 3 per star. Flights and memory pay what was collected, and an earned bonus game pays double. The total never falls and opens planes at 40, 150, 300, 500 and 750. Nothing is bought or lost. | [Rates](js/core/config.js), [wallet](js/core/storage.js), [planes](js/games/catalog.js), [reward line](js/screens/bonus.js) |
| What do power-ups do? | One per leg, off the safe line except on Easy. A bubble shield takes one bump and bursts clouds for a moment. A magnet pulls gems for 7.5 seconds. A refuelling sum that is right first time gives a shield for the next leg. In memory it gives a short look at the hidden cards. | [Simulation](js/games/flight.js), [controls](js/games/pilot.js), [arcade screen](js/screens/games.js) |
| How long is a flight? | Each leg has seven bends over 5,670 units, down 30% from 8,100 at a given speed. Normal is the default and uses the previous Hard settings, about 17–22 seconds before landing. New Hard is 25% faster with less clearance. Easy has a guide. Two collisions in a leg restore guidance and reduce speed. | [Course data](js/games/catalog.js), [simulation](js/games/flight.js), [settings](js/core/config.js) |
| When can a child steer? | Every fresh takeoff gives the child three half-second beats to aim, including after refuelling. Fuel and scrolling start together after “1”. Pausing during the count restarts it on resume. A mid-flight checkpoint resumes immediately. | [Controls](js/games/pilot.js) |
| Why two rescues? | There are two seats behind the fox. Animals hop from islands and travel visibly in the next free seat. A rewind keeps passengers. Each landing drops them off before the next leg. This makes rescues visible without asking a child to read a counter. | [SVG and boarding arc](js/games/art.js), [simulation](js/games/flight.js) |
| What about memory? | Easy, Normal and Hard use five, eight and ten pairs from a random hand. Hard also deals look-alikes. Pairs found in a row pay one, two, then three gems. The board pauses after about one third and two thirds of the matches. Mismatches flip back after a delay. | [Pairs](js/games/pairs.js), [game styles](css/games.css) |

The old theme picker and tap-a-star interruptions were removed. The five characters rotate by round. A correct answer moves a character along a route. The optional trick book keeps earlier reward scenes available. The [shared question panel](js/screens/question.js) provides hints and the same gentle retry behaviour on routes and at game stops.

## Editing the game

- For a new operation or lesson, start with [arithmetic levels](js/modules/arithmetic/levels.js). The category's ID list determines the path order. Keep existing save IDs stable.
- For a new subject, follow [the module contract](docs/ARCHITECTURE.md#module-contract) and register the subject in [the module registry](js/modules/index.js). Campaign bonuses currently use arithmetic levels.
- For a new flight, edit the catalogue and the three palettes (day, dusk, night) together. `makeLeg` chooses lanes, islands and features from the seed. `guideY` is the common route for rendering, collision tests and pilot simulations. Change world distances and rates together. A longer range alone can add empty sky.
- For a new plane, add an entry to `planes` in the catalogue. Keep costs ascending and IDs stable, since the chosen ID is saved.
- For a new game type, use [the arcade screen](js/screens/games.js) as the interface. It supplies `ask(resume)` for two pauses, where `resume` receives `{unaided}`, and `finish(stars, score, delay, {gems})` for the final save. Return a cleanup function as `dispose` and remove timers, animation frames, observers and input listeners. Keep text in Finnish and English.
- Progress is browser-local under `starTrail.v1`. The current bonus invitation survives reload. In-flight positions and card layouts restart. Previous saves keep their stars and begin a fresh bonus count. The parent backup includes the campaign, gems, chosen plane and settings. Older saves start with no gems. Avoid putting family backups in Git.

## Quick verification

From the repository root, serve the source with `python3 -m http.server 8000 --bind 127.0.0.1` and open [the local game](http://127.0.0.1:8000/). Use a recent Node version such as Node 24 for the [five test suites](README.md#tests).

1. On a fresh browser origin, confirm Normal is selected. Select Hard, reload, open the last addition level and confirm there are no fake stars. To check release behaviour, temporarily turn the development flag off with the parental override off and use a fresh save. Restore the intended flag before publishing.
2. Finish three short levels. The first two results should show progress. The third should offer Cloud patrol. Leave and relaunch the invitation from Mini-games. Check the question topic and the path back to maths.
3. Check that the plane and fuel hold still for 3 → 2 → 1. Steer with a drag and arrow keys. Check both seats, a collision, tab switching, pause and both refuelling stops. Start the same flight twice and confirm the layouts differ. Collect a shield and a magnet, bump with the shield, and answer a refuelling sum right first time to start the next leg in a bubble. Test the narrowest tunnel on Hard and small portrait and landscape screens.
4. Check memory on all three difficulties. A mismatch must hide, a match must stay open, and answering incorrectly during a stop must leave the board intact. A sum that is right first time shows every hidden card briefly.
5. Check that gems on the result screens match the home and hangar totals, that a plane opens at its threshold, and that a locked plane cannot be chosen.
6. Open an addition hint. Both quantities should use dots matching the equation colours. Check missing operands, subtraction and equal groups.

The private test site and the GitHub branch are separate deployments. Updating GitHub alone does not refresh the private build. The current preview serves a static copy of `index.html`, `css/`, `js/`, the manifest and icons. Keep the two copies aligned. The host's existing audience is private. The most recent checks covered tablet-sized browser layouts and simulated inputs. Physical iPad Safari and playtesting with the child remain useful checks.

When behaviour changes, update the affected rows here and the player instructions in the README. Keep this page short enough to serve as a starting point for the next contributor.
