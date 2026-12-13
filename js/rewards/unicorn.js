// A little pony facing right. Its origin is halfway between the hooves.
// Head, ears, eyes, mane, legs, wings and tail have separate pivots.
import { at, turn, group, ink, path, oval, dot, line, star, glint, sin, tau, stage } from './stage.js';

export function pony(scene, { wings = false, beat = t => t * 2, lift = () => 0,
  stride = () => 0, nod = () => 0, wave = () => 0, happy = () => false,
  crown = false, hair = ['#ff96c0', '#ed78dd', '#965aee'] } = {}) {
  const { gradient, move, fade } = scene;
  const fur = gradient(['#fff', '#fffafa', '#e3d8ff']);
  const pink = gradient(hair);
  const gold = gradient(['#fff6a1', '#ffbc49', '#ff8b67']);
  const iris = gradient(['#2c1749', '#63339a', '#58baff']);
  const bob = t => sin(beat(t) * tau);
  const tail = move(t => turn(10 * bob(t) + lift(t) * 18, -45, -61),
    path('M-42 -58 C-63 -48 -42 -6 -87 -8 Q-104 -10 -105 -22 Q-88 -16 -88 -29 Q-111 -22 -117 -40 C-86 -31 -108 -107 -43 -72 Z', pink, ink, 4)
    + path('M-51 -65 C-83 -83 -81 -42 -98 -40 C-83 -34 -78 -50 -76 -56 Q-79 -38 -89 -34 C-66 -32 -77 -66 -51 -60', '#ffdd83')
    + path('M-54 -54 C-67 -50 -61 -9 -95 -15 C-60 -3 -59 -38 -54 -54', '#75eeea')
    + line('M-84 -62 Q-76 -74 -66 -71', '#fff4f6', 4));
  function leg(x, far, front) {
    const sign = (far ? -1 : 1) * (front ? 1 : -1);
    const bend = t => lift(t) * (front ? 42 : -40) + stride(t) * sign + (front && !far ? wave(t) : 0);
    return group(at(x, -47), move(t => turn(bend(t)),
      path('M-12 0 L-11 38 Q-10 48 -3 47 L10 47 Q18 46 15 38 L9 1', far ? '#c8b7ef' : fur, ink, 4)
      + path('M-11 33 Q0 37 14 32 L16 40 Q17 48 10 48 L-4 48 Q-12 48 -11 33Z', far ? '#9a6aca' : '#e98cdb', ink, 3)
      + line('M-5 40 L0 41', '#ffe4fa', 3)));
  }
  const body = path('M-54 -42 Q-64 -88 -17 -87 C8 -84 9 -90 21 -113 L58 -93 Q60 -57 45 -39 Q29 -20 -10 -23 Q-39 -19 -54 -42Z', fur, ink, 4)
    + path('M-49 -45 Q-12 -20 36 -45 Q7 -14 -40 -31Z', '#e5d6ff')
    + star(-34, -58, 0.6) + glint(-43, -69, 0.38, '#eb75be') + dot(-22, -62, 2.4, '#a35cef');
  const wing = wings ? move(t => turn(25 * bob(t) + 10 * lift(t), 6, -63),
    path('M9 -62 C2 -92 -20 -84 -43 -107 Q-52 -95 -33 -81 Q-49 -86 -47 -77 Q-42 -69 -26 -67 Q-40 -64 -33 -57 Q-14 -45 9 -62Z', gradient(['#fff','#b7f5ff','#b599ff']), ink, 3.5)
    + line('M-29 -88 Q-21 -77 -10 -75 M-24 -70 L-15 -68', '#fff', 4)) : '';
  const mane = move(t => turn(bob(t) * 5, 6, -116),
    path('M23 -133 Q-3 -148 -22 -123 C-36 -103 -24 -102 -47 -96 Q-38 -82 -21 -90 Q-22 -80 -36 -79 C-12 -59 5 -86 9 -108Z', pink, ink, 4)
    + path('M-8 -123 Q-13 -98 -37 -96 Q-18 -89 -8 -106 L-15 -90 Q-2 -99 1 -115', '#ffdb80')
    + line('M-18 -82 Q-10 -81 -6 -89', '#8cf4eb', 4));
  const ear = move(t => turn(8 * bob(t), 12, -141),
    path('M7 -127 Q-15 -138 -9 -168 Q-6 -177 8 -167 Q25 -158 25 -141', fur, ink, 4)
    + path('M9 -139 Q-1 -147 -2 -161 Q11 -155 14 -144Z', '#ff9fbc'));
  const horn = path('M53 -144 L81 -187 Q84 -191 86 -185 L83 -133Z', gold, ink, 4)
    + line('M74 -173 Q78 -166 84 -165 M66 -161 Q71 -153 83 -151', '#d67150', 3)
    + line('M66 -152 L80 -176', '#fff1aa', 3);
  const face = path('M2 -110 Q-2 -146 37 -153 Q80 -159 89 -118 Q91 -110 101 -104 Q119 -91 102 -75 Q88 -62 60 -69 Q17 -66 6 -89 Q1 -97 2 -110', fur, ink, 4)
    + path('M70 -88 Q77 -110 99 -102 Q117 -89 100 -77 Q87 -68 68 -73Z', '#ffe1ef')
    + oval(96,-94,3,2.4,ink) + oval(35,-88,12,6,'#ffb0ca')
    + line('M28 -88 l2 -2 M35 -88 l2 -2 M42 -88 l2 -2', '#fff0f8', 2)
    + line('M68 -86 Q75 -76 86 -84', ink, 3.5);
  const smile = t => happy(t) || (beat(t) % 3 > 2.75);
  const eye = fade(t => smile(t) ? 0 : 1,
    oval(49, -106, 13, 16, iris, '#3c2053', 3) + dot(53,-113,5.7,'white') + dot(44,-102,3.3,'white')
    + line('M38 -114 Q31 -115 31 -120 M42 -120 L38 -126', '#43204f', 3.6))
    + fade(t => smile(t) ? 1 : 0, line('M36 -101 Q47 -121 59 -103 M39 -106 L33 -110', ink, 4.5));
  const forelock = path('M7 -147 Q20 -177 58 -158 Q78 -150 84 -132 C67 -126 51 -129 43 -140 Q44 -129 52 -126 C30 -118 16 -132 18 -137 Q17 -121 1 -118 Q-8 -133 7 -147Z', pink, ink, 3.8)
    + path('M19 -148 Q33 -166 52 -156 Q73 -149 77 -136 Q61 -149 47 -148 Q41 -147 48 -145 Q30 -143 19 -148', '#ffdc89')
    + line('M20 -141 Q26 -132 37 -132 M59 -142 L67 -138', '#ffe5ff', 3.5)
    + star(6, -131, 0.73);
  const tiara = crown ? group(at(29,-161,.74,-8),
    path('M-24 3 L-31 -26 L-12 -15 L0 -36 L13 -14 L30 -24 L23 5Z', gold, ink, 4)
    + dot(0,-12,7,'#f15692') + glint(-2,-14,.34)) : '';
  const head = move(t => turn(nod(t) + 3 * bob(t), 29, -85),
    horn + face + eye + ear + forelock + tiara);
  return tail + leg(-22, true, false) + leg(43, true, true) + body
    + leg(-42, false, false) + leg(25, false, true) + mane + wing + head;
}

export function portrait(growth) {
  const scene = stage();
  return scene.compose(pony(scene, growth), '-130 -202 260 212').still(.15);
}
