// The same waterline is used by the animals, their reflections and the spray.
import { at, group, path, line, oval, dot, repeat, sin, tau, span } from '../../../rewards/stage.js';
import { sprite } from '../../paint.js';

export const surface = c => 32 + c.dy * .5;
export const blend = (a,b,f) => a+(b-a)*f;
export const beat = (c,name,f) => blend(...c.timeline[name],f);
export const deck = dy => at(0,0,Math.hypot(302,dy)/302,Math.atan2(dy,302)*180/Math.PI,1);

export function river(c) {
  const {s}=c;
  const deep=s.gradient(['#94f7cd','#148a91','#125679ba','#10385400']);
  const foam=s.gradient(['#affff2d9','#cdffef55','#b2faf500']);
  const pool='M16 3 Q60 -4 108 1 T178 0 T284 2Q230 21 222 47T239 158H61Q91 76 74 40T16 3Z';
  return group(at(0,surface(c)),path(pool,deep)
    +line('M16 3 Q60 -4 108 1 T178 0 T284 2','#c0ffed',3)
    +line('M52 6 Q105 37 78 132 M66 12Q118 40 95 132 M215 8Q186 25 212 144 M251 11Q204 15 227 144',foam,4)
    +line('M125 54h14m14 -19h18 M86 26h8 M171 67h15 M200 39h18','#a6f2f378',2)
    +s.move(t=>at(9*sin(t*tau),0),
      line('M42 13q18 -6 33 -2t45 -1 M180 8q18 5 37 2t32 1 M100 30q20 3 35 -1 M64 48h23 M164 21q12 4 22 1 M182 46h33 M142 6h12','#a9fff5a8',2)
      +line('M36 22h25 M119 18h16 M146 36h18 M198 33h11 M94 42h7 M218 24h7','#e7fff9',2)));
}

// Cut log, front facing the viewer. Roll the growth rings independently
// to show rotation during the balancing act.
export function log(s,r,angle=()=>0) {
  const bark=s.gradient(['#ffcc6d','#aa5930','#542b2e']);
  const sap=s.gradient(['#fff1a7','#ee994f']);
  return group(at(0,0,r/20),
    path('M-6 -19 L17 -28 C46 -30 47 7 28 11 L5 20Z',bark,'#4e302d',2)
    +line('M0 -16L22 -25 M10 -14L23 -19L33 -21 M16 -2L32 -8 M16 9L34 2','#ffbc68',2)
    +s.move(t=>at(0,0,1,angle(t)),
      dot(0,0,20,'#87492b')+dot(0,0,17,sap)
      +line('M4 16L3 11 0 7 M-15 -1L-10 -2 M14 -9L10 -6 M4 8C-5 14 -16 2 -8 -7C-2 -14 11 -10 10 -1C9 6 1 7 -3 4C-7 0 -2 -5 2 -2','#b16132',1.8)
      +dot(1,0,2,'#753430')));
}

// Split the painted snout along the lip so the top jaw can snap shut.
export function crocodile(c,snap=false) {
  const {s,uid,b}=c;
  const bite=t=>snap ? span(b('cross',t),.25,.78) : 0;
  const lift=t=>sin(Math.PI*bite(t))**2;
  const jaws=t=>span(bite(t),.1,.37)-span(bite(t),.45,.56);
  const ang=t=>-22*jaws(t), water=surface(c);
  const body=sprite('croc',-119,-16,170);
  const top=uid('croc-snout'), bottom=uid('croc-body');
  const eye=s.move(t=>at(14,-10,1,ang(t)),
    '<g clip-path="url(#'+top+')">'+body+'</g>'
    +dot(15,-9,4,'#ffde53')
    +s.move(t=>at(15+2*Math.tanh((c.point(t).x-123)/58),-9-lift(t)),oval(0,0,1.3,2.9,'#292032')));
  const flower=snap && c.seed%10===3 ? s.move(t=>at(10,-16-215*(1-span(bite(t),.5,1)),1,340*bite(t)),
    sprite('lotus',-14,-12,28)) : '';
  return '<defs><clipPath id="'+top+'"><path d="M7 -26H60V-2L25 1 7 -3Z"/></clipPath>'
    +'<clipPath id="'+bottom+'"><path d="M-125 -26H7V-3L25 1 60 -2V40H-125Z"/></clipPath></defs>'
    +s.move(t=>at((snap?98:139)+8*sin(tau*t)+9*lift(t),water-5-5*lift(t),1,-7*lift(t)),
      '<g clip-path="url(#'+bottom+')">'+body+'</g>'
      +s.fade(t=>jaws(t),path('M10 -4L44 -15 45 -2 23 0Z','#773a36')
        +repeat(5,i=>group(at(20+5*i,-1),path('M0 0L1 -5 3 0Z','#fff2c6'))))
      +eye+flower)
    +oval(108,water+10,47,5,'#0c496366')
    +line('M80 '+(water+5)+'q29 4 38 -1t21 -2','#cffffb',2);
}

export function leafySprig(x,y,k=1,angle=0) {
  return group(at(x,y,k,angle),
    path('M0 0Q-25 5 -34 -13 Q-9 -16 0 0 M-1 0Q2 -24 24 -22 Q17 1 -1 0Z','#328a63','#174843',1.6)
    +path('M0 0Q18 -8 34 3 Q19 10 0 0 M0 0Q-6 -29 -21 -24Q-20 -5 0 0Z','#87be43','#285635',1.6)
    +line('M-27 -10L0 0L18 -17 M-16 -20L0 0L27 3','#bed668',1.5));
}
