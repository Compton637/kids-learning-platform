import { stage, at, group, path, line, oval, dot, star, glint, repeat, turn, sin } from '../rewards/stage.js';
import { panel, bolt } from '../rewards/characters.js';
import { portrait } from '../adventure/cast.js';
import { PILOT_X, HEIGHT, RANGE, GROUND, stormY, petY, makeLeg, assisted } from './flight.js';

const dark='#34264d';
const place=(x,y,k,shape,angle=0)=>group(at(x,y,k,angle),shape);
const pair=fn=>[-1,1].map(side=>group(at(0,0,side,0,1),fn(side))).join('');
const tag=(name,art)=>'<g data-part="'+name+'">'+art+'</g>';
const cloud=(paint)=>path('M-97 0 Q-114 -30 -68 -31 Q-58 -63 -24 -54 C-4 -113 78 -83 73 -33 Q116 -37 113 -3 Q105 9 87 9 H-78 Q-91 8 -97 0Z',paint);
const stripe=(x,y,w,paint)=>line('M'+x+' '+y+'h'+w,paint,5);

// Feet are at (0,0), so the same animal can stand on a ledge or settle into
// a passenger seat. Silhouettes, tails and scarves distinguish the friends.
export function critter(s,kind) {
  const rim=['#673954','#693237','#302950'][kind];
  const fur=s.gradient([['#fffefa','#f9d1c3'],['#ffd681','#d97b32'],['#cabdff','#7167cb']][kind]);
  const chest=['#fffdf4','#fff0bc','#fff5dc'][kind];
  const scarf=['#f44979','#13b6a2','#ff9b32'][kind];
  const tail=kind===2
    ? line('M-16 -14 Q-36 -14 -34 -35 Q-35 -49 -44 -43',rim,14)
      +line('M-16 -14 Q-36 -14 -34 -35 Q-35 -49 -44 -43','#9680ed',9)
      +line('M-35 -39 Q-38 -47 -44 -43',chest,9)
    : dot(-23,-19,10,rim)+dot(-23,-19,7,kind===1?'#e49545':'#fff');
  const body=oval(-5,-24,20,22,fur,rim,3)+oval(1,-20,13,16,chest)
    +pair(side=>oval(11*side-2,-5,10,6,fur,rim,2.4));
  const bow=path('M-14 -39 Q-27 -45 -40 -31 L-31 -32 L-35 -23 Q-21 -23 -12 -36Z',scarf,rim,2.4)
    +line('M-19 -37 Q-8 -30 11 -36',rim,10)+line('M-19 -37 Q-8 -30 11 -36',scarf,7);
  const ears=[
    group(turn(-13,-12,-67),oval(-12,-79,9,23,fur,rim,2.8)+oval(-12,-79,4,16,'#fb97a9'))
      +group(turn(14,10,-67),oval(10,-79,9,23,fur,rim,2.8)+oval(10,-79,4,16,'#fb97a9')),
    pair(()=>dot(18,-69,12,rim)+dot(18,-69,9,'#e7954b')+dot(18,-69,5,'#aa5541')),
    pair(()=>path('M6 -71 L23 -86 Q27 -89 25 -57Z',fur,rim,2.6)
      +path('M12 -70 L21 -79 L22 -65Z','#ff98b3')),
  ][kind];
  const head=ears+oval(0,-55,26,22,fur,rim,3)
    +(kind===2 ? path('M-10 -75 L-5 -66 L-2 -76 L3 -66 L8 -75Z','#6652af') : '')
    +oval(6,-47,13,10,chest)
    +[-5,15].map(x=>oval(x,-55,3.8,5.3,'#2d2040')+dot(x-1,-57,1.65,'#fff')).join('')
    +oval(-14,-47,5,3,'#fc8da3')+oval(21,-47,3.3,2.5,'#fc8da3')
    +path('M2 -50 Q6 -53 10 -50 Q9 -46 6 -46 Q3 -46 2 -50Z',kind===0?'#d94469':rim)
    +line('M1 -45 Q3 -42 6 -46 Q9 -42 11 -45',rim,1.9)
    +(kind===2 ? line('M-19 -49l-12 -3 M-19 -45l-12 3 M20 -47l10 -3 M20 -44l11 3',rim,1.8) : '');
  const paws=group(turn(34,12,-27),oval(12,-27,6,10,fur,rim,2.3))
    +group(turn(-32,-13,-26),oval(-13,-26,6,10,fur,rim,2.3));
  return tail+body+bow+place(1,0,1,head)+paws;
}

