// Flip this once when development ends. This never writes stars or changes
// a family's saved preferences, even in a browser with an older save.
export const DEVELOPMENT_OPEN_LEVELS = true;
export const LEVELS_PER_BONUS = 3;

export const difficultyOptions = [
  { id:'easy',   title:{fi:'Helppo',en:'Easy'},     speed:.78, room:20,  pairs:5, delay:1350 },
  { id:'normal', title:{fi:'Normaali',en:'Normal'}, speed:1,   room:0,   pairs:6, delay:1050 },
  { id:'hard',   title:{fi:'Vaikea',en:'Hard'},     speed:1.28,room:-13, pairs:8, delay:820 },
];

export const difficultyFor = id => difficultyOptions.find(d=>d.id===id) || difficultyOptions[1];
