import assert from 'node:assert/strict';
import {
  createFlight, makeLeg, launch, steer, tick, contact, count, assisted, speedOf, gemsIn, stormY,
  RANGE, RUNWAY, GROUND, BIG, MAGNET, kinds,
} from '../js/games/flight.js';
import { flights, games, planes, planeFor, opened, nextPlane } from '../js/games/catalog.js';
import { difficultyOptions, difficultyFor, GEMS_PER_ANSWER, GEMS_PER_STAR } from '../js/core/config.js';
import { scene, passengerPose, planeArt, icons, critterPortrait } from '../js/games/art.js';
import { cover } from '../js/games/covers.js';
import { deal } from '../js/games/pairs.js';
import {
  getLevelProgress, getWallet, getCampaign, recordRound, addGems, choosePlane, load, exportData, importData, resetProgress,
} from '../js/core/storage.js';

const SEEDS=24;
const moving=r=>['landing','recovering','flying'].includes(r.phase);
const bumps=['cloud','rock','wall'];
const pickups=['gem','jewel','shield','magnet'];
function untilStopped(r,step=.08) {
  for(let i=0;i<2000 && moving(r);i++) tick(r,step);
}
/** Fly along the safe line by pointer or by keyboard and return every event. */
function followGuide(flight,keyboard) {
  const events=[];
  launch(flight);
  const step=keyboard ? 1/30 : 1/60;
  for(let i=0;i<3800 && ['flying','landing'].includes(flight.phase);i++) {
    const target=flight.guideY(flight.d);
    const delta=target-flight.y;
    if(!keyboard) steer(flight,target);
    const axis=keyboard && Math.abs(delta)>4 ? Math.sign(delta) : 0;
    tick(flight,step,axis,e=>events.push(e));
  }
  return events;
}

const clean=/NaN|undefined|Infinity|<script/;
for(const g of games) assert.doesNotMatch(cover(g),clean);
for(const p of planes) assert.doesNotMatch(planeArt(p),clean);
for(const key of ['star','plane','pet','gem','jewel','shield','magnet','storm','island','fuel']) assert.doesNotMatch(icons(key),clean);
for(let kind=0;kind<kinds;kind++) assert.doesNotMatch(critterPortrait(kind),clean);

let layouts=0;
for(const c of flights) for(const index of [0,1,2]) {
  const name=c.id+' '+index;
  const durations=difficultyOptions.map(d=>RANGE/speedOf(createFlight(c,index,d)));
  assert.equal(durations[0],5670/(c.speed*.78));
  assert.equal(durations[1],(8100*.70)/(c.speed*1.28));
  assert.equal(durations[2],5670/(c.speed*1.6));
  assert.equal(speedOf(createFlight(c,index)),c.speed*1.28);
  assert.ok(difficultyOptions[2].room<difficultyOptions[1].room);

  // The same seed is the same sky. Different seeds are different skies.
  assert.deepEqual(makeLeg(c,index,difficultyFor('hard'),7).storms,makeLeg(c,index,difficultyFor('hard'),7).storms);
  const shapes=new Set();
  for(let seed=1;seed<=SEEDS;seed++) shapes.add(makeLeg(c,index,undefined,seed).features.join());
  assert.ok(shapes.size>=SEEDS/2,name+' has only '+shapes.size+' layouts');
  layouts+=shapes.size;

  for(let seed=1;seed<=SEEDS;seed++) {
    const tag=name+' seed '+seed;
    const r=createFlight(c,index,undefined,seed);
    if(seed<=3) for(const plane of [planes[0],planes[2]]) assert.doesNotMatch(scene(r,plane),clean);
    tick(r,1);
    assert.equal(r.d,0,'nothing moves before takeoff');
    assert.equal(gemsIn(r),10+BIG,'two starter gems, two strings of three, two single gems and one big one');
    assert.equal(r.powers.length,1);
    assert.equal(r.pets.length,2);
    assert.ok(r.pets.every(pet=>pet.kind>=0 && pet.kind<kinds) && r.pets[0].kind!==r.pets[1].kind);

    // Repeated retries without steering must never solve a flight.
    for(let attempt=0;attempt<6;attempt++) {
      launch(r);
      untilStopped(r);
      assert.equal(r.phase,'ready',tag);
      assert.equal(contact(r),null,tag+' restarts clear of everything');
    }
    assert.equal(r.hits,6);
    assert.equal(assisted(r),true);
    // Neither can holding one height, on any difficulty. A lucky line past a
    // breathing cloud on Easy still meets no animal, so the leg starts again.
    // (A bubble shield may carry a plane through one front, so it is left out.)
    for(const difficulty of seed<=4 ? difficultyOptions : [difficultyOptions[1]]) for(let y=65;y<=457;y+=seed<=4 ? 4 : 14) {
      const fixed=createFlight(c,index,difficulty,seed);
      fixed.powers.length=0;
      launch(fixed);
      steer(fixed,y);
      untilStopped(fixed);
      assert.ok(['ready','missed'].includes(fixed.phase),tag+' '+difficulty.id+' coasting at '+y+' ended '+fixed.phase);
      if(difficulty.id!=='easy') assert.equal(fixed.phase,'ready',tag+' '+difficulty.id+' coasting at '+y);
    }

    for(const difficulty of difficultyOptions) for(const keyboard of [true,false]) {
      const flight=createFlight(c,index,difficulty,seed);
      assert.equal(assisted(flight),difficulty.id==='easy');
      const events=followGuide(flight,keyboard);
      const end=index===2 ? 'finished' : 'refuel';
      // The safe line never touches a wall, a cloud or a boulder.
      assert.deepEqual(events.filter(e=>!pickups.includes(e)),['rescue','rescue','land',end],tag+' '+difficulty.id+(keyboard?' keys':' pointer'));
      assert.equal(flight.hits,0);
      assert.ok(flight.score>=5 && flight.score<=gemsIn(flight),tag+' the line itself pays '+flight.score);
      assert.equal(flight.d,RUNWAY);
      assert.equal(flight.y,GROUND);
      assert.equal(flight.fuel,0);
      assert.equal(count(flight),2);
      assert.deepEqual(flight.saved.map(p=>p.seat),[0,1]);
      const [first,second]=flight.saved.map(p=>passengerPose(flight,p,true));
      assert.ok(second.x<first.x && first.x<0);
      const pickup=flight.saved[0];
      const airborne=passengerPose({...flight,time:pickup.time+.39},pickup);
      assert.ok(airborne.y<first.y,'jump rises above the seats');
      tick(flight,2);
      launch(flight);
      assert.equal(flight.phase,end,'cannot fly past a stop');
    }
  }
}

