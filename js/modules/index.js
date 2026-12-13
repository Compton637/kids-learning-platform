// The list of subjects. To add one: create js/modules/<name>/index.js that
// exports a module object (copy the shape of arithmetic/index.js), import it
// here and add it to the array. The home screen, map, play screen, sticker
// book and parent report pick it up automatically.

import arithmetic from './arithmetic/index.js';

export const modules = [arithmetic];

// A path is a view into a subject. All progress still belongs to the subject.
export function course(mod, id) {
  if (!mod.categories) return mod;
  const category = mod.categories.find(c => c.id === id) || mod.categories[0];
  return { ...mod, category, title:category.title, icon:category.sign,
    levels:category.levels.map(key => mod.levels.find(l => l.id === key)) };
}

export const getModule = (id) => modules.find((m) => m.id === id) || modules[0];
