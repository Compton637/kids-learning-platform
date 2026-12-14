import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cast } from '../js/adventure/cast.js';
import { stage } from '../js/rewards/stage.js';
import { crossings } from '../js/adventure/crossings/index.js';
import { context } from '../js/adventure/timeline.js';
import { plan, routeScene } from '../js/adventure/route.js';
import { slalom, steer, approach, through } from '../js/adventure/comet.js';
import { nestArt } from '../js/modules/arithmetic/nests.js';
import arithmetic from '../js/modules/arithmetic/index.js';
import { stickerFor } from '../js/core/progress.js';
import { token, anchor, rotatePoint, cells } from '../js/adventure/paint.js';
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
for(const [name,a] of cells) {
  const sheet=sheets.find(([,key])=>key===a.sheet);
  assert.ok(sheet,name+' unknown sheet');
  assert.ok(a.x>=0 && a.y>=0 && a.w>0 && a.h>0 &&
    a.x+a.w<=Number(sheet[3]) && a.y+a.h<=Number(sheet[4]),name+' outside sheet');
  for(const [other,b] of cells) {
    if(name>=other || a.sheet!==b.sheet) continue;
    assert.ok(a.x+a.w<=b.x || b.x+b.w<=a.x || a.y+a.h<=b.y || b.y+b.h<=a.y,
      name+' overlaps '+other+' on '+a.sheet);
  }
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

// Read the subset of SVG emitted by stage.js. Follow ancestor visibility,
// including when a moving prop swaps layers at the edge of a bank. Preserve
// leaf indices even when hidden so the same physical shape can be tracked.
function shapes(svg) {
  const stack=[{hidden:false,chain:''}], result=[];
  const body=svg.replace(/<defs>.*?<\/defs>/gs,'');
  for(const [tag] of body.matchAll(/<g\b[^>]*>|<\/g>|<(?:path|ellipse|use|rect)\b[^>]*>/g)) {
    if(tag==='</g>') { stack.pop(); continue; }
    const p=stack.at(-1);
    const hidden=p.hidden || /display="none"|visibility="hidden"|opacity="0"/.test(tag)
      || [...tag.matchAll(/scale\(([^)]+)\)/g)].some(([,pair])=>pair.split(/[ ,]+/).some(x=>Number(x)===0));
    if(!tag.startsWith('<g')) {
      result.push({tag,hidden,layer:p.layer,chain:p.chain});
      continue;
    }
    const ledge=tag.match(/data-ledge="(\d+)"/)?.[1];
    const guide=tag.includes('class="traveller"');
    // Guide placement is already in screen coordinates in sample().
    const attrs=tag.replace(/ (?:opacity="1"|display="inline")/g,'')
      .replace(' transform="translate(0 0) rotate(0) scale(1 1)"','');
    const chain=guide?'':p.chain;
    stack.push({hidden,layer:guide?'guide':ledge??p.layer,chain:chain+(attrs==='<g>'?'':attrs)});
  }
  assert.equal(stack.length,1,'unbalanced SVG group');
  return result;
}

// Check the actual pose in the SVG, independently of the timeline's pin
// calculation. A drone has its own moving lens, outside the traveller.
function checkSource(svg,p,id,label) {
  const match=svg.match(/<g transform="translate\(([^)]+)\) rotate\(([^)]+)\) scale\(([^)]+)\)"><g class="traveller" data-pose="(\w+)">/);
  assert.ok(match,label+' traveller transform');
  assert.equal(match[4],p.pose,label+' visible pose');
  assert.ok(['act','kick'].includes(p.pose),label+' acting pose');
  const {origin,anchor:pin}=p;
  assert.ok(Math.hypot(origin.x-pin.x,origin.y-pin.y)<=12,label+' detached origin');
  if(['companion','world'].includes(p.emitter)) {
    assert.ok(svg.includes('translate('+origin.x+' '+origin.y+')'),label+' missing emitter');
    return;
  }
  const [x,y]=match[1].split(' ').map(Number);
  const [sx,sy]=match[3].split(' ').map(Number);
  const a=anchor(id,p.pose,p.emitter);
  const m=rotatePoint({x:a.x*sx,y:a.y*sy},0,0,Number(match[2]));
  assert.ok(Math.hypot(x+m.x-origin.x,y+m.y-origin.y)<=12,label+' misplaced '+p.emitter);
}