export function critterPortrait(kind) {
  const s=stage();
  return s.compose(critter(s,kind),'-65 -114 124 120').still(0);
}

function island(s,id) {
  const ice=id==='arctic', rose=id==='canyon';
  const base=s.gradient(ice?['#c2fffb','#367fe1','#37569c']:['#efa85e','#ac5e50','#6e414b']);
  const grass=ice?'#f1ffff':rose?'#ffe77b':'#9ee655';
  return path('M-49 3 L-38 23 L-26 26 L-15 44 L-1 35 L14 41 L35 21 L48 4Z',base,'#5b457a',2)
    +path('M-35 12l18 25 6 -19L6 10l5 23 19 -21Z','#52297638')
    +line('M-32 6 Q-55 -1 -48 -15 M-36 4 Q-27 -15 -35 -21 M32 7 Q39 -13 45 -14','#308867',5)
    +path('M-50 -4 Q-22 -13 0 -7 Q39 -13 52 -3 Q59 5 41 11 Q30 17 20 9 Q6 27 -6 11 Q-27 21 -34 9 Q-57 14 -50 -4Z',
      ice?'#83e3f7':'#4eaf58','#286d6c',2.4)
    +oval(0,0,51,9,grass)+oval(0,-1,22,4,'#4235674a')
    +dot(37,-9,5,'#fff')+dot(37,-9,2.6,'#ffb429')+dot(-43,-14,4,'#ff789a');
}

const seatX=[-30,-72];
const seatY=8;
function aircraft(s,riders='') {
  const yellow=s.gradient(['#fff9a8','#ffca32','#ff8123']);
  const red=s.gradient(['#ff9569','#f84c50','#ca2650']);
  const glass=s.gradient(['#fdffff','#74d8fa','#4087cc']);
  const pilot=place(15,-25,.77,
    pair(()=>path('M9 -14 L27 -31 Q34 -31 29 0Z','#f99439',dark,3))
    +oval(0,0,31,26,'#ff9943',dark,3)
    +pair(()=>oval(10,7,17,13,'#fff2cb'))
    +path('M-5 5 Q0 2 5 5 L0 11Z',dark)
    +line('M-29 -6H30','#763744',7)
    +pair(()=>dot(14,-6,13,'#ffce67')+oval(14,-6,10,10,glass,dark,3)+dot(12,-5,4,dark)+dot(16,-11,3,'white'))
    +line('M-2 14 Q3 17 7 12',dark,2));
  const chairs=seatX.map(x=>place(x,0,1,
    path('M-19 -2 L-21 -20 Q-17 -29 -9 -20 L-7 -12 H13 Q20 -11 18 2Z','#774455',dark,3)
    +path('M-17 -17 Q-13 -21 -12 -17 L-10 -6 H15 V1 H-13Z','#f8a363')
    +line('M-12 -8 L-3 -1 L8 -8','#fff0be',2.6))).join('');
  return path('M-105 4 L-125 -29 Q-122 -39 -109 -34 L-84 3Z',red,dark,3)
    +path('M-117 -21 L-104 -22 L-97 -13 L-113 -13Z',yellow)
    +oval(-109,4,23,5,yellow,dark,2.5)
    +path('M28 -9 Q33 -39 46 -35 Q54 -32 54 -9Z',glass,dark,2.7)
    +chairs+riders+pilot
    +line('M12 12L27 29 M37 14L27 29',dark,4)+dot(27,30,10,dark)+dot(27,30,4,'#afb8df')
    +line('M-85 4L-88 18',dark,4)+dot(-88,19,5,dark)
    +path('M-113 0 L-90 -4 H-12 Q-3 -14 10 -11 L36 -13 Q64 -20 65 6 Q62 22 32 23 Q-12 30 -69 12 L-112 7Z',yellow,dark,3.2)
    +path('M-95 2 Q-25 9 10 5 L56 0 L55 8 Q3 21 -50 11Z',red)
    +seatX.map(x=>oval(x,-3,19,2.8,'#ffe690',dark,1.7)).join('')
    +panel(49,-15,14,32,6,red,dark,2.5)
    +path('M17 7 L-15 32 Q-39 41 -42 26 L-23 8Z',red,dark,3)
    +line('M-32 25L-14 23','#fff3bd',4)+star(32,-1,.49)
    +oval(70,0,6,37,'#ffffff6b','white',1.3)
    +tag('prop',oval(70,0,3.5,35,'#623955'))
    +dot(69,0,8,'#ffd64b')+dot(71,-2,3,'#fff');
}

