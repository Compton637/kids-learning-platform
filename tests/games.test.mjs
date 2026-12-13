import assert from 'node:assert/strict';
import {
  createFlight, launch, steer, tick, contact, count, assisted, speedOf, RANGE, RUNWAY, GROUND,
} from '../js/games/flight.js';
import { flights, games } from '../js/games/catalog.js';
import { difficultyOptions } from '../js/core/config.js';
import { cover, scene, passengerPose } from '../js/games/art.js';
import { getLevelProgress, recordRound, load, exportData, importData, resetProgress } from '../js/core/storage.js';

function untilStopped(r,step=.08) {
  for(let i=0;i<2000 && ['landing','recovering','flying'].includes(r.phase);i++) tick(r,step);
}
for(const g of games) assert.doesNotMatch(cover(g),/NaN|undefined|Infinity|<script/);
for(const c of flights) for(const index of [0,1,2]) {
  const name=c.id+' '+index;
  const r=createFlight(c,index);
  assert.doesNotMatch(scene(r),/NaN|undefined|Infinity|<script/);
  tick(r,1);
  assert.equal(r.d,0);

  // Repeated retries without steering must never solve a flight.
  for(let attempt=0;attempt<6;attempt++) {
    launch(r);
    untilStopped(r);
    assert.equal(r.phase,'ready',name);
    assert.equal(contact(r),null);
  }
  assert.equal(r.hits,6);
  assert.equal(assisted(r),true);
  for(let y=65;y<=457;y++) {
    const fixed=createFlight(c,index);
    launch(fixed);
    steer(fixed,y);
    untilStopped(fixed);
    assert.equal(fixed.phase,'ready',name+' coasting at '+y);
  }

  const durations=difficultyOptions.map(d=>RANGE/speedOf(createFlight(c,index,d)));
  assert.equal(durations[0],5670/(c.speed*.78));
  assert.equal(durations[1],(8100*.70)/(c.speed*1.28));
  assert.equal(durations[2],5670/(c.speed*1.6));
  assert.equal(speedOf(createFlight(c,index)),c.speed*1.28);
  assert.ok(difficultyOptions[2].room<difficultyOptions[1].room);
  for(const difficulty of difficultyOptions) for(const keyboard of [true,false]) {
    const flight=createFlight(c,index,difficulty);
    assert.equal(assisted(flight),difficulty.id==='easy');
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
    const end=index===2 ? 'finished' : 'refuel';
    assert.deepEqual(events,['rescue','rescue','land',end],name);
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

// A short rewind must keep earlier passengers and avoid double-scoring.
const retry=createFlight(flights[0]);
launch(retry);
steer(retry,140);
const saved=[];
for(let i=0;i<500;i++) {
  if(retry.d>457) steer(retry,270);
  tick(retry,1/30,0,(e,i)=>{ if(e==='rescue') saved.push(i); });
  if(retry.phase==='ready') break;
}
assert.equal(retry.hits,1);
assert.equal(count(retry),1);
launch(retry);
for(let i=0;i<1500 && retry.phase==='flying';i++) {
  steer(retry,retry.guideY(retry.d));
  tick(retry,1/30,0,(e,i)=>{ if(e==='rescue') saved.push(i); });
}
assert.deepEqual(saved,[0,1]);
const missed=createFlight(flights[0]);
launch(missed);
while(missed.phase==='flying') {
  const near=missed.pets.some(p=>Math.abs(p.x-missed.d)<155);
  steer(missed,near ? 260 : missed.guideY(missed.d));
  tick(missed,1/30);
}
untilStopped(missed);
assert.equal(missed.phase,'missed','landing with no animals gives another chance');

let data;
globalThis.localStorage={getItem:()=>data,setItem:(_,s)=>{data=s;}};
for(const stars of [3,1]) recordRound('arcade','meadow',{stars,unaided:1,total:2});
load();
const copy=exportData();
resetProgress();
importData(copy);
assert.equal(getLevelProgress('arcade','meadow').stars,3);
assert.equal(getLevelProgress('arcade','meadow').plays,2);
assert.equal(getLevelProgress('arithmetic','add10'),null);
console.log('All nine flight legs passed steering, scoring, collision, recovery, landing and save checks.');
