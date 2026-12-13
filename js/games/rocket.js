import { difficultyFor } from '../core/config.js';
import { randomiser } from './flight.js';

// A rocket climbs through three stages of space. The field has a fixed size
// in world units, so a phone and a laptop play exactly the same game. The
// rocket stays at SHIP_Y and steers sideways while everything else comes down.
export const WIDTH = 600, HEIGHT = 720, SHIP_Y = 596, RANGE = 4200;
export const stages = 3, HEARTS = 3;
export const TWIN = 8;    // seconds a twin laser lasts
export const JEWEL = 3;   // what the jewel inside the golden asteroid is worth
export const BOLTS = 8, GOO = 8; // the most of each on screen at once

const EDGE = 40, COLUMNS = 7, PITCH = 86, FIRST = 42; // seven lanes: 42, 128 … 558
const column = k => FIRST + PITCH*k;
const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x));
const smooth = p => p*p*(3-2*p);
const approach = (a,b,step) => a+clamp(b-a,-step,step);
const SLIDE = 560; // how fast the rocket follows a finger, in units per second

// Radius and how many laser hits each thing takes. Junk cannot be destroyed
// and has to be flown around.
export const things = {
  rock:    {r:24, hp:1},
  boulder: {r:36, hp:2},
  gold:    {r:31, hp:2},
  comet:   {r:20, hp:1},
  junk:    {r:36, hp:Infinity},
};

/**
 * One stage, built from a seed. Rows of obstacles sit at even distances.
 * - scatter: a few asteroids with a gap of two free lanes
 * - belt:    asteroids in every lane, so the laser has to cut a way through
 * - junk:    a wall of old satellites on one side, to fly around
 * - gold:    the golden asteroid that holds the jewel
 * - drift:   two asteroids sliding from side to side around a free middle lane
 * - comet:   a fast one that crosses the field at a slant
 * - alien:   a saucer that keeps pace with the rocket and drops goo
 */