function storm(s) {
  return place(0,15,.64,cloud(s.gradient(['#9b8dbc','#4c4875'])))
    +path('M-62 7 Q-75 -25 -42 -26 Q-37 -56 -5 -43 Q25 -72 48 -22 Q78 -17 67 11 Q63 32 30 25 Q11 43 -10 31 Q-48 38 -62 7Z',
      s.gradient(['#8174a8','#554777','#322851']),'#fbb2cb',3)
    +pair(()=>dot(22,-6,5,'#ffdfa1')+line('M12 -12l20 -8','#281945',6))
    +place(0,25,1.1,bolt)+line('M-52 -7 Q-55 -13 -43 -16','#c7b9ec',4);
}

const environments={
  meadow:['#48b9ef','#a1eaff','#fff4ba','#77bed1','#549dc3','#35ae91','#207f78','#61d8bc'],
  canyon:['#8363d9','#ff9e97','#ffdb95','#d88299','#b05978','#cd6158','#834369','#ffae76'],
  arctic:['#122f6e','#4664b4','#80e6dc','#5784c9','#345baa','#417cc4','#344d91','#b6fcff'],
};

function scenery(s,id) {
  const ice=id==='arctic', rose=id==='canyon';
  const [a,b,c,peak,shadow,hill,edge,water]=environments[id];
  const haze=s.gradient(['#fff','#ffffff60']);
  const sky=panel(0,0,1360,HEIGHT,0,s.gradient([a,b,c,c]))
    +dot(723,123,128,'#fff9ce20')+dot(723,123,92,'#fffae43a')+dot(723,123,68,'#fff8cd')
    +(ice?repeat(3,i=>place(i*174,18,1,path('M-200 62 Q0 -30 194 83 T623 38 L611 170 Q413 214 183 136 T-200 160Z',s.gradient(['#8bffef73','#83ebff00']))))
      +repeat(75,i=>glint(i*173%1360,11+i*71%294,.15+i%4*.11)):'');
  const clouds=repeat(15,i=>place(i*158-50,74+(i%5)*97%213,.45+(i%5)*.24,cloud(haze)));
  const mountain=s.gradient([peak,c]);
  const ridges=repeat(18,i=>place(i*141-100,452,.68+(i*29%7)*.078,
    path('M-272 27 L-24 -244 Q1 -270 23 -243 L259 24Z',mountain)
    +path('M0 -253 L24 -244 L246 11 L51 20 L15 -106 L46 -101 L-8 -174 L12 -174Z',shadow+'87')
    +path('M-86 -177 L-19 -249 Q0 -271 23 -243 L86 -173 L35 -190 L39 -168 L-10 -201 L-26 -179 L-35 -195Z',ice?'#e1fdff':'#fff6e3bc')));
  const tree=path('M-17 0 L-9 -16 H-14 L-6 -29 H-10 L0 -53 L10 -29 H6 L14 -16 H9 L17 0Z',edge);
  const hills=repeat(11,i=>place(240*i,475,1,oval(0,0,233,62+i%3*29,hill)
    +repeat(8,j=>place(j*28-125,-50-(i%3)*26+Math.abs(j-4)*5,.5+j%4*.18,tree))))
    +panel(0,444,2700,82,0,s.gradient([water,shadow]))
    +repeat(54,i=>stripe(Math.floor(i/18)*720+(i%18)*311%720,452+(i%18)*63%66,8+i%6*12,'#ffffff7d'));
  const foreground=repeat(16,i=>place(i*234,535,.7+i%4*.21,
    oval(0,0,185,52,edge)+oval(0,-12,134,48,ice?'#c3eeff':rose?'#f7936c':'#76cd70')
    +repeat(5,j=>place(-95+j*31,-35-j%2*13,.68,tree))));
  return sky+tag('clouds',clouds)+tag('ridges',ridges)+tag('hills',hills)+tag('trees',foreground);
}

