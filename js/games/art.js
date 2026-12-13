import { stage, at, group, path, line, oval, dot, star, glint, repeat, turn, sin } from '../rewards/stage.js';
import { panel, bolt } from '../rewards/characters.js';
import { portrait } from '../adventure/cast.js';
import { PILOT_X, HEIGHT, RANGE, GROUND, stormY, petY, makeLeg, flights } from './flight.js';

const dark='#34264d';
const place=(x,y,k,shape,angle=0)=>group(at(x,y,k,angle),shape);
const pair=fn=>[-1,1].map(side=>group(at(0,0,side,0,1),fn(side))).join('');
const tag=(name,art)=>'<g data-part="'+name+'">'+art+'</g>';
const cloud=(paint)=>path('M-97 0 Q-114 -30 -68 -31 Q-58 -63 -24 -54 C-4 -113 78 -83 73 -33 Q116 -37 113 -3 Q105 9 87 9 H-78 Q-91 8 -97 0Z',paint);
const stripe=(x,y,w,paint)=>line('M'+x+' '+y+'h'+w,paint,5);

function aircraft(s) {
  const yellow=s.gradient(['#fff9a8','#ffca32','#ff8123']);
  const red=s.gradient(['#ff9569','#f84c50','#ca2650']);
  const glass=s.gradient(['#fdffff','#74d8fa','#4087cc']);
  const pilot=place(-3,-25,.71,
    pair(()=>path('M9 -14 L27 -31 Q34 -31 29 0Z','#f99439',dark,3))
    +oval(0,0,31,26,'#ff9943',dark,3)
    +pair(()=>oval(10,7,17,13,'#fff2cb'))
    +path('M-5 5 Q0 2 5 5 L0 11Z',dark)
    +line('M-29 -6H30','#763744',7)
    +pair(()=>dot(14,-6,13,'#ffce67')+oval(14,-6,10,10,glass,dark,3)+dot(12,-5,4,dark)+dot(16,-11,3,'white'))
    +line('M-2 14 Q3 17 7 12',dark,2));
  return line('M-14 -15 Q-26 -21 -33 -14 T-56 -17','#eb3854',7)
    +path('M-59 0 L-70 -25 Q-69 -33 -56 -28 L-32 -4Z',red,dark,3)
    +path('M-60 -3 L-62 -15 L-51 -15 L-39 -2Z',yellow)
    +oval(-53,2,20,5,yellow,dark,2.4)
    +path('M19 -10 L-3 -32 L13 -29 L38 -9Z',yellow,dark,3)
    +pilot+path('M16 -14 Q14 -39 24 -34 Q37 -27 36 -7Z',glass,dark,2.7)
    +line('M9 10L21 30 M26 13L21 30',dark,4)+dot(21,29,9,dark)+dot(21,29,4,'#adb9d6')
    +path('M-61 -3 Q-24 -8 -17 -12 Q-8 -4 13 -12 Q29 -19 44 -12 Q53 0 42 17 Q10 29 -21 14 L-60 6Z',yellow,dark,3.2)
    +path('M-56 2 Q-25 2 7 9 L40 2 L40 10 Q12 21 -10 14Z',red)
    +panel(33,-14,14,32,6,red,dark,2.5)
    +path('M22 6 L-8 30 Q-27 37 -31 26 L-15 7Z',red,dark,3)
    +line('M-23 23L-6 22','#fff3bd',4)+star(15,-2,.45)
    +oval(54,0,6,37,'#ffffff6b','white',1.3)
    +tag('prop',oval(54,0,3.5,35,'#623955'))
    +dot(53,0,8,'#ffd64b')+dot(55,-2,3,'#fff');
}

function animal(kind) {
  const fur=['#fff5ef','#f9af59','#b6c1fc'][kind];
  const ears=[
    oval(11,-18,8,18,fur,dark,2.5)+oval(11,-18,3.6,12,'#ff9bba'),
    dot(17,-14,10,fur)+dot(17,-14,6,'#a85e49'),
    path('M7 -14 L21 -27 L24 -4Z',fur,dark,2.5)+path('M14 -14 L20 -21 L21 -11Z','#f979af')
  ][kind];
  return pair(()=>ears)+oval(0,0,24,20,fur,dark,2.6)
    +pair(()=>dot(9,-1,3.6,dark)+dot(8,-2,1.3,'white')+oval(14,6,5,3,'#ff96a8'))
    +oval(0,7,8,6,'#fff9ee')+path('M-4 4 H4 L0 8Z',dark)
    +line('M-5 9 Q-2 12 0 9 Q3 12 5 9',dark,1.6)
    +pair(()=>oval(13,17,6,5,fur,dark,2));
}

