import { difficultyFor } from '../core/config.js';

// The renderer and simulation use the same world coordinates. Distances are
// measured from the aircraft, so screen size never changes collision rules.
export const HEIGHT = 520, PILOT_X = 198, RANGE = 5670, RUNWAY = RANGE + 310, GROUND = 424;
export const legs = 3, seats = 2, maxRescues = legs*seats;
export const BIG = 3;          // what the one large gem of a leg is worth
export const MAGNET = 7.5;     // seconds a magnet keeps pulling
export const kinds = 6;        // different animals waiting on the islands

const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x));
const smooth = p => p*p*(3-2*p);
const approach = (a,b,step) => a+clamp(b-a,-step,step);
export const count = run => run.saved.filter(Boolean).length;

// A small seeded generator (mulberry32). The same seed always builds the same
// leg, so the tests can check thousands of layouts and a rewind never changes
// the course under the pilot.
export function randomiser(seed) {
  let a = seed >>> 0;
  return () => {
    a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// Each row is the rhythm of one leg: where its seven bends are. What waits at
// a bend (an island, a storm front, a gate, a cavern) is drawn from the seed.
const routes = [
  [540,1340,2080,2900,3680,4450,5260],
  [510,1250,2050,2780,3630,4350,5190],
  [480,1180,1890,2680,3520,4290,5110],
];
const lanes = [122,262,398]; // high, middle, low
const START = 260;

// How close a storm may come to the guide line. Easy 60, Normal 30, Hard 21.
export const clearance = challenge => 42 + .9*challenge.room;

export function makeLeg(course, index, challenge=difficultyFor('normal'), seed=1) {
  const random = randomiser((seed|0)*7919 + index*104729 + Math.round(course.speed)*31);
  const int = n => Math.floor(random()*n);
  const shuffled = list => {
    const out = [...list];
    for (let i = out.length-1; i > 0; i--) { const j = int(i+1); [out[i],out[j]] = [out[j],out[i]]; }
    return out;
  };
  const bends = routes[index];
  const c = clearance(challenge);

  // Decide what waits at each bend. The lane changes at every bend, and the
  // bends that block a straight line must include both a high and a low one,
  // so holding one height can never finish a leg.
  let lane_, islands, features;
  for (let attempt = 0; attempt < 60; attempt++) {
    let lane = int(3);
    lane_ = bends.map(() => (lane = (lane+1+int(2))%3));
    const first = int(3);
    islands = [first, first + 2 + int(5-first)];
    features = lane_.map((k,i) => islands.includes(i) ? 'island'
      : course.gap ? (k === 1 ? 'squeeze' : ['cavern','cavern','squeeze','plain'][int(4)])
      : k === 1 ? ['gate','stagger'][int(2)] : ['wall','wall','pulse'][int(3)]);
    const blocking = lane_.filter((_,i) => course.gap ? features[i] !== 'cavern' : features[i] !== 'island');
    if (blocking.includes(0) && blocking.includes(2)) break;
  }
  const levels = lane_.map(k => lanes[k] + Math.round((random()-.5)*12));

  // One centre line drives the tunnel, the optional guide, the islands and the
  // safe side of every obstacle. It leaves the runway height and eases from
  // bend to bend.
  function between(x, values, start) {
    const k = bends.findIndex(b => b >= x);
    if (k < 0) return values.at(-1);
    const x0 = k ? bends[k-1] : 0, v0 = k ? values[k-1] : start;
    return v0 + (values[k]-v0)*smooth((x-x0)/(bends[k]-x0));
  }
  const guideY = x => between(x, levels, START);

  const storms = [], extraTop = bends.map(() => 0), extraBottom = bends.map(() => 0);
  let cavern = null;
  const storm = (x, offset, drift, phase, look='cloud', rate=1.35) =>
    storms.push({x, center:guideY(x)+offset, drift, phase, rate, look});

  bends.forEach((x,i) => {
    const feature = features[i], phase = i*2.7 + index + random()*6;
    const side = lane_[i] === 0 ? 1 : -1; // obstacles sit below a high lane, above a low one
    const near = 65 + c + 14;             // nearest centre that keeps the guide free of a drifting cloud
    if (feature === 'squeeze') extraTop[i] = extraBottom[i] = -14;
    else if (feature === 'cavern') {
      // The tunnel opens on one side around something floating in the way.
      // The far side of it is a second way through.
      const drift = course.storms ? 14 : 0;
      const offset = 65 + c + drift + 6;
      const open = offset + 65 + 2*c + 60;
      (side > 0 ? extraBottom : extraTop)[i] = open - (course.gap + challenge.room - index*4);
      storm(x, side*offset, drift, phase, course.storms ? 'cloud' : 'rock');
      cavern ||= {x, y:levels[i] + side*(offset + 65 + c + 20)};
    } else if (feature === 'gate' || feature === 'stagger') {
      // The middle lane is a gap between two fronts, either stacked or staggered.
      const wide = near + 12, apart = feature === 'gate' ? 0 : 170;
      for (const [way,j] of [[-1,0],[-1,1],[1,0],[1,1]]) {
        storm(x + way*apart + j*34, way*(wide + j*104), 14, phase + j*.4 + (way > 0 ? 1.9 : 0));
      }
    } else if (feature === 'wall' || feature === 'pulse') {
      // A front of three clouds fills everything except the guide's side. In a
      // "pulse" the nearest cloud breathes in and out, so timing buys room.
      const pulse = feature === 'pulse';
      [0,1,2].forEach(j => {
        if (pulse && !j) storm(x, side*(65 + c + 44), 44, phase, 'cloud', 2.2);
        else storm(x + j*32, side*(near + j*(pulse ? 98 : 106)), 14, phase + j*.4);
      });
    }
  });

  // Tunnel walls follow the guide. A bend may pull the walls in or push one
  // out, but only around the bend itself: the steep stretch between two bends
  // always keeps the full width.
  const walls = [];
  if (course.gap) {
    const base = course.gap + challenge.room - index*4;
    const local = (x, values) => bends.reduce((sum,b,i) => {
      if (!values[i]) return sum;
      const [flat,reach] = values[i] < 0 ? [60,260] : [180,400];
      return sum + values[i]*(1 - smooth(clamp((Math.abs(x-b)-flat)/(reach-flat), 0, 1)));
    }, 0);
    for (let x = 420; x <= RANGE-350; x += 20) {
      const flare = 172*(1 - clamp(Math.min(x-420, RANGE-350-x)/210, 0, 1));
      const y = guideY(x);
      walls.push({x,
        top:Math.max(-20, y - base - flare - local(x, extraTop)),
        bottom:Math.min(HEIGHT+20, y + base + flare + local(x, extraBottom))});
    }
  }

  const guest = int(kinds);
  const pets = islands.map((k,i) => ({x:bends[k], y:levels[k], kind:(index*2 + i + course.guest + guest)%kinds}));

  // Collectables. Strings of gems trace the safe line. Single gems and the one
  // large gem of the leg sit off it and need a detour, and so does the power-up
  // (except on Easy, where it waits on the line).
  const middle = s => (bends[s-1] + bends[s])/2;
  const order = shuffled([1,2,3,4,5,6]);
  const gems = [];
  const gem = (x, y, big=false) => gems.push({x, y:clamp(y,80,440), big, got:false, at:0});
  for (const p of [.5,.68]) gem(bends[0]*p, guideY(bends[0]*p));
  for (const s of order.slice(0,2)) {
    for (const p of [.36,.5,.64]) { const x = bends[s-1] + (bends[s]-bends[s-1])*p; gem(x, guideY(x)); }
  }
  const room = x => {
    if (!walls.length) return 170;
    const w = walls[clamp(Math.round((x-420)/20), 0, walls.length-1)];
    return Math.min(guideY(x)-w.top, w.bottom-guideY(x)) - 44;
  };
  for (const s of order.slice(2,4)) {
    const x = middle(s), y = guideY(x), away = y < START ? 1 : -1;
    gem(x, y + away*Math.min(72, room(x)));
  }
  {
    const x = middle(order[4]), y = guideY(x), away = y < START ? 1 : -1;
    if (cavern) gem(cavern.x, cavern.y, true);
    else gem(x, y + away*Math.min(165, room(x)), true);
  }
  const powers = [];
  {
    const x = middle(order[5]), y = guideY(x), away = y < START ? 1 : -1;
    const kind = index === 0 ? (int(2) ? 'magnet' : 'shield') : int(2) ? 'shield' : 'magnet';
    powers.push({x, y:clamp(y + (challenge.id === 'easy' ? 0 : away*Math.min(96, room(x))), 80, 440), kind, got:false, at:0});
  }
  return {course,index,challenge,seed,bends,levels,features,walls,pets,storms,gems,powers,guideY};
}

export const stormY = (storm,time) => storm.center + storm.drift*Math.sin(time*storm.rate + storm.phase);
export const petY = (pet,time) => pet.y + 7*Math.sin(time*2.4 + pet.kind);
export const assisted = run => run.challenge.id === 'easy' || run.hits >= 2;
export const speedOf = run => run.course.speed*run.challenge.speed*(run.hits >= 2 ? .80 : 1);
/** The most gems one leg can give. */
export const gemsIn = run => run.gems.reduce((sum,g) => sum + (g.big ? BIG : 1), 0);

export function createFlight(course, index=0, challenge=difficultyFor('normal'), seed=1, {shield=false}={}) {
  const leg = makeLeg(course,index,challenge,seed);
  return {
    ...leg, phase:'ready', d:0, y:START, target:START, tilt:0,
    time:0, hits:0, saved:leg.pets.map(() => null), fuel:1, elapsed:0,
    score:0, shield, magnet:0, ghost:0,
  };
}

export function steer(run,y) {
  if (run.phase === 'flying' || run.phase === 'ready') run.target = clamp(y,65,HEIGHT-63);
}

export function launch(run) {
  if (run.phase === 'ready') run.phase = 'flying';
}

// The cabin, nose and tail are sampled against the tunnel, allowing a little
// visual overlap at the tips. Returns the span of heights the cabin may use.
function corridor(run) {
  const {d,walls} = run;
  let lo = -Infinity, hi = Infinity;
  if (!walls.length) return [lo,hi];
  for (const [dx,radius] of [[-75,10],[0,24],[48,12]]) {
    const x = d + dx;
    if (x < walls[0].x || x > walls.at(-1).x) continue;
    const pos = (x-walls[0].x)/20, i = Math.min(Math.floor(pos), walls.length-2);
    const edge = k => walls[i][k] + (walls[i+1][k]-walls[i][k])*(pos-i);
    lo = Math.max(lo, edge('top') + radius);
    hi = Math.min(hi, edge('bottom') - radius);
  }
  return [lo,hi];
}

function strike(run) {
  const {d,y} = run;
  for (const storm of run.storms) {
    if (!storm.gone && ((d-storm.x)/91)**2 + ((y-stormY(storm,run.time))/65)**2 < 1) return {kind:storm.look === 'cloud' ? 'cloud' : 'rock', storm};
  }
  const [lo,hi] = corridor(run);
  return y < lo || y > hi ? {kind:'wall', lo, hi} : null;
}
export const contact = run => strike(run)?.kind || null;

function advance(run,dt,axis,emit) {
  run.elapsed += dt;
  run.time += dt;
  if (run.phase === 'recovering') {
    const p = smooth(Math.min(1, run.elapsed/.75));
    run.d = run.bumpX - run.rewind*p;
    run.fuel = 1 - run.d/RANGE;
    run.y = run.bumpY + (run.safeY-run.bumpY)*p;
    run.tilt = -12*Math.sin(Math.PI*p);
    if (p === 1) {
      run.target = run.y;
      run.phase = 'ready';
      emit('retry');
    }
    return;
  }
  if (run.phase === 'landing') {
    const p = Math.min(1, run.elapsed/1.82);
    run.d = RANGE + (RUNWAY-RANGE)*(2*p - p*p);
    run.y = run.landingY + (GROUND-run.landingY)*smooth(Math.min(1, p/.77));
    run.tilt = 12*Math.sin(Math.PI*Math.min(1, p/.77));
    if (p === 1) {
      run.phase = count(run) === 0 ? 'missed' : run.index === legs-1 ? 'finished' : 'refuel';
      emit(run.phase);
    }
    return;
  }
  if (run.phase !== 'flying') return;
  const speed = speedOf(run);
  run.d += dt*speed;
  run.fuel = Math.max(0, 1 - run.d/RANGE);
  run.magnet = Math.max(0, run.magnet-dt);
  run.ghost = Math.max(0, run.ghost-dt);
  const previous = run.y;
  if (axis) steer(run, run.y + axis*dt*335);
  run.y = approach(run.y, run.target, dt*425);
  run.tilt = approach(run.tilt, clamp((run.y-previous)/dt*.045, -15, 15), dt*112);
  const hit = strike(run);
  if (hit && (run.shield || run.ghost > 0)) {
    // A bubble takes one bump. For a moment afterwards clouds burst on touch
    // and a wall only nudges the plane back, so the flight keeps flowing.
    if (!(run.ghost > 0)) {
      run.shield = false;
      run.ghost = 1.15;
      emit('pop', hit.kind);
    }
    if (hit.storm) {
      hit.storm.gone = true;
      hit.storm.at = run.time;
      emit('burst', run.storms.indexOf(hit.storm));
    } else {
      run.y = hit.lo <= hit.hi ? clamp(run.y, hit.lo+1, hit.hi-1) : (hit.lo+hit.hi)/2;
      run.target = run.y;
    }
  } else if (hit) {
    run.hits++;
    run.phase = 'recovering';
    run.elapsed = 0;
    run.bumpX = run.d;
    run.bumpY = run.y;
    run.rewind = Math.min(run.d, 420, Math.max(345, speed*1.5));
    // The guide line is clear of every wall and cloud at all times.
    run.safeY = run.guideY(run.d - run.rewind);
    emit(hit.kind);
    return;
  }
  const nose = run.d + 10;
  const pull = run.magnet > 0 ? 3.1 : 1;
  run.gems.forEach((gem,i) => {
    if (gem.got || Math.hypot((nose-gem.x)*.6, run.y-gem.y) >= (gem.big ? 54 : 44)*pull) return;
    gem.got = true;
    gem.at = run.time;
    run.score += gem.big ? BIG : 1;
    emit(gem.big ? 'jewel' : 'gem', i);
  });
  run.powers.forEach((power,i) => {
    if (power.got || Math.hypot((nose-power.x)*.6, run.y-power.y) >= 58) return;
    power.got = true;
    power.at = run.time;
    if (power.kind === 'shield') run.shield = true;
    else run.magnet = MAGNET;
    emit(power.kind, i);
  });
  run.pets.forEach((pet,i) => {
    if (!run.saved[i] && Math.hypot((run.d-pet.x)*.77, run.y-petY(pet,run.time)) < 66) {
      // Store the actual pickup position. The renderer follows a short arc
      // from there into the next free seat, even if the plane turns.
      run.saved[i] = {seat:count(run), time:run.time, dx:pet.x-run.d, dy:petY(pet,run.time)-run.y};
      emit('rescue', i);
    }
  });
  if (run.d >= RANGE) {
    run.phase = 'landing';
    run.elapsed = 0;
    run.landingY = run.y;
    emit('land');
  }
}

// Small steps avoid tunnelling at low frame rates. Never fast-forward through
// an obstacle on returning from a background tab.
export function tick(run,seconds,axis=0,emit=()=>{}) {
  if (!['flying','landing','recovering'].includes(run.phase)) return;
  const dt = Math.min(.09, Math.max(0,seconds)), n = Math.ceil(dt*120);
  for (let i = 0; i < n; i++) {
    advance(run, dt/n, axis, emit);
    if (!['flying','landing','recovering'].includes(run.phase)) break;
  }
}
