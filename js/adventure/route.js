import { stage, at, group, turn, line, path, dot, oval, star, glint, repeat, tau, sin, jump, ease, span } from '../rewards/stage.js';
import { panel } from '../rewards/characters.js';
import { cloud, rainbow, flower } from '../rewards/art.js';
import { vista } from './vistas.js';
import { machine, pad, boosters, scatter, pulse } from './engineering.js';
import { companionRide, braid, magicSteps, magicTrail } from './fables.js';
import { actor } from './cast.js';

// Optional games live on their own screen and never interrupt a route.
export function plan(hero, count, levelIndex) {
  return Array.from({length:count}, (_,i)=>hero.route[(i+Math.max(0,levelIndex))%hero.route.length]);
}

const W=960, H=348, gap=302;
const worldX=i=>162+i*gap;
const camera=(i,n)=>Math.max(0,Math.min(worldX(i)-306,worldX(n)-762));
const floor=i=>[249,233,251,242,235,257][i%6];
const place=(x,y,k,shape,rotation=0)=>group(at(x,y,k,rotation),shape);
const rockColors={
  fox:['#998663','#464c40','#192a2f','#adbf79','#3d6846'],
  princess:['#ffdfb4','#b67864','#502d48','#fff0bb','#c79055'],
  penguin:['#d4f7ff','#508fba','#123758','#f4ffff','#80dffc'],
  unicorn:['#c0c6d9','#596582','#263254','#fff9ec','#bba678'],
};
function island(s,id,i) {
  if(id==='robot') return pad(s,i);
  const [light,mid,shadow,top,rim]=rockColors[id];
  const ice=id==='penguin', grove=id==='fox';
  const face=s.gradient([light,mid,shadow]),cap=s.gradient([top,rim,mid]);
  if(ice) return path('M-94 4L-64 61 -58 120 -12 143 52 132 64 84 78 71 94 4Z',face,shadow,1.6)
    +repeat(10,j=>place(-75+j*16,9,1,
      path('M-14 0L-4 '+(37+(j*19+i)%58)+'L17 0Z',j%3?'#173a6a55':'#bcf4ff85')
      +path('M-10 0L0 '+(15+(j*13+i)%42)+' L9 0Z',cap)))
    +path('M-95 2L-72 -4 -33 -1 35 -3 87 -2 96 6 76 16 45 12 13 20 -15 12 -51 17 -83 14Z',cap)
    +line('M-85 1L-35 -1 18 2 81 0','#fff',3);
  const stone=s.gradient([shadow,mid,light,mid,shadow],true);
  const column=panel(-17,41,34,104,2,stone,shadow,1.4)
    +repeat(4,j=>line('M'+(-11+j*7)+' 47V127',shadow+'82',2))
    +panel(-22,30,44,13,2,cap,shadow,1)+panel(-19,44,38,4,1,rim);
  const arch=path('M-84 18H84V135H49Q46 66 0 46Q-46 66 -49 135H-84Z',face,shadow,2)
    +line('M-49 124Q-43 62 0 46Q43 62 49 124',rim,3)
    +place(-65,0,1,column)+place(65,0,1,column);
  const frieze=panel(-88,8,176,23,2,face,shadow,1.5)
    +panel(-94,0,188,11,2,cap,shadow,1.3)+line('M-92 0H92',top,2)
    +repeat(9,j=>place(j*19-76,20,.78,
      path('M-9 0L0 -8 9 0 0 8Z',shadow,rim,1.4)+dot(0,0,2,light)))
    +line('M-87 30H87',rim,2);
  const vine=(x,k)=>place(x,5,k,line('M0 0 Q-16 21 4 84 M0 6 Q16 30 14 49','#244931',2)
    +repeat(10,j=>place(j%2?-8:0,6+j*7,.89-j*.035,
      path('M0 0 Q-12 8 0 18 Q9 4 0 0Z',j%2?'#386045':'#729257'),j%2?48:-45)));
  const hanging=grove?repeat(4,j=>vine(-78+j*53,.6+((i+j)%3)*.33))
    :vine(-71,.61)+vine(75,.47)+repeat(4,j=>place((j%2?1:-1)*(87-j*5),4,.27,
      flower(j%2?'#e28c8e':'#ffe6c0')));
  return arch+frieze+hanging;
}

