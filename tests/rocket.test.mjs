import assert from 'node:assert/strict';
import {
  WIDTH, SHIP_Y, RANGE, HEARTS, TWIN, JEWEL, BOLTS, stages, things,
  makeStage, createRocket, launch, steer, shoot, tick, where, speedOf, gemsIn, starsFor,
} from '../js/games/rocket.js';
import { games, rocket, bonusRotation, planes } from '../js/games/catalog.js';
import { difficultyOptions, difficultyFor } from '../js/core/config.js';
import { scene, rocketCover, rocketArt, rocketIcons } from '../js/games/rocketart.js';
import { cover, craft } from '../js/games/covers.js';
import { getLevelProgress, getWallet, recordRound, load } from '../js/core/storage.js';

const SEEDS=24;
const moving=r=>['flying','docking'].includes(r.phase);
const normal=difficultyFor('normal');

/**
 * A simple pilot. It holds a lane and shoots what is in it, and slides away
 * from what cannot be shot in time. It never looks for gems.
 */
function pilot(run,{aim=true,dodge=true}={}) {
  const speed=speedOf(run), hazards=[], level=SHIP_Y-30;
  for(const o of run.objects) {
    if(o.gone || o.past) continue;
    const p=where(o,run);
    if(p.y<-260 || p.y>SHIP_Y+30) continue;
    const t=Math.max(0,(level-p.y)/(speed+(o.dive||0)));
    // Where it will be when it reaches the rocket.
    const then={...run,time:run.time+t,d:run.d+speed*t};
    hazards.push({x:p.x,y:p.y,at:where(o.seen==null && o.vx ? {...o,vx:0} : o,then).x,r:o.r,t,hp:o.hp,type:o.type});
  }
  for(const g of run.goo) if(!g.gone) hazards.push({x:g.x,y:g.y,at:g.x,r:13,t:Math.max(0,(level-g.y)/g.vy),hp:1,type:'goo'});
  let best=run.target, least=Infinity;
  if(dodge) for(let x=42;x<=WIDTH-42;x+=21.5) {
    let danger=Math.abs(x-run.target)*.05;
    for(const h of hazards) {
      if(h.t>2.1 || h.y>SHIP_Y+20) continue;
      const clear=Math.abs(x-h.at)-(h.r+31);
      if(clear>=8) continue;
      // A rock straight ahead can be shot in time. Junk and late surprises cannot.
      const reach=Math.abs(x-run.x)/560;
      const shootable=h.type!=='junk' && h.t-reach>h.hp*.27+.2 && Math.abs(x-h.x)<h.r;
      danger+=shootable ? 1.5 : (h.type==='junk' ? 500 : 80)*(2.4-h.t)+(8-clear);
    }
    // Never slide through something that is level with the rocket right now.
    for(const h of hazards) {
      if(h.t<.45 && h.y<SHIP_Y+40 && Math.min(x,run.x)-h.r-27<h.x && h.x<Math.max(x,run.x)+h.r+27
        && Math.abs(run.x-h.x)>=h.r+25) danger+=2000;
    }
    if(danger<least-.01) { least=danger; best=x; }
  }
  steer(run,best);
  if(aim && (hazards.some(h=>h.type!=='junk' && h.y<SHIP_Y-40 && h.y>-10 && Math.abs(h.x-run.x)<h.r+8)
    || run.aliens.some(a=>a.state==='here' && Math.abs(a.x-run.x)<36))) shoot(run);
}
function play(run,options,step=1/60) {
  const events=[];
  launch(run);
  for(let i=0;i<60*90 && moving(run);i++) {
    if(run.phase==='flying') pilot(run,options);
    tick(run,step,0,e=>events.push(e));
  }
  return events;
}
/** Fly without touching anything until the stage stops. */
function coast(run,emit) {
  launch(run);
  for(let i=0;i<60*90 && moving(run);i++) tick(run,1/60,0,emit);
}
/** An empty stretch of space with only the given things in it. */
function empty(extra={},options) {
  const run=createRocket(0,normal,1,options);
  Object.assign(run,{objects:[],aliens:[],gems:[],powers:[]},extra);
  return run;
}
const thing=(type,x,along,extra={})=>({type,x,along,r:things[type].r,hp:things[type].hp,
  sway:0,rate:0,phase:0,vx:0,dive:0,spin:0,gone:false,past:false,at:0,hurt:-9,...extra});
function until(run,done,emit,axis=0) {
  for(let i=0;i<60*40 && moving(run) && !done();i++) tick(run,1/60,axis,emit);
}
/** The same with the laser firing as fast as it can. */
function blast(run,done,emit) {
  for(let i=0;i<60*40 && moving(run) && !done();i++) { shoot(run); tick(run,1/60,0,emit); }
}