function checkObstacle(id,kind) {
  const s=stage(), c=context(s,id,kind,-28,{seed:7,quantity:8}), e=c.entry;
  // Also check the new deck once assembled. Rainbows and crystal
  // columns span empty air so there is no body to inspect at t=0.
  const deck=['rainbow','crystal','magnet','drawbridge','bloom'].includes(kind);
  if(deck) {
    const bridge=e.obstacle({...c,effect:()=>''});
    checkBodies(c,bridge,c.timeline.cross[0]);
    if(kind==='rainbow'||kind==='crystal') return;
  }
  checkBodies(c,['behind','obstacle','act','front'].map(layer=>e[layer]?.(c)||'').join(''),0);
}

function checkBodies(c,props,start) {
  const {s,id,kind}=c;
  const clip=s.compose(props,'0 0 302 348');
  const first=shapes(clip.still(start));
  // Persist the filled, solid bodies, excluding the projected shadows,
  // outlines and rain. Cracks, debris and spray are born after the start.
  const solid=first.flatMap(({tag,hidden},i)=>
    hidden || (kind!=='rainbow' && /fill="(?:none|#[\da-f]{4}|#[\da-f]{8})"/i.test(tag))?[]:[i]);
  assert.ok(solid.length, id+'/'+kind+' has no obstacle');
  const ticks=Array.from({length:41},(_,i)=>start+(1-start)*i/40);
  for(const t of [...ticks,...c.timeline.hit,...c.timeline.cross]) {
    if(t<start) continue;
    const frame=shapes(clip.still(t));
    for(const i of solid) {
      if(!frame[i].hidden) continue;
      // The fox's log passes behind the bank. The same wood must be
      // visible in its new layer at the instant the front copy is hidden.
      const key=v=>v.tag.replace(/url\(#.*?\)/g,'paint');
      assert.ok(frame.some(v=>!v.hidden && key(v)===key(first[i])),
        id+'/'+kind+' lost a solid prop at '+t+' '+first[i].tag);
    }
  }
}

function restingArt(svg) {
  const layers=new Map();
  // Compare rendered colours, independent of the order in which the two
  // clips allocated gradient IDs. Ignore sub-pixel rounding at rest.
  const paints=new Map([...svg.matchAll(/<linearGradient id="(.*?)" (.*?)<\/linearGradient>/gs)]
    .map(([,id,stops])=>[id,stops]));
  for(const {layer,hidden,chain,tag} of shapes(svg)) {
    if(hidden || layer===undefined) continue;
    const art=(chain+tag).replace(/url\(#([^)]+)\)/g,(_,id)=>paints.get(id)||id.replace(/^tale\d+-/,''))
      .replace(/-?\d+(?:\.\d+(?:e[+-]?\d+)?|e[+-]\d+)/gi,n=>String(+Number(n).toFixed(3)));
    if(!layers.has(layer)) layers.set(layer,[]);
    layers.get(layer).push(art);
  }
  for(const art of layers.values()) art.sort();
  return layers;
}

function checkSeam(last,first,i,label) {
  for(const k of ['x','y','lean','sx','sy','pose','friends','wings']) {
    assert.equal(first.pose[k],last.pose[k],label+' changed '+k);
  }
  // The camera culls distant scenery. Compare every shared ledge,
  // including both sides of the crossing and the traveller's worn props.
  for(const key of ['guide',String(i-1),String(i)]) {
    assert.ok(first.art.has(key) && last.art.has(key),label+' missing '+key);
  }
  for(const [key,a] of last.art) {
    const b=first.art.get(key);
    if(!b) continue;
    const mismatch=a.findIndex((v,j)=>v!==b[j]);
    const note=label+' changed '+key;
    assert.equal(a.length,b.length,note+' shape count');
    if(mismatch>=0) assert.equal(a[mismatch],b[mismatch],note);
  }
}

for(const key of ['2+4|r','12/2|r','2*3|g','3*4|r']) {
  assert.equal(arithmetic.groupSize(arithmetic.questionFromKey(key)),null,key);
}

function checkCountingBridge(hero,kind) {
  const view=(clip,t)=>restingArt(clip.still(t)).get('0');
  const before=view(routeScene(hero,[kind],0),0);
  let previous=0;
  for(let quantity=2;quantity<=10;quantity++) {
    const clip=routeScene(hero,[kind],0,{},{steps:[{quantity}]});
    assert.deepEqual(view(clip,0),before,kind+' reveals the answer while waiting');
    const events=clip.cues.filter(([t,sound])=>t<clip.timeline.land[0] &&
      (kind==='magnet'?sound==='click':sound.startsWith('note')));
    assert.equal(events.length,quantity,kind+' sounds per section');
    const complete=view(clip,1).length;
    assert.ok(complete>previous,kind+' failed to add a section');
    previous=complete;
  }
  // The same total has different rows when the factors trade places.
  for(const [a,b] of [[2,3],[3,2],[5,1],[2,5]]) {
    const q=arithmetic.questionFromKey(a+'*'+b+'|r');
    const step={quantity:arithmetic.quantity(q),groupSize:arithmetic.groupSize(q)};
    const clip=routeScene(hero,[kind],0,{},{steps:[step]});
    assert.deepEqual(view(clip,0),before,kind+' shows groups before the answer');
    const rows=shapes(clip.still(1)).filter(v=>!v.hidden && v.chain.includes('data-row='));
    assert.deepEqual(rows.map(v=>Number(v.chain.match(/data-row="(\d+)"/)[1])),
      Array.from({length:a*b},(_,i)=>Math.floor(i/b)),kind+' '+q.key);
  }
}

const emitters=['hand','horn','beak','feet','tool','companion','world','mouth','paw','head','hoof'];
const exits=['broken','moved','opened','bypassed','befriended','transformed'];
for(const hero of cast) {
  const {id,route}=hero;
  assert.deepEqual(new Set(Object.keys(crossings[id])),new Set(route));
  for(const kind of route) {
    const e=crossings[id][kind];
    assert.ok(emitters.includes(e.emitter),id+'/'+kind+' emitter');
    assert.ok(exits.includes(e.exit),id+'/'+kind+' exit');
    checkObstacle(id,kind);
    if(['magnet','crystal','drawbridge'].includes(kind)) checkCountingBridge(hero,kind);
  }
  // Exercise every starting point, repeats, re-dealt crossings and
  // permanent rewards. Like play.js, only supply quantities after each
  // answer so the next bridge cannot give away an unsolved question.
  for(let offset=0;offset<route.length;offset++) {
    const run=plan(hero,10,offset,offset);
    const growth=offset%2?{wings:true,crown:true,hair:['#ffd8d8']}:{};
    const round={seed:offset,steps:[]};
    let previous;
    for(const [i,kind] of run.entries()) {
      const label=id+'/'+kind+' route '+offset+' step '+i;
      const quantity=2+i%9;
      round.steps.push({quantity,streak:i,groupSize:quantity%2===0 ? quantity/2 : null});
      const clip=routeScene(hero,run,i,growth,round);
      const {timeline,contact,cues,ms}=clip;
      const final=i===run.length-1;
      assert.equal(!!timeline.finale,final,label);
      assert.ok(ms>=2600-1e-8 && ms<=(final?5500:3800),label+' duration '+ms);
      assert.equal(contact,timeline.hit[0],label);
      const sounds=cues.filter(([t,name])=>t===contact && name);
      assert.ok(sounds.length>=2 && sounds.some(([,name])=>name===crossings[id][kind].sound),label+' impact');
      const act=(timeline.act[0]+timeline.act[1])/2;
      const p=clip.sample(act);
      checkSource(clip.still(act),p,id,label);
      const hit=clip.sample(contact), hold=clip.sample((contact+timeline.hit[1])/2);
      assert.deepEqual(hold.origin,hit.origin,label+' emitter moved during hit stop');
      const start=clip.still(0), impact=clip.still(contact), end=clip.still(1);
      for(const svg of [start,impact,end]) {
        assert.ok(!/NaN|Infinity|undefined|data-track/.test(svg),label+' invalid frame');
        const ids=[...svg.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
        assert.equal(new Set(ids).size,ids.length,label+' duplicate ID');
      }
      assert.ok(impact===clip.still(contact),label+' changed after seeking');
      if(previous) checkSeam(previous,{pose:clip.sample(0),art:restingArt(start)},i,label);
      previous={pose:clip.sample(1),art:restingArt(end)};
    }
  }
}

let data;
globalThis.localStorage={getItem:()=>data,setItem:(_,s)=>{data=s;}};
store.load();
for(const flightGems of [0,1,7,8,-2,2.1,NaN]) {
  const result=store.recordRound('arithmetic','add10',{total:5,unaided:5,stars:3},{flightGems});
  assert.equal(result.gems,19+([1,7].includes(flightGems)?flightGems:0));
}
assert.equal(store.getCampaign().clears,0);
console.log('Expedition checks passed for the art, crossings, seams, route order, 360 slalom courses, steering and gem credit.');
