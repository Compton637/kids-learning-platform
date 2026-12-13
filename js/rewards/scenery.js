// Landscapes share a horizon with the home controls. All paint is local SVG.
import { at, turn, group, path, oval, line, dot, star, glint, repeat, sin, stage } from './stage.js';
import { flower } from './art.js';

const place = (x,y,k,art,r=0) => group(at(x,y,k,r),art);
const mist = (paint) => path('M-161 7 Q-183 -55 -110 -48 Q-80 -125 -28 -78 C15 -161 117 -107 105 -44 Q170 -70 171 5 Q204 -4 230 37 H-208 Q-204 4 -161 7Z',paint);
const stars = repeat(45,i=>glint(i*237%1431,25+i*179%560,.38+(i%6)*.18,i%3?'#fff':'#fff79a'));
const specks = repeat(89,i=>dot(i*487%1441,i*157%840,i%4+1,'#ffffff8c'));

function meadow({gradient}, royal) {
  const sky = gradient(royal?['#a582ef','#ff9fb6','#ffe5a0','#fff3cd']:['#8385f5','#9fe8ff','#fff1ce','#eab5ff']);
  const cloud = mist(gradient(['#fff','#fff6fb','#ffcdeb']));
  const mountains = gradient(royal?['#de83af','#fbbed5']:['#a594ef','#f3deff']);
  const hills = gradient(royal?['#f88aa0','#ab568e']:['#a897ff','#786ad8']);
  const field = gradient(royal?['#ffbb96','#ff8eb9','#ac4787']:['#74e3ca','#50bcd0','#6457c7']);
  const leaves = gradient(royal?['#bc5994','#562879']:['#4ba5cc','#453397']);
  const arc = repeat(6,i=>line('M-36 562 A'+(345-i*23)+' '+(345-i*23)+' 0 0 1 '+(654-i*46)+' 562',
    ['#ff89af','#ffaf88','#ffe385','#76e5c4','#70b8ff','#bf8afa'][i],24));
  const white = gradient(['#fffce6','#ffdbb0','#ff9da7'],true);
  const tower = path('M-38 0 V-165 H38 V0Z',white,'#bd608c',3)
    +path('M-43 -152 V-175 H43 V-152Z','#fff2c6','#c4668b',3)
    +path('M-53 -172 Q-18 -211 0 -283 Q17 -213 53 -172Z',gradient(['#a044a2','#f75b84']),'#ae4974',4)
    +line('M-38 -188 Q0 -195 38 -188 M0 -278 V-327','#ffcd57',6)
    +path('M2 -324 C24 -339 39 -309 72 -320 Q45 -292 2 -298Z','#f94d79')
    +dot(0,-328,6,'#ffe577')+star(0,-220,.7)
    +repeat(2,i=>place(0,-119+i*63,1,path('M-11 20 V0 A11 11 0 0 1 11 0 V20Z','#9967bd','#fff6c1',5)));
  const palace = place(-100,0,.92,tower)+place(95,0,.83,tower)+place(0,0,1.31,tower)
    +path('M-105 0 V-109 H105 V0Z',white,'#ba648d',3)
    +repeat(7,i=>path('M'+(-105+i*31)+' -105 v-21 h20 v21','#ffefcc'))
    +place(-74,0,.56,tower)+place(74,0,.61,tower)
    +path('M-27 0 V-48 A27 27 0 0 1 27 -48 V0','#9e5a96','#fff9bd',7)+star(0,-97,.88);
  const hill = (y,k,paint) => path('M-20 '+y+' q210 '+(-k)+' 489 -12 t517 8 t492 -16V920H-20Z',paint);
  const bush = repeat(11,i=>place(i*48,37*sin(i*1.6),.6+i%3*.25,
    oval(0,0,60,76,leaves)+oval(-16,-43,18,8,'#ffffff40'),i*23));
  const bloom = place(0,0,1.1,flower('#fff3ef'))+place(0,0,.7,flower(royal?'#fb6395':'#ffd2ed'),32);
  const border = repeat(2,i=>group(at(1440*i,0,1-i*2,0,1),
    place(-31,696,1.1,bush,23)+place(-38,821,1.5,bush,18)
    +repeat(21,j=>place((j*91)%497,689+j*79%201+j*4,.44+(j%5)*.39,j%3?bloom:flower('#ffe569'),j*11))));
  const branch = path('M1440 20 Q1400 230 1110 342 Q1350 290 1440 162Z','#a14981')
    +repeat(12,i=>dot(1420-i*27,45+i*20+52*sin(i*7),63+i%4*10,i%2?'#ff8dac':'#ffc1b8'))
    +repeat(36,i=>place(1441-i*9,70+i*6+90*sin(i*31),.6+i%4*.44,bloom,i*12));
  return path('M0 0H1440V900H0Z',sky)
    +dot(1090,309,155,'#fffada40')+dot(1090,309,126,'#fffbe88a')
    +(royal?branch:arc)+place(1360,418,1.55,cloud)+place(1035,378,.7,cloud)
    +place(60,355,1.14,cloud)+place(396,225,.48,cloud)+place(1164,166,.55,cloud)
    +path('M0 490 Q80 270 231 460 Q310 394 465 516 L788 620 Q1000 390 1110 477 Q1300 260 1440 466 V800H0Z',mountains)
    +(royal?place(266,568,.91,palace):place(1158,538,.49,palace))
    +hill(546,68,hills)+hill(628,125,field)
    +path('M590 622 Q1061 699 727 767 Q592 802 905 900 H407 Q323 813 670 742 Q899 690 590 622Z','#fff4ba70')
    +repeat(45,i=>place(i*263%1441,632+i*137%238,.2+i%4*.16,bloom,i*15))+border;
}

