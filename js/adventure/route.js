import { stage, at, group, turn, line, path, dot, oval, star, glint, repeat, tau, sin, jump, ease, span } from '../rewards/stage.js';
import { panel, bolt, gear, drone } from '../rewards/characters.js';
import { cloud, rainbow, flower, castle, flame, heart } from '../rewards/art.js';
import { planet, skyline } from '../rewards/scenery.js';
import { actor } from './cast.js';

// A route is planned once. Tappable hops and maths gates are separate segments.
// Only maths gates count towards the chosen round length.
export function plan(hero, count, levelIndex) {
  const segments = [];
  for(let i=0;i<count;i++) {
    const mini = levelIndex%2 ? i%3===0 : i===Math.floor(count/2);
    if(mini) {
      const match = (levelIndex + (levelIndex%2 ? Math.floor(i/3) : 0) + (hero.id==='robot'||hero.id==='penguin'?1:0))%2;
      if (match) segments.push('match');
      else segments.push('hop','hop','hop');
    }
    segments.push(hero.route[(i+Math.max(0,levelIndex))%hero.route.length]);
  }
  return segments;
}

const W=960, H=348, gap=302;
const worldX=i=>162+i*gap;
const camera=(i,n)=>Math.max(0,Math.min(worldX(i)-306,worldX(n)-762));
const floor=i=>[243,220,254,232,210,246][i%6];
export const destination=(i,n)=>({x:(worldX(i+1)-camera(i,n))/W,y:(floor(i+1)-52)/H});
const place=(x,y,k,shape,rotation=0)=>group(at(x,y,k,rotation),shape);
const palette={
  fox:['#4fc9da','#fff0ad','#258867','#a65a42','#66354a','#a7df44','#30c5bc','#187a98'],
  unicorn:['#9c91fb','#fcdeff','#ad7bdc','#b075d0','#74459f','#97f2ca','#a3e6ff','#679bde'],
  princess:['#fd98b1','#ffebac','#d87193','#e18685','#99477a','#ffce74','#a0e8f4','#7195d6'],
  robot:['#122064','#7b61d7','#3d4099','#4555a8','#192354','#66fbff','#854cef','#222565'],
  penguin:['#59bbee','#fbffff','#7fc3ed','#9febfc','#3383cd','#f7ffff','#40bdea','#1f5da5'],
};

function palm() {
  const fan=repeat(8,i=>group(turn(-100+i*29),path('M0 0 Q28 -68 104 -49 Q58 -37 40 -5 L32 -18Z',i%2?'#158469':'#30ad6d')));
  return path('M-16 0 Q12 -108 -23 -191 L-8 -190 Q23 -118 14 0Z','#844538')
    +repeat(6,i=>line('M-5 '+(-12-i*27)+'l12 -7','#e08a49',7))+place(-17,-178,1,fan)
    +dot(-21,-163,12,'#784433')+dot(1,-172,10,'#8e4835');
}
function panorama(s,id) {
  const [a,b,c]=palette[id];
  const ice=id==='penguin';
  let sky=panel(0,0,W,H,0,s.gradient([a,b,b]))+dot(795,84,66,'#fffacd55')+dot(795,84,50,'#fff8cb');
  if(id==='robot') return panel(0,0,W,H,0,s.gradient([a,b]))
    +repeat(61,i=>glint(i*173%960,i*101%216,.18+i%4*.19))
    +place(717,97,.75,planet(s),-19)+place(-20,290,.69,skyline(s))+place(340,67,.83,drone);
  sky+=place(457,58,.69,cloud)+place(70,88,1.14,cloud)+place(873,104,1,cloud)
    +repeat(8,i=>place(i*159-45,289,.64+((i*37)%5)*.11,
      path('M-231 0 L-42 -202 Q0 -249 39 -201 L173 0Z',s.gradient([ice?'#c5f7ff':c,b]))
      +(ice?path('M-101 -139 L-43 -202 Q0 -250 39 -201 L74 -148 L17 -165 L-11 -144 L-50 -168Z','#fff'):'')));
  if(id==='unicorn') sky+=place(556,255,1.26,rainbow)+place(819,200,.98,cloud);
  if(id==='princess') sky+=place(785,234,.82,castle)+place(70,247,.55,castle);
  sky+=path('M0 207 Q84 132 260 219 T534 219 T960 212 V348H0Z',c);
  if(id==='fox') sky+=place(47,272,1.2,palm(),-9)+place(910,261,1.12,palm(),7)
    +repeat(14,i=>place(i*76,273,.79+i%3*.13,oval(0,0,66,55,i%2?'#48be68':'#258a67')
      +line('M-33 -23 Q-21 -38 -3 -38','#77d777',9)));
  if(id==='princess'||id==='unicorn') sky+=repeat(29,i=>place(i*217%964,217+i*109%53,.48+i%4*.15,flower(i%2?'#fff':'#ffb7cc')));
  return sky;
}

