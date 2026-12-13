import { at, group, turn, line, path, oval, dot, glint, repeat, tau, sin, ease, span, jump } from '../rewards/stage.js';
import { panel } from '../rewards/characters.js';
import { flower } from '../rewards/art.js';
import { pulse, scatter } from './engineering.js';

const place=(x,y,k,shape,angle=0)=>group(at(x,y,k,angle),shape);
const edge='#204064', ivory='#fffabd';
const scales=(n)=>repeat(n,i=>path('M'+(-10+i*12)+' 0l6 -11 8 13Z','#ffc75e',edge,1.8));

function dragon(s,p) {
  const jade=s.gradient(['#a9ffce','#33dfc1','#00809a','#146095']);
  const velvet=s.gradient(['#fff9ab','#ffb957','#ff6579']);
  const wing=(side)=>s.move(t=>{
    const f=sin(p(t)*tau*4.5+side*.36);
    return at(-25,13,side===1?1:.85,13+f*20+side*15,.28+.66*f);
  },path('M0 5C-21 -69 -78 -108 -128 -91Q-95 -71 -123 -42Q-76 -49 -86 -11Q-54 -30 -45 2Q-22 -8 0 5Z',velvet,edge,3)
    +line('M-3 -1 Q-54 -110 -126 -91 M-47 -61 Q-77 -71 -121 -43 M-47 -61 Q-76 -44 -86 -12 M-47 -61 Q-39 -24 -45 0','#147a91',4)
    +line('M-12 -20 Q-49 -95 -110 -92','#b0ffdb',3)+glint(-47,-62,.65,ivory));
  const tail=s.move(t=>turn(14*sin(3*tau*p(t)),-35,24),
    path('M-18 5 Q-66 3 -98 42 T-164 34 Q-146 82 -95 60 T-21 51',jade,edge,3)
    +path('M-143 53 Q-177 46 -180 15 Q-147 11 -143 53Z',velvet,edge,2)
    +line('M-131 61Q-110 69 -90 51','#a4ffd6',3)
    +place(-104,46,.82,scales(5),-32));
  const paw=(x,y,angle)=>s.move(t=>turn(angle+13*sin(3*tau*p(t)),x,y),
    place(x,y,1,path('M-13 0Q-16 24 -7 33L17 32Q26 24 11 18L9 -4',jade,edge,3)
      +repeat(3,j=>oval(1+j*7,30,3,5,ivory,edge,1))));
  const head=s.move(t=>turn(5*sin(3*tau*p(t)),61,11),place(78,-24,1,
    path('M-12 -20Q-47 -36 -45 -60Q-25 -37 1 -40Z',ivory,edge,2.4)
    +path('M-24 -8L-57 -21 -52 3 -65 10 -32 23Z',velvet,edge,2)
    +path('M-34 2 C-43 -38 16 -50 31 -11 Q57 -10 54 11 Q54 30 18 29 Q-26 35 -34 2Z',jade,edge,3)
    +path('M-22 12 Q14 24 49 12 C46 32 -9 36 -22 12',ivory)
    +line('M-4 9Q22 21 51 9',edge,2.8)
    +path('M12 15l4 8 6 -7Z','white')
    +oval(7,-8,12,16,ivory,edge,2)+oval(11,-9,7.2,12,edge)+dot(13,-14,3.8,'#fff')
    +line('M-5 -23q7 -7 17 -4','#018192',4)+dot(41,1,2.8,edge)
    +repeat(3,j=>dot(-19+j*6,1-j%2*4,2.4,'#a8ffe1'))
    +path('M-23 -22Q-42 -23 -50 -42Q-27 -43 -13 -29',jade,edge,3)
    +oval(-35,-27,4,8,'none','#ffda54',3)));
  return tail+wing(-1)+paw(26,21,-24)
    +path('M-56 17Q-36 -9 9 2Q41 13 49 -20L80 2 Q67 72 -14 59Q-68 56 -56 17Z',jade,edge,3)
    +path('M-28 39 Q44 46 62 -1L77 1 Q62 70 -13 56Z',ivory)+head
    +path('M-32 1H24L19 19Q-4 29 -31 17Z','#b23770','#ffdc6b',3)
    +line('M-20 1h32','#ffda5c',6)+paw(-15,35,27)+wing(1)
    +dot(-26,12,8,'#ffb835',edge,2)+glint(-26,11,.59);
}