function tunnel(s,run) {
  if(!run.walls.length) return '';
  const ice=run.course.id==='arctic';
  return ['top','bottom'].map((side,i)=>{
    const points=run.walls.map(w=>[w.x,w[side]]);
    const edge='M'+points.map(p=>p.join(' ')).join(' L');
    const fill=s.gradient(ice?['#20386f','#4975c7','#94f9fa']:['#432b63','#995287','#f9a166']);
    const wall=path(edge+' V'+(i?580:-60)+' H420Z',fill)
      +points.map(([x,y],j)=>j%3?'':path('M'+x+' '+y+'l-26 '+(i?68:-68)+' 39 '+(i?25:-25)+'Z','#3d195436')).join('')
      +line(edge,ice?'#224176':'#713351',13)+line(edge,ice?'#c0ffff':'#ffd691',6)
      +points.map(([x,y],j)=>j%9?'':place(x,y+(i?25:-25),.8+i*.4,
        path('M0 -14 L9 1 L0 16 L-8 0Z',ice?'#8bf7ff':'#ffc5f4')+glint(1,1,.49))).join('');
    return wall;
  }).join('');
}

function runway() {
  const post=panel(-5,-132,10,132,5,'#fff',dark)+dot(0,-133,8,'#ffb829')
    +path('M3 -132 L93 -117 L93 -100 L3 -91Z','#ff5262',dark,2)
    +path('M22 -127 L36 -125 V-94 L22 -93Z M59 -122 L72 -120 V-98 L59 -96Z','#fff');
  return place(RANGE+65,GROUND+38,1,place(360,0,1,post)
    +panel(0,0,965,76,15,'#504067','#35254c',5)
    +panel(0,0,965,12,6,'#ffeaa3')
    +repeat(17,i=>stripe(i*61+8,30,31,'#fff9cd'))
    +place(475,0,1,panel(-51,-99,107,99,13,'#fff0c4',dark)+panel(-41,-81,89,80,2,'#763e63')
      +path('M-66 -98 L0 -143 L70 -98Z','#ea4852',dark)+star(0,-111,.92)));
}

export function scene(run) {
  const s=stage();
  const guide=repeat(Math.floor((RANGE-350)/38),i=>{
    const x=171+i*38;
    return oval(x,run.guideY(x),6,6,'#ffe273','#754920',1.8);
  });
  const riders=run.pets.map((pet,i)=>tag('rider'+i,critter(s,pet.kind))).join('');
  const world=tunnel(s,run)+runway()+tag('guide',guide)
    +run.pets.map((pet,i)=>tag('island'+i,island(s,run.course.id))+tag('pet'+i,critter(s,pet.kind))).join('')
    +run.storms.map((_,i)=>tag('storm'+i,storm(s))).join('');
  return s.compose(scenery(s,run.course.id)+tag('world',world)
    +tag('plane',aircraft(s,riders)),'0 0 1000 '+HEIGHT).still(0);
}

// The cabin is the moving reference frame. During a jump the pilot may
// change height. Keeping the arc relative to the seat guarantees a landing.
export function passengerPose(run,pick,quiet=false) {
  const age=run.time-pick.time;
  const p=quiet ? 1 : Math.min(1,age/.78);
  const x=pick.dx+(seatX[pick.seat]-pick.dx)*p;
  const lift=Math.min(80,Math.max(28,run.y-59));
  const hop=4*p*(1-p);
  const bob=quiet || p<1 ? 0 : 1.65*sin(age*5+pick.seat);
  const y=(pick.dy+35)*(1-p)+seatY*p-lift*hop+bob;
  return {x,y,size:.86-.24*p,angle:hop*10*sin(2*Math.PI*p)+bob};
}