function island(s,id,i) {
  const [, , ,rock,shade,grass]=palette[id];
  const tech=id==='robot', ice=id==='penguin';
  const base=panel(-82,0,164,151,19,s.gradient([rock,shade]),shade,4)
    +repeat(3,j=>panel(-66+j*49,28+11*((j+i)%3),27,96,10,'#ffffff25'))
    +panel(-93,-3,186,32,14,grass,shade,4)+line('M-73 4H73','#ffffffac',7);
  if(tech) return base+panel(-79,25,158,29,6,'#233564')+repeat(4,j=>line('M'+(-52+32*j)+' 33l-7 12','#4bf7fa',7));
  if(ice) return base+repeat(6,j=>place(-70+j*27,22,1,path('M-10 0 L0 33 L12 0Z','#ecffff')));
  return base+repeat(6,j=>place(j*28-69,24,1,oval(0,0,12,10+6*((i+j)%3),grass)))
    +place(-65,-10,.8,flower(i%2?'#ff8cb4':'#fff496'));
}

function crocodile(s) {
  return s.move(t=>at(0,4*sin(t*tau)),
    path('M-80 12 Q-69 -20 -33 -11 L-22 -26 L-10 -12 L-3 -25 L9 -10 Q62 -18 74 -11 L78 5 Q42 29 -80 12Z','#78c744','#196553',4)
    +dot(10,-16,13,'#c7ee53')+dot(12,-17,9,'white')+dot(14,-16,5,'#174340')+dot(65,-10,3,'#164341')
    +line('M11 1 Q50 8 77 0','#175444',4)+repeat(4,i=>place(23+i*13,3,1,path('M-4 0 L0 9 L4 0Z','#fff')))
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
export function routeScene(hero,segments,index,growth={}) {
  const s=stage(), id=hero.id, n=segments.length, action=segments[index];
  const left=worldX(index), right=worldX(index+1);
  const a=floor(index), b=floor(index+1);
  const u=t=>ease(t,.08,.91), arch=t=>jump(u(t));
  const cam=t=>camera(index,n)+(camera(index+1,n)-camera(index,n))*ease(t,.22,1);
  const x=t=>left+gap*u(t);
  const baseline=t=>a+(b-a)*u(t);
  const y=t=>{
    const f=u(t);
    switch(action) {
      case 'match': return baseline(t)-Math.abs(sin(f*4*Math.PI))*8;
      case 'swing': {
        const grab=span(f,.18,.82);
        const swing=baseline(t)-38+49*jump(grab);
        const airborne=f<.18?f/.18:(1-f)/.18;
        return airborne<1 ? baseline(t)-38*airborne-19*jump(airborne) : swing;
      }
      case 'stairs': return baseline(t)-55*arch(t)-Math.abs(sin(f*4*Math.PI))*24;
      case 'slide': return baseline(t)+39*arch(t);
      case 'jet': case 'lift': return baseline(t)-81*arch(t);
      case 'raft': return baseline(t)+(289-baseline(t))*arch(t)-12*Math.abs(sin(f*2*Math.PI));
      case 'gate': case 'trap': return baseline(t)-Math.abs(sin(f*4*Math.PI))*8;
      default: return baseline(t)-(action==='hop'?72:65)*arch(t);
    }
  };
  const backdrop=panorama(s,id);
  const water=panel(0,286,W,62,0,s.gradient(palette[id].slice(-2)))
    +s.move(t=>at(70*t,0),repeat(18,i=>line('M'+(i*131%1102-116)+' '+(296+i*43%49)+'h'+(18+i%4*11),'#ffffff80',4)));
  let land='',front='',objects='';
  for(let i=Math.max(0,index-2);i<=Math.min(n,index+4);i++){
    const px=worldX(i), py=floor(i), kind=segments[i];
    const active=i===index, progress=t=>active?u(t):i<index?1:0;
    land+=place(px,py,1,island(s,id,i));
    if(i===n) {
      land+=place(px,py,1,goal(s,t=>index===n-1?ease(t,.68,.99):0));
      continue;
    }
    const mid=px+gap/2, level=(py+floor(i+1))/2;
    if(id==='fox' && ['swing','hop','match','gate'].includes(kind)) front+=place(mid,315,.94,crocodile(s));
    if(kind==='match') {
      // Matched pairs unfold a bridge over the gap.
      objects+=repeat(8,j=>s.move(t=>at(px+72+j*22,py+(floor(i+1)-py)*(72+j*22)/gap,
        .62*ease(progress(t),j*.048,j*.048+.12)),plank));
      objects+=s.fade(t=>1-ease(progress(t),0,.46),place(mid,level-59,1.3,
        panel(-28,-20,56,40,9,'#ffb937','#993b54',4)+star(0,0,.91)));
    } else if(kind==='swing') {
      // The vine follows the paws, then rests at the far bank.
      const ax=mid+29, ay=-12;
      const rope=s.track(t=>{
        const f=active?span(u(t),.18,.82):progress(t);
        const hx=px+gap*(.18+.64*f)+29, hy=py+(floor(i+1)-py)*(.18+.64*f)-38+49*jump(f)-44;
        return {d:'M'+ax+' '+ay+' L'+hx+' '+hy};
      });
      objects+='<path '+rope+' stroke="#73552c" stroke-width="9" fill="none"/>'
        +place(ax,12,1,repeat(6,j=>place(j*24-60,-3,1,oval(0,0,23,46,j%2?'#279869':'#0f7554'),j*22-60)));
    } else if(kind==='stairs') {
      objects+=repeat(5,j=>place(px+55+j*48,py+(floor(i+1)-py)*(55+j*48)/gap-54*jump((55+j*48)/gap),
        1,panel(-26,0,52,220,6,palette[id][3],palette[id][4])+panel(-27,0,54,10,5,palette[id][5])));
    } else if(kind==='gate'||kind==='trap') {
      const rail=repeat(9,j=>place(px+54+j*24,py+(floor(i+1)-py)*(54+j*24)/gap,1,plank));
      const hazard=kind==='gate'?panel(-23,-124,46,124,11,palette[id][4],'#ffda7c',5)
        +repeat(3,j=>place(0,-23-j*38,.84,id==='robot'?bolt:id==='princess'?heart:star(0,0)))
        :repeat(4,j=>place(-42+j*28,0,1,path('M-13 0 L0 -42 L13 0Z','#ff8662','#b04746',4)));
      objects+=s.move(t=>at(mid,level,1,0,1-ease(progress(t),0,.29)),hazard)+rail;
    } else if(kind==='rainbow') objects+=place(mid,level+30,.54,rainbow);
    else if(kind==='slide') objects+=line('M'+px+' '+py+' q151 '+((floor(i+1)-py)/2+78)+' 302 '+(floor(i+1)-py),'#ecffff',17);
    else if(kind==='hop') objects+=place(mid,level-48,.62,glint(0,0,1.8,'#fff7a4'));
    else if(kind==='jet') objects+=place(mid,level+25,1.04,gear);
    else if(kind==='cloud') objects+=place(mid,level-52,1.15,cloud);
    if(i<n-1 && kind!=='hop') {
      objects+=s.move(t=>at(px+gap,floor(i+1)-54,1.1*(1-ease(progress(t),.68,.98))),star(0,0));
    }
  }

  let ride='';
  if(action==='carpet') ride=carpet;
  if(action==='slide') ride=sled;
  if(action==='raft') ride=plank+place(0,9,1,plank);
  if(action==='jet') ride=place(0,0,.62,flame);
  if(action==='lift') ride=panel(-57,-2,114,14,6,'#fff','#257bbc',3)+line('M-33 17H33','#5cfeff',4);
  const heroArt=actor(s,id,growth,t=>sin(u(t)*tau*3),t=>action==='swing'?arch(t):arch(t)*.74);
  const pose=s.move(t=>at(x(t),y(t),1,(action==='slide'?18:7)*sin(tau*u(t))),
    s.move(t=>at(0,0,Math.min(1,arch(t)*4)),ride)+place(0,0,.46,heroArt));
  const feet=s.move(t=>at(x(t),baseline(t)+5,1-.75*arch(t)),oval(0,0,46,7,'#15134545'));
  const world=s.move(t=>at(-cam(t),0),land+objects+feet+pose+front);
  return s.compose(backdrop+water+world,'0 0 '+W+' '+H);
}