export function makeStage(index, challenge=difficultyFor('normal'), seed=1) {
  const random = randomiser((seed|0)*6151 + index*92821 + 77);
  const int = n => Math.floor(random()*n);
  const shuffled = list => {
    const out = [...list];
    for (let i = out.length-1; i > 0; i--) { const j = int(i+1); [out[i],out[j]] = [out[j],out[i]]; }
    return out;
  };
  const easy = challenge.id === 'easy', hard = challenge.id === 'hard';
  const gap = easy ? 310 : hard ? 228 : 255;
  const first = 640, count = Math.floor((RANGE-330-first)/gap) + 1;

  // Later stages swap plain scatters for aliens and comets.
  const wanted = [];
  for (const [type,n] of [
    ['belt', hard ? 4 : 3], ['gold', 1], ['junk', easy ? 2 : 3],
    ['alien', Math.max(0, [0,2,3][index] - (easy ? 1 : 0))],
    ['comet', index === 2 ? (easy ? 1 : hard ? 3 : 2) : index === 1 && hard ? 1 : 0],
    ['drift', index === 2 ? (hard ? 0 : 1) : hard ? 2 : easy ? 1 : 1 + index],
  ]) for (let i = 0; i < n; i++) wanted.push(type);
  while (wanted.length < count-1) wanted.push('scatter');
  wanted.length = count-1;
  // The opening row is always a light scatter. Belts and aliens never come
  // twice in a row.
  let rows;
  for (let attempt = 0; attempt < 60; attempt++) {
    rows = ['scatter', ...shuffled(wanted)];
    if (rows.every((type,i) => !i || type !== rows[i-1] || !['belt','alien'].includes(type))) break;
  }

  const objects = [], aliens = [], spots = [];
  const thing = (type, x, along, extra={}) => objects.push({
    type, x:clamp(x,26,WIDTH-26), along, r:things[type].r, hp:things[type].hp,
    sway:0, rate:0, phase:0, vx:0, dive:0, spin:(random()-.5)*80, gone:false, past:false, at:0, hurt:-9, ...extra,
  });
  const spot = (x, along) => spots.push({x, along});
  rows.forEach((type,i) => {
    const along = first + i*gap;
    if (type === 'scatter') {
      const n = !i || easy ? 2 : hard ? 3 + int(2) : 2 + int(2);
      let lanes, free;
      do {
        lanes = shuffled([0,1,2,3,4,5,6]).slice(0,n);
        free = [0,1,2,3,4,5].filter(k => !lanes.includes(k) && !lanes.includes(k+1));
      } while (!free.length);
      for (const k of lanes) thing(random() < .3 ? 'boulder' : 'rock', column(k) + (random()-.5)*20, along + (random()-.5)*90);
      spot(column(free[int(free.length)]) + PITCH/2, along);
    } else if (type === 'belt') {
      for (let k = 0; k < COLUMNS; k++) thing('rock', column(k), along + (random()-.5)*12);
    } else if (type === 'junk') {
      const [from,to,open] = [[0,3,5],[3,6,1],[2,4,int(2)*6]][int(3)];
      for (let k = from; k <= to; k++) thing('junk', column(k), along + (k%2 ? 10 : -10));
      spot(column(open), along);
    } else if (type === 'gold') {
      const k = 1 + int(5);
      thing('gold', column(k), along);
      const others = shuffled([0,1,2,3,4,5,6].filter(j => Math.abs(j-k) > 1)).slice(0, hard ? 2 : 1);
      for (const j of others) thing('rock', column(j), along + (random()-.5)*80);
    } else if (type === 'drift') {
      for (const [x,shift] of [[150,-70],[450,70]]) thing(hard && shift > 0 ? 'boulder' : 'rock', x, along + shift,
        {sway:hard ? 88 : 95, rate:1.2 + random()*.6, phase:random()*6});
      spot(WIDTH/2, along);
    } else if (type === 'comet') {
      const left = int(2);
      thing('comet', left ? 40 : WIDTH-40, along, {vx:(left ? 1 : -1)*(115 + int(50)), dive:150});
    } else if (type === 'alien') {
      aliens.push({along, cx:170 + int(260), amp:85 + int(55), rate:1.1 + random()*.5, phase:random()*6,
        hover:140 + int(70), hp:easy ? 1 : 2, every:easy ? 2.5 : hard ? 1.35 : 1.75, stay:7.5,
        state:'away', t:0, next:1.2, x:0, y:-80, hurt:-9});
    }
  });

  // Seven gems wait in the gaps that the obstacles leave, with a few between
  // rows when a stage has little room. One power-up floats between two rows.
  const between = () => ({x:column(int(COLUMNS)), along:first + (1 + int(count-2))*gap + gap/2});
  const places = shuffled(spots);
  while (places.length < 7) places.push(between());
  const gems = places.slice(0,7).map(p => ({...p, got:false, at:0}));
  const powers = [{...between(), kind:int(2) ? 'twin' : 'shield', got:false, at:0}];
  return {index, challenge, seed, rows, objects, aliens, gems, powers};
}

export const speedOf = run => 150*run.challenge.speed*(run.assist ? .8 : 1);
/** The most gems one stage can give: floating gems, the jewel and one per alien. */
export const gemsIn = run => run.gems.length + JEWEL + run.aliens.length;
/** Three stars for losing at most two hearts in a whole game, two for at most five. */
export const starsFor = lost => lost <= 2 ? 3 : lost <= 5 ? 2 : 1;

/** `assist` slows a stage down after all hearts were lost in it. */
export function createRocket(index=0, challenge=difficultyFor('normal'), seed=1, {shield=false, assist=false}={}) {
  return {
    ...makeStage(index,challenge,seed), assist, phase:'ready', x:WIDTH/2, target:WIDTH/2, tilt:0,
    d:0, time:0, elapsed:0, hearts:HEARTS, lost:0, score:0, rocks:0, zapped:0,
    shield, twin:0, ghost:0, cool:0, trigger:null, bolts:[], goo:[],
  };
}

export function steer(run,x) {
  if (run.phase === 'flying' || run.phase === 'ready') run.target = clamp(x,EDGE,WIDTH-EDGE);
}

export function launch(run) {
  if (run.phase === 'ready') run.phase = 'flying';
}

/**
 * Ask for a laser shot. A press of the space bar fires at once. A tap is
 * `aimed`: steer first, and the rocket fires when it arrives under the
 * finger, so tapping an asteroid hits that asteroid.
 */