function crocodile(s,p) {
  return s.move(t=>at(0,4*sin(t*tau)-24*pulse(p(t),.27,.77)),
    path('M-80 12 Q-69 -20 -33 -11 L-22 -26 L-10 -12 L-3 -25 L9 -10 Q62 -18 74 -11 L78 5 Q42 29 -80 12Z','#56895b','#183c3e',2.4)
    +dot(10,-16,13,'#93aa50')+dot(12,-17,9,'white')+dot(14,-16,5,'#174340')+dot(65,-10,3,'#164341')
    +line('M11 1 Q50 8 77 0','#175444',4)+repeat(4,i=>place(23+i*13,3,1,path('M-4 0 L0 9 L4 0Z','#fff')))
    +s.move(t=>turn(32*pulse(p(t),.35,.67),8,3),path('M4 3Q44 19 75 4Q64 34 11 19Z','#95b870','#1f493c',2)
      +repeat(5,i=>place(19+i*11,12,1,path('M-5 0L1 -8L5 0Z','#fffbea'))))
    +line('M-101 14h41 M38 17h42','#bbfff1',5));
}

const plank = panel(-42,-5,84,10,5,'#ad7753','#49373a',2);
const carpet = path('M-77 -4 Q-20 1 77 -4 L63 11 H-59Z','#65344e','#e4bc75',3)+repeat(7,i=>dot(i*17-52,5,3,'#fff6b8'));
const sled = path('M-61 -3 H43 Q64 -5 72 -17 Q71 10 54 11 H-57Z','#e65066','#872e53',4)
  +line('M-57 14 H56','#fff',5);
const chest = panel(-32,-32,64,33,6,'#d67530','#743448',4)+panel(-35,-38,70,12,4,'#ffda48','#743448',3)
  +panel(-7,-33,14,15,3,'#ffe57b')+dot(0,-26,3,'#612d39');
function goal(s,finish) {
  return line('M56 0 V-148','#42364b',5)+path('M56 -145 Q89 -160 126 -138 L125 -93 Q92 -113 56 -99Z','#852e47','#edc177',2)
    +star(88,-124,.84)+dot(56,-151,9,'#ffda59')+place(76,0,1.2,chest)
    +s.move(t=>at(80,-41-42*finish(t),1+finish(t)*.55),star(0,0,1));
}

// The last frame of each segment is the starting location of the next.
const delayed=['magnet','pulse','cut'];
export function crossingTime(kind) {
  if(delayed.includes(kind)) return 3250;
  if(['dragon','braid','whale','bloom','crystal'].includes(kind)) return 3120;
  return kind==='jet' ? 2700 : 2420;
}

// A static neighbour shares paint definitions but needs no animation callbacks.
function atRest(s) {
  return {...s, move:(f,art)=>group(f(0),art), fade:(f,art)=>f(0)>0?art:'',
    track:f=>Object.entries(f(0)).map(([k,v])=>k+'="'+v+'"').join(' ')};
}