// Pictures never contain a broken number.
const clean=/NaN|undefined|Infinity|<script/;
assert.doesNotMatch(rocketCover(),clean);
for(const key of ['heart','twin','station']) assert.doesNotMatch(rocketIcons(key),clean);
for(const p of planes) for(const flat of [false,true]) assert.doesNotMatch(rocketArt(p,flat),clean);
for(const g of games) {
  assert.doesNotMatch(cover(g),clean);
  if(g.id!=='pairs') assert.doesNotMatch(craft(g,planes[2]),clean);
}
assert.ok(games.includes(rocket) && bonusRotation.includes(rocket));
assert.equal(new Set(games.map(g=>g.id)).size,games.length);

const seen=new Set();
for(const challenge of difficultyOptions) for(let index=0;index<stages;index++) {
  const easy=challenge.id==='easy';
  for(let seed=1;seed<=SEEDS;seed++) {
    const layout=makeStage(index,challenge,seed);
    assert.deepEqual(makeStage(index,challenge,seed),layout,'a seed always builds the same stage');
    seen.add(JSON.stringify(layout.objects.map(o=>[o.type,Math.round(o.x),o.along])));
    assert.equal(layout.rows[0],'scatter');
    layout.rows.forEach((type,i)=>assert.ok(!i || type!==layout.rows[i-1] || !['belt','alien'].includes(type),
      'belts and saucers never come twice in a row'));
    assert.equal(layout.gems.length,7);
    assert.equal(layout.powers.length,1);
    assert.equal(layout.objects.filter(o=>o.type==='gold').length,1);
    assert.equal(layout.aliens.length,Math.max(0,[0,2,3][index]-(easy ? 1 : 0)));
    assert.equal(layout.objects.some(o=>o.type==='comet'),index===2 || (index===1 && challenge.id==='hard'));
    for(const o of [...layout.objects,...layout.gems,...layout.powers]) {
      assert.ok(o.x>=20 && o.x<=WIDTH-20 && o.along>=500 && o.along<=RANGE-250,'everything starts inside the stage');
    }
    assert.doesNotMatch(scene(createRocket(index,challenge,seed),planes[seed%planes.length]),clean);

    // A careful pilot always reaches the station with hearts to spare.
    const run=createRocket(index,challenge,seed);
    const events=play(run);
    assert.equal(run.phase,index===stages-1 ? 'finished' : 'refuel',challenge.id+' stage '+index+' seed '+seed);
    assert.ok(run.lost<=2 && run.hearts>=1);
    assert.equal(run.lost,events.filter(e=>e==='bump').length);
    assert.ok(events.includes('dock') && events.at(-1)===run.phase);
    assert.ok(run.score<=gemsIn(run));
    assert.ok(Math.abs(run.time-(RANGE/speedOf(run)+1.8))<.2,'a stage always takes the same time');

    // Waiting anywhere without steering or shooting never clears a stage.
    for(const x of [44,130,215,300,385,470,556]) {
      const idle=createRocket(index,challenge,seed);
      idle.powers.length=0;
      idle.x=idle.target=x;
      coast(idle);
      assert.equal(idle.phase,'down');
      assert.equal(idle.hearts,0);
    }
    // From Normal up, shooting without steering does not clear one either.
    if(!easy) {
      const gunner=createRocket(index,challenge,seed);
      gunner.powers.length=0;
      play(gunner,{dodge:false});
      assert.equal(gunner.phase,'down');
    }
  }
}
assert.ok(seen.size>=SEEDS*9*.95,'stages differ from seed to seed');

// Steering by keys and by pointer both reach the edges and stop there.
const keys=empty();
launch(keys);
until(keys,()=>keys.time>2,undefined,-1);
assert.equal(keys.x,40);
steer(keys,9999);
until(keys,()=>keys.time>4);
assert.equal(keys.x,WIDTH-40);

// The space bar fires at once. A tap fires when the rocket arrives under it.
const quick=empty();
launch(quick);
shoot(quick);
tick(quick,1/60);
assert.equal(quick.bolts.length,1);
const aimed=empty();
launch(aimed);
steer(aimed,500);
shoot(aimed,true);
tick(aimed,.1);
assert.equal(aimed.bolts.length,0,'an aimed shot waits for the rocket');
until(aimed,()=>aimed.bolts.length>0);
assert.ok(Math.abs(aimed.bolts[0].x-500)<14);
// The laser needs a moment between shots, and holds one request meanwhile.
const rapid=empty();
launch(rapid);
let fired=0;
for(let i=0;i<60;i++) { shoot(rapid); tick(rapid,1/60,0,e=>{ if(e==='shot') fired++; }); }
assert.ok(fired>=4 && fired<=5 && rapid.bolts.length<=BOLTS);

// Asteroids break, boulders take two hits and satellites only ring.
const range=empty({objects:[thing('rock',300,700),thing('boulder',300,1000),thing('junk',300,1300)]});
const heard=[];
launch(range);
blast(range,()=>range.objects[1].gone,e=>heard.push(e));
assert.ok(range.objects[0].gone && range.objects[1].gone);
assert.deepEqual(heard.filter(e=>e!=='shot'),['boom','crack','boom']);
assert.equal(range.rocks,2);
blast(range,()=>heard.includes('ping'),e=>heard.push(e));
assert.ok(heard.includes('ping') && !range.objects[2].gone && range.objects[2].hp===Infinity);
assert.equal(range.hearts,HEARTS);
// ... and a satellite that is not flown around costs a heart and stays whole.
until(range,()=>range.lost>0);
assert.equal(range.hearts,HEARTS-1);
assert.ok(!range.objects[2].gone);

