// The panorama is a CSS background. These transparent layers are in the same
// 960 × 348 coordinate space as the route and move at fractions of its speed.
import { at, group, path, line, dot, oval, glint, repeat, sin, tau } from '../rewards/stage.js';

function flock(s,cam,progress) {
  const birds=repeat(5,i=>{
    const d=(i+1)>>1;
    const flap=t=>.28+.86*sin(12*tau*progress(t)+i*.83);
    return group(at(-d*32, (i%2?1:-1)*d*10,.83-d*.1),
      s.move(t=>at(0,0,1,-7,flap(t)),
        path('M-25 -10 Q-7 -11 0 -2 Q10 -16 24 -13 Q9 -10 1 4 Q-9 -6 -25 -10','#25374a'))
      +path('M-7 0 L12 -1 L-3 3Z','#283445'));
  });
  return s.move(t=>at(730-.185*cam(t)+290*progress(t),68-19*progress(t),.74),birds);
}

function traffic(s,cam,progress) {
  const trail=s.gradient(['#74dcff00','#e6ffff'],true);
  const hull=s.gradient(['#fff9e8','#839ab4','#21344c']);
  return repeat(3,i=>s.move(t=>at((1220+267*i-cam(t)*.12+(i===1?-280:265)*progress(t)*4)%1280-145,
    45+i*27-22*progress(t),(i===1?-.7:.55)+i*.06, i===1?5:-5,.48+i*.13),
    path('M-190 0L-24 -3V3Z',trail)
    +path('M-41 -6 L-9 -3 L9 -10 L29 -7 L47 0 L19 5 L-30 4Z',hull,'#243448',1.2)
    +line('M9 -6H23L32 -3','#15344b',2.4)+dot(-30,0,5,'#8effff')+dot(-30,0,2,'white')));
}

// Minute shifts in the ambient light continue while the child thinks.
// Only the crossing moves the camera, wildlife and travel effects.
function air(id) {
  const snow=id==='penguin', petal=id==='princess';
  return repeat(3,n=>{
    const color=snow?'#e7faff':id==='robot'?'#9dfbff':'#ffeba0';
    const speck=petal ? path('M-4 -1 Q0 -5 5 -1 Q2 5 -4 -1','#f6acac')
      :dot(0,0,4,color+'35')+dot(0,0,1.7,color);
    return '<g class="air air-'+n+'">'+repeat(snow?19:8,i=>group(at((i*179+n*143)%968,
      (i*81+n*103)%345,.53+((i*5+n)%9)*.073,i*169),speck))+'</g>';
  });
}

export function vista(stage,id,cam,progress) {
  const s={...stage,move:(fn,art)=>stage.move(t=>fn(progress(t)),art),fade:(fn,art)=>stage.fade(t=>fn(progress(t)),art)};

  const ice=id==='penguin', tech=id==='robot', grove=id==='fox';
  const shade=s.gradient(['#041c3400','#0b1c340c','#051c3661','#05152aab']);
  const wash=path('M0 0H960V348H0Z',shade);
  const mist=s.gradient(['#d0edff00','#d0edff26','#d0edff00']);
  const haze=stage.move(t=>at(-cam(t)*.08,0),repeat(6,i=>oval(250*i,201+(i%3)*18,222,21,mist)));
  const light=grove?stage.move(t=>at(-cam(t)*.045,0),
    repeat(4,i=>group(at(i*68,-15,1,-32),path('M0 0 L25 0 L80 382 L-10 382Z',
      s.gradient(['#fff2b433','#ffeacf00']))))) : '';
  const reflections=stage.move(t=>at(-cam(t)*.26,0),repeat(58,i=>
    group(at(i*193%2050,273+i*27%79),line('M0 0h'+(i%7*4+7),'#fff7dd65',1.4))));
  const aurora=ice?s.fade(t=>.47+.25*sin(t*tau),
    path('M0 3 Q153 16 302 57 T586 59 T960 1 V35 Q670 112 486 94 T0 55Z',
      s.gradient(['#74ffef00','#69ffe51f','#83fff257','#7efbff00']))
    +repeat(19,i=>glint(i*251%960,i*41%115,.17+i%4*.046,'#e4fdff'))) : '';
  return wash+light+aurora+haze+(tech?traffic(stage,cam,progress):reflections+(ice?'':flock(stage,cam,progress)))+air(id);
}
