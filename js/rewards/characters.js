// Jointed storybook characters. The origin is at the feet, facing the viewer.
// Each performance supplies poses, while a portrait just samples one frame.
import { at, turn, group, path, oval, line, dot, star, glint, repeat, sin, tau, stage } from './stage.js';
import { portrait } from './unicorn.js';
import { flower } from './art.js';

const both = draw => [-1,1].map(side => group(at(0,0,side,0,1),draw(side))).join('');
const jewel = (x,y,s=1) => group(at(x,y,s),path('M0 -12 L9 0 L0 12 L-9 0Z','#f34889','#fff2ab',2)
  + path('M0 -9 L5 -1 L-4 0Z','#fff4d4'));
const zero = () => 0;

export function princess(s, { growth = {}, beat = 2, arms = zero, tilt = zero, happy = zero, step = zero } = {}) {
  const {move, fade, gradient} = s;
  const wave = t => sin(beat*tau*t);
  const brown = '#622f50', edge = '#8f365d', gold = '#ffcb57';
  const skin = gradient(['#f8b17f','#ffdfb4','#ffc29c']);
  const hair = gradient(['#bc5634','#913149','#602047']);
  const silk = gradient(growth.hair ? ['#fff0c8','#ff8eb6','#a451ba'] : ['#ffc9ca','#ff7a91','#d1346d']);
  const satin = gradient(['#b9fff4','#3dc6c3','#16719a']);
  const curls = move(t=>turn(3*wave(t),0,-145),
    path('M-65 -145 Q-90 -184 -50 -202 Q0 -236 52 -198 Q85 -187 67 -139 C58 -98 99 -102 81 -69 Q91 -48 60 -49 Q48 -19 0 -43 Q-38 -19 -59 -45 Q-100 -44 -79 -82 C-96 -110 -60 -111 -65 -145Z',hair,brown,4)
    + both(()=>line('M62 -115 C58 -96 81 -94 69 -78 C57 -62 49 -82 62 -81','#d66748',5)));
  const shoe = both(side=>move(t=>turn(side*step(t),13,-36),
    path('M6 -35 H23 V-11 Q37 -8 30 0 H7 Q3 -1 6 -35Z',skin,brown,3)
    +path('M5 -12 Q13 -6 21 -12 Q32 -15 34 -5 Q35 1 28 1 H6Z','#d93868',brown,3)+dot(22,-10,3,gold)));
  const skirt = move(t=>turn(3.5*wave(t),0,-79),
    path('M-21 -81 Q-54 -69 -68 -26 Q-51 -5 -29 -16 Q0 2 29 -16 Q54 -6 68 -26 Q53 -70 20 -81Z',silk,edge,4)
    + path('M-18 -81 L-35 -22 Q0 1 35 -22 L18 -81Z','#ffdae3')
    + both(()=>path('M3 -80 Q14 -41 61 -37 Q46 -78 19 -80Z',silk,'#fff0b0',3)
      +line('M23 -67 Q41 -60 45 -48','#ffd3d6',4)+glint(48,-29,.5,'#fffbc8'))
    +path('M-24 -100 L-19 -77 Q0 -69 19 -77 L24 -100 L0 -106Z',satin,brown,3)
    +line('M-18 -80 Q0 -70 18 -80',gold,5)+jewel(0,-78,.84)
    +both(()=>line('M21 -72 Q19 -43 43 -22 M32 -59 Q37 -36 57 -30','#ffeabb',1.8)
      +repeat(4,i=>dot(7+i*13,-14-i*i*1.25,2.5,gold)))
    +glint(0,-36,.86,'#fff')+both(()=>glint(15,-24,.42,'#ed7298')));
  const sleeves = both(side=>group(at(22,-93),move(t=>turn(-arms(t,side)-10-5*wave(t)),
    path('M-6 2 L3 37 Q-1 48 10 50 Q21 52 21 41 Q22 35 15 33 L8 0Z',skin,brown,3.2)
    +line('M2 32 L14 28',gold,5)+oval(1,9,13,14,'#ffb3c4',edge,3)+line('M-5 18 L9 15','#fff2a1',4))));
  const eyes = both(()=>fade(t=>happy(t)?0:1,
    oval(24,-140,10.5,13,gradient(['#351441','#3976a2']), '#482143',3)
    +dot(21,-146,4.6,'white')+dot(28,-137,2.1,'#c4fffe')
    +line('M33 -146 Q38 -145 39 -151 M31 -151 L35 -155',brown,3))
    +fade(t=>happy(t)?1:0,line('M14 -136 Q25 -152 35 -136',brown,4))
    +oval(37,-124,9,4.4,'#f78a87')+dot(34,-125,1.7,'#fff7dd'));
  const crown = group(at(0,-201,.86),path('M-34 4 L-43 -31 L-19 -18 L0 -43 L19 -18 L43 -31 L34 4 Q0 -4 -34 4Z',
    gradient(['#fff9a4','#ffcb3f','#f38c25']),'#963c46',4)
    +both(()=>dot(42,-30,5,'#fff5b4')+dot(24,-10,4,'#fff5b4'))+jewel(0,-17,1.12)
    +dot(0,-43,5,'#fff5b4')+(growth.crown ? glint(0,-43,1.1) : ''));
  const head = move(t=>turn(tilt(t)+3*wave(t),0,-104),
    both(()=>oval(57,-131,11,13,skin,brown,3)+dot(58,-118,6,gold)+dot(56,-120,2,'white'))
    +path('M-58 -153 Q-60 -202 0 -202 Q60 -202 58 -153 C64 -78 -64 -78 -58 -153Z',skin,brown,3.5)
    +eyes+path('M-9 -121 Q0 -118 9 -121 Q0 -103 -9 -121Z','#ac3856',brown,2.5)
    +line('M-3 -115 H3','#ff9d97',2.4)
    +path('M-56 -128 Q-83 -171 -55 -198 Q-24 -229 20 -207 Q79 -205 62 -133 Q54 -164 25 -181 Q10 -152 -38 -160 Q-47 -155 -56 -128Z',hair,brown,4)
    +path('M-55 -171 Q-43 -206 7 -200 Q-8 -192 -33 -178 Q-12 -182 4 -189 Q-15 -164 -55 -171Z','#eb8050')
    +line('M-37 -187 L-30 -191 M41 -190 Q55 -182 55 -170','#ffc48e',4)
    +line('M-53 -178 Q-39 -210 -3 -206 M19 -201 Q48 -208 59 -176','#ffd78c',2)
    +group(at(52,-169,.76),flower('#fff4ca'))+crown);
  const cape = growth.wings ? path('M-24 -93 Q-64 -82 -87 -18 Q0 -40 87 -18 Q58 -82 24 -93Z',satin,brown,3) : '';
  return curls+cape+shoe+skirt+head+sleeves;
}

