// A winged horse facing right. Its origin is halfway between the hooves.
// Head, ears, eyes, mane, legs, wings and tail have separate pivots.
import { at, turn, group, repeat, path, oval, dot, line, glint, sin, tau, stage } from './stage.js';

const ink = '#4c4669';

export function pony(scene, { wings = false, beat = t => t * 2, lift = () => 0,
  stride = () => 0, nod = () => 0, wave = () => 0, happy = () => false,
  crown = false, hair = ['#fbebd9', '#b6b9ee', '#867dc0', '#433568'] } = {}) {
  const { gradient, move, fade } = scene;
  const fur = gradient(['#fffefa', '#f7f6fc', '#bdbed9']);
  const pink = gradient(hair);
  const gold = gradient(['#fff8cd', '#efc276', '#aa7429']);
  const iris = gradient(['#2c1749', '#63339a', '#58baff']);
  const bob = t => sin(beat(t) * tau);
  const tail = move(t => turn(6*bob(t)+lift(t)*13,-48,-86),
    path('M-48 -90 C-91 -127 -86 -47 -128 -47 Q-117 -36 -103 -42 Q-92 -28 -115 -23 Q-95 -13 -78 -40 Q-84 -23 -91 -20 C-48 -39 -79 -82 -48 -80Z',pink,ink,2)
    +line('M-61 -90 C-80 -100 -87 -41 -115 -45 M-77 -67 Q-80 -42 -98 -32','#ffebda',2));
  function leg(x, far, front) {
    const sign = (far ? -1 : 1)*(front ? 1 : -1);
    const bend = t => lift(t)*(front ? -50 : 26) + stride(t)*sign + (front && !far ? wave(t) : 0);
    const knee = t => (front ? 1 : -1)*Math.max(0,-bend(t)*sign)*.68;
    const coat = far ? '#aaa9cd' : fur;
    return group(at(x,-74),move(t=>turn(bend(t)),
      path('M-12 0 Q-13 18 -6 33 L-6 39 Q0 44 6 37 L11 4',coat,ink,2)
      +group(at(0,36),move(t=>turn(knee(t)),
        path('M-6 0 L-5 32 L6 31 L5 0',coat,ink,2)
        +path('M-5 27 L6 27 L13 38 H-6Z',gold,ink,1.8)))));
  }
  const body = path('M-55 -69 Q-61 -100 -31 -101 C9 -94 11 -98 28 -144 L60 -127 C49 -97 67 -83 47 -64 Q18 -46 -22 -54 Q-50 -54 -55 -69Z',fur,ink,2.4)
    +path('M-43 -63 Q-10 -52 30 -68 Q8 -45 -43 -63','#ada9ca77')
    +line('M-48 -87 Q-42 -99 -26 -95 M35 -109 Q28 -85 17 -79','#fff',3)
    +glint(-34,-78,.56,'#c69655')+glint(-26,-86,.24,'#866ab8');
  const feather=gradient(['#fff9e4','#b9d1f6','#8c81bb']);
  const wing = wings ? move(t => turn(23*bob(t)+10*lift(t), 11,-87),
    repeat(7,i=>group(at(11,-87,1-i*.045,13*i-18),
      path('M1 1 Q-68 5 -86 -52 Q-60 -34 -19 -28 Q2 -19 1 1',feather,'#8785ad',1.5)
      +line('M-68 -34 Q-50 -15 -13 -10','#fff',1.6)))
    +path('M11 -86 Q-18 -81 -26 -101 Q-4 -105 12 -94Z',fur)) : '';
  const mane = move(t => turn(bob(t)*4, 33,-140),
    path('M42 -149 C-7 -168 1 -115 -62 -124 Q-56 -114 -32 -111 Q-42 -105 -56 -108 Q-43 -91 -12 -107 Q-20 -97 -41 -93 Q7 -76 24 -118Z',pink,ink,2)
    +line('M18 -137 Q-8 -110 -45 -118 M4 -117 Q-8 -96 -29 -96','#f9e3ca',2));
  const ear = move(t => turn(7*bob(t),30,-153),
    path('M27 -144 Q12 -158 18 -176 Q37 -168 38 -151',fur,ink,2)
    +path('M28 -152 L22 -169 Q34 -162 32 -153','#dfa4af'));
  const horn = path('M57 -147 L94 -192 L71 -140Z',gold,ink,2)
    +line('M76 -168 L81 -165 M68 -158 L76 -155 M62 -151 L72 -147','#ae7e45',1.6);
  const face = path('M17 -122 Q13 -151 42 -155 Q60 -163 74 -142 L100 -115 Q108 -105 98 -97 Q90 -91 81 -97 L54 -108 Q27 -102 24 -119',fur,ink,2.4)
    +path('M82 -98 Q81 -112 96 -116 Q108 -104 96 -98 Q89 -93 82 -98','#d8c6ce')
    +oval(96,-108,2.5,2,ink)+line('M79 -104 Q84 -99 90 -100',ink,2);
  const smile = t => happy(t) || (beat(t) % 3 > 2.75);
  const eye = fade(t=>smile(t)?0:1,oval(56,-132,6.6,7.3,iris,ink,1.5)
    +dot(58,-135,2.5,'white')+line('M46 -140 Q53 -136 62 -138',ink,2))
    +fade(t=>smile(t)?1:0,line('M47 -133 Q54 -127 62 -133',ink,2.8));
  const forelock = path('M18 -143 Q31 -170 64 -152 Q71 -143 81 -135 Q64 -132 53 -145 Q30 -143 25 -128Z',pink,ink,2)
    +line('M31 -151 Q48 -160 65 -144','#fbe9d8',1.8);
  const tiara = crown ? group(at(29,-161,.74,-8),
    path('M-24 3 L-31 -26 L-12 -15 L0 -36 L13 -14 L30 -24 L23 5Z', gold, ink, 4)
    + dot(0,-12,7,'#f15692') + glint(-2,-14,.34)) : '';
  const head = move(t => turn(nod(t) + 3 * bob(t), 33, -126),
    horn + face + eye + ear + forelock + tiara);
  return tail + leg(-22, true, false) + leg(43, true, true) + body
    + leg(-42, false, false) + leg(25, false, true) + mane + wing + head;
}

export function portrait(growth) {
  const scene = stage();
  return scene.compose(pony(scene, growth), '-136 -206 272 216').still(.15);
}
