// Jointed storybook characters. The origin is at the feet, facing the viewer.
// Each performance supplies poses, while a portrait just samples one frame.
import { at, turn, group, path, oval, line, dot, star, glint, repeat, sin, tau, stage } from './stage.js';
import { portrait } from './unicorn.js';

const both = draw => [-1,1].map(side => group(at(0,0,side,0,1),draw(side))).join('');
const zero = () => 0;

export function princess(s, { growth = {}, beat = 2, arms = zero, tilt = zero, happy = zero, step = zero } = {}) {
  const {move, fade, gradient} = s;
  const wave = t => sin(beat*tau*t);
  const gold = gradient(['#fff9cf','#d49b48','#fff2c0','#a66727'],true);
  const silk = gradient(['#857e99','#ebe0d9','#fffdf3','#bbb5ce','#fffef6','#d2c4c6','#918caa'],true);
  const velvet = gradient(growth.hair ? ['#241438','#754274','#302151'] : ['#111931','#244778','#0d1733'],true);
  const skin = gradient(['#c2765c','#f2b48a','#ffdabb','#f8c5a1','#ce8068'],true);
  const hair = gradient(['#11101f','#312536','#0a1021','#251d2c','#070d1d'],true);
  const rim = '#653e45';
  const sapphire = (x,y,k) => group(at(x,y,k),
    path('M0 -9 Q13 2 0 9 Q-13 2 0 -9',gradient(['#3a8bcd','#101f52']),gold,1.8)
    +glint(-2,-2,.19));
  const train = move(t=>turn(2.4*wave(t)-step(t)*.12,0,-142),
    path('M-25 -156 C-53 -112 -43 -27 -100 -11 Q-59 8 -19 -12 L27 -7 Q60 -8 75 -19 C45 -31 49 -139 24 -154Z',velvet,gold,2)
    +line('M-37 -115 Q-50 -26 -86 -13 Q-68 -9 -43 -17 M36 -108 Q43 -42 65 -21','#d2a35f',1.5)
    +(growth.wings ? both(()=>repeat(6,i=>glint(40+i*3,-80+10*i,.22,'#fff0c2'))) : ''));
  const locks = move(t=>turn(tilt(t)*.37+3*wave(t),0,-189),
    path('M-32 -213 Q-50 -190 -48 -151 C-48 -108 -84 -118 -58 -74 Q-68 -97 -46 -100 Q-65 -70 -21 -78 L23 -103 Q60 -84 51 -125 Q63 -106 58 -101 C70 -126 38 -146 37 -177 L34 -209Z',hair,'#100d20',1.3)
    +both(()=>line('M33 -192 C41 -160 31 -154 47 -132 Q60 -112 44 -106','#735470',1.25))
    +line('M-40 -186 C-50 -142 -29 -144 -59 -105 M-54 -103 Q-41 -113 -34 -131','#9c6a51',1));
  const hem = move(t=>turn(1.7*wave(t)+step(t)*.09,0,-109),
    path('M-19 -111 C-41 -81 -28 -52 -70 -10 Q-58 -2 -47 -6 Q-25 2 0 -5 Q18 2 30 -6 Q44 0 61 -10 C38 -33 42 -87 19 -111Z',silk,'#887890',1.6)
    +both(()=>path('M14 -100 C20 -71 18 -30 36 -9 Q26 -36 32 -51 Q27 -85 14 -100','#79789b52')
      +line('M8 -95 Q15 -27 8 -13 M26 -73 Q32 -29 47 -14','#fffaf0',2)
      +repeat(7,i=>glint(5+i*6,-20-(i*23)%40,.11+i%3*.065,'#fff')))
    +line('M-62 -14 Q-34 -8 -23 -12 Q-9 -8 7 -12 Q30 -8 54 -14',gold,2));
  const bodice = path('M-9 -186 Q-5 -161 -16 -159 Q-38 -154 -31 -140 L-19 -108 L19 -108 L30 -140 Q34 -153 15 -159 Q7 -161 9 -186Z',skin,rim,1)
    +line('M-16 -157 Q0 -135 16 -157',gold,1.7)+sapphire(0,-144,.56)
    +path('M-30 -143 Q-13 -147 0 -134 Q15 -148 29 -142 L19 -108 L0 -102 L-19 -108Z',silk,'#af987b',1.4)
    +both(()=>path('M0 -134 Q12 -148 34 -146 L34 -133 Q21 -146 0 -131Z',velvet,gold,1.4)
      +line('M23 -133 Q11 -117 6 -108',gold,1.5))
    +path('M-22 -112 L0 -106 L22 -112 L20 -106 L0 -99 L-20 -106Z',velvet,gold,1.6)+sapphire(0,-104,.8);
  const sleeves = both(side=>group(at(28,-146),move(t=>turn(-12-arms(t,side)*.74),
    path('M-6 0 Q-8 12 -5 34 Q0 41 5 35 Q9 4 5 0Z',skin,rim,1.1)
    +path('M-9 7 Q0 13 9 7 L8 -2 Q3 -10 -6 -5Z',silk,gold,1.4)
    +group(at(0,34),move(t=>turn(-arms(t,side)*.49+5*wave(t)),
      path('M-5 0 Q-6 10 -3 28 L-5 36 Q-5 40 -2 36 L0 33 Q1 47 7 44 L5 32 Q3 30 4 24 Q9 1 4 -2',skin,rim,1.1)
      +line('M-4 26 L5 25',gold,3.8)+dot(1,26,1.4,'#13315c'))))));
  const eye = both(()=>line('M5 -206 Q13 -213 23 -208','#33202a',2)
    +fade(t=>happy(t)?0:1,path('M5 -198 Q12 -207 22 -201 Q17 -192 5 -198Z','#fff2e3','#965955',.8)
      +dot(14,-199,4.35,'#68422d')+dot(14,-199,3,'#211724')+dot(12.8,-201,1.25,'#fff')
      +path('M5 -198 Q12 -207 21 -202 L25 -204 Q22 -200 19 -199 Q13 -204 5 -198','#261726'))
    +fade(t=>happy(t)?1:0,line('M6 -199 Q13 -194 22 -201','#351c27',2.2))
    +oval(19,-191,5,2,'#d978714a'));
  const face = path('M-29 -206 Q-29 -228 -2 -231 Q33 -231 29 -199 C28 -184 9 -171 2 -170 Q-8 -169 -23 -185 Q-31 -194 -29 -206Z',skin,rim,1.2)
    +eye+line('M2 -197 L4 -191 L1 -190','#b76756',1.1)
    +path('M-8 -185 Q-2 -186 0 -185 Q2 -186 8 -185 Q0 -176 -8 -185','#ae4451')
    +line('M-4 -184 Q0 -183 4 -184','#ffcac0',1)
    +path('M-27 -182 C-48 -199 -37 -240 -6 -240 Q9 -242 14 -235 Q49 -228 28 -181 Q35 -208 10 -220 C-6 -201 -33 -225 -27 -182Z',hair,'#131020',1.5)
    +line('M-31 -207 Q-20 -230 6 -229 M-27 -213 Q-11 -215 7 -224 M18 -227 Q35 -223 33 -203','#755664',1.3)
    +both(()=>line('M0 -225 Q19 -238 33 -212 Q13 -227 0 -222',gold,1.9)
      +repeat(5,i=>dot(8+5*i,-228+i*i*.62,1.5,'#ffecb3'))
      +line('M27 -190 v9',gold,1.4)+oval(27,-180,2.4,4,'#fffae5',gold,1))
    +sapphire(0,-228,1.18)+(growth.crown ? glint(0,-237,.64) : '');
  return train+locks+hem+sleeves+bodice+move(t=>turn(tilt(t)+1.8*wave(t),0,-170),face);
}

