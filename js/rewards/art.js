import { at, group, ink, line, path, oval, dot, star, glint, repeat, turn, sin, tau } from './stage.js';

export const colors = ['#ff749e','#ffad62','#ffde66','#72e6bb','#6ac8ff','#b98aff'];
export const rainbow = repeat(6, i => group(at(0,0,1-i*.055),
  line('M-174 0 A174 174 0 0 1 174 0', colors[i], 11)));
export const cloud = path('M-49 5 C-55 -13 -39 -23 -25 -19 C-20 -50 24 -53 29 -21 C55 -27 65 6 39 9 L-37 9 Q-46 9 -49 5Z', '#fff')
  + line('M-32 4 H32', '#e9eaff', 5);
export const flower = color => repeat(5, i => group(turn(i * 72), oval(0, -9, 6, 9, color))) + dot(0,0,6,'#ffb537');
export const bubble = oval(0,0,21,21,'#c9ffff88','#fff',3)
  + line('M-14 -4 Q-12 -12 -3 -14', 'white', 4) + line('M6 16 Q13 14 15 9','#fe98df',3);
export const heart = path('M0 17 C-41 -11 -8 -29 0 -12 C9 -29 41 -11 0 17Z', '#ff6697','#d64587',2)
  + line('M-12 -7 Q-11 -11 -7 -10','#fff',3);
export const balloon = color => oval(0,0,21,26,color,ink,2.7)
  + path('M0 26 l-5 5 h10Z', color,ink,2) + line('M-13 -6 Q-12 -15 -5 -17','#fff',4);

export function butterfly({ move }) {
  const wing = oval(-12,-7,11,15,'#ff83bb',ink,2) + dot(-10,9,8,'#ffb64c') + dot(-13,-12,5,'#fff8c0');
  return [-1,1].map(side => move(t => at(0,0,side*(.6+.38*sin(t*tau*5)),0,1),wing)).join('')
    + oval(0,0,3,11,ink) + line('M0 -7 q0 -9 6 -9 M0 -7 q0 -9 -6 -9',ink,2);
}

export function sky(scene, kind = 'garden') {
  const palettes = {
    garden: ['#9fe4ff','#f2e6ff','#fff1d2'], peach: ['#ffc2cd','#ffead9','#fff4d1'],
    dream: ['#a8a6ff','#efcbff','#ffe7db'], sea: ['#94faef','#57c8ed','#3668c9'],
    night: ['#24265d','#6748ad','#d67eb5'],
  };
  const backdrop = path('M0 0H480V300H0Z', scene.gradient(palettes[kind]));
  if (kind === 'night') return backdrop + repeat(54, i => dot((i * 197) % 481, (i * 89) % 299, i%3*.65+.6,'#fffede'));
  if (kind === 'sea') return backdrop
    + repeat(4, i => path('M' + (i*144) + ' 0 l-165 300 h110 l86 -300Z', '#ffffff20'))
    + path('M0 232 Q109 194 255 256 Q381 283 480 215 V300 H0Z','#3c9bcb')
    + path('M0 258 Q127 310 284 259 Q387 217 480 253 V300 H0Z','#ffdfac');
  return backdrop + dot(381,57,38,'#fff6b8') + dot(381,57,31,'#ffdf84')
    + scene.move(t => at(52+32*t, 78,.91),cloud)
    + scene.move(t => at(441-34*t, 94,.81),cloud)
    + group(at(134,35,.47),cloud)
    + path('M0 181 Q95 120 230 225 Q370 133 480 162 V300 H0Z', kind === 'garden' ? '#95e7ce' : '#ead2ff')
    + path('M0 224 Q139 164 280 218 Q422 269 480 204 V300 H0Z', kind === 'garden' ? '#69cbb5' : '#bfa5ea')
    + path('M0 241 Q120 205 250 227 T480 235 V300 H0Z',kind === 'garden' ? '#b5efad' : '#f6deff')
    + repeat(14,i => group(at((i*71)%480, 268+i%5*7, .33+i%3*.14, i*11), flower(['#fff','#ff8ebc','#fff4a8'][i%3])));
}

export function sparkles(scene, count = 10) {
  return repeat(count, i => scene.move(t => at(38 + i * 113 % 418, 38 + i * 73 % 215 - 20*t,
    .62 + .45 * sin(t * tau * 2 + i * 5), 18 * sin(i+t*tau)), glint(0,0,1,i%3 ? '#fff' : '#fff491')));
}

export const rocket = path('M-34 -73 Q-85 -52 -78 6 L-36 -14 M34 -73 Q85 -52 78 6 L36 -14','#ff6989',ink,4)
  + path('M-40 0 Q-75 -126 0 -193 Q75 -126 40 0Z','#fffaf7',ink,5)
  + path('M-33 -150 Q-25 -172 0 -193 Q24 -172 33 -150Z','#ff6488',ink,4)
  + path('M-43 -17 H43 L39 1 H-39Z','#74d9fa',ink,4)
  + oval(0,-95,36,36,'#91e0ff',ink,4)
  + dot(0,-95,29,'#374079') + star(0,-32,.78);
export const flame = path('M-26 0 Q-38 26 0 83 Q39 26 26 0','#ff8651')
  + path('M-16 0 Q-21 25 0 54 Q21 25 16 0','#fff882');

export const cake = path('M-99 -72 H99 V-8 Q98 15 0 16 Q-99 15 -99 -8Z','#ff8cb4',ink,4)
  + path('M-99 -39 Q0 -11 99 -39 V-23 Q0 4 -99 -23Z','#ffe799')
  + path('M-100 -75 H100 V-48 Q88 -30 74 -47 Q67 -53 60 -41 Q45 -18 30 -43 Q15 -54 8 -33 Q-6 -23 -16 -40 Q-29 -57 -40 -42 Q-61 -19 -72 -48 Q-80 -38 -100 -51Z','#fff5eb',ink,3)
  + oval(0,-75,100,18,'#fff6ed',ink,3)
  + repeat(7,i => dot(-84+28*i,-69+5*sin(i/2),5,colors[i%6]));
export const castle = group(at(0,0), repeat(3, i => group(at((i-1)*106,0,i===1?1:.74),
  path('M-49 0 V-135 H49 V0','#fff2dd','#995ca1',4)
  + path('M-65 -133 L0 -229 L65 -133Z','#ef6da8','#995ca1',4)
  + path('M0 -226 V-266 L50 -248 L0 -239','#ffd84d','#995ca1',3)
  + path('M-16 -75 V-95 A16 16 0 0 1 16 -95 V-75Z','#8779df')
  + star(0,-163,1)))
  + path('M-156 -58 H156 V1 H-156Z','#ffe1f1','#995ca1',4)
  + path('M-34 0 V-35 A34 34 0 0 1 34 -35 V0','#9c66c1','#824799',4)
  + line('M0 -62V0','#ffc870',4));
