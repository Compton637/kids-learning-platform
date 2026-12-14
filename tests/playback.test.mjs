import assert from 'node:assert/strict';
import { cast } from '../js/adventure/cast.js';
import { routeScene } from '../js/adventure/route.js';
import { delivery } from '../js/adventure/delivery.js';
import * as store from '../js/core/storage.js';

// The real SVG tracks run on a deterministic clock. Each frame consumes
// exactly one callback, so duplicate loops and failed cancellation surface.
const pending=new Map(), listeners=new Set();
let now=0, serial=0;
globalThis.performance={now:()=>now};
globalThis.requestAnimationFrame=fn=>{ pending.set(++serial,fn); return serial; };
globalThis.cancelAnimationFrame=id=>pending.delete(id);
function frame(time) {
  assert.equal(pending.size,1);
  const [[id,fn]]=pending;
  pending.delete(id);
  fn(now=time);
}

class Element {
  style={};
  innerHTML='';
  children=[];
  append(...els) { this.children.push(...els); }
  remove() { fx.children=fx.children.filter(el=>el!==this); }
  setAttribute(key,value) {
    assert.doesNotMatch(String(value),/NaN|undefined|Infinity/);
    this[key]=value;
  }
}
const fx=new Element();
globalThis.Node=Element;
globalThis.document={createElement:()=>new Element(),createTextNode:String,getElementById:id=>id==='fx'?fx:null};
globalThis.window={
  addEventListener:(type,fn)=>listeners.add(fn),
  removeEventListener:(type,fn)=>listeners.delete(fn),
};
const box=(x,y)=>({offsetWidth:20,getBoundingClientRect:()=>({left:x-10,top:y-10,width:20,height:20})});
const view={
  querySelectorAll() {
    const tracks=[...this.innerHTML.matchAll(/data-track="(\d+)"/g)].map(([,track])=>
      Object.assign(new Element(),{dataset:{track}}));
    const guide=this.innerHTML.match(/class="traveller" data-track="(\d+)"/)[1];
    this.guide=tracks.find(el=>el.dataset.track===guide);
    return tracks;
  },
  querySelector:()=>({getScreenCTM:()=>({a:.75,b:0,c:0,d:.75,e:100,f:50})}),
};
function position(el) {
  const [,x,y]=el.style.transform.match(/^translate3d\(([-.\d]+)px,([-.\d]+)px/);
  return [+x,+y];
}
function clean() {
  assert.equal(pending.size,0);
  assert.equal(listeners.size,0);
  assert.equal(fx.children.length,0);
}

let played=0;
for(const hero of cast) for(const [index,kind] of hero.route.entries()) {
  const label=hero.id+'/'+kind;
  const clip=routeScene(hero,hero.route,index,{},{steps:hero.route.map(()=>({quantity:6}))});
  const checkpoint=box(630,48);
  const trip=delivery(view,box(240,525),6,checkpoint,clip);
  const [answer,star]=fx.children;
  const start=now, at=t=>frame(start+clip.ms*t);
  let completions=0;
  clip.play(view,clip.ms,()=>{ completions++; trip.dispose(); },t=>{
    assert.equal(view.guide['data-pose'],clip.sample(t).pose,label);
    trip.tick(t);
  });
  assert.deepEqual(position(answer),[240,525]);
  at(.999*clip.timeline.power[1]);
  const pin=clip.project(.999*clip.timeline.power[1]).power;
  const [x,y]=position(answer);
  assert.ok(Math.hypot(x-(100+pin.x*.75),y-(50+pin.y*.75))<3,label+' missed guide');
  at(clip.contact);
  assert.deepEqual(fx.children,[star]);
  Object.assign(checkpoint,box(705,64));
  for(const resize of listeners) resize();
  const [a,b]=clip.timeline.land;
  at(a+.92*(b-a));
  const [u,v]=position(star);
  assert.ok(Math.hypot(u-705,v-64)<1,label+' missed resized checkpoint');
  at(a+.98*(b-a));
  assert.equal(fx.children.length,0,label+' star still present after stamp');
  assert.equal(completions,0);
  frame(start+clip.ms+20); // a late final frame must still finish exactly once
  assert.equal(completions,1);
  clean();
  played++;

  // Stop mid-answer before the preview takes manual control of the same view.
  const interrupted=delivery(view,box(100,300),'2 × 3',checkpoint,clip);
  const cancel=clip.play(view,clip.ms,()=>assert.fail(label+' completed after cancel'),interrupted.tick);
  frame(now+80);
  cancel();
  interrupted.dispose();
  const seek=clip.mount(view);
  for(const t of [1,clip.contact,0]) {
    seek(t);
    assert.equal(view.guide['data-pose'],clip.sample(t).pose,label);
  }
  clean();
}
assert.ok(played>=29);

// A pre-comparison save keeps the wallet and starts with two empty buckets.
let saved=JSON.stringify({version:1,wallet:{gems:37},settings:{lang:'en'}});
globalThis.localStorage={getItem:()=>saved,setItem:(_,text)=>{saved=text;}};
const empty={unaided:0,total:0}, fresh={afterFlight:empty,other:empty};
assert.deepEqual(store.load().practice,fresh);
assert.equal(store.getSettings().music,false);
assert.equal(store.getSettings().flightFrequency,'always');
store.recordPractice(true,true);
store.recordPractice(true,false);
store.recordPractice(false,false);
const counts={afterFlight:{unaided:1,total:2},other:{unaided:0,total:1}};
assert.deepEqual(store.load().practice,counts);
assert.equal(store.getWallet().gems,37);
const backup=JSON.parse(store.exportData());
store.importData(JSON.stringify({...backup,settings:{music:'false',flightFrequency:'never'}}));
assert.equal(store.getSettings().music,false);
assert.equal(store.getSettings().flightFrequency,'always');
assert.deepEqual(store.getPractice(),counts);
const max=Number.MAX_SAFE_INTEGER;
for(const [unaided,total] of [[-1,2],[4,3],[0,-1],[0,2.1],['1',2],[0,max+1]]) {
  store.importData(JSON.stringify({...backup,practice:{afterFlight:{unaided,total},other:counts.other}}));
  assert.deepEqual(store.getPractice(),{afterFlight:empty,other:counts.other});
}
const full={unaided:max,total:max};
store.importData(JSON.stringify({...backup,practice:{...counts,other:full}}));
store.recordPractice(false,true);
assert.deepEqual(store.getPractice().other,full);
store.resetProgress();
assert.deepEqual(store.load().practice,fresh);
assert.equal(store.getSettings().lang,'en');
console.log('Playback, delivery, scrubbing and cancellation passed for '+played+' crossings. Practice migration and guards passed.');