export function shoot(run, aimed=false) {
  if (run.phase === 'flying') run.trigger = {wait:aimed ? Math.abs(run.target-run.x)/SLIDE : 0};
}

/** Where a rock, comet, gem or power-up is on the screen right now. */
export function where(o,run) {
  const t = o.seen == null ? 0 : run.time - o.seen;
  const slide = o.sway ? o.sway*Math.sin(run.time*o.rate + o.phase) : 0;
  return {
    x:clamp(o.x + (o.vx || 0)*t + slide, 24, WIDTH-24),
    y:SHIP_Y - (o.along - run.d) + (o.dive || 0)*t,
  };
}

// The hull is tall and narrow: a small circle for the nose, a larger one for
// the body and fins.
const hull = [[-46,15],[-8,24]];
const touches = (run,x,y,r) => hull.some(([dy,size]) => Math.hypot(run.x-x, SHIP_Y+dy-y) < size+r);

function destroy(run,o,emit,i,paid=true) {
  o.gone = true;
  o.at = run.time;
  if (o.type === 'gold' && paid) {
    run.score += JEWEL;
    emit('jewel', i);
  } else emit('boom', i);
  if (paid) run.rocks++;
}

// Something reached the rocket. A bubble takes it. Otherwise it costs a heart
// and the rocket blinks for a moment, during which nothing can touch it.
function crash(run,emit) {
  // The blink lasts about one row of travel, so a hit never buys a free
  // pass through the rows that follow.
  const row = 250/speedOf(run);
  if (run.shield) {
    run.shield = false;
    run.ghost = clamp(row*.8, .8, 1.6);
    emit('pop');
    return;
  }
  run.hearts--;
  run.lost++;
  run.ghost = clamp(row, 1, 2);
  emit('bump');
  if (run.hearts <= 0) {
    run.phase = 'down';
    emit('down');
  }
}

