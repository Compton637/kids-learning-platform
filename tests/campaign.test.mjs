import assert from 'node:assert/strict';
import { DEVELOPMENT_OPEN_LEVELS, difficultyOptions, LEVELS_PER_BONUS } from '../js/core/config.js';
import { isUnlocked, moduleStars, stickerFor } from '../js/core/progress.js';
import * as store from '../js/core/storage.js';
import { course, getModule } from '../js/modules/index.js';
import { arcadeParent } from '../js/screens/bonus.js';

let data;
globalThis.localStorage={getItem:()=>data,setItem:(_,s)=>{data=s;}};
const mod=getModule('arithmetic');
const summary={stars:2,unaided:5,total:8};
const clear=(category,id)=>store.recordRound(mod.id,id,summary,{category});

// A dev build exposes every map without modifying a release save.
store.load();
for(const category of mod.categories) {
  const view=course(mod,category.id);
  for(const i of view.levels.keys()) {
    assert.equal(isUnlocked(view,i),DEVELOPMENT_OPEN_LEVELS || i===0);
    assert.ok(isUnlocked(view,i,true));
    assert.equal(isUnlocked(view,i,false),i===0);
  }
  assert.equal(moduleStars(view).earned,0);
}
assert.equal(store.getSettings().gameDifficulty,'normal');
assert.deepEqual(difficultyOptions.map(d=>d.pairs),[5,8,10]);
store.setSetting('gameDifficulty','hard');
store.load();
assert.equal(store.getSettings().gameDifficulty,'hard');

const plus=course(mod,'add');
for(let i=1;i<LEVELS_PER_BONUS;i++) {
  assert.equal(clear('add','add10').bonus,null);
  assert.equal(isUnlocked(plus,1,false),true);
  assert.equal(isUnlocked(plus,2,false),false);
  store.load();
}
store.recordFact(mod.id,'2+3|r',false);
store.recordRound('arcade','pairs',summary);
assert.equal(store.getCampaign().clears,LEVELS_PER_BONUS-1);
const result=clear('sub','sub10');
assert.deepEqual(result.bonus,{number:1,category:'sub',levelId:'sub10'});
assert.deepEqual(arcadeParent({category:'sub',bonusNumber:1}),['map',{moduleId:mod.id,category:'sub'}]);
assert.equal(arcadeParent({category:'sub'})[0],'games');
store.load();
assert.deepEqual(store.getCampaign().pending,result.bonus);
store.recordRound('arcade','meadow',summary); // direct play doesn't consume a bonus
assert.deepEqual(store.getCampaign().pending,result.bonus);
const copy=store.exportData();
store.resetProgress();
assert.deepEqual(store.getCampaign(),{clears:0,pending:null});
store.importData(copy);
assert.deepEqual(store.getCampaign().pending,result.bonus);
store.recordRound('arcade','meadow',summary,{bonusNumber:1});
assert.equal(store.getCampaign().pending,null);
assert.equal(store.getCampaign().clears,LEVELS_PER_BONUS);
assert.equal(store.getLevelProgress(mod.id,'sub10').plays,1);
for(let i=0;i<LEVELS_PER_BONUS;i++) clear('mul','groups3');
assert.equal(store.getCampaign().pending.number,2);
assert.equal(store.getCampaign().pending.category,'mul');

// Saves made before this update begin a new bonus cycle with their scores intact.
const old=JSON.parse(copy);
delete old.campaign;
delete old.settings.gameDifficulty;
store.importData(JSON.stringify(old));
assert.equal(store.getSettings().gameDifficulty,'normal');
assert.equal(store.getLevelProgress(mod.id,'add10').stars,2);
assert.deepEqual(store.getCampaign(),{clears:0,pending:null});
// Every level has its own sticker.
const stickers=getModule('arithmetic').levels.map((_,i)=>stickerFor(i));
assert.equal(new Set(stickers).size,stickers.length,'two levels share a sticker');
console.log('Campaign bonuses, development access, release locks, migration and save checks passed.');
