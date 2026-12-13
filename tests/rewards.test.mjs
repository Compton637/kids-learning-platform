// Run with node tests/rewards.test.mjs. No browser, test runner or external files needed.
import assert from 'node:assert/strict';
import * as storage from '../js/core/storage.js';
import { modules } from '../js/modules/index.js';
import { catalog, draw, tricks, surprises, tales, collection, finale, duration } from '../js/rewards/catalog.js';
import { THEMES } from '../js/core/themes.js';
import { performanceTitle } from '../js/rewards/performances.js';
import { scenery } from '../js/rewards/scenery.js';
import { characterArt, friendArt } from '../js/rewards/characters.js';
import { film } from '../js/rewards/tricks.js';
import { createRound } from '../js/core/session.js';

let data;
globalThis.localStorage = { getItem: () => data, setItem: (_, value) => { data = value; } };
storage.load();
const mod = modules[0];
assert.equal(new Set(catalog.map(item => item.id)).size, 24);
assert.equal(storage.getSettings().celebrations, true);
assert.equal(tricks.length, 15);
for (const item of tricks) assert.equal(duration(item), 2300);
for (const item of surprises) assert.equal(duration(item), 2450);
for (const item of tales) assert.equal(duration(item), 9200);

for (const pool of [tricks, surprises]) {
  const ids = pool.map(() => draw(pool).id);
  assert.equal(new Set(ids).size, pool.length);
  for (let i=0; i<100; i++) {
    const next = draw(pool).id;
    assert.ok(!ids.slice(-2).includes(next));
    ids.push(next);
  }
}
assert.equal(storage.getRewards().length, 20);
storage.load();
assert.equal(collection(modules).known.size, 20);
storage.resetProgress();

// A correct answer with help still earns a trick. The original star rules stand.
const round = createRound(mod.id, [{key:'2+1', answer:3}]);
assert.equal(round.answer(2).correct, false);
assert.equal(round.answer(3,true).correct, true);
assert.equal(round.answer(3).done, true);
assert.equal(round.result().stars, 1);
assert.ok(tricks.includes(draw(tricks)));
assert.ok(surprises.includes(finale(mod, null, false)));

storage.setSetting('unlockAll',true);
assert.equal(collection(modules).growth.friend, false);
for (const [i, world] of mod.worlds.entries()) {
  const levels = mod.levels.filter(l => l.world === world.id).reverse();
  for (const [n, level] of levels.entries()) {
    const saved = storage.recordRound(mod.id,level.id,round.result());
    const item = finale(mod,level,saved.firstCompletion);
    if (n === levels.length-1) assert.equal(item,tales[i]);
    else assert.ok(surprises.includes(item));
    assert.ok(surprises.includes(finale(mod,level,false)));
  }
  assert.ok(collection(modules).known.has(tales[i].id));
}
const backup = storage.exportData();
const original = collection(modules);
storage.resetProgress();
assert.equal(collection(modules).known.size,0);
storage.importData(backup);
assert.deepEqual(collection(modules),original);
const ids = THEMES.map(theme => theme.id);
assert.deepEqual(ids, ['unicorn','princess','robot']);
const savedProgress = JSON.parse(backup).progress;
for (const theme of THEMES) {
  storage.setSetting('theme',theme.id);
  const loaded = storage.load();
  assert.equal(loaded.settings.theme, theme.id);
  assert.deepEqual(loaded.progress,savedProgress);
  assert.deepEqual(collection(modules),original);
  assert.ok(theme.stickers.length >= mod.levels.length);
  for (const art of [characterArt(theme.id,original.growth),friendArt(theme.id),scenery(theme.id)]) {
    assert.match(art,/^<svg/);
    assert.doesNotMatch(art,/undefined|NaN|Infinity|data-track|<script|<image/);
  }
}
for (const [old,expected] of [['ocean','princess'],['space','robot'],['unknown','unicorn']]) {
  const prior = JSON.parse(backup);
  prior.settings.theme = old;
  storage.importData(JSON.stringify(prior));
  assert.equal(storage.getSettings().theme,expected);
  assert.deepEqual(storage.load().progress,savedProgress);
  assert.deepEqual(collection(modules),original);
}
const legacy = JSON.parse(backup);
delete legacy.rewards;
delete legacy.settings.celebrations;
storage.importData(JSON.stringify(legacy));
assert.equal(storage.getSettings().celebrations,true);
assert.equal(collection(modules).known.size,4);
assert.deepEqual(collection(modules).growth,original.growth);

const before = JSON.parse(storage.exportData());
for (const item of catalog) {
  assert.ok(item.title.en && item.title.fi && duration(item) > 0);
  const posters = new Set();
  for (const theme of ids) {
    const title = performanceTitle(item,theme);
    assert.ok(title.en && title.fi);
    const scene = film(item, theme === 'unicorn' ? {} : original.growth, theme);
    // Strip the unique gradient IDs before checking visual differences.
    posters.add(scene.still(item.poster).replace(/tale\d+-/g,''));
    assert.notEqual(scene.still(0),scene.still(item.poster));
    for (const t of [0,.2,item.poster,.73,1]) {
      const frame = scene.still(t);
      assert.match(frame,/^<svg/);
      assert.doesNotMatch(frame,/undefined|NaN|Infinity|data-track|<script|<image/);
    }
  }
  assert.equal(posters.size,ids.length);
}
const after = JSON.parse(storage.exportData());
assert.deepEqual(after.progress, before.progress);
assert.deepEqual(after.rewards, before.rewards);
console.log('All reward checks passed.');