// The golden asteroid holds the jewel. Crashing into it gives nothing.
const gold=empty({objects:[thing('gold',300,700)]});
const prizes=[];
launch(gold);
blast(gold,()=>gold.objects[0].gone,e=>prizes.push(e));
assert.equal(gold.score,JEWEL);
assert.ok(prizes.includes('jewel'));
const wasted=empty({objects:[thing('gold',300,700)]});
coast(wasted);
assert.equal(wasted.score,0);
assert.equal(wasted.lost,1);

// A bubble takes one hit. After that every hit costs a heart, and the
// third one ends the attempt.
const bubble=empty({objects:[0,1,2,3].map(i=>thing('rock',300,700+i*500))},{shield:true});
const knocks=[];
coast(bubble,e=>knocks.push(e));
assert.deepEqual(knocks.filter(e=>e!=='boom'),['pop','bump','bump','bump','down']);
assert.equal(bubble.phase,'down');
assert.equal(bubble.lost,HEARTS);
// The rocket blinks after a hit and cannot be hit again straight away.
const close=empty({objects:[thing('rock',300,700),thing('rock',300,760)]});
coast(close);
assert.equal(close.lost,1);

// Gems and power-ups are picked up by flying into them.
const haul=empty({gems:[{x:300,along:700,got:false,at:0},{x:80,along:900,got:false,at:0}],
  powers:[{x:300,along:1100,kind:'twin',got:false,at:0},{x:300,along:1900,kind:'shield',got:false,at:0}]});
launch(haul);
until(haul,()=>haul.twin>0);
assert.equal(haul.score,1);
assert.ok(haul.twin>TWIN-.05);
shoot(haul);
tick(haul,1/60);
assert.equal(haul.bolts.length,2,'the twin laser fires two bolts');
until(haul,()=>haul.shield);
assert.ok(haul.twin<TWIN && haul.shield);

// A saucer drops slime until it is chased off, which pays one gem.
const saucer=()=>({along:700,cx:300,amp:0,rate:1,phase:0,hover:160,hp:2,every:1.5,stay:7.5,state:'away',t:0,next:1.2,x:0,y:-80,hurt:-9});
const visit=empty({aliens:[saucer()]});
const told=[];
launch(visit);
until(visit,()=>visit.aliens[0].state==='here' && visit.aliens[0].t>1.15,e=>told.push(e));
blast(visit,()=>visit.zapped>0,e=>told.push(e));
assert.deepEqual(told.filter(e=>['hurt','zap'].includes(e)),['hurt','zap']);
assert.equal(visit.score,1);
coast(visit);
assert.equal(visit.lost,0);
// Its slime costs a heart. Left alone, it leaves by itself after a while.
const slimed=empty({aliens:[saucer()]});
const drops=[];
coast(slimed,e=>drops.push(e));
assert.ok(drops.includes('goo') && slimed.lost>=1);
const ignored=empty({aliens:[saucer()],x:80,target:80});
coast(ignored);
assert.equal(ignored.aliens[0].state,'done');
assert.equal(ignored.lost+ignored.score,0);
assert.equal(ignored.phase,'refuel');
// Slime can be shot before it lands.
const wiped=empty({aliens:[{...saucer(),hp:99}]});
const mess=[];
launch(wiped);
blast(wiped,()=>false,e=>mess.push(e));
assert.ok(mess.includes('splat'));
assert.equal(wiped.lost,0);

// A stage that ended with no hearts is flown again more slowly.
assert.ok(Math.abs(speedOf(createRocket(0,normal,1,{assist:true}))-.8*speedOf(createRocket(0,normal,1)))<1e-9);
assert.deepEqual([0,2,3,5,6,9].map(starsFor),[3,3,2,2,1,1]);
assert.deepEqual(difficultyOptions.map(d=>Math.round(RANGE/speedOf(createRocket(0,d,1)))),[36,22,18]);

// The game saves like any other mini-game.
let data;
globalThis.localStorage={getItem:()=>data,setItem:(_,s)=>{data=s;}};
load();
const first=recordRound('arcade','rocket',{stars:2,unaided:1,total:2},{gems:24});
assert.equal(first.gems,26);
assert.equal(getWallet().gems,26);
load();
assert.deepEqual({...getLevelProgress('arcade','rocket'),lastPlayed:0},{stars:2,plays:1,bestUnaided:.5,lastPlayed:0,best:24});
assert.equal(recordRound('arcade','rocket',{stars:3,unaided:0,total:2},{gems:30}).record,true);
assert.equal(getLevelProgress('arcade','rocket').stars,3);

console.log('All three rocket stages passed '+SEEDS+' layouts on each difficulty ('+seen.size+' distinct) for flying, shooting, hazards, power-ups, retries and save checks.');