const passenger=k=>dot(0,0,48,'#fff9a94f')+oval(0,0,38,38,'#fffbe6ef','#ffb722',5)
  +oval(0,0,43,43,'none','#fff',2)+place(0,3,1,animal(k))
  +glint(33,-26,.99,'#fff')+glint(-36,21,.62,'#fff');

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
  const clouds=repeat(15,i=>place(i*158-50,74+i*97%213,.45+(i%5)*.24,cloud(haze)));
  const mountain=s.gradient([peak,c]);
  const ridges=repeat(15,i=>place(i*141-100,452,.68+(i*29%7)*.078,
    path('M-272 27 L-24 -244 Q1 -270 23 -243 L259 24Z',mountain)
    +path('M0 -253 L24 -244 L246 11 L51 20 L15 -106 L46 -101 L-8 -174 L12 -174Z',shadow+'87')
    +path('M-86 -177 L-19 -249 Q0 -271 23 -243 L86 -173 L35 -190 L39 -168 L-10 -201 L-26 -179 L-35 -195Z',ice?'#e1fdff':'#fff6e3bc')));
  const tree=path('M-17 0 L-9 -16 H-14 L-6 -29 H-10 L0 -53 L10 -29 H6 L14 -16 H9 L17 0Z',edge);
  const hills=repeat(11,i=>place(240*i,475,1,oval(0,0,233,62+i%3*29,hill)
    +repeat(8,j=>place(j*28-125,-50-(i%3)*26+Math.abs(j-4)*5,.5+j%4*.18,tree))))
    +panel(0,444,2700,82,0,s.gradient([water,shadow]))
    +repeat(48,i=>stripe(i*311%2600,452+i*63%66,8+i%6*12,'#ffffff7d'));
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
  const guide=repeat(51,i=>{
    const x=171+i*38;
    return oval(x,run.guideY(x),6,6,'#ffe273','#754920',1.8);
  });
  const world=tunnel(s,run)+runway()+tag('guide',guide)
    +run.pets.map((pet,i)=>tag('pet'+i,passenger(pet.kind))).join('')
    +run.storms.map((_,i)=>tag('storm'+i,storm(s))).join('');
  return s.compose(scenery(s,run.course.id)+tag('world',world)
    +tag('plane',aircraft(s)),'0 0 1000 '+HEIGHT).still(0);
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
    nodes.guide.setAttribute('opacity',run.slow || run.hits>=2 ? '.88' : '0');
    if(!quiet) {
      set('clouds',at(-d*.11,0));
      set('ridges',at(-d*.2,0));
      set('hills',at(-d*.38,0));
      set('trees',at(-d*.72,0));
      set('prop',at(0,0,1,0,.18+.82*Math.abs(sin(run.time*39))));
    }
    run.pets.forEach((pet,i)=>{
      const sprite=nodes['pet'+i];
      if(run.saved[i] && !sprite.hasAttribute('opacity')) {
        sprite.setAttribute('opacity','0');
        if(!quiet) sprite.animate([{opacity:1},{opacity:0}],{duration:380});
      }
      if(!run.saved[i]) set('pet'+i,at(pet.x,petY(pet,run.time)));
    });
    run.storms.forEach((storm,i)=>set('storm'+i,at(storm.x,stormY(storm,run.time))));
    set('plane',at(PILOT_X,run.y,1,run.tilt));
  }
  draw();
  return {draw,dispose:()=>observer.disconnect()};
}

export function cover(game) {
  if(!flights.includes(game)) return '<div class="memory-cover">'+['fox','penguin','fox'].map((id,i)=>
    '<span>'+(i===1?'?':portrait(id))+'</span>').join('')+'</div>';
  const s=stage();
  const run=makeLeg(game,0);
  const stageArt=scenery(s,game.id)+place(32,14,.62,tunnel(s,run))
    +place(213,228,2.12,aircraft(s),-11)+place(479,183,1.47,passenger(flights.indexOf(game)))
    +(game.gap?'':place(622,321,1.04,storm(s)));
  return s.compose(stageArt,'0 0 740 420').still(0);
}

export function icons(key) {
  const s=stage();
  const shapes={
    plane:()=>s.compose(aircraft(s),'-79 -55 150 102'),
    pet:()=>s.compose(animal(1),'-31 -31 62 60'),
    fuel:()=>s.compose(panel(-16,-19,23,37,4,'#22897b',dark)
      +panel(-12,-15,15,12,2,'#b4ffff')+line('M7 1 Q13 -3 13 6 T20 7 V-9 L14 -14',dark,4)
      +stripe(-19,18,28,dark),'-24 -24 49 48'),
  };
  return shapes[key]().still(0);
}