// A single retained SVG. Reposition layers and actors without rebuilding paths.
export function mount(view,run,quiet) {
  view.innerHTML=scene(run);
  const svg=view.querySelector('svg');
  const nodes=Object.fromEntries([...svg.querySelectorAll('[data-part]')].map(el=>[el.dataset.part,el]));
  const set=(name,transform)=>nodes[name].setAttribute('transform',transform);
  function resize() {
    if(!view.clientHeight || !view.clientWidth) return;
    const ratio=view.clientWidth/Math.max(1,view.clientHeight);
    svg.setAttribute('viewBox','0 0 '+Math.round(HEIGHT*ratio)+' '+HEIGHT);
  }
  resize();
  const observer=new ResizeObserver(resize);
  observer.observe(view);
  function draw() {
    const d=run.d;
    set('world',at(PILOT_X-d,0));
    nodes.guide.setAttribute('opacity',assisted(run) ? '.88' : '0');
    if(!quiet) {
      set('clouds',at(-(d*.11%790),0));
      set('ridges',at(-(d*.2%987),0));
      set('hills',at(-(d*.38%720),0));
      set('trees',at(-(d*.72%936),0));
      set('prop',at(0,0,1,0,.18+.82*Math.abs(sin(run.time*39))));
    }
    run.pets.forEach((pet,i)=>{
      const pick=run.saved[i];
      const y=petY(pet,run.time);
      set('island'+i,at(pet.x,y+37));
      nodes['pet'+i].setAttribute('visibility',pick?'hidden':'visible');
      nodes['rider'+i].setAttribute('visibility',pick?'visible':'hidden');
      if(!pick) {
        const jump=quiet ? 0 : Math.max(0,sin(run.time*4+i))**3;
        set('pet'+i,at(pet.x,y+35-13*jump,.86,-5*jump,.86+.06*jump));
      } else {
        const pose=passengerPose(run,pick,quiet);
        set('rider'+i,at(pose.x,pose.y,pose.size,pose.angle));
      }
    });
    run.storms.forEach((storm,i)=>set('storm'+i,at(storm.x,stormY(storm,run.time))));
    set('plane',at(PILOT_X,run.y,1,run.tilt));
  }
  draw();
  return {draw,dispose:()=>observer.disconnect()};
}

export function cover(game) {
  if(game.id==='pairs') return '<div class="memory-cover">'+['fox','penguin','fox'].map((id,i)=>
    '<span>'+(i===1?'?':portrait(id))+'</span>').join('')+'</div>';
  const s=stage();
  const run=makeLeg(game,0);
  run.walls=run.walls.filter(point=>point.x<1230); // Keep the poster small.
  const stageArt=scenery(s,game.id)+place(32,14,.62,tunnel(s,run))
    +place(267,235,1.78,aircraft(s),-10)
    +place(504,224,1.34,island(s,game.id))+place(504,221,1.32,critter(s,game.guest),-4)
    +(game.gap?'':place(622,321,1.04,storm(s)));
  return s.compose(stageArt,'0 0 740 420').still(0);
}

export function icons(key) {
  const s=stage();
  const shapes={
    star:()=>s.compose(star(0,0,1.1),'-22 -22 44 44'),
    plane:()=>s.compose(aircraft(s),'-136 -58 217 104'),
    pet:()=>s.compose(critter(s,1),'-50 -92 98 97'),
    fuel:()=>s.compose(panel(-16,-19,23,37,4,'#22897b',dark)
      +panel(-12,-15,15,12,2,'#b4ffff')+line('M7 1 Q13 -3 13 6 T20 7 V-9 L14 -14',dark,4)
      +stripe(-19,18,28,dark),'-24 -24 49 48'),
  };
  return shapes[key]().still(0);
}
