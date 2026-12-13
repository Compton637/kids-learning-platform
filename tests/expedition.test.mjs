import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cast } from '../js/adventure/cast.js';
import { plan } from '../js/adventure/route.js';
import { slalom, steer, approach, through } from '../js/adventure/comet.js';
import { nestArt } from '../js/modules/arithmetic/nests.js';
import { stickerFor } from '../js/core/progress.js';
import { token } from '../js/adventure/paint.js';
import * as store from '../js/core/storage.js';

// Each physical crop is a single asset, irrespective of how often it is used.
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const sheets=[...html.matchAll(/<image id="sheet-(\w+)" href="(.*?)" width="(\d+)" height="(\d+)"/g)];
assert.equal(sheets.length,6);
for(const [,key,file,w,h] of sheets) {
  const png=readFileSync(new URL('../'+file,import.meta.url));
  assert.equal(png.readUInt32BE(16),Number(w),key);
  assert.equal(png.readUInt32BE(20),Number(h),key);
  assert.equal(png[25],6,key+' needs an alpha channel');
}
const pins=new Set();
for(let i=0;i<28;i++) {
  const art=token(stickerFor(i));
  assert.match(art,/#art-pin/);
  pins.add(art);
}
assert.equal(pins.size,28);
for(let n=0;n<=4;n++) assert.equal((nestArt(n).match(/#art-egg/g)||[]).length,n);

for(const hero of cast) {
  const routes=new Set();
  for(let visit=0;visit<24;visit++) {
    const run=plan(hero,10,1,visit);
    assert.equal(run[0],hero.route[1]);
    assert.deepEqual(new Set(run.slice(0,hero.route.length)),new Set(hero.route));
    assert.ok(run.every((kind,i)=>kind!==run[i-1]));
    routes.add(run.join('/'));
    for(const mode of ['easy','normal','hard']) {
      const gates=slalom(hero.id,visit,mode);
      assert.equal(gates.length,7);
      const body={x:.5,y:.5,vx:0,vy:0};
      let time=0;
      for(const gate of gates) {
        assert.ok(gate.time>time+.83);
        assert.ok(gate.x>.15 && gate.x<.85 && gate.y>.2 && gate.y<.8);
        assert.equal(approach(gate,gate.time),1);
        assert.ok(approach(gate,gate.time-.5)<1);
        // Wait for a reaction, then steer toward the sight at 30 Hz.
        time+=.25;
        for(;time<gate.time;time+=1/30) steer(body,gate,1/30);
        for(const [w,h] of [[1366,820],[768,1024],[390,844]]) {
          assert.ok(through(body.x,body.y,gate,w,h));
          assert.ok(!through(gate.x+.2,gate.y,gate,w,h));
        }
      }
    }
  }
  assert.ok(routes.size>=8);
}
const one={x:.5,y:.4,vx:1,vy:-2},two={...one},target={x:.7,y:.1};
steer(one,target,.1);
for(let i=0;i<12;i++) steer(two,target,1/120);
for(const key of Object.keys(one)) assert.ok(Math.abs(one[key]-two[key])<1e-10);

let data;
globalThis.localStorage={getItem:()=>data,setItem:(_,s)=>{data=s;}};
store.load();
for(const flightGems of [0,1,7,8,-2,2.1,NaN]) {
  const result=store.recordRound('arithmetic','add10',{total:5,unaided:5,stars:3},{flightGems});
  assert.equal(result.gems,19+([1,7].includes(flightGems)?flightGems:0));
}
assert.equal(store.getCampaign().clears,0);
console.log('Expedition checks passed for the art, route order, 360 slalom courses, steering and gem credit.');