function advance(run,dt,axis,emit) {
  run.time += dt;
  run.elapsed += dt;
  if (run.phase === 'docking') {
    const p = Math.min(1, run.elapsed/1.8);
    run.dock = smooth(p);
    run.x = run.dockX + (WIDTH/2-run.dockX)*smooth(Math.min(1, p/.6));
    run.tilt = 0;
    if (p === 1) {
      run.phase = run.index === stages-1 ? 'finished' : 'refuel';
      emit(run.phase);
    }
    return;
  }
  if (run.phase !== 'flying') return;
  const {time} = run;
  run.d += dt*speedOf(run);
  run.ghost = Math.max(0, run.ghost-dt);
  run.twin = Math.max(0, run.twin-dt);
  run.cool = Math.max(0, run.cool-dt);
  const before = run.x;
  if (axis) steer(run, run.x + axis*dt*440);
  run.x = approach(run.x, run.target, dt*SLIDE);
  run.tilt = approach(run.tilt, clamp((run.x-before)/dt*.03, -14, 14), dt*90);

  // A buffered shot waits for the laser to cool and, when aimed, for the
  // rocket to arrive under the finger.
  if (run.trigger) {
    run.trigger.wait -= dt;
    if (run.cool <= 0 && (run.trigger.wait <= 0 || Math.abs(run.x-run.target) < 12)) {
      for (const dx of run.twin > 0 ? [-22,22] : [0]) {
        if (run.bolts.length < BOLTS) run.bolts.push({x:run.x+dx, y:SHIP_Y-62});
      }
      run.cool = .24;
      run.trigger = null;
      emit('shot');
    }
  }

  // Saucers keep pace with the rocket instead of drifting past.
  run.aliens.forEach((alien,k) => {
    if (alien.state === 'away') {
      if (run.d < alien.along-600) return;
      alien.state = 'here';
    } else if (alien.state === 'done') return;
    alien.t += dt;
    alien.x = clamp(alien.cx + alien.amp*Math.sin(time*alien.rate + alien.phase), 44, WIDTH-44);
    if (alien.state === 'here') {
      alien.y = -60 + (alien.hover+60)*smooth(Math.min(1, alien.t/1.1));
      if (alien.t >= alien.next && run.goo.length < GOO) {
        alien.next += alien.every;
        run.goo.push({x:alien.x, y:alien.y+30, vy:run.challenge.id === 'easy' ? 205 : 260});
        emit('goo', k);
      }
      if (alien.t >= alien.stay) { alien.state = 'leaving'; alien.t = 0; }
    } else {
      // Leaving in peace or spinning away after the last hit.
      alien.y -= dt*(alien.state === 'zapped' ? 420 : 300);
      if (alien.y < -90) alien.state = 'done';
    }
  });
  for (const blob of run.goo) blob.y += blob.vy*dt;
  run.goo = run.goo.filter(blob => blob.y < HEIGHT+30 && !blob.gone);

  // Laser bolts stop at the first thing they meet.
  for (const bolt of run.bolts) {
    bolt.y -= 950*dt;
    if (bolt.y < -30) { bolt.gone = true; continue; }
    const alien = run.aliens.find(a => a.state === 'here' && Math.hypot(bolt.x-a.x, bolt.y-a.y) < 38);
    const blob = run.goo.find(g => !g.gone && Math.hypot(bolt.x-g.x, bolt.y-g.y) < 20);
    if (alien) {
      bolt.gone = true;
      alien.hurt = time;
      if (--alien.hp <= 0) {
        alien.state = 'zapped';
        alien.t = 0;
        run.score++;
        run.zapped++;
        emit('zap', run.aliens.indexOf(alien));
      } else emit('hurt', run.aliens.indexOf(alien));
    } else if (blob) {
      bolt.gone = blob.gone = true;
      emit('splat');
    }
  }
  run.objects.forEach((o,i) => {
    if (o.gone || o.past) return;
    const p = where(o,run);
    if (p.y < -70) return;
    if (o.seen == null) o.seen = time; // a comet starts to move when it comes into view
    if (p.y > HEIGHT+70) { o.past = true; return; }
    for (const bolt of run.bolts) {
      if (bolt.gone || Math.hypot(bolt.x-p.x, bolt.y-p.y) >= o.r+6) continue;
      bolt.gone = true;
      if (o.type === 'junk') { emit('ping', i); continue; }
      o.hurt = time;
      if (--o.hp <= 0) { destroy(run,o,emit,i); return; }
      emit('crack', i);
    }
    if (run.ghost > 0 || run.phase !== 'flying' || !touches(run,p.x,p.y,o.r)) return;
    // Whatever was hit breaks up, so the rocket is never stuck inside it.
    if (o.type !== 'junk') destroy(run,o,emit,i,false);
    crash(run,emit);
  });
  run.bolts = run.bolts.filter(bolt => !bolt.gone);
  if (run.phase !== 'flying') return;
  for (const blob of run.goo) {
    if (blob.gone || run.ghost > 0 || !touches(run,blob.x,blob.y,13)) continue;
    blob.gone = true;
    crash(run,emit);
    if (run.phase !== 'flying') return;
  }

  run.goo = run.goo.filter(blob => !blob.gone);

  run.gems.forEach((gem,i) => {
    if (gem.got || !touches(run, gem.x, SHIP_Y-(gem.along-run.d), 22)) return;
    gem.got = true;
    gem.at = time;
    run.score++;
    emit('gem', i);
  });
  run.powers.forEach((power,i) => {
    if (power.got || !touches(run, power.x, SHIP_Y-(power.along-run.d), 30)) return;
    power.got = true;
    power.at = time;
    if (power.kind === 'shield') run.shield = true;
    else run.twin = TWIN;
    emit(power.kind, i);
  });
  if (run.d >= RANGE) {
    run.phase = 'docking';
    run.elapsed = 0;
    run.dock = 0;
    run.dockX = run.x;
    run.bolts = [];
    run.goo = [];
    run.trigger = null;
    for (const alien of run.aliens) alien.state = 'done';
    emit('dock');
  }
}

// Small steps keep a bolt from skipping over a rock at low frame rates.
export function tick(run,seconds,axis=0,emit=()=>{}) {
  if (!['flying','docking'].includes(run.phase)) return;
  const dt = Math.min(.09, Math.max(0,seconds)), n = Math.ceil(dt*120);
  for (let i = 0; i < n; i++) {
    advance(run, dt/n, axis, emit);
    if (!['flying','docking'].includes(run.phase)) break;
  }
}