export const panel = (x,y,w,h,r,fill,edge='none',weight=3) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${edge}" stroke-width="${weight}"/>`;
export const bolt = path('M2 -17 L-11 3 H-2 L-5 17 L12 -4 H4 L9 -17Z','#ffde51','#dd6a22',1.8);
export const gear = repeat(8,i=>group(turn(45*i),panel(-4,-24,8,11,2,'#ffbd42')))
  +oval(0,0,13,13,'none','#ffbd42',9);

export function robot(s, { growth = {}, beat = 2, arms = zero, tilt = zero, happy = zero, step = zero } = {}) {
  const {move, fade, gradient} = s;
  const wave=t=>sin(tau*beat*t);
  const edge='#182957', glow='#77fff3';
  const metal=gradient(['#fff','#e2f6ff','#86aedf']);
  const coat=gradient(growth.hair ? ['#f5f69b','#ffa04e','#fb5972'] : ['#73eeff','#1cb5ed','#3761c8']);
  const screen=gradient(['#253f76','#111b48','#152759']);
  const feet=both(side=>move(t=>turn(step(t)*side,19,-54),
    panel(11,-53,18,44,8,'#465b91',edge,4)+panel(4,-25,40,25,11,coat,edge,4)
    +panel(10,-46,19,10,4,metal,edge,2)+panel(4,-9,41,7,3,edge)+panel(11,-7,26,3,1,glow)
    +line('M13 -16 H29','#adf3ff',4)+line('M10 -4 H38',edge,4)));
  const hands=both(side=>group(at(42,-87),move(t=>turn(-arms(t,side)-15-6*wave(t)),
    panel(-9,0,18,45,9,'#4966a3',edge,4)+panel(-13,15,26,28,10,metal,edge,3)
    +path('M-7 42 Q-23 51 -9 63 L-7 53 H7 L10 63 Q22 52 7 42Z',coat,edge,3)
    +line('M-8 22H8 M-8 28H8','#6992c6',2)+panel(-6,35,12,4,2,glow)
    +dot(0,0,15,edge)+dot(0,0,11,coat)+dot(0,0,5,'#c7ffff'))));
  const body=panel(-41,-108,82,76,27,metal,edge,4)+panel(-26,-83,52,39,14,edge)
    +group(at(-8,-64,.77),bolt)+repeat(3,i=>panel(6,-73+i*7,10,4,2,i===0?'#ff8b52':glow))
    +line('M-24 -36 H24','#3b6ea9',3);
  const jets=growth.wings ? both(()=>panel(38,-88,24,49,9,'#ffaf3f',edge,3)
    +move(t=>at(49,-40,1,0,.7+.26*wave(t)),path('M-8 0 Q-8 18 0 25 Q8 18 8 0','#33fbff'))) : '';
  const eyes=both(()=>fade(t=>happy(t)?0:1,oval(27,-149,11,16,glow)+dot(24,-156,4,'white'))
    +fade(t=>happy(t)?1:0,line('M15 -145 Q26 -165 39 -145',glow,6))
    +line('M37 -130 L43 -130','#ff8e88',5));
  const head=move(t=>turn(tilt(t)+4*wave(t),0,-101),
    move(t=>turn(12*wave(t),0,-190),line('M0 -188 V-222',edge,7)
      +dot(0,-223,14,edge)+dot(0,-223,11,'#ff9b37')+dot(-3,-227,4,'#ffeda1'))
    +both(()=>panel(58,-167,28,43,11,coat,edge,4)+line('M79 -152 V-141','#8cfcff',4))
    +panel(-72,-200,144,103,40,metal,edge,4)
    +panel(-61,-185,122,75,31,screen,edge,3)
    +path('M-54 -157 Q-49 -182 -26 -179 H20 Q-23 -171 -54 -157','#5276af')
    +both(()=>panel(57,-160,4,15,2,'#83ecff')+dot(52,-181,2.7,'#4060a0')
      +line('M36 -106H47l7 -5','#658fc4',3))+line('M-36 -103H32','#f3ffff',3)
    +repeat(5,i=>panel(-15+7*i,-176,4,3,1,i===4?'#ffc959':'#67dfeb'))
    +eyes+line('M-9 -135 Q0 -124 9 -135',glow,4)
    +line('M-36 -192 H-13','white',4)
    +(growth.crown ? star(51,-186,1.13) : ''));
  return jets+feet+body+head+hands;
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