export function planet({gradient}) {
  return dot(0,0,88,gradient(['#ffdda0','#ff8894','#9d5bd8']))
    +path('M-85 -19 Q-32 -36 84 -26 L88 -9 Q-52 -16 -88 5Z','#ffe3bd77')
    +path('M-67 57 Q-9 31 84 26 Q20 106 -67 57','#7336b654')
    +line('M-89 -27 C-266 -5 -74 56 105 27 Q207 7 87 -23','#fff1b1',13)+glint(117,24,1.7);
}

export function skyline({gradient}) {
  const tower = gradient(['#4078cb','#222673']);
  return repeat(16,i=>place(i*99,0,.7+(i*17%7)*.09,
    path('M-55 0 V-207 L-32 -238 H36 L55 -217 V0Z',tower,'#5edff5',3)
    +line('M-24 -226 H26 M0 -237 V-278','#5af2ff',5)+dot(0,-280,8,'#ffc450')
    +repeat(6,j=>line('M-30 '+(j*31-189)+' h20 m22 0h19',j%3?'#59baff':'#ffd888',9))));
}

function metropolis(s) {
  const sky=s.gradient(['#101c59','#3153aa','#9761ec','#45dbff']);
  const rail=path('M-60 497 Q740 854 1500 457','none','#171e6b',36)
    +line('M-60 492 Q740 849 1500 452','#5bf6ff',7);
  const floor=s.gradient(['#6160e3','#292477','#111d52']);
  const orbit = (x,y,k,r) => place(x,y,k,'<g class="orbit">'+group(turn(r),planet(s))+'</g>');
  return path('M0 0H1440V900H0Z',sky)
    +repeat(3,i=>place(310+i*415,160+i%2*130,1,line('M-130 68 L81 -41','#afffff66',3)+glint(-130,68,.8),-5))
    +orbit(292,298,1.13,-24)+orbit(1176,192,.46,24)
    +repeat(2,i=>place(i*799,657,.63,skyline(s)))+place(-56,658,1.08,skyline(s))
    +rail+path('M0 648 H1440V900H0Z',floor)
    +repeat(25,i=>line('M720 581 L'+(i*172-1280)+' 933','#8deaff46',3))
    +repeat(7,i=>line('M0 '+(652+i*i*6.8)+' h1440','#8deaff56',3))
    +repeat(2,i=>group(at(1440*i,0,1-i*2,0,1),
      path('M0 896 L228 756 H345 L528 900 H0Z','#1b2867')
      +line('M0 883 L221 746 H351 L523 883','#53e9f9',6)
      +repeat(5,j=>line('M'+(60+j*23)+' 876 l51 -36','#ffbc66',10))));
}

export function scenery(id) {
  const s = stage();
  const landscape = id==='robot' ? metropolis(s) : meadow(s,id==='princess');
  return s.compose(landscape+specks+'<g class="twinkle">'+stars+'</g>', '0 0 1440 900')
    .still(0).replace('<svg ','<svg preserveAspectRatio="none" ');
}