export const panel = (x,y,w,h,r,fill,edge='none',weight=3) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${edge}" stroke-width="${weight}"/>`;
export const bolt = path('M2 -17 L-11 3 H-2 L-5 17 L12 -4 H4 L9 -17Z','#ffde51','#dd6a22',1.8);
export const gear = repeat(8,i=>group(turn(45*i),panel(-4,-24,8,11,2,'#ffbd42')))
  +oval(0,0,13,13,'none','#ffbd42',9);

export function robot(s, { growth = {}, beat = 2, arms = zero, tilt = zero, happy = zero, step = zero } = {}) {
  const {move, fade, gradient} = s;
  const wave=t=>sin(tau*beat*t);
  const edge='#172539', glow='#7ff7ff';
  const shell=gradient(['#8898b2','#ebedf4','#fffef7','#bdc8d9','#7488a3'],true);
  const steel=gradient(['#091c35','#b3bfd2','#435169','#172843','#8393a8'],true);
  const bronze=gradient(['#8f5a33','#ffdc99','#77503a','#d1975a'],true);
  const trim=growth.hair ? bronze : steel;
  const glass=gradient(['#223b57','#060e1a','#020919','#23435d']);
  const hinge=(x,y,k=1)=>group(at(x,y,k),dot(0,0,10,edge)+dot(0,0,8.5,trim)
    +oval(0,0,6.6,6.6,steel,'#cad8e6',.8)+dot(0,0,2.4,edge)
    +repeat(4,i=>group(turn(90*i),dot(0,-7.3,.79,'#101f32'))));
  const casing=(w,h)=>path('M-'+w+' 0 Q0 -5 '+w+' 0 L'+(w-2)+' '+h+
      ' q-'+(w-2)+' 4 -'+(2*w-4)+' 0Z',shell,'#425873',1.25)
    +line('M-'+(w-1)+' '+(h-5)+' q'+(w-1)+' 4 '+(2*w-2)+' 0','#798da7',1.2);
  // Hip, knee and ankle are separate. The sole levels out as it touches down.
  const legs=both(side=>{
    const swing=t=>side*step(t), flex=t=>Math.max(0,swing(t))*.65;
    return group(at(15,-101),move(t=>turn(-5-swing(t)*.67),
      panel(-7,1,14,49,6,steel)+group(at(0,9),casing(12,30))+hinge(0,0)
      +group(at(0,47),move(t=>turn(flex(t)),
        panel(-6,0,12,43,4,steel)+group(at(0,11),casing(10,20))+hinge(0,0,.98)
        +group(at(0,42),move(t=>turn(5+swing(t)*.67-flex(t)),
          hinge(0,-1,.74)+path('M-10 2 Q-6 -6 6 -4 Q20 0 20 9 H-11Z',shell,edge,1.4)
          +panel(-12,8,33,5,2,edge)+line('M-6 7H14',glow,1.8)))))));
  });
  const hand=path('M-7 0 Q0 -5 7 0 L8 11 Q0 16 -7 10Z',shell,edge,1.1)
    +repeat(4,i=>group(at(-5+i*3.65,11,.94,9-i*6),
      panel(-1.5,0,3,10-i%3,1,steel)+panel(-1.6,1,3.2,4,1,shell)+dot(0,6,1.4,edge)))
    +group(at(-6,3,1,33),panel(-2,0,4,10,2,shell,edge,.9)+dot(0,5,1.8,steel));
  const hands=both(side=>group(at(35,-156),move(t=>turn(-9-arms(t,side)*.73-2*wave(t)),
    panel(-5,0,10,39,4,steel)+group(at(0,10),casing(9,18))+hinge(0,0,1.14)
    +group(at(0,37),move(t=>turn(-arms(t,side)*.48-6-4*wave(t)),
      panel(-5,0,10,37,5,steel)+group(at(0,8),casing(10,19))
      +hinge(0,0,.87)+hinge(0,33,.6)
      +group(at(0,37),move(t=>turn(8*wave(t)+side*6),hand)))))));
  const body=panel(-11,-192,22,90,6,steel)
    +repeat(3,i=>panel(-15,-124+i*6,30,4,2,trim))
    +path('M-25 -112 Q0 -106 25 -112 L23 -98 Q0 -83 -23 -98Z',shell,edge,1.8)
    +path('M-29 -161 Q0 -177 29 -161 L25 -135 Q23 -118 0 -115 Q-26 -115 -29 -161Z',shell,edge,1.6)
    +both(()=>path('M11 -164 Q24 -164 29 -157 L26 -143 L21 -148Z',trim)
      +line('M20 -141 Q21 -128 9 -125','#889caf',1.5))
    +dot(0,-143,10,edge)+dot(0,-143,8,trim)+dot(0,-143,6,'#16718b')+glint(0,-143,.4,glow)
    +panel(-14,-174,28,5,2,bronze);
  const jets=growth.wings ? both(()=>panel(29,-147,14,43,6,trim,edge,1.5)
    +move(t=>at(36,-104,1,0,.68+.23*wave(t)),path('M-5 0 Q-6 14 0 22 Q7 13 5 0',glow))) : '';
  const eyes=both(()=>fade(t=>happy(t)?0:1,
    path('M7 -202 Q12 -217 21 -205 Q13 -207 7 -202',glow,'#29d4ff',1.6)
    +line('M10 -206 Q14 -210 18 -207','#fff',1.3))
    +fade(t=>happy(t)?1:0,line('M8 -205 Q14 -198 21 -206',glow,3.6)));
  const head=move(t=>turn(tilt(t)+3*wave(t),0,-178),
    both(()=>hinge(31,-205,1.21))
    +path('M-36 -204 Q-38 -239 -1 -238 Q39 -239 36 -202 Q36 -173 0 -175 Q-35 -174 -36 -204Z',shell,edge,1.8)
    +path('M-30 -204 Q-32 -225 -2 -224 Q32 -226 30 -202 Q29 -184 0 -184 Q-29 -183 -30 -204Z',glass,bronze,2.3)
    +path('M-26 -204 Q-26 -225 13 -220 Q-16 -215 -24 -202Z','#adcaf44d')
    +both(()=>line('M19 -181 L30 -189 M29 -220 L21 -227','#5e718b',1.1))
    +eyes+(growth.crown ? glint(0,-231,.4,'#ffeabd') : ''));
  return jets+legs+hands+body+head;
}

export function characterArt(id, growth = {}) {
  if (id === 'unicorn') return portrait(growth);
  const s = stage();
  const draw = id === 'princess' ? princess : robot;
  const actor = draw(s,{growth, arms:(_,side)=>side===1 ? 73 : 11, tilt:()=>-8});
  return s.compose(actor, '-158 -255 316 266').still(.12);
}

export function friendArt(id) {
  if (id === 'unicorn') return portrait({});
  return stage().compose(id === 'robot' ? drone : firefly, '-33 -30 66 54').still(0);
}

export const firefly = both(()=>oval(12,-5,13,7,'#fff6b8','#d76a73',2)) + dot(0,0,10,'#ffc450') + glint(0,-2,.54);
export const drone = panel(-23,-14,46,28,13,'#fff','#172850',2.8)
  +panel(-18,-10,36,19,9,'#133364')+both(()=>dot(7,-1,3,'#44fff2')+oval(24,-7,7,5,'#ffb038','#172850',2));
