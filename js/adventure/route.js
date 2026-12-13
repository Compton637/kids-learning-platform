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
  fox:['#c78045','#69403b','#41263b','#9edf55','#318650'],
  princess:['#ffce99','#c86a80','#682e62','#ffecad','#d99052'],
  penguin:['#c7ffff','#5cc5eb','#3c5aab','#f4ffff','#80dffc'],
  unicorn:['#f5c2e9','#b985d2','#693794','#fff7fa','#efabe2'],
};
function island(s,id,i) {
  if(id==='robot') return pad(s,i);
  const [light,mid,shadow,top,rim]=rockColors[id];
  const ice=id==='penguin', palace=id==='princess';
  const face=s.gradient([light,mid,shadow]),cap=s.gradient([top,rim]);
  let body=path('M-86 11L-75 64 -61 78 -58 120 -31 152 51 149 64 84 78 71 86 13Z',face,shadow,3)
    +path('M-86 14L-76 64 -61 78 -58 120 -31 152 -39 78 -52 24 -19 78 -25 24Z M22 22L5 81 34 58 16 132 53 89 47 60 70 27Z','#39225544')
    +path('M-67 31L-53 72 -54 27Z M42 27L27 57 53 32Z M57 35L47 77 63 58 76 24Z','#ffffff59')
    +path('M-91 1Q-102 21 -73 26 L-37 25 -17 31 16 28 41 21 68 25 Q99 26 92 3Z',cap,shadow,2.4)
    +panel(-91,-3,182,12,6,top)+line('M-81 0H82','#fffcee',3);
  if(palace) body+=panel(-82,16,164,29,3,face,'#8e4764',2)
    +repeat(6,j=>place(j*28-70,32,.9,path('M-9 0L0 -11 9 0 0 10Z','#9a4c73','#ffdc78',2)+dot(0,0,3,'#ffecaa')));
  if(ice) return body+repeat(7,j=>place(-72+j*23,18,1,path('M-11 0L0 '+(18+((i+j)*13)%30)+' 11 0Z',cap)));
  if(id==='unicorn') body+=place(-55,40,.64,cloud)+place(58,51,.42,cloud);
  const vine=(x,k)=>place(x,12,k,line('M0 0 q-12 16 0 68','#386756',3)+repeat(6,j=>
    place(j%2?-11:1,j*9+9,.8,oval(0,0,5,11,j%2?'#228667':'#6db954'),j%2?-39:39)));
  return body+vine(-65,1)+vine(61,.68)
    +repeat(3,j=>place(-80+j*14,3,.44+(j%2)*.25,flower(j===1?'#ffcd58':i%2?'#ff6587':'#effaff')));
}

function crocodile(s,p) {
  return s.move(t=>at(0,4*sin(t*tau)-24*pulse(p(t),.27,.77)),
    path('M-80 12 Q-69 -20 -33 -11 L-22 -26 L-10 -12 L-3 -25 L9 -10 Q62 -18 74 -11 L78 5 Q42 29 -80 12Z','#78c744','#196553',4)
    +dot(10,-16,13,'#c7ee53')+dot(12,-17,9,'white')+dot(14,-16,5,'#174340')+dot(65,-10,3,'#164341')
    +line('M11 1 Q50 8 77 0','#175444',4)+repeat(4,i=>place(23+i*13,3,1,path('M-4 0 L0 9 L4 0Z','#fff')))
    +s.move(t=>turn(32*pulse(p(t),.35,.67),8,3),path('M4 3Q44 19 75 4Q64 34 11 19Z','#8fe465','#155a47',3)
      +repeat(5,i=>place(19+i*11,12,1,path('M-5 0L1 -8L5 0Z','#fffbea'))))
    +line('M-101 14h41 M38 17h42','#bbfff1',5));
}

const plank = panel(-42,-5,84,10,5,'#ffb456','#834547',3);
const carpet = path('M-77 -4 Q-20 1 77 -4 L63 11 H-59Z','#c84c97','#ffdb67',5)+repeat(7,i=>dot(i*17-52,5,3,'#fff6b8'));
const sled = path('M-61 -3 H43 Q64 -5 72 -17 Q71 10 54 11 H-57Z','#e65066','#872e53',4)
  +line('M-57 14 H56','#fff',5);
const chest = panel(-32,-32,64,33,6,'#d67530','#743448',4)+panel(-35,-38,70,12,4,'#ffda48','#743448',3)
  +panel(-7,-33,14,15,3,'#ffe57b')+dot(0,-26,3,'#612d39');
function goal(s,finish) {
  return line('M56 0 V-148','#6e375f',8)+path('M56 -145 Q89 -160 126 -138 L125 -93 Q92 -113 56 -99Z','#f94f72','#992e5a',3)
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
        panel(-28,0,56,220,6,'#975339','#4e3546')+panel(-27,0,54,10,5,'#beed67')
        +line('M-16 29V115 M3 22V47 M15 33V134','#d4834a',6)));
    } else if(kind==='gate'||kind==='trap') {
      const rail=repeat(6,j=>place(px+60+j*36,py+dy*(60+j*36)/gap,.5,plank,slope));
      const hazard=kind==='gate'?panel(-22,-104,44,104,11,'#664887','#ffcd59',4)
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
  const lift=t=>arch(t)*(['swing','braid'].includes(action)?1:.72);
  const gesture=t=>aim||conjure ? pulse(t,.06,.52) : 0;
  const heroArt=actor(s,id,{...growth,...(action==='wings'?{wings:true}:{})},travel,lift,gesture);
  const pose=s.move(t=>at(x(t),y(t),1,(action==='slide'?18:5)*sin(tau*u(t))),
    s.move(t=>at(0,0,Math.min(1,arch(t)*4)),vehicle)+place(0,0,id==='unicorn' ? .51 : .535,heroArt));
  const feet=s.move(t=>at(x(t),baseline(t)+5,1-.75*arch(t)),oval(0,0,46,7,'#15134545'));
  const zoom=t=>1+(aim ? .14 : .078)*pulse(t,.01,.99);
  const world=s.move(t=>{
    const z=zoom(t), center=x(t)-cam(t)+52;
    return at(-cam(t)*z+center*(1-z),174*(1-z),z);
  },land+objects+feet+effect+pose+front);
  return s.compose(backdrop+world,'0 0 '+W+' '+H);
}
