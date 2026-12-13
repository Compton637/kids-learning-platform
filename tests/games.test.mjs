import assert from 'node:assert/strict';
import {
  createFlight, flights, games, launch, steer, tick, contact, count, RUNWAY, GROUND,
} from '../js/games/flight.js';
import { cover, scene } from '../js/games/art.js';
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

  // The launch and retry buttons alone must never solve a flight.
  for(let attempt=0;attempt<6;attempt++) {
    launch(r);
    untilStopped(r);
    assert.equal(r.phase,'ready',name);
    assert.equal(contact(r),null);
  }
  assert.equal(r.hits,6);
  for(let y=47;y<=457;y++) {
    const fixed=createFlight(c,index);
    launch(fixed);
    steer(fixed,y);
    untilStopped(fixed);
    assert.equal(fixed.phase,'ready',name+' coasting at '+y);
  }

  for(const slow of [true,false]) for(const keyboard of [true,false]) {
    const flight=createFlight(c,index,slow);
    const events=[];
    launch(flight);
    const step=keyboard ? 1/30 : 1/60;
    for(let i=0;i<2200 && ['flying','landing'].includes(flight.phase);i++) {
      const target=flight.guideY(flight.d);
      const delta=target-flight.y;
      if(!keyboard) steer(flight,target);
      const axis=keyboard && Math.abs(delta)>4 ? Math.sign(delta) : 0;
      tick(flight,step,axis,e=>events.push(e));
    }
    const end=index===2 ? 'finished' : 'refuel';
    assert.deepEqual(events,['rescue','rescue','rescue','land',end],name);
    assert.equal(flight.d,RUNWAY);
    assert.equal(flight.y,GROUND);
    assert.equal(flight.fuel,0);
    assert.equal(count(flight),3);
    tick(flight,2);
    launch(flight);
    assert.equal(flight.phase,end,'cannot fly past a stop');
  }
}

// Crash after a pickup and collect it again on the rewind. Only score once.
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
for(let i=0;i<600 && retry.phase==='flying';i++) {
  steer(retry,retry.guideY(retry.d));
  tick(retry,1/30,0,(e,i)=>{ if(e==='rescue') saved.push(i); });
}
assert.deepEqual(saved,[0,1,2]);
const missed=createFlight(flights[0]);
launch(missed);
while(missed.phase==='flying') {
  steer(missed,missed.d<860 ? 48 : 457);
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