// A bump rewinds a little, keeps passengers and gems and never scores twice.
// Flying straight ahead always ends in a bump, whatever the layout.
const retry=createFlight(flights[0],0,undefined,3);
launch(retry);
const seen=[];
const note=(e,i)=>{ if(e==='rescue' || bumps.includes(e)) seen.push(e==='rescue' ? i : e); };
for(let i=0;i<900 && retry.phase==='flying';i++) tick(retry,1/30,0,note);
untilStopped(retry);
assert.equal(retry.phase,'ready');
assert.equal(retry.hits,1);
assert.equal(seen.filter(e=>bumps.includes(e)).length,1);
const kept=retry.score, aboard=count(retry);
launch(retry);
for(let i=0;i<1500 && retry.phase==='flying';i++) {
  steer(retry,retry.guideY(retry.d));
  tick(retry,1/30,0,note);
}
assert.ok(retry.score>=kept);
assert.equal(count(retry),2);
assert.deepEqual(seen.filter(e=>typeof e==='number').sort(),[0,1],'each animal boards once');
assert.ok(aboard<=2);

const missed=createFlight(flights[0],0,undefined,5);
launch(missed);
while(missed.phase==='flying') {
  // Follow the line, but duck away from both islands.
  const near=missed.pets.find(p=>Math.abs(p.x-missed.d)<170);
  const line=missed.guideY(missed.d);
  steer(missed,near ? line+(near.y<260 ? 95 : -95) : line);
  tick(missed,1/60);
  if(missed.phase==='recovering') { untilStopped(missed); launch(missed); }
}
untilStopped(missed);
if(count(missed)===0) assert.equal(missed.phase,'missed','landing with no animals gives another chance');

// A bubble shield takes one bump, bursts the cloud and keeps the flight going.
for(const c of flights) {
  const shielded=createFlight(c,0,undefined,2,{shield:true});
  const events=[];
  launch(shielded);
  for(let i=0;i<4000 && shielded.phase==='flying' && !events.some(e=>bumps.includes(e));i++) {
    tick(shielded,1/60,0,e=>events.push(e));
  }
  const core=events.filter(e=>!pickups.includes(e) && e!=='rescue');
  assert.equal(core[0],'pop',c.id+' the bubble goes first');
  assert.equal(shielded.shield,false);
  assert.ok(bumps.includes(core.at(-1)),c.id+' the next obstacle is a real bump');
  assert.equal(shielded.hits,1);
  assert.ok(core.slice(1,-1).every(e=>e==='burst'),c.id+' only bursts in between: '+core);
}
// A magnet reaches gems that the plane itself would pass.
{
  const plain=createFlight(flights[0],0,difficultyFor('easy'),4), pulled=createFlight(flights[0],0,difficultyFor('easy'),4);
  for(const [run,magnet] of [[plain,0],[pulled,MAGNET]]) {
    const gem=run.gems[0];
    Object.assign(run,{phase:'flying',d:gem.x-40,y:gem.y+95,target:gem.y+95,magnet});
    tick(run,1/60);
  }
  assert.equal(plain.score,0);
  assert.ok(pulled.score>=1);
  assert.ok(pulled.magnet<MAGNET && pulled.magnet>0);
}
// Every obstacle sits where its picture is: clear of the line by its own size.
for(const c of flights) for(const difficulty of difficultyOptions) {
  const run=makeLeg(c,1,difficulty,9);
  for(const storm of run.storms) for(const time of [0,.7,1.9,3.3]) {
    assert.ok(Math.abs(stormY(storm,time)-run.guideY(storm.x))>65,c.id+' '+difficulty.id);
  }
}

