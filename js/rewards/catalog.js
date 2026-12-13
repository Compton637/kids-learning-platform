import { shuffle } from '../core/random.js';
import { getLevelProgress, getRewards, saveRewards } from '../core/storage.js';

// IDs are part of the backup format. Poster times are fractions of a scene.
const entry = (id, fi, en, poster = .5) => ({ id, title: { fi, en }, poster });
export const tricks = [
  entry('leap', 'Sateenkaarihyppy', 'Rainbow leap'),
  entry('bow', 'Kumarrus', 'Take a bow'),
  entry('wave', 'Hei vaan!', 'Hello there!'),
  entry('butterfly', 'Perhoskaveri', 'Butterfly kiss', .68),
  entry('bubbles', 'Saippuakuplat', 'Bubble magic', .7),
  entry('love', 'Lentosuukko', 'Blowing kisses', .68),
  entry('garden', 'Kukkaloikka', 'Flower trail', .72),
  entry('sneeze', 'Atsii!', 'Achoo!', .64),
  entry('spin', 'Nauhatanssi', 'Ribbon dance', .36),
  entry('balloon', 'Ilmapallolento', 'Up and away'),
  entry('disco', 'Tähtitanssi', 'Starlight dance', .36),
  entry('nap', 'Pienet nokoset', 'Cloud nap'),
  entry('spell', 'Taikasauva', 'Magic wand', .6),
  entry('board', 'Skeittitemppu', 'Skateboard trick'),
  entry('catch', 'Tähtikoppi', 'Catch a star', .63),
];
export const surprises = [
  entry('rope', 'Hyppynaru', 'Skipping rope', .49),
  entry('flip', 'Trampoliinivoltti', 'Trampoline flip'),
  entry('cake', 'Kakkuyllätys', 'Cake surprise', .74),
  entry('flight', 'Pilviralli', 'Cloud racer', .48),
  entry('juggle', 'Tähtisirkus', 'Star circus', .34),
];
export const tales = [
  entry('egg', 'Uusi ystävä', 'A new friend', .87),
  entry('moon', 'Kuuseikkailu', 'Moon mission', .44),
  entry('reef', 'Sateenkaarimeri', 'Rainbow reef', .62),
  entry('royal', 'Linnan juhlat', 'A royal party', .87),
];
export const catalog = [...tricks, ...surprises, ...tales];
export const duration = item => tales.includes(item) ? 9200 : surprises.includes(item) ? 2450 : 1150;

// Derive the companion from actual completions so old backups work, too.
// Opening the parent's preview or enabling "unlock all" never earns a reward.
export function completed(mod) {
  return (mod.worlds || []).filter(w => {
    const levels = mod.levels.filter(l => l.world === w.id);
    return levels.length && levels.every(l => getLevelProgress(mod.id, l.id)?.stars > 0);
  });
}

export const rainbowHair = ['#ff799d','#ffcb65','#76e4cf','#9082ff'];

export function collection(modules) {
  const wins = modules.flatMap(mod => completed(mod).map(w => tales[mod.worlds.indexOf(w) % tales.length]));
  const known = new Set([...getRewards(), ...wins.map(item => item.id)]);
  const growth = {
    friend: known.has('egg'), wings: known.has('moon'), crown: known.has('royal'),
    hair: known.has('reef') ? rainbowHair : undefined,
  };
  return { known, growth };
}

// Show unseen tricks first. Then randomly choose among the least recently
// seen ones. Store each ID once, most recent last, so this survives reloads.
export function draw(pool) {
  const seen = getRewards();
  const ids = pool.map(item => item.id);
  const recent = seen.filter(id => ids.includes(id));
  const options = pool.filter(item => !recent.includes(item.id));
  const oldest = recent.slice(0, Math.ceil(pool.length / 3));
  const candidates = options.length ? options : pool.filter(item => oldest.includes(item.id));
  const item = shuffle(candidates)[0];
  saveRewards([...seen.filter(id => id !== item.id), item.id]);
  return item;
}

export function finale(mod, level, firstCompletion) {
  if (firstCompletion && level && completed(mod).some(w => w.id === level.world)) {
    const index = mod.worlds.findIndex(w => w.id === level.world);
    return tales[index % tales.length];
  }
  return draw(surprises);
}
