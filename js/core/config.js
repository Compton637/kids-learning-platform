// Flip this once when development ends. This never writes stars or changes
// a family's saved preferences, even in a browser with an older save.
export const DEVELOPMENT_OPEN_LEVELS = true;
export const LEVELS_PER_BONUS = 3;
// Gems for maths. An answer counts when it was right first time without the
// picture. Mini-games add the gems collected in them.
export const GEMS_PER_ANSWER = 2;
export const GEMS_PER_STAR = 3;

// `peek` is how long the memory cards stay open after a maths answer that
// was right first time.
export const difficultyOptions = [
  { id:'easy',   title:{fi:'Helppo',en:'Easy'},     speed:.78, room:20,  pairs:5, delay:1350, peek:1700 },
  { id:'normal', title:{fi:'Normaali',en:'Normal'}, speed:1.28,room:-13, pairs:8, delay:820,  peek:1300 },
  { id:'hard',   title:{fi:'Vaikea',en:'Hard'},     speed:1.60,room:-23, pairs:10,delay:720,  peek:1000 },
];

export const difficultyFor = id => difficultyOptions.find(d=>d.id===id) || difficultyOptions[1];
