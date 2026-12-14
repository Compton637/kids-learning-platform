import { stage, group, at, glint, path, repeat, turn, sin } from '../rewards/stage.js';
import { pose, sprite } from './paint.js';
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

// Pose changes follow distance so the feet rest when the camera settles.
const sizes={robot:.39,princess:.37,unicorn:.52,fox:.41,penguin:.41};
export function actor(s,id,growth,progress=()=>0,action='') {
  const leap=['rainbow','jet','swing','braid','wings','cloud'].includes(action);
  const ride=['dragon','whale','raft','slide','carpet'].includes(action);
  const stance=t=>{
    const f=progress(t);
    if(f<.025||f>.975) return 0;
    if(ride) return f<.16||f>.84 ? 4 : 0;
    if(leap && f>.16 && f<.84) return 4;
    return [1,2,3,2][Math.floor(f*10)%4];
  };
  const frames=repeat(5,i=>'<g '+s.track(t=>({display:stance(t)===i?'inline':'none'}))+'>'
    +pose(id,i,sizes[id])+'</g>');
  let plumage='';
  if(id==='unicorn' && growth.wings) {
    const feather=s.gradient(['#fff9cf','#fffcfa','#86cfe5']);
    plumage=s.move(t=>at(-11,-72,.88,15+24*sin(19*t)),
      repeat(9,i=>group(turn(9*i),path('M0 0 Q-34 -8 -96 -12 Q-90 5 -34 5 Q-16 8 0 0Z',feather,'#b98c57',1))));
  }
  const crest=growth.crown ? sprite('pin1',-20,-(id==='fox'?140:id==='penguin'?151:182),40) : '';
  const wake=growth.hair ? growth.hair.map((color,i)=>s.move(t=>
    at(-38-i*13,-54+9*sin(i+t*20),.31,t*130),glint(0,0,1,color))).join(''):'';
  return wake+plumage+frames+crest;
}

export function portrait(id, growth={}) {
  const s=stage();
  return s.compose(actor(s,id,growth),id==='unicorn'?'-103 -188 202 201':'-100 -192 186 203').still(0);
}
