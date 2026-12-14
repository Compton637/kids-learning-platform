# Animation plan: crossings that make sense and feel like a reward

**Original review from [PR #4](https://github.com/Compton637/kids-learning-platform/pull/4) · 14 December 2026 · [baseline](https://github.com/Compton637/kids-learning-platform/tree/62813dcfd193daf161095e11b2da06cc4688f94b)**

> **Implementation update.** This document preserves the original review and design, including the state of the earlier build. The [handoff](../HANDOFF.md) records the current implementation and remaining art work. The [architecture guide](ARCHITECTURE.md#building-a-crossing) maps the 29 playable crossings to their files. The owner chose automatic crossings, the drone, the parade, count-linked bridges and optional music off by default. The project keeps the existing paintings and animates separate parts. The suggestions for additional paintings and alternative scenes remain available for future iterations.

## Review of the earlier build

The owner's verdict on the current build: the pictures are much better, the animations are not. They are plain, the effects are weak, some are illogical (a robot shoots a beam from its body) and sometimes an obstacle simply disappears without the guide doing anything. This document says why that happens in the code, sets rules that prevent it, lists techniques with numbers, redesigns all 24 crossings, proposes ways to make progress through a level feel like a story, and answers the open points in [the handoff](../HANDOFF.md).

How it was reviewed: every guide and crossing was rendered at nine points in time with `routeScene(...).still(t)` and laid out as a strip, a real lesson was played at 1194 × 834, and `route.js`, `cast.js`, `engineering.js`, `fables.js`, `stage.js` and `paint.js` were read. Nothing was tested on an iPad or with the child. Treat the ideas as proposals to try with her, and expect to drop some.

## 1. The short version

1. **The guide never acts.** There are five painted poses per guide: rest, three running steps and one leap. During the part of a crossing where the obstacle is dealt with, the guide stands in the rest pose. Whatever happens to the obstacle therefore looks unrelated to the guide.
2. **Effects start in empty space.** The robot's glow, bolts, beam and magnet are drawn at fixed pad coordinates a little in front of its torso. The conjuring sparkle for flower and crystal steps does the same for the other guides.
3. **Obstacles and vehicles change size instead of being dealt with.** The gem and the spikes flatten to nothing. The carpet, raft and sled grow from a point under the feet and shrink away on landing.
4. **Everything moves with one easing curve and one particle.** There is one smoothstep and one four-pointed glint. A crystal breaking, a whale surfacing, a landing and a magic spell all look alike, so nothing has weight or material.
5. **Every answer is the same event.** One gap, one island, eight times per level, with no build-up and a chest at the end.

The fix is a contract every crossing must meet (section 3), a fixed sequence of beats with real timing (section 4), a small toolbox (section 5), a modest amount of new art (section 6), and a level that accumulates something (section 8). The cheapest and most visible step is section 12, phase 1: it removes every illogical moment using the art that already exists.

## 2. What is wrong today, with the evidence

### Faults shared by most crossings

| Fault | Where it comes from |
| --- | --- |
| The guide is idle while the obstacle is solved. | `stance` in [cast.js](../js/adventure/cast.js) chooses a pose from distance travelled only. Before `launch` the distance is 0, so the pose is rest. For `pulse`, `magnet` and `cut` that is the first 49% of the clip, about 1.6 s. |
| Emitters are not attached to anything. | [engineering.js](https://github.com/Compton637/kids-learning-platform/blob/62813dcfd193daf161095e11b2da06cc4688f94b/js/adventure/engineering.js): `charge` at `(55,-47)`, bolts from `(56,-47)`, the beam from `M55 -47`, the magnet at `(57,-46)`. [route.js](../js/adventure/route.js): the conjuring glint starts at `left+42, a-49`. None follows a hand, horn or tool. |
| Obstacles vanish. | `route.js`, `gate` and `trap`: `at(mid,level,1,0,1-ease(p(t),.1,.42))` scales the hazard's height to zero. The guide's `launch` is .09, so it has barely started to move. The crystal in `pulse` and the hatch in `cut` end in an opacity fade. |
| Vehicles pop in and out. | `route.js`: `at(0,0,Math.min(1,arch(t)*4))` scales the carpet, sled and raft from nothing after the guide is already airborne. |
| One easing for everything. | [stage.js](../js/rewards/stage.js) has `ease` (smoothstep) and `jump` (a parabola). Nothing overshoots, anticipates, bounces or settles, apart from a 5-unit `settle` on a few actions. |
| One particle for everything. | `scatter` throws glints outward on fixed angles. It is used for a broken crystal, a splash, a rocket launch, magic and every landing. Only the crystal adds chips. |
| No impact. | Nothing pauses, flashes or shakes at the moment of contact. The camera zoom is one slow swell across the whole clip. |
| The reward is not connected to the answer. | The answer is given in the panel below. Sparkles burst from the blank, then something starts in the strip above. Nothing travels from one to the other. |
| The star just shrinks. | The gold star on the next island scales to zero as the guide approaches. It does not go anywhere, and the progress diamonds in the header change on their own. |
| Continuity breaks at the seams. | `wings: growth.wings || action==='wings'` gives the unicorn wings from frame 0 of that crossing, while the child is still thinking, and removes them at the next question. |
| Reduced motion hides the cause. | Play shows `still(1)`, the landing, so the obstacle is simply gone. |

### Each crossing

| Guide | Crossing | What is on screen now |
| --- | --- | --- |
| Robot | `pulse` | Robot stands still. A glow and two bolts appear in the air in front of its waist. The crystal shakes, then fades in 4.5% of the clip. |
| Robot | `magnet` | A magnet icon floats in front of the chest, held by nothing. The four bridge sections start stacked at the far ledge and all slide at the same moment. |
| Robot | `jet` | The best of the four because the robot itself moves. The flames are drawn at the foot pivot and do not follow the boots in the leap pose. The spinning fan below does nothing. |
| Robot | `cut` | A red beam from the same point in the air. The two hatch halves slide apart and fade out. |
| Princess | `dragon` | Nobody calls the dragon. It is one rigid picture. The princess stands upright on its back and flips between two poses. |
| Princess | `bloom` | A white sparkle drifts from in front of her. Flowers rise from below the frame. She did nothing to make them. |
| Princess | `braid` | The ring hangs on a line from the top edge of the picture and leaves the frame when the camera zooms. No throw, no tug. |
| Princess | `carpet` | The carpet grows under her feet in mid-air and shrinks away. She stands rigid. |
| Princess, unicorn, penguin | `crystal` | The same choreography as `bloom` with a purple sprite. Two of the princess's five crossings are therefore the same clip. |
| Fox | `swing` | The vine comes from the top edge and ends at the fox's back. Nothing grips it. |
| Fox | `stairs` | Four stones are already there. The fox runs across. Nothing was solved. |
| Fox | `trap` | The spikes flatten to nothing while the fox is still on the first step. |
| Fox, penguin | `raft` | A plank appears under the guide. |
| Fox, unicorn, penguin | `gate` | It is called a gate and drawn as a large gem on a plank. It flattens to nothing. |
| Unicorn | `rainbow` | The rainbow is already there before the answer, six thin lines. The path does follow the arc, but the unicorn crosses in the single leap pose, so it floats over the rainbow instead of galloping on it. The horn does nothing. |
| Unicorn | `cloud` | The "cloud" is the small grass island crop (`unicorn` in the terrain sheet). The unicorn hops over it and nothing squashes. |
| Unicorn | `wings` | Wings exist before the answer and vanish after. They flap as one rotating fan. |
| Penguin | `whale` | No call. The whale is drawn in front of the ice ledges, so it reads as flying. It sinks straight down afterwards. |
| Penguin | `slide` | A sled appears under the penguin. No spray, no sense of speed. |

Things that already work and should be kept: the obstacle is visible while the child thinks, the camera leads into the gap, sound cues run from the same clock as the picture, each scene is a pure function of time so stills, previews and tests work, the magnetic bridge has a visible cause, and the foot shadow shrinks with height.

## 3. The contract: cause and effect

These are rules, not suggestions. Section 11 turns them into tests.

1. **Nothing comes from empty space.** Every beam, bolt, sparkle, bridge or vehicle has a source the child could point at: a tool in a hand, a body part made for it (horn, beak, flipper, paw, boots), a companion, or a device in the world (lever, crank, pressure plate, the sun).
2. **The guide does the deed.** At the moment of contact the guide is in an acting pose and looking at the obstacle. If a companion or a machine does the work, the guide visibly starts it: a whistle, a throw, a pull, a button.
3. **An obstacle never fades or scales away.** It leaves in one of six ways: **broken** into pieces that fall, **moved** by visible force, **opened** by its own mechanism, **bypassed** over, under or around, **befriended** or distracted, or **transformed** (water frozen, a bud opened, a cloud turned soft).
4. **Arrivals come from somewhere, departures go somewhere.** A carpet flies in or is unrolled. A whale's shadow grows under the water before it surfaces. A dragon peels away into the sky. Nothing changes size to appear or disappear.
5. **Each effect has a material.** Stone chips fall and bounce. Water makes drops and rings. Metal throws short sparks. Magic and rewards alone use the four-pointed glint, so it keeps its meaning.
6. **One idea per crossing.** A child should be able to say it in a sentence: "the fox threw a nut on the plate and the spikes went down".
7. **The end of one crossing is the start of the next.** Same place, same pose, same props. Anything gained (wings, a passenger) is put away on screen before the last frame, unless it is a permanent reward.
8. **It reads without sound, at half speed and from three stills.** The three stills are just before contact, contact, and landing.

## 4. The shape of a crossing

Replace fractions of a varying total with named beats in milliseconds. One table then drives pose, motion, effects and sound, which also settles the handoff's note that timing and sound must be changed together.

| Beat | Length | What the child sees | Guide pose |
| --- | --- | --- | --- |
| `power` | 250–350 ms | The solved number leaves the question as a spark, flies up and lands in the guide's tool, horn or hands. This is what connects the maths to the action. | `rest`, a small hop of surprise |
| `ready` | 200–350 ms | Wind-up: weight back and down, the tool comes out, eyes on the obstacle. Camera pushes in a little. | `ready` |
| `act` | 300–600 ms | The deed, ending in contact. | `act` |
| `hit` | 50–80 ms | The world clock stops. A small flash at the contact point and a camera shake start here. | `act`, held |
| `react` | 300–500 ms | The obstacle responds in stages and with weight. Pieces fall, sections lock, a door grinds open. | `act` relaxing to `rest` |
| `cross` | 900–1400 ms | The guide goes over using what was just made. Cape, tail, hair and passengers lag behind. | `run`, `leap` or `ride` |
| `land` | 250–400 ms | Squash, dust, the star flies to the header, a short cheer, settle into the exact starting pose of the next question. | `land`, `cheer`, `rest` |

Budget: 2.8–3.6 s for a normal crossing (today 2.4–3.25 s) and up to 5.5 s for the last one in a level. A round of eight then spends about 30 s on animation. To protect the flow, play a crossing 15% faster with a shortened `ready` when it repeats inside one round, and consider letting a tap on the picture run the clock at double speed. The second is an owner decision (section 14).

Two rules of timing matter more than any effect. First, **offset things**: parts that start and stop on the same frame look mechanical, so stagger related parts by 30–70 ms. Second, **hold poses**: a pose held for 80–120 ms reads; a pose that slides continuously into the next does not.

## 5. Toolbox

### Easing

Add these to [stage.js](../js/rewards/stage.js) beside `ease`. All take `x` in 0–1.

| Name | Formula | Use it for |
| --- | --- | --- |
| `outCubic` | `1-(1-x)**3` | Arrivals: anything coming to rest. |
| `inCubic` | `x**3` | Departures and falls. |
| `outBack(x,s=1.70158)` | `1+(s+1)*(x-1)**3+s*(x-1)**2` | Pop-ins that overshoot about 10%: a bud opening, a plank locking, a star stamping. |
| `inBack(x,s=1.70158)` | `(s+1)*x**3-s*x**2` | Anticipation built into a move: it goes backwards first. |
| `outElastic` | `x===0?0:x===1?1:2**(-10*x)*sin((10*x-.75)*tau/3)+1` | Wobbly settles: a cloud, a lily pad, a vine after release. |
| `outBounce` | The standard four-arc bounce (`n=7.5625`, `d=2.75`) | Stone or ice landing on something hard. |
| `settle(x,k=6,w=12)` | `1-exp(-k*x)*cos(w*x)` | A damped spring when the number of wobbles should be tuned. |

Keep smoothstep for the camera only. Add `keys([[t0,v0],[t1,v1,easing],...])` to interpolate keyframes with an easing per segment; most motions in section 7 are three or four keys.

### Squash and stretch

`at(x,y,sx,r,sy)` already scales the two axes separately, and poses are anchored at the feet, so the pivot is right. Keep the area constant: `sx = 1/sy`.

| Moment | `sy` | Length |
| --- | --- | --- |
| Crouch before a jump | 0.90 | 100–140 ms |
| Stretch on take-off and while rising fast | 1.08 | while speed is high |
| Landing | 0.86, then 1.04, then 1 | 70 ms, 90 ms, 120 ms |
| Props (cloud, lily pad, raft, carpet) under weight | 0.6–0.85 | with `outElastic` back |

The guides are painted realistically, so more than about 10% looks like rubber on the princess and the robot. The fox, unicorn and penguin take 12–15%. Props take far more, and that is where most of the squash should go.

### Anticipation and follow-through with flat sprites

- **Whole-body lean.** Rotate about the feet: −6° to −8° back during `ready`, +8° to +10° forward at the start of `cross`, 0° after landing with one overshoot.
- **Overshoot the landing.** Arrive 6–8 units past the mark and settle back with `settle`.
- **Trailing copies.** For a fast move draw two or three copies of the sprite at earlier times with 30%, 18% and 8% opacity. `magicTrail` already samples `x(t-lag)`; do the same with the pose.
- **Layered parts where it pays.** A cape, tail, mane or wing cut onto its own layer and rotated a few frames late gives follow-through that a single picture cannot. Section 6 lists which.

### Poses and anchors

Pose choice must follow the beat, not only distance. Replace `stance` with a small table per action: beat to pose name. Then give every pose named anchor points in [paint.js](../js/adventure/paint.js), next to the existing foot pivot: `hand`, `head` (visor, horn tip, beak), `seat` for companions, and `back`. An `anchor(id,pose,name)` helper returns the offset in stage units. Every emitter in section 7 is drawn at an anchor. This single change removes "the beam from the body".

Foot sliding needs more than a timing change. The run already advances by distance, one frame for every 30 stage units, but with three frames each foot slides those 30 units over the ground. Either paint a six-frame cycle so that a frame is held for 15 units at most, or let the four-legged guides travel in bounds, where the feet are in the air while the body moves.

### Impact

- **Hit-stop.** During `hit` the world clock does not advance. Implement it as a time warp on the scene clock so every track obeys it.
- **Shake.** A decaying sine on the world group: 5–7 units, 180 ms, two and a half cycles. Vertical for a heavy landing, horizontal for a horizontal blow.
- **Flash.** A soft radial highlight at the contact point for 50 ms, at most 35% opacity and smaller than a tenth of the picture. Never flash the whole picture and never more than three times a second.
- **Staged damage.** Three states for anything that breaks: hairline crack at first contact, branching cracks with light inside, then pieces.

### Particles by material

Replace the single `scatter` with presets in one module. Each particle must stay a closed-form function of time so stills, the preview and tests keep working: `x = x0 + vx*s`, `y = y0 + vy*s + g*s*s/2`, with `s` in seconds since birth and a seeded generator for the spread.

| Preset | Look and motion | Count |
| --- | --- | --- |
| `shards` | Angular pieces cut from the obstacle's own picture, strong gravity, spin, one bounce, fade on the ground | 6–10 |
| `dust` | Soft ovals at ground level that grow, drift sideways and fade | 5–8 |
| `splash` | A crown of drops on parabolas, two rings spreading on the surface | 10–14 drops |
| `sparks` | Short lines aligned with their velocity, fast, 250 ms life | 8–12 |
| `leaves` | Petals, leaves, feathers or snow that fall slowly and sway on a sine | 6–12 |
| `smoke` | Grey-white puffs that grow, rise and fade | 4–6 |
| `stars` | The four-pointed glint. Rewards and real magic only. | 8–12 |

Up to about 40 moving particles are fine as SVG. For more, add one Canvas overlay on the landscape driven by the same clock and drawn with `stamp`, as [comet.js](../js/adventure/comet.js) already does.

### Which technology for what

| Use | For | Why |
| --- | --- | --- |
| Painted PNG through `sprite` | Guides, companions, props | The look the owner likes. Rigid, so animate by transform, pose swap and layered parts. |
| Inline SVG shapes | Tools, ropes, beams, rainbows, cracks, bridges, water rings | Anything that must bend, stretch or draw itself. Draw-on with `stroke-dasharray` and `stroke-dashoffset`, reveal with a `clipPath`, animate `d` as the vine already does. |
| Canvas overlay | Dense particles | Hundreds of sprites per frame at low cost. |
| CSS animation | Ambient loops only (weather, an idle breath) | It cannot be scrubbed or frozen, so nothing on the crossing clock may use it. |

Also fix the drawing order so swimmers are behind the ledges: sky, far scenery, water, swimmers, ledges, objects, shadow, guide, front effects, foreground.

### Sound

Every beat needs a sound and the contact needs two: the blow and the material. Add `thud`, `crackle`, `splash`, `creak`, `boing`, `whoosh` and `sparkleUp` to the synthesiser in [audio.js](../js/core/audio.js) and generate the cue list from the beat table. Let the landing chime climb one step of a scale with each answer in the level, as the gem pickup already does.

### Reduced motion

Show the cause without movement: the contact still for 600 ms, then a cross-fade to the landing still. The parent preview should offer the same three stills side by side.

## 6. Art to request

All in the existing painted style, transparent, same light, on new sheets so current crop numbers stay valid. Leave 12 px of empty space around every item.

| Asset | Details |
| --- | --- |
| Acting poses for each guide | `ready` (weight back, knees bent), `act` (see below), `land` (deep crouch), `cheer`, `sit` or `ride`, and optionally `think`. |
| Run cycle | Three in-between running frames per guide, to make a six-frame cycle. |
| `act` per guide | Robot: forearm raised, gauntlet open. Princess: arm thrown forward; a second with a hand at her mouth to whistle. Fox: front paw raised and nose down; a second holding a vine in its teeth. Unicorn: head lowered with the horn forward; a second rearing; a third kicking with the hind legs. Penguin: leaning forward with the beak open; a second flat on its belly. |
| Layered parts | Dragon as body, near wing and far wing. Whale as body and tail fluke. Unicorn wings as two painted wings, up and down, replacing the SVG feather fan. Robot cape, fox tail, princess hair and cape, penguin scarf as separate layers if the generator can keep them clean. |
| Real obstacles | A soft cloud. A stone temple door in two leaves with a lintel and a carved socket. An ice wall. A boulder. A spike row that can slide into a slotted plank. |
| Break states | For the crystal, the ice wall and the hatch: two crack overlays and six to eight separate pieces. |
| Small props | Rolled carpet, lily pad without its flower and the flower alone, turtle, seal, songbird, snowball, lantern, lever, pressure plate, coconut, seed pouch. Simple vector versions are enough for phase 1. |
| Robot's helper | A small hovering drone with one visible lens. A vector `drone` already exists in [characters.js](../js/rewards/characters.js) and is enough to start. |

Particles, tools, ropes, beams and rainbows stay vector, so no art is needed for them.

## 7. The crossings, redesigned

Each row gives the source of the effect and the sequence. "P1" means it can be done in phase 1 with existing art.

### Robot · Tähtiasema

A robot without a visible tool should not emit anything. Give it a **helper drone** that hovers at its shoulder and carries a lens, and later a gauntlet that opens in the `act` pose. The robot points, the drone or the gauntlet does.

| Crossing | Source | Sequence |
| --- | --- | --- |
| `pulse` as a sonic drill (P1 with the drone) | Drone lens | The robot points. The drone flies to the crystal and scans it with a thin line that finds the weak spot. Three rings leave the lens, each stronger. The crystal shakes more with each ring: hairline crack, branching cracks with light inside, then a hit-stop and it breaks into its own pieces, which fall into the gap, one bouncing on the rail. Dust. The robot shields its visor, then walks through and kicks a chip off the edge. |
| `magnet` (P1) | Magnet held in the hand, or hung under the drone | The robot leans back against the pull, feet braced. Field lines run from the magnet's two poles to the nearest section only. Sections arrive one at a time, 90 ms apart, each with `outBack` and a spark and click at the joint. On the last latch the robot stumbles one step forward as the pull lets go, puts the magnet away and crosses. Each section dips 3 units under a footstep. |
| `jet` (P1) | Boots, at the foot anchor | Crouch. The boots light with a smoke ring that stays on the pad as a scorch mark. A short wobbling hover, arms out. Then lean forward and go. The fan in the gap now matters: its updraft lines lift the robot at mid-crossing. Engines cut before the ledge, two skidding steps with sparks, smoke thinning behind. |
| `cut` as a welding torch | Torch in the hand, or the drone's lens | A dark shade drops over the visor. The torch touches the top of the hatch and draws a line down it. The line stays, cooling from white to orange to dark, and sparks fall from the tip with gravity. Then the joke: one finger pushes, the top half tips over and falls into the gap with a clang. The robot steps over the stump. No fade. |

New crossings for the robot: a grapple line from the wrist that latches a ring and winches the robot across; a console where the answer appears on a display and a light bridge switches on panel by panel; a crane arm that stacks three crates into steps; a lever that reverses gravity so the robot walks across the underside of a beam; folding into a ball and rolling through a glass pipe.

### Princess · Ruususilta

Her causes are botanical and musical: she plants, sings, calls and ties. No beams.

| Crossing | Source | Sequence |
| --- | --- | --- |
| `dragon` | Her whistle | Notes leave her mouth and rise. A small silhouette in the far sky grows. The dragon lands with flared wings, dust and a dip of the ledge, and lowers its neck. She sits. It crouches, pushes off (the ledge springs back), and beats its wings twice with the body rising on each downstroke. Her hair and cape stream. Wings flare as a brake, she slides off and pats its nose, it loops away. |
| `bloom` | Seeds thrown from a pouch | Four seeds fly on one arc and plop into the water with rings. Each sprouts in turn: stem up with `outBack`, bud swells, petals open. Pads sink under each step and spring back with `outElastic`. A frog jumps off the last pad as she arrives. |
| `braid` (P1 except the throw pose) | Her braid, and a hook that hangs from something | Hang the ring from a carved post or a branch that stays in frame. She swings the braid once and throws: a wave travels along it, the loop drops on the hook. Two test tugs. Step back, swing. On release the braid whips back and coils, shaking a few flowers loose. |
| `carpet` (P1) | A rolled carpet that flies in when she claps | It arrives from off-screen, unrolls with a flick, tassels last, and hovers with a slow ripple. It dips when she steps on. It banks into the glide. At the far side it stops, she steps off, it rolls itself up, waves a tassel and leaves. |
| `crystal` replaced by a drawbridge | A crank on a post | Replace the duplicate. She turns a crank three times and a small drawbridge lowers on chains in three jerks, lands with a thud and dust, and she walks across. |

New crossings: a swan boat called with breadcrumbs; songbirds that carry a ribbon across and hold it taut; a rose vine that grows into an arch when she waters it; a giant dandelion seed as a parachute; a music box that raises one stepping stone per note.

### Fox · Viidakkoretki

The fox has no tools. It is clever with the jungle.

| Crossing | Source | Sequence |
| --- | --- | --- |
| `swing` (P1 partly) | Teeth and a vine tied to a visible branch | Crouch with a hindquarters wiggle. Leap, bite the vine. The vine stretches 5% at the bottom of the arc. The crocodile snaps and misses the tail. Release at the top, land. The vine keeps swinging and dies down. |
| `stairs` as turtle stones | Drumming on a log | The fox drums twice. Bubbles, then four turtle shells surface one after another. Each dips and blinks under a hop. They sink again behind the fox. |
| `trap` (P1) | A coconut thrown on a pressure plate | The fox noses a coconut off the ledge onto a plate. Click. The spikes slide down into slots in the planks one by one, behind a mask. The fox tiptoes across in exaggerated steps. The last spike pops up behind its tail and it jumps the last bit. |
| `raft` (P1) | A log pushed in with the nose | Push, splash. The fox jumps on and the log rolls, so it runs on the spot to stay upright. The crocodile's eyes follow. A hop off at the far side. The log drifts away. |
| `gate` as a temple door (P1 version: lever and boulder) | The gem as a key | With new art: the fox sets the star from the last ledge into a carved socket, the stone eyes light, the door grinds aside with falling dust and a low shake, and closes behind. With existing art: the fox wedges a branch under the gem and levers it off the bridge. It rolls, falls and soaks the crocodile. |

New crossings: monkeys linking arms into a chain; a bamboo pole vault where the pole bends deeply; a bounce on a huge mushroom; a toucan airlift by the scarf; fireflies lighting a dark tunnel one by one.

### Unicorn · Sateenkaaripolku

The horn is the one emitter in the cast that needs no explanation. Use it properly: light gathers into the tip before anything leaves it.

| Crossing | Source | Sequence |
| --- | --- | --- |
| `rainbow` (P1) | Horn tip | No rainbow before the answer. The unicorn lowers its head. Light is drawn into the horn tip. The horn sweeps up and paints the arc: six bands drawn on with a bright head, each 40 ms behind the last, thick enough to stand on. The far end lands with a small bounce. The unicorn gallops on the arc, following its path exactly, each hoof leaving a brief print of colour. The rainbow stays behind it for the rest of the level. |
| `crystal` | Horn touching the ground | A crack of frost runs from the horn to the cliff edge, and crystals grow out of the rock one by one, from the base upward. Each rings a note of a rising scale when stepped on. |
| `cloud` | Horn touching a grey cloud | A small rain cloud drifts in. A touch of the horn turns it white and fluffy. The unicorn jumps on: the cloud squashes to 60% and throws it up, puffs flying. Two clouds, the second bounce higher. |
| `wings` (P1 with the current fan, better with painted wings) | Light from the horn running down the back | Wings unfold feather by feather with overshoot. One test beat blows grass and dust off the ledge. A strong downstroke lifts the body. Glide, one more beat, wings back as a brake on landing. They fold and dissolve into a few drifting feathers. If the permanent wings have been earned, skip the unfolding and the dissolving. |
| `gate` as the heavy gem (P1) | Hind legs | The unicorn turns its back, looks over its shoulder, and kicks. The gem rolls off the plank and into the lake with a tall splash and a brief rainbow in the spray. |

New crossings: sliding down the far side of a rainbow; a shooting star caught and ridden; galloping on water with a ring under each hoof; a giant bubble blown from the horn that carries it across.

### Penguin · Jääseikkailu

Physical comedy, the beak, the belly and the red scarf.

| Crossing | Source | Sequence |
| --- | --- | --- |
| `whale` (P1 partly) | Three foot-taps on the ice | Rings spread. A dark shape grows under the water. Bubbles. The whale surfaces behind the ledges with a spout. The penguin hops on and slides along its back. The spout lifts the penguin onto the next ledge. It shakes off the drops. The whale waves its tail and dives with a slap. |
| `slide` (P1) | Its own belly | No sled. The penguin flops down, pushes twice with its flippers, and goes. Snow sprays in a rooster tail. It leaves the lip, spins once in the air, lands on its feet, skids and bows. |
| `crystal` replaced by a frozen wave | Cold breath from the beak | A seal slaps the water and a wave rises across the gap. The penguin whistles a visible cold breath. Frost runs along the wave and it turns from blue to white with a crackle. The penguin walks over the frozen wave. |
| `raft` (P1) | Scarf as a sail on an ice floe | The penguin pecks the floe loose with chips flying, steps on, and holds its scarf up. A gust fills it. A seal pops up, gives one push with its nose and disappears. |
| `gate` as an ice wall | A snowball | The penguin rolls a snowball along the ledge. It grows as it rolls. It hits the wall: hit-stop, shake, the wall breaks into blocks that fall and bob in the water. The penguin walks through the gap, pleased with itself. |

New crossings: a bounce off a sleeping walrus; a fishing rod as a zip line; a figure of eight skated on thin ice that drops out as a round floe; the aurora lowering a ribbon to ride.

### Gags

Add a rare extra at the end of a crossing, about one time in ten, chosen from the seed: the crocodile wears a flower afterwards, the drone sneezes a spark, a fish jumps through the rainbow. A child who has seen every crossing still watches for these.

## 8. Progress through a level

Today each answer moves the guide one island to the right, and that is all a level is. These ideas make the eight answers add up. They are ordered by value for effort. The first three are recommended; the rest are options.

1. **The answer is the power.** The solved number leaves the blank as a spark, flies up into the picture and lands in the horn, the magnet, the seed pouch or the drone. Draw it in the `#fx` layer from the blank's position to the anchor's screen position (`getScreenCTM`), 300 ms with `inCubic`. On landing the star on the next ledge flies along an arc to the next empty diamond in the header, which fills with a pop. These two flights tie the maths, the action and the progress bar together.
2. **A parade.** Every second answer a small creature joins and follows the guide for the rest of the level: ducklings for the princess, fireflies for the fox, baby clouds for the unicorn, penguin chicks, little drones. Each samples the guide's path a little later, as `magicTrail` already does for sparkles, with a hop of its own on landing. The child sees how far she has come without reading a number, and the parade cheers on the result screen.
3. **A finale.** The last answer in a level gets its own, longer scene that uses what the level built: every lantern lights and the castle windows answer; the rainbows drawn so far join into one and the unicorn runs the whole of it; the parade crosses together; the constellation is complete and comes alive. This replaces the chest and the fan of glints.
4. **Something to finish.** Give each level one thing that grows with each answer and is complete at the end. A lantern lit on each ledge. A star added to a constellation in the sky that turns out to be a picture. A note added to the guide's tune, which plays through on the last answer. The header already counts; this puts the count in the world.
5. **Escalation.** Order a level's obstacles from small to grand, and move the sky from day to dusk to night as it goes, so the finale happens under an aurora or fireworks.
6. **The answer as a quantity.** Where it fits, build the solution from the answer: 6 bridge sections, 6 lily pads, 6 turtles, each arriving on a rising note. For multiplication, lay the bridge deck as rows by columns. Use it only for answers from 2 to 10, scale the stagger so the total time does not grow (`min(120, 700/n)` ms), and pass the number through a module hook so a future subject can leave it out.
7. **Flourishes for a run of clean answers.** Two or three first-try answers in a row add a twirl or a somersault to the crossing. The payout does not change, and a miss or a hint simply returns to the normal version. This is decoration, never a penalty.
8. **A gentle reaction to a miss.** The guide tilts its head and looks at the obstacle, the crocodile yawns. Nothing negative, but the picture is alive and waiting.
9. **Her finger does the deed.** After a correct answer, glow the tool and let one tap or drag fire it, with automatic play after 1.2 s if she does nothing. A child who plays console games will enjoy the agency. Try it on the finale first. This is an owner decision because it slows a round.

Keep the picture nearly still while she thinks. Idle motion is limited to a slow breath on the guide and one small loop on the obstacle.

## 9. Other reward moments

| Where | Today | Proposal |
| --- | --- | --- |
| Result screen | Stars switch on, confetti falls, the guide's portrait is still. | Stars fly in on arcs and stamp with squash and a ring of dust. The guide plays `cheer`, the parade bounces. Gems count up with a tick per gem. The sticker peels on with a corner curl. |
| Map | Mostly still. | On return, the guide walks the path to the next node and the node pops with `outBack`. Finished stages keep a mark of what was built: a rainbow, a lit lantern. |
| Rescue flights | Landing and gem pickup are plain. The plane only tilts. | Wheels squash on touchdown with dust, passengers hop out one at a time to their family. A gem arcs to the counter, which bumps. Wing-tip trails in hard turns and exhaust puffs. At a refuelling stop the hose connects, the answer fills the gauge, and the bubble shield inflates with a wobble. |
| Rocket run | The saucer slides in and spins away. Docking is a slide. | A chased saucer wobbles, tips, drops its gem and shoots off with a comic boing. Big asteroids get a 40 ms hit-stop, a ring and tumbling chunks. Docking: retro-thrusters puff, clamps reach out, lights go green one by one, someone waves from a window. |
| Memory | A matched pair pulses. | The two pictures look at each other, jump and land on a shelf at the edge. A run of matches adds a trail. The last pair sends a wave across every card. |
| Star flight | A ring is counted. | A caught ring bursts into a star that joins the guide's emblem, with rising notes. |
| Music | None. | A quiet generated loop per world, off by default, in the parent settings. No files are needed. |

## 10. Answers to the open points in the handoff

| The handoff says | Suggested answer |
| --- | --- |
| The dragon moves as one painted image; a wing, a dip and a push would give it weight. | Agreed, and it applies to the whale too. Layer both (section 6), give the rider a `sit` pose placed at the companion's `seat` anchor, and make the ledge dip and spring. |
| Check foot contact across frames. | Three running frames held for 30 units each will always slide. Use a six-frame cycle or bounds (section 5). Add a sprite inspector to the parent area that draws each crop with crosshairs on its anchors, so foot and hand positions can be checked by eye. |
| Keep neighbouring obstacles still and match the last frame to the next start. | Make it a test: for every guide and plan, the guide's position, pose and props in `still(1)` of crossing *i* equal those in `still(0)` of crossing *i*+1. Today the unicorn's wings fail it. |
| The pulse, magnet and beam wait until 49% so the child sees the cause. | Right instinct. The wait reads as nothing happening because the guide is idle through it. With `ready` and `act` poses and a visible tool, the cause is clear in about 0.9 s instead of 1.6 s. |
| A change in timing should update both contact and sound. | One beat table per crossing generates both (section 4). |
| A still preview samples 49%; with motion off, play shows the landing. | Show contact, then cross-fade to the landing (section 5). |
| If a sheet changes, update dimensions and crops together, and verify there is no bleed. | Put new art on new sheets. Add a test that every crop lies inside its sheet and that no two crops overlap. Keep 12 px between items. |
| Check frame pacing on a busy crossing on a real iPad. | Put a frame meter in the parent preview: average and worst frame time and frames over 25 ms for the crossing just played, shown as a number with a green, amber or red dot. The owner can then read the result off the iPad. The container used for this review has no graphics processor and ran at about 30 frames a second, which says nothing about Safari. Removing the `.traveller` drop shadow made no measurable difference there, but an animated CSS filter is a known cost in Safari, so test it with the meter and bake the outline into the sprites if it matters. |
| Observe whether a midpoint flight helps the return to maths or breaks concentration. | This cannot be settled from code. Count first-try answers on the question straight after a flight against all others and show both in the parent report. Add a parent setting for the flight: every level, every other level, or off. If the numbers show a dip, move the flight to the end of the level. |
| How easy is it to resume the maths. | End every crossing with the guide turning toward the viewer and the next question appearing 250 ms after the landing, not during it. Nothing else should move once the question is up. |
| Some shared screens still assume arithmetic. | Keep the animation layer free of it. A crossing receives only `{step, steps, firstTry, streak, quantity}`, where `quantity` comes from an optional module hook. |
| Sounds are single tones and sweeps; there is no music. | Section 5 for effects, section 9 for music. |
| The map and result screens are mostly still. | Section 9. |

## 11. Engine changes and tests

1. **`stage.js`**: the easings, `keys`, a clock warp for hit-stop, and `beats({power:300,ready:300,...})`, which returns each beat's window in 0–1 and the total length.
2. **`paint.js`**: poses addressed by name, anchors per pose, an `anchor()` helper.
3. **`cast.js`**: pose chosen from the beat table; the longer run cycle.
4. **One file per crossing** under `js/adventure/crossings/`, each exporting `{beats, emitter, exit, obstacle(), act(), cross(), sound}`, with a registry. `route.js` keeps the plan, camera and islands. Small files are easier to review and safer to change one at a time.
5. **`particles.js`** with the presets, seeded and closed-form.
6. **Preview tools** in [adventurePreview.js](../js/screens/adventurePreview.js): a scrubber, quarter speed, a strip of nine stills on one screen, and the frame meter. The strip lets any reviewer, human or model, judge a crossing from one screenshot.
7. **Tests** in [expedition.test.mjs](../tests/expedition.test.mjs):
   - every crossing declares an `emitter` (hand, horn, beak, feet, tool, companion or world) and an `exit` (broken, moved, opened, bypassed, befriended or transformed);
   - at the middle of `act` the guide's pose is an acting pose, and the effect's origin is within 12 units of the declared anchor;
   - no obstacle's scale or opacity reaches zero unless its `exit` produced pieces or moved it out of frame;
   - seams are continuous, as described in section 10;
   - every crossing is 2.6–3.8 s, a finale at most 5.5 s, and has a sound cue on contact;
   - stills at 0, at contact and at 1 contain no `NaN`, `undefined` or `Infinity`.

## 12. Order of work

Each phase is one pull request and leaves the game playable.

| Phase | Content | Done when |
| --- | --- | --- |
| 0. Foundation | Easings, beats, anchors for the existing poses, per-crossing files, particle presets, preview scrubber and strip, the tests above (failing ones listed, not skipped). | The 24 crossings look the same as before and run through the new structure. |
| 1. Make it logical with the art that exists | The robot's drone, effects at anchors, spikes that retract, the kicked or levered gem, vehicles that arrive and leave, the rainbow that is drawn, wings that unfold and fold, the whale behind the ledges, squash, dust and the star's flight. Rows marked P1 in section 7. | No crossing breaks a rule in section 3. Both of the owner's examples are gone. |
| 2. New art | Acting poses, layered dragon, whale and wings, real cloud, door, ice wall, break states. The remaining rows in section 7. | Every crossing passes the review list in section 13. |
| 3. Progress | The answer spark, the parade, the finale, then one accumulating element per world. | A child can tell from the picture alone how far through the level she is. |
| 4. Elsewhere | Result screen, map, mini-games, optional music, new crossings. | Owner's choice of order. |

## 13. Review list for one crossing

1. Can you say in one sentence what blocked the way and what the guide did?
2. Does every effect begin at something visible?
3. Is the guide in an acting pose at contact, looking at the obstacle?
4. Does the obstacle leave by one of the six exits, with pieces or motion to show for it?
5. Is there a wind-up before the main move and a settle after it?
6. Is there a pause, a shake or a sound at contact, and does the material show in the debris?
7. Do the last frame and the next first frame match?
8. Does it read with the sound off, from three stills, and with Reduce Motion on?
9. Is it within the time budget, and does the question appear only after everything has stopped?
10. Does it hold a steady frame rate on the iPad according to the meter?

## 14. Risks and choices for the owner

- **Time against flow.** Richer crossings are longer. The budget in section 4 holds a round of eight to about 30 s of animation. Whether a tap may speed a crossing up is the owner's call.
- **Too much at once.** More particles and shake can tire a young child. Keep one focal point per beat, keep flashes small, and let Reduce Motion and the existing travel switch turn all of it off.
- **Painted poses that do not match.** Generated poses can drift in proportion, light and costume. Request each guide's new poses in one sheet, compare against the rest pose at the same scale, and reject a set rather than patch it.
- **Performance in Safari.** Unknown until measured on the iPad. Build the frame meter in phase 0 and check after each phase.
- **Unconfirmed ideas.** The helper drone, the parade creatures, a finger-triggered action, count-linked bridges and music are proposals. Confirm them with the owner before building on them, and expect changes after the child has played.
