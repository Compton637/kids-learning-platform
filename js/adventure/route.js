import { stage, at, group, line, path, dot, oval, glint, repeat, tau, sin, jump, ease, span } from '../rewards/stage.js';
import { sprite } from './paint.js';
import { vista } from './vistas.js';
import { machine, boosters, scatter, pulse } from './engineering.js';
import { companionRide, braid, magicSteps, magicTrail } from './fables.js';
import { actor } from './cast.js';

// One crossing per answer. The optional flight does not consume a step.
// Keep a level's first obstacle recognisable. On repeat visits, deal the
// rest of each set without replacement, avoiding duplicates at the seam.
export function plan(hero,count,levelIndex,visit=0) {
  const offset=Math.max(0,levelIndex)%hero.route.length;
  const route=hero.route.slice(offset).concat(hero.route.slice(0,offset));
  const result=[];
  let seed=(visit+1)*173+levelIndex*31;
  while(result.length<count) {
    const bag=route.slice();
    while(bag.length && result.length<count) {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      let slot=!result.length || (!visit && result.length<route.length) ? 0 : seed%bag.length;
      if(bag[slot]===result.at(-1)) slot=(slot+1)%bag.length;
      result.push(bag.splice(slot,1)[0]);
    }
  }
  return result;
}

const W=960, H=348, gap=302;
const worldX=i=>162+i*gap;
const camera=(i,n)=>Math.max(0,Math.min(worldX(i)-306,worldX(n)-762));
const elevation=[249,224,266,239,211,256,223,260,237,214,258];
const place=(x,y,k,shape,rotation=0)=>group(at(x,y,k,rotation),shape);
function island(id,i) {
  const deck={fox:45,princess:34,penguin:27,unicorn:36,robot:12};
  const width=[210,183,204,174][i%4];
  return sprite(id,-width/2,-deck[id]*width/500,width);
}

function crocodile(s,p) {
  return s.move(t=>at(0,4*sin(t*tau)-24*pulse(p(t),.27,.77),1,-7*pulse(p(t),.3,.57)),
    sprite('croc',-110,-33,225));
}

const plank=sprite('bridge',-75,-6,150);
const carpet=sprite('carpet',-94,-22,188);
const sled=path('M-58 -3 H43 Q64 -5 72 -17 Q71 10 54 11 H-57Z','#953e34','#ffcd80',2)
  +line('M-57 14 H56','#d2f6ff',3);
function goal(s,finish) {
  const fan=repeat(25,i=>s.move(t=>{
    const f=finish(t), r=(62+i%6*16)*f;
    return at(36+r*sin(i*2.4),-30-r*Math.abs(sin(i*1.7))*1.6,f*(1.12-.65*f),i*30+t*80);
  },glint(0,0,.92,i%2?'#fff5b4':'#fff')));
  return fan+sprite('chest',-9,-72,110)
    +s.move(t=>at(46,-72-79*finish(t),.72+finish(t)*.67,18*finish(t)),
      dot(0,0,36,'#ffec835c')+sprite('goldStar',-32,-30,64)+glint(-15,-13,.55));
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
  const phase=hero.route.indexOf(segments[0]);
  const floor=i=>elevation[(i+phase)%elevation.length];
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
    land+=place(px,py,1,island(id,i));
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
        +'<path '+rope+' stroke="#a8bf6c" stroke-width="3" stroke-dasharray="6 4" fill="none"/>';
    } else if(kind==='crystal'||kind==='bloom') objects+=place(px,py,1,magicSteps(stage,kind,p,dy));
    else if(kind==='stairs') {
      objects+=repeat(4,j=>place(px+60+j*60,py+dy*(60+j*60)/gap-43*jump((j+1)/5),1,
        sprite('fox',-35,-7,70)));
    } else if(kind==='gate'||kind==='trap') {
      const rail=place(mid,level,.82,plank,slope);
      const hazard=kind==='gate'?sprite('sapphire',-46,-67,92)
        :repeat(4,j=>place(-42+j*28,0,1,sprite('crystal',-22,-34,44)));
      objects+=stage.move(t=>at(mid,level,1,0,1-ease(p(t),.1,.42)),hazard)+rail;
      if(active) objects+=scatter(s,t=>span(t,.22,.55),mid,level-28,67,'#ffec75',false,10);
    } else if(kind==='rainbow') land+=repeat(6,j=>line('M'+px+' '+(py+j*4)+' q151 '+(dy/2-132)+' 302 '+dy,
      ['#f68e9eb3','#fbad80b3','#ffeea5bf','#91efaeb3','#79d9ffbd','#deacffbd'][j],5));
    else if(kind==='slide') {
      const track='M'+px+' '+py+' q151 '+(dy/2+78)+' 302 '+dy;
      objects+=line(track,'#5ac9f5',23)+line(track,'#efffff',14)+line(track,'#9beafb',4);
    } else if(kind==='cloud') objects+=place(mid,level-49,.74,sprite('unicorn',-94,-14,188));
    if(i<n-1 && i>=index) {
      objects+=stage.move(t=>at(px+gap,floor(i+1)-54,1.1*(1-ease(active?u(t):0,.68,.94)),p(t)*90),
        dot(0,0,30,'#fff6b23d')+sprite('goldStar',-22,-21,44)+glint(-11,-9,.45));
    }
  }
  let vehicle='';
  if(action==='carpet') vehicle=carpet;
  if(action==='slide') vehicle=sled;
  if(action==='raft') vehicle=plank;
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
  const heroArt=actor(s,id,{...growth,wings:growth.wings||action==='wings'},u,action);
  const pose=s.move(t=>at(x(t),y(t),1,lean(t)),
    s.move(t=>at(0,0,Math.min(1,arch(t)*4)),vehicle)+'<g class="traveller">'+heroArt+'</g>');
  const feet=s.move(t=>at(x(t),baseline(t)+5,1-.75*arch(t)),oval(0,0,46,7,'#15134545'));
  const zoom=t=>1+(aim ? .24 : .156)*pulse(t,.01,.99);
  const world=s.move(t=>{
    const z=zoom(t), center=x(t)-cam(t)+52;
    return at(-cam(t)*z+center*(1-z),174*(1-z),z);
  },land+objects+feet+effect+pose+front);
  // Fast foreground silhouettes enter from below, with the camera moving
  // past them faster than the platforms. They stay below the travelling character.
  const border=s.move(t=>at(-cam(t)*1.54,0),repeat(6,j=>{
    const i=Math.floor(camera(index,n)*1.54/395)-1+j;
    return place(395*i+95,331+12*sin(i*35),1,
      sprite(id==='robot'?'meteor':id==='princess'?'lotus':id==='fox'?'fox':'crystal',-86,0,172),11*sin(i));
  }));
  return s.compose(backdrop+world+s.fade(()=>.84,border),'0 0 '+W+' '+H);
}
