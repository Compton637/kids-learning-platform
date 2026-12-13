// Three planes of depth share the route camera, including across question boundaries.
import { at, group, line, path, oval, dot, glint, repeat, turn, sin, tau } from '../rewards/stage.js';
import { panel } from '../rewards/characters.js';

const place=(x,y,k,shape,angle=0)=>group(at(x,y,k,angle),shape);
const skies={
  robot:['#070f3e','#27358d','#9454cd','#ff789a'],
  princess:['#7259bd','#ef8cb3','#ffd6a2','#fff1b7'],
  unicorn:['#4554bc','#a884e6','#ffc6d4','#fff4ba'],
  penguin:['#102965','#126399','#51cec8','#ffedbe'],
  fox:['#078795','#58d6c3','#ffe8a3','#ffc771'],
};
const water={
  robot:['#357cce','#163c87','#0d163d'],princess:['#f9b898','#ae76ac','#5d4ba1'],
  unicorn:['#fff1c5','#f5b5e9','#ac7ddb'],penguin:['#62f2ff','#1577ac','#183779'],
  fox:['#7aefbe','#149b9c','#114975'],
};

function mistBank(s,light,shade) {
  const shape='M-161 7 Q-124 -6 -90 -6 Q-78 -29 -47 -23 C-31 -77 38 -55 42 -26 Q80 -31 86 -11 Q98 -16 115 -3 L154 2 Q40 17 -161 7';
  return path(shape,s.gradient([light,shade]))
    +path('M-100 -2 Q-73 -26 -44 -14 Q-27 -57 0 -49 Q-27 -48 -37 -9 Q-67 -16 -100 -2',light)
    +line('M-107 15h49 m11 0h46 M40 12h70',shade,2);
}
function palace(s) {
  const wall=s.gradient(['#9762a4','#c990ac','#ffd598','#fff1be'],true);
  const roof=s.gradient(['#5f429b','#bc5991','#fa9079'],true);
  const turret=(k,h)=>place(0,0,k,
    panel(-21,-h,42,h,5,wall)
    +path('M-27 '+(-h)+'q16 -13 27 -67 q9 45 27 67Z',roof,'#86478d',1.4)
    +line('M0 '+(-h-65)+'v-21','#ffe599',2)
    +path('M0 '+(-h-86)+' q13 7 28 3 q-10 10 -28 6','#ff638a')
    +line('M-22 '+(-h+1)+'h45m-44 27h42','#ffe4ab',3)
    +repeat(3,j=>panel(-15+j*11,-h+9,5,12,2.5,'#84437e')+panel(-14+j*11,-h+12,3,7,1,'#ffec92'))
    +path('M-6 -15v-22 q6 -15 12 0v22Z','#aa6391'));
  return place(-68,5,1,turret(.7,91))+place(44,8,1,turret(.87,108))
    +place(2,0,1,turret(1,121))+panel(-80,-57,158,60,8,wall)
    +repeat(8,j=>panel(-75+20*j,-63,12,10,1,'#f5c2a8'))
    +place(-40,0,1,turret(.8,100))+place(77,0,1,turret(.6,109))
    +path('M-140 55 Q-123 -3 -59 -11 Q-11 0 34 -9 Q105 -12 130 55Z','#88599f')
    +path('M-115 18 Q-69 -20 -10 -3 Q-45 0 -61 19 L-71 15 L-90 21Z','#f6979d')
    +repeat(5,j=>place(-89+36*j,6,.5+((j*7)%4)*.1,path('M-13 0q1 -52 13 -67q13 28 13 67','#6a4e95')));
}

function orbit(s) {
  const ink=s.gradient(['#fff9b7','#ffa481','#ea6090','#623480','#302270']);
  const bands=oval(0,0,77,77,ink)
    +path('M-74 -20 Q-10 5 75 -15 L77 1 Q10 26 -77 1Z','#ffa48688')
    +path('M-57 -51Q-20 -36 66 -39 Q-14 -26 -64 -42Z','#fff2c199')
    +line('M-73 19Q-20 41 74 19 M-51 49Q0 68 56 48','#fb7ca699',3)
    +path('M-33 -69 C62 -76 66 44 2 76 A77 77 0 0 0 -33 -69','#27217a55');
  return place(764,91,.99,oval(0,0,154,23,'none','#928bfb',5)+bands
    +path('M-74 -17 C-260 -5 -104 37 94 18 Q226 -3 73 -18 C294 2 -87 70 -159 13 Q-192 -11 -74 -17','#edbfff')
    +line('M-167 8 Q-108 50 135 22','#ffe8c7',2),-19);
}
function city(s) {
  const blue=s.gradient(['#5357ac','#152557']);
  return repeat(31,i=>{
    const h=35+(i*61)%113;
    return place(11+i*42,295,1,
      path('M-21 0V'+(-h+11)+'l11 -11h21l10 14V0Z',blue)
      +panel(7,-h+14,11,h-15,2,'#242665')
      +repeat(3,j=>line('M-12 '+(-h+14+j*9)+'h'+(j===1?10:15),i%3?'#5abbff':'#efa4fb',2.4))
      +(i%4?'':line('M0 '+(-h)+'v-22','#5256aa',3)+dot(0,-h-23,3,'#ff77bf')
        +oval(0,-h+8,30,7,'none','#76dbff',2)));
  })+path('M-36 213 Q223 122 475 212 T962 211 T1440 209v8 Q1200 131 962 219 T475 220 Q225 130 -36 221Z','#1a2c6e')
    +line('M-36 213 Q223 122 475 212 T962 211 T1440 209','#b2efff',2);
}

