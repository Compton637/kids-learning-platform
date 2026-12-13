import assert from 'node:assert/strict';
import { cast, upcoming, depart } from '../js/adventure/cast.js';
import { plan, routeScene } from '../js/adventure/route.js';
import { modules, course } from '../js/modules/index.js';
import { createRound } from '../js/core/session.js';
import * as store from '../js/core/storage.js';
import { buildReviewQuestions, reviewAvailable, moduleStars, isUnlocked } from '../js/core/progress.js';

let data;
globalThis.localStorage={getItem:()=>data,setItem:(_,text)=>{data=text;}};
store.load();
const mod=modules[0];
assert.deepEqual(mod.categories.flatMap(c=>c.levels).sort(),mod.levels.map(l=>l.id).sort());
for(const category of mod.categories) {
  const view=course(mod,category.id);
  assert.ok(isUnlocked(view,0));
  assert.ok(!isUnlocked(view,1,false));
  for (const level of view.levels) {
    for(let i=0;i<120;i++) {
      const q=level.generate();
      assert.ok(category.ops.includes(q.data.op));
      assert.ok(mod.matchesCategory(q.key,category));
    }
  }
}

for(const key of ['2*3|r','2*4|r','3*2|r','6/2|r']) store.recordFact(mod.id,key,false);
const mul=course(mod,'mul');
assert.ok(reviewAvailable(mul));
assert.ok(!reviewAvailable(course(mod,'div')));
const review=buildReviewQuestions(mul,10);
assert.equal(review.length,10);
assert.ok(review.every(q=>q.data.op==='*'));
assert.equal(mod.questionFromKey('3/0|r'),null);
assert.equal(mod.questionFromKey('7/2|r'),null);

for(const hero of cast) {
  assert.equal(upcoming(),hero);
  assert.equal(depart(),hero);
  store.load();
  for(const length of [5,8,10]) {
    for(const level of [0,1,2,3]) {
      const segments=plan(hero,length,level);
      assert.equal(segments.length,length);
      assert.ok(segments.every(kind=>hero.route.includes(kind)));
      for(const i of segments.keys()) {
        if(level>1 || length!==8) continue;
        const clip=routeScene(hero,segments,i);
        assert.notEqual(clip.still(0),clip.still(1));
        for(const t of [0,.28,.5,.75,1]) {
          const svg=clip.still(t);
          assert.doesNotMatch(svg,/undefined|NaN|Infinity|data-track|<script|<image/);
        }
      }
    }
  }
}
assert.equal(upcoming(),cast[0]);

const first=mul.levels[0];
assert.equal(first.id,'nests');
assert.ok(mul.prepareRound(review).slice(0,3).every(q=>q.match));
assert.ok(mul.prepareRound(review.slice(0,2)).every(q=>q.match));
const oldPictures=['4*1|g','3*2|g','2*4|g'].map(key=>mod.questionFromKey(key));
const products=['2*3|r','4*4|r','2*5|r','3*3|r'].map(key=>mod.questionFromKey(key));
const mixedReview=mul.prepareRound([products[0],...oldPictures,products[1]]);
assert.deepEqual(mixedReview,[...oldPictures,...products.slice(0,2)]);
const partial=mul.prepareRound([...products,oldPictures[0]]);
assert.equal(partial.length,5);
assert.ok(partial.slice(0,3).every(q=>q.match));
assert.ok(partial.includes(oldPictures[0]));
assert.equal(new Set(partial.map(q=>q.key)).size,5);
assert.equal(mod.questionFromKey('2+3|g'),null);
assert.equal(mod.questionFromKey('99*2|g'),null);
for(const key of ['4+6|b','3+2|a','9-2|b']) store.recordFact(mod.id,key,false);
const mix=course(mod,'mixed');
assert.equal(reviewAvailable(mix),false);
const affected=mod.levels.filter(l=>['missing10','missing20','bonds10'].includes(l.id));
for(const level of affected) {
  assert.ok(level.example.endsWith('= ?'));
  for(let n=0;n<100;n++) assert.equal(level.generate().data.blank,'r');
}
store.setSetting('missingNumbers',true);
store.load();
assert.ok(reviewAvailable(mix));
for(const level of affected) assert.notEqual(level.generate().data.blank,'r');
store.setSetting('missingNumbers',false);

const round=createRound(mod.id,Array.from({length:5},()=>first.generate()));
for(let i=0;i<5;i++){
  const q=round.current;
  assert.equal(round.answer(-1).correct,false);
  assert.equal(round.progress,i/5);
  assert.equal(round.answer(-1).showVisual,true);
  assert.equal(round.answer(-1).showAnswer,true);
  assert.equal(round.answer(q.answer,true).done,i===4);
}
assert.equal(round.result().stars,1);
store.recordRound(mod.id,first.id,round.result());
store.load();
assert.ok(isUnlocked(mul,1,false));
assert.ok(mul.prepareRound(review).some(q=>!q.match));
assert.equal(moduleStars(mul).earned,1);
assert.equal(moduleStars(course(mod,'div')).earned,0);
console.log('All adventure, category and save checks passed.');
