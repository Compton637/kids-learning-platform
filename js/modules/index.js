// The list of subjects. To add one: create js/modules/<name>/index.js that
// exports a module object (copy the shape of arithmetic/index.js), import it
// here and add it to the array. The home screen, map, play screen, sticker
// book and parent report pick it up automatically.

import arithmetic from './arithmetic/index.js';

export const modules = [arithmetic];

export const getModule = (id) => modules.find((m) => m.id === id) || modules[0];