export function companionRide(s,kind,p,x,y) {
  if(kind==='dragon') {
    // Approach from the sky, line up the saddle, carry the rider and peel away.
    const enter=t=>1-ease(p(t),0,.29), exit=t=>ease(p(t),.75,1);
    return s.move(t=>at(x(t)-375*enter(t)+332*exit(t),y(t)+2-350*enter(t)-420*exit(t),
      .86-.5*(enter(t)+exit(t)),22*enter(t)-29*exit(t)),dragon(s,p))
      +scatter(s,t=>span(p(t),.17,.43),x(0),y(0)-15,77,'#ffef87',false,8);
  }
  if(kind==='whale') {
    const blue=s.gradient(['#6da4d7','#1e598b','#19386c']);
    return s.move(t=>at(x(t),y(t)+6+182*(1-pulse(p(t),.08,.94)),1,6*sin(tau*p(t))),
      path('M-51 26Q-78 49 -107 14L-112 44Q-137 39 -144 20Q-147 68 -94 69L-40 74Z',blue,edge,3)
      +oval(0,43,80,54,blue,edge,3)
      +path('M-72 60 Q-20 30 78 46Q69 105 -24 94Z','#ecfbff')
      +line('M33 40 Q39 59 79 48',edge,3)+dot(42,27,6,edge)+dot(43,24,2.4,'white')
      +s.move(t=>turn(sin(p(t)*tau*3)*25,-29,36),oval(-48,44,29,12,blue,edge,3))
      +repeat(5,i=>line('M'+(-18+i*11)+' 61 l8 27','#8cceeb',2)));
  }
  return '';
}

export function braid(s,p,x,y,mid) {
  const lock=path('M-5 -5 Q-17 -23 0 -29 Q17 -23 5 -5Z','#f1b245','#8a4c46',2)+dot(0,-16,3,ivory);
  // A lengthening plait joins the hair to the hook and shortens on landing.
  const extent=t=>pulse(p(t),.06,.92);
  const twist=t=>{
    const dx=mid-x(t)+20,dy=y(t)-110;
    return at(x(t)-20,y(t)-80,1,Math.atan2(dx,dy)*180/Math.PI,Math.hypot(dx,dy)*extent(t)/162);
  };
  return place(mid,30,1,line('M0 -46V-9','#774268',6)+oval(0,0,13,13,'none','#ffe38a',6)+lock)
    +s.move(twist,line('M0 0 V-162','#0f1524',11)
      +repeat(16,i=>place(0,-i*10-5,1,oval(0,0,4.6,8.5,i%2?'#594558':'#3e2e46','#15142b',1),i%2?34:-34))
      +repeat(4,i=>place(1,-10-40*i,.38,flower('#fff4bb'))));
}

export function magicSteps(s,kind,p,dy) {
  const ruby=kind==='bloom';
  const color=ruby?'#ef5f8e':'#55e8ef';
  const block=ruby ? repeat(7,i=>place(0,16,.91,group(turn(i*360/7),oval(0,-16,11,22,
    s.gradient(['#ffedf8','#fa70a7','#af2976']),'#be397b',1.3))))
    +oval(0,1,29,8,'#ffdd79','#e78a46',2)+line('M-15 -1h25','#fff4ba',3)
    :path('M-33 0L-19 -9H16L34 0L0 43Z',s.gradient(['#fbffff',color,'#5158d5']),'#4874b5',1.5)
      +path('M-27 4L-8 6 0 40Z M7 5L22 4 12 16Z','#ffffffa8')+line('M-31 0H31','#fff',3);
  return repeat(4,i=>{
    const x=70+i*54, y=dy*x/302-43*jump(x/302);
    const rise=t=>ease(p(t),.14+i*.066,.326+i*.066);
    return s.move(t=>at(x,y+128*(1-rise(t)),.48+.52*rise(t),30*(1-rise(t))),block)
      +scatter(s,t=>span(p(t),.22+i*.066,.48+i*.066),x,y,42,ruby?'#ffd965':color,false,6);
  });
}

export function magicTrail(s,p,x,y,colors) {
  return s.fade(t=>pulse(p(t),.1,.96),repeat(17,i=>{
    const lag=(i+1)*.012;
    return s.move(t=>at(x(Math.max(0,t-lag))-18,y(Math.max(0,t-lag))-6+12*sin(i*3.7+t*16),
      (.88-i*.042)*(.9+.16*sin(i+t*21)),i*97+t*210),glint(0,0,1,colors[i%colors.length]));
  }));
}