function jungle(s) {
  const stone=s.gradient(['#539982','#176c70']);
  const falls=s.gradient(['#defbc7','#7ce0cb','#bcffed']);
  return repeat(5,i=>place(i*317-10,260,.69+(i*7%5)*.11,
    path('M-117 21L-78 -97 -52 -103 -48 -134 24 -144 43 -100 74 -81 116 21Z',stone)
    +path('M-43 -119L-28 -138 4 -131 7 -90 23 -73 27 1 -47 0Z',falls)
    +line('M-21 -121l-1 67 M-11 -105l3 73','#f5ffe7',3)
    +repeat(6,j=>place(-50+j*18,-120-(j*29)%29,.48+(j*17%6)*.085,
      path('M-42 2Q-8 -36 38 3Q19 -4 5 16L0 1Q-7 12 -23 16L-17 4Z',j%2?'#0c846c':'#56b657')
      +line('M-6 2l16 42 M1 5l-4 22','#34744e',3)))))
    +place(816,181,.86,repeat(6,j=>panel(-92+j*12,-15-j*17,184-j*24,20,3,'#286662')
      +line('M'+(-89+j*12)+' '+(-15-j*17)+'h'+(179-j*24),'#7fb95f',4))
      +panel(-26,-141,52,43,5,stone)+panel(-32,-144,64,10,3,'#356c63')+panel(-9,-125,18,22,3,'#145865'));
}

function crystalPeak(s,ice) {
  const shade=s.gradient(ice?['#6faad4','#304d91']:['#b580c7','#7353a0']);
  const warm=ice?'#caf2fc':'#fcb1bb';
  return path('M-198 0L-91 -87 -63 -92 -7 -170 30 -103 53 -101 176 0Z',shade)
    +path('M-198 0L-91 -87 -63 -92 -7 -170 -25 -92 -68 -53 -64 -70 -131 0Z',warm)
    +path('M-78 -78 L-60 -96 -7 -170 25 -109 5 -118 -3 -103 -9 -131 -30 -104 -33 -114Z',ice?'#f2ffff':'#ffd7bc');
}

export function vista(s,id,cam) {
  const ice=id==='penguin', tech=id==='robot', wild=id==='fox';
  const parallax=(rate,art)=>s.move(t=>at(-rate*cam(t),0),art);
  let sky=panel(0,0,960,348,0,s.gradient(skies[id]));
  const stars=repeat(66,i=>i%8 ? dot(i*193%981,i*103%198,.4+i%3*.43,'#fffddaab') : glint(i*163%960,i*101%168,.46,'#fffadc'));
  if(tech||ice||id==='unicorn') sky+=stars;
  if(ice) sky+=repeat(3,j=>path('M-30 '+(128-j*16)+' C237 -88 322 213 605 69 S870 112 1008 -10V-52 H-30Z',
    s.gradient(['#56ffcd00',j===1?'#62f7d455':'#9a91ff28','#92ffdd90'])));
  sky+=tech ? orbit(s) : place(652,94,1,repeat(4,i=>dot(0,0,112-i*17,'#ffefb422'))+dot(0,0,43,'#fff4c4'));
  const bank=mistBank(s,'#fff8ddbd',ice?'#a1edff40':'#fff1c646');
  if(!tech) sky+=parallax(.028,repeat(7,i=>place(-40+i*201,54+i*39%81,.6+i%4*.19,bank)));
  if(id==='unicorn') sky+=place(683,204,1,repeat(6,i=>oval(0,0,172-i*10,142-i*10,'none',
    ['#ff6a8fbb','#ffad7dbb','#fff5a8bb','#87f7dbbb','#74baffbb','#d78cffbb'][i],11)));
  let far=tech ? city(s) : wild ? jungle(s) : repeat(8,i=>place(i*177,270,.65+i*17%9*.069,crystalPeak(s,ice)));
  if(id==='princess') far+=place(822,186,.81,palace(s))+place(177,223,.46,palace(s));
  if(!tech) far+=repeat(8,i=>place(i*180,238+i*131%50,1.26,bank));
  const shore=tech ? '' : repeat(15,i=>place(i*94,298-i*53%29,.7+i*47%6*.1,
    path('M-140 12 Q-20 -136 132 12Z',wild?'#167367':ice?'#32699c':id==='unicorn'?'#9c69bd':'#994e8e')
    +(wild ? repeat(4,j=>place(j*28-31,-58+j*17%19,.72+(i+j)%3*.14,
        path('M-29 28Q-50 13 -39 0Q-48 -20 -21 -19C-17 -37 12 -38 17 -17 Q40 -24 42 6Q23 36 -29 28',j%2?'#168262':'#35975a')
        +line('M-21 -12q8 -10 17 -9 M14 -15l8 3','#70bd64',4),j%2?34:-24)) :
      repeat(4,j=>place(-46+j*17,-49-j*12%13,.44+j*29%6*.1,path('M-15 0 L-7 -26 -12 -25 0 -64 14 -21 8 -25 19 0Z',ice?'#31649b':'#844e98'))))));
  const waves=panel(0,287,960,65,0,s.gradient(water[id]))
    +repeat(40,i=>line('M'+(i*233%997-21)+' '+(289+i*47%65)+'h'+(7+i*79%38),i%3?'#f4fcff4d':'#fffbd793',i%3+1));
  const motes=repeat(15,i=>place(23+i*163%930,30+i*151%214,.15+i%3*.1,glint(0,0,1,ice?'#edffff':'#ffedaa')));
  return sky+parallax(.084,far)+parallax(.15,shore)+waves
    +s.move(t=>at(-12*sin(t*tau),-9*sin(t*tau)),motes);
}
