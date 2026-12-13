import { stage, at, group, turn, line, path, dot, oval, star, repeat, tau, sin } from '../rewards/stage.js';
import { princess, robot, panel } from '../rewards/characters.js';
import { pony } from '../rewards/unicorn.js';
import { getSettings, setSetting } from '../core/storage.js';

// One cast shared by every subject. Advancing on entry also varies replays.
export const cast = [
  { id:'fox', title:{fi:'Viidakkoretki',en:'Jungle trek'}, color:'#147565', route:['swing','stairs','trap','raft','gate'] },
  { id:'unicorn', title:{fi:'Sateenkaaripolku',en:'Rainbow trail'}, color:'#723fc4', route:['rainbow','crystal','cloud','wings','gate'] },
  { id:'robot', title:{fi:'Tähtiasema',en:'Star station'}, color:'#284ba9', route:['pulse','magnet','jet','cut'] },
  { id:'princess', title:{fi:'Ruususilta',en:'Rose bridge'}, color:'#b02c69', route:['dragon','bloom','braid','carpet','crystal'] },
  { id:'penguin', title:{fi:'Jääseikkailu',en:'Ice adventure'}, color:'#166789', route:['whale','slide','crystal','raft','gate'] },
];

export const upcoming = () => cast[getSettings().journey % cast.length];
export function depart() {
  const hero = upcoming();
  setSetting('journey',getSettings().journey+1);
  return hero;
}

const pair = draw => [-1,1].map(side=>group(at(0,0,side,0,1),draw(side))).join('');

// An explorer fox with a compass, and a little penguin in a knitted cap.
// Independent pivots for the feet, paws, tail and face.
function animal(s, fox, gait, lift) {
  const outline = fox ? '#4a271f' : '#0a213c';
  const fur = s.gradient(fox?['#ffcd83','#ca6027','#743124']:['#456485','#0e2443','#091325']);
  const cream = s.gradient(['#fff','#ffedc5']);
  const scarf = fox ? '#107065' : '#ad3444';
  const trim = fox ? '#144645' : '#652839';
  const tail = fox ? s.move(t=>turn(gait(t)*11+lift(t)*20,-28,-42),
    path('M-25 -25 Q-115 -9 -94 -122 Q-87 -95 -49 -86 Q-17 -71 -25 -25Z',fur,outline,3)
    +path('M-93 -112 Q-79 -92 -60 -88 L-75 -83 L-65 -78 L-82 -73 L-93 -65Z',cream)) : '';
  const legs=pair(side=>s.move(t=>turn(32*gait(t)*side+lift(t)*20,17,-29),
    panel(7,-36,22,32,8,fur,outline)+oval(23,-8,21,9,fox?'#73394a':'#ffa832',outline,3)));
  const body=oval(0,-58,fox?39:51,51,fur,outline,4)+oval(2,-54,fox?28:40,41,cream)
    +line('M-26 -80 Q-5 -54 30 -39','#9e4e32',8)
    +panel(6,-60,33,27,6,'#e78d35',outline)+dot(23,-50,5,'#ffec80');
  const arms=pair(side=>s.move(t=>turn(-24+side*35*gait(t)-73*lift(t),36,-82),
    oval(36,-63,12,28,fur,outline,3)+oval(36,-43,12,10,fox?'#783041':fur,outline,3)));
  const ears=fox?pair(()=>path('M29 -182 Q62 -231 68 -212 L67 -151Z',fur,outline,4)
    +path('M43 -182 L61 -203 L61 -165Z','#ffb29c')):'';
  const face=oval(0,-144,72,61,fur,outline,4)
    +pair(()=>oval(25,fox?-124:-139,39,fox?31:44,cream))
    +oval(0,-118,37,23,cream)
    +pair(()=>path('M16 -141 Q26 -151 39 -144 Q32 -128 16 -141','#37242a')+dot(27,-141,5,'#161524')+dot(25,-143,2.4,'white')
      +line('M16 -153 Q26 -160 36 -154',outline,2.4))
    +(fox?path('M-10 -126 Q0 -131 10 -126 Q0 -111 -10 -126','#48213a')
      +line('M-9 -115 Q0 -106 9 -115',outline,3):path('M-17 -122 Q0 -140 17 -122 Q0 -101 -17 -122','#ffad31','#c55a20',3));
  const hat=fox?group(at(-8,-189,1,-9),
    path('M-47 4 Q-46 -38 -28 -38 Q0 -32 23 -39 Q46 -45 48 4Z',s.gradient(['#ffdc87','#dc883a']),outline,4)
    +panel(-46,-16,92,17,5,trim,outline)+oval(0,0,68,10,'#ffc366',outline,4)+star(1,-12,.72))
    :group(at(-5,-181,1,-8),path('M-59 0 Q-58 -50 -9 -50 Q47 -54 57 0',scarf,outline,4)
      +dot(-9,-54,14,'#fff6b8',outline,3)+panel(-63,-14,126,24,11,'#ff7382',outline)
      +repeat(9,i=>line('M'+(-49+i*12)+' -7v10','#db3d69',4)));
  const torso=body+arms+path('M-36 -90 Q0 -77 34 -92 L37 -75 Q-7 -61 -37 -76 L-67 -62 L-57 -86Z',scarf,trim,4)
    +s.move(t=>turn(4*gait(t)-6*lift(t),0,-94),
      group(at(0,-29,.69),ears+face+hat));
  return group(at(0,0,1.08,0,1.29),tail+legs)
    +group(at(0,-21,1.05),torso);
}

export function actor(s, id, growth={}, gait=()=>0, lift=()=>0, aim=()=>0) {
  if(id==='fox'||id==='penguin') return animal(s,id==='fox',gait,lift);
  if(id==='unicorn') return group(at(0,0,1.14),pony(s,{...growth,lift,stride:t=>30*gait(t),nod:t=>6*gait(t)}));
  const draw = id==='princess' ? princess : robot;
  return draw(s,{growth, arms:(t,d)=>24+45*lift(t)+d*24*gait(t)+(d===1?52:0)*aim(t),
    step:t=>24*gait(t),tilt:t=>4*gait(t)+5*aim(t),happy:t=>t>.928 && t<.965});
}

export function portrait(id, growth={}) {
  const s = stage();
  return s.compose(actor(s,id,growth,()=>.32,()=>.26),'-143 -265 286 277').still(.25);
}