// Memory deals a different hand of the right size each time.
for(const difficulty of difficultyOptions) {
  const hands=new Set();
  for(let i=0;i<30;i++) {
    const hand=deal(difficulty);
    assert.equal(hand.length,difficulty.pairs);
    assert.equal(new Set(hand).size,hand.length);
    assert.ok(hand.every(item=>item.title.fi && item.title.en && typeof item.art==='function'));
    hands.add(hand.map(item=>item.title.en).sort().join());
  }
  assert.ok(hands.size>10,difficulty.id+' deals varied hands');
}

// Gems: saved with the round, doubled for an earned bonus, kept in a backup.
let data;
globalThis.localStorage={getItem:()=>data,setItem:(_,s)=>{data=s;}};
load();
assert.deepEqual(getWallet(),{gems:0,plane:'sun'});
assert.equal(planeFor(getWallet()),planes[0]);
const flown=recordRound('arcade','meadow',{stars:3,unaided:1,total:2},{gems:20});
assert.equal(flown.gems,20+GEMS_PER_ANSWER);
assert.equal(flown.record,false,'a first flight is not a record');
const again=recordRound('arcade','meadow',{stars:1,unaided:0,total:2},{gems:26});
assert.deepEqual([again.gems,again.had,again.record,again.doubled],[26,22,true,false]);
assert.equal(recordRound('arcade','meadow',{stars:1,unaided:0,total:2},{gems:-5}).gems,0);
assert.equal(recordRound('arcade','meadow',{stars:1,unaided:0,total:2},{gems:1.5}).gems,0);
assert.equal(getLevelProgress('arcade','meadow').best,26);
assert.equal(getWallet().gems,48);
for(let i=0;i<3;i++) recordRound('arithmetic','add10',{stars:2,unaided:5,total:8},{category:'add'});
assert.equal(getWallet().gems,48+3*(5*GEMS_PER_ANSWER+2*GEMS_PER_STAR));
assert.equal(getCampaign().pending.number,1);
const bonus=recordRound('arcade','meadow',{stars:2,unaided:2,total:2},{gems:10,bonusNumber:1});
assert.deepEqual([bonus.gems,bonus.doubled],[2*(10+2*GEMS_PER_ANSWER),true]);
assert.equal(getCampaign().pending,null);
assert.equal(recordRound('arcade','meadow',{stars:2,unaided:0,total:2},{gems:10,bonusNumber:1}).doubled,false,'one bonus pays double once');
assert.deepEqual(addGems(7),{gems:7,had:getWallet().gems-7});
assert.equal(addGems(-3).gems,0);
const total=getWallet().gems;
assert.deepEqual(opened(0,total).map(p=>p.id),planes.filter(p=>p.cost && p.cost<=total).map(p=>p.id));
assert.equal(nextPlane(total),planes.find(p=>p.cost>total));
assert.equal(nextPlane(1e6),null);
choosePlane('berry');
assert.equal(planeFor(getWallet()).id,'berry');
assert.equal(planeFor({gems:0,plane:'gold'}),planes[0],'a closed plane cannot be flown');
assert.deepEqual(planes.map(p=>p.cost),[...planes.map(p=>p.cost)].sort((a,b)=>a-b));
assert.equal(new Set(planes.map(p=>p.id)).size,planes.length);

load();
const copy=exportData();
resetProgress();
assert.deepEqual(getWallet(),{gems:0,plane:'sun'});
importData(copy);
assert.deepEqual(getWallet(),{gems:total,plane:'berry'});
assert.equal(getLevelProgress('arcade','meadow').stars,3);
assert.equal(getLevelProgress('arcade','meadow').plays,6);
assert.equal(getLevelProgress('arithmetic','sub10'),null);
// An older save has no wallet. A broken one cannot smuggle in odd values.
const old=JSON.parse(copy);
delete old.wallet;
importData(JSON.stringify(old));
assert.deepEqual(getWallet(),{gems:0,plane:'sun'});
importData(JSON.stringify({...old,wallet:{gems:-4,plane:7}}));
assert.deepEqual(getWallet(),{gems:0,plane:'sun'});
console.log('All nine flight legs passed '+SEEDS+' layouts each ('+layouts+' distinct) for steering, scoring, collision, power-ups, recovery, landing and save checks.');