export function routeScene(hero,segments,index,growth={}) {
  const s=stage(), id=hero.id, n=segments.length, action=segments[index];
  const left=worldX(index), right=worldX(index+1);
  const a=floor(index), b=floor(index+1);
  const aim=delayed.includes(action), conjure=['bloom','crystal'].includes(action);
  const ride=action==='dragon'||action==='whale';
  const launch=aim ? .49 : conjure ? .3 : ride ? .23 : action==='jet' ? .14 : .09;
  const u=t=>ease(t,launch,ride ? .82 : .93), arch=t=>jump(u(t));
  const cam=t=>camera(index,n)+(camera(index+1,n)-camera(index,n))*ease(t,launch+.06,.995);
  const x=t=>left+gap*u(t);
  const baseline=t=>a+(b-a)*u(t);
  const y=t=>{
    const f=u(t), level=baseline(t);
    const settle=5*pulse(f,.94,1);
    switch(action) {
      case 'swing': case 'braid': {
        const grab=span(f,.18,.82);
        const airborne=f<.18?f/.18:(1-f)/.18;
        return airborne<1 ? level-48*airborne-19*jump(airborne) : level-48+54*jump(grab);
      }
      case 'stairs': case 'crystal': case 'bloom':
        return level-43*arch(t)-Math.abs(sin(f*Math.PI*5))*23;
      case 'slide': return level+39*arch(t);
      case 'jet': return level+8*pulse(t,.05,.19)-86*arch(t)+settle;
      case 'dragon': return level-44*pulse(t,.16,.9)-22*arch(t)+6*sin(9*Math.PI*t)*arch(t);
      case 'whale': return level-56*arch(t)+10*sin(t*tau*2)*arch(t);
      case 'raft': return level+(290-level)*arch(t)-12*Math.abs(sin(f*2*Math.PI));
      case 'trap': case 'gate': case 'pulse': case 'cut': case 'magnet':
        return level-7*Math.abs(sin(f*5*Math.PI));
      case 'cloud': return level-46*arch(t)-Math.abs(sin(f*2*Math.PI))*39;
      default: return level-67*arch(t)+settle;
    }
  };

  const backdrop=vista(s,id,cam);
  let land='',front='',objects='';
  for(let i=Math.max(0,index-1);i<=Math.min(n,index+3);i++){
    const px=worldX(i), py=floor(i), kind=segments[i];
    const active=i===index, p=active?t=>t:()=>i<index?1:0;
    const stage=active?s:atRest(s);
    land+=place(px,py,1,island(s,id,i));
    if(i===n) {
      land+=place(px,py,1,goal(s,t=>index===n-1?ease(t,.68,.99):0));
      continue;
    }
    const mid=px+gap/2, level=(py+floor(i+1))/2, dy=floor(i+1)-py;
    const slope=Math.atan2(dy,gap)*180/Math.PI;
    if(id==='fox' && ['swing','gate'].includes(kind)) front+=place(mid,315,.94,crocodile(stage,p));
    if(id==='robot') objects+=place(px,py,1,machine(stage,kind,p,dy));
    else if(kind==='braid') {
      if(active) objects+=braid(s,p,x,y,mid);
      else objects+=line('M'+mid+' 0v30','#834861',5)+oval(mid,30,13,13,'none','#ffe38a',6);
    } else if(kind==='swing') {
      const ax=mid+29;
      const rope=stage.track(t=>{
        const f=active?span(u(t),.18,.82):p(t);
        const hx=px+gap*(.18+.64*f)+29, hy=py+dy*(.18+.64*f)-48+54*jump(f)-44;
        return {d:'M'+ax+' -12 L'+hx+' '+hy};
      });
      objects+='<path '+rope+' stroke="#73552c" stroke-width="8" fill="none"/>'
        +place(ax,6,1,repeat(6,j=>place(j*24-60,-3,1,oval(0,0,23,46,j%2?'#279869':'#0f7554'),j*22-60)));
    } else if(kind==='crystal'||kind==='bloom') objects+=place(px,py,1,magicSteps(stage,kind,p,dy));
    else if(kind==='stairs') {
      objects+=repeat(4,j=>place(px+60+j*60,py+dy*(60+j*60)/gap-43*jump((j+1)/5),1,
        panel(-28,0,56,220,6,'#785a45','#393435')+panel(-27,0,54,10,5,'#92a569')
        +line('M-16 29V115 M3 22V47 M15 33V134','#b28766',3)));
    } else if(kind==='gate'||kind==='trap') {
      const rail=repeat(6,j=>place(px+60+j*36,py+dy*(60+j*36)/gap,.5,plank,slope));
      const hazard=kind==='gate'?panel(-22,-104,44,104,11,'#273c54','#dfb770',3)
        +repeat(3,j=>place(0,-18-j*33,.75,star(0,0)))
        :repeat(4,j=>place(-42+j*28,0,1,path('M-13 0 L0 -42 L13 0Z','#ff8662','#b04746',4)));
      objects+=stage.move(t=>at(mid,level,1,0,1-ease(p(t),.1,.42)),hazard)+rail;
      if(active) objects+=scatter(s,t=>span(t,.22,.55),mid,level-28,67,'#ffec75',false,10);
    } else if(kind==='rainbow') objects+=place(mid,level+30,.54,rainbow);
    else if(kind==='slide') {
      const track='M'+px+' '+py+' q151 '+(dy/2+78)+' 302 '+dy;
      objects+=line(track,'#5ac9f5',23)+line(track,'#efffff',14)+line(track,'#9beafb',4);
    } else if(kind==='cloud') objects+=place(mid,level-49,1.15,cloud);
    if(i<n-1 && i>=index) {
      objects+=stage.move(t=>at(px+gap,floor(i+1)-54,1.1*(1-ease(active?u(t):0,.68,.94)),p(t)*90),
        dot(0,0,27,'#fff6b23d')+star(0,0)+glint(-15,-12,.44));
    }
  }
  let vehicle='';
  if(action==='carpet') vehicle=carpet+repeat(7,i=>place(i*19-57,7,1,
    s.move(t=>turn(32+18*sin(22*t+i)),path('M0 0L-3 15H3Z','#fbd66a')+dot(0,4,2,'#fff'))));
  if(action==='slide') vehicle=sled;
  if(action==='raft') vehicle=plank+place(0,9,1,plank)+line('M-25 -5V14 M25 -5V14','#894a2d',4);
  let effect=companionRide(s,action,t=>t,x,y);
  if(['raft','slide','whale'].includes(action)) effect+=magicTrail(s,t=>t,x,y,['#d7faff','#fff','#89eaff']);
  if(['princess','unicorn'].includes(id)) effect+=magicTrail(s,t=>t,x,y,['#fff','#ffec80','#ffadca','#77fff6']);
  if(action==='jet') effect+=s.move(t=>at(x(t),y(t),1,-7*arch(t)),boosters(s,t=>t))
    +scatter(s,t=>span(t,.1,.38),left,a,77,'#82edff');
  if(conjure) effect+=s.move(t=>at(left+42+172*ease(t,.14,.42),a-49-32*jump(span(t,.14,.42)),pulse(t,.08,.51),t*820),
    dot(0,0,23,'#fff4c284')+glint(0,0,1.24));
  effect+=scatter(s,t=>span(u(t),.73,1),right,b-50,71,'#ffe261',false,11);
  const air=['jet','dragon','carpet','whale','wings'].includes(action);
  const travel=t=>sin(u(t)*tau*3)*(air ? .13 : 1);
  // Lean into acceleration, then ease the torso upright on landing.
  const lean=t=>sin(tau*u(t))*(action==='slide'?17:6)+travel(t)*1.6;
  const lift=t=>arch(t)*(['swing','braid'].includes(action)?1:.72);
  const gesture=t=>aim||conjure ? pulse(t,.06,.52) : 0;
  const heroArt=actor(s,id,{...growth,...(action==='wings'?{wings:true}:{})},travel,lift,gesture);
  const pose=s.move(t=>at(x(t),y(t),1,lean(t)),
    s.move(t=>at(0,0,Math.min(1,arch(t)*4)),vehicle)+place(0,0,id==='unicorn' ? .56 : .576,
      '<g class="traveller">'+heroArt+'</g>'));
  const feet=s.move(t=>at(x(t),baseline(t)+5,1-.75*arch(t)),oval(0,0,46,7,'#15134545'));
  const zoom=t=>1+(aim ? .14 : .078)*pulse(t,.01,.99);
  const world=s.move(t=>{
    const z=zoom(t), center=x(t)-cam(t)+52;
    return at(-cam(t)*z+center*(1-z),174*(1-z),z);
  },land+objects+feet+effect+pose+front);
  return s.compose(backdrop+world,'0 0 '+W+' '+H);
}
