import { at, group, repeat, oval, path, line, dot, glint, span, outCubic, sin, cos, jump, tau } from '../../../rewards/stage.js';
import { light, moment } from './magic.js';

// Stretch from the horn into a soap film around the guide. At the far
// side the rim splits into drops while the guide lands on the ledge.
function bubble(c,t) {
  const {b}=c;
  const h=c.anchor('horn',t),p=c.point(t);
  const a=outCubic(b('act',t)),u=b('cross',t);
  const x=h.x+(p.x-h.x)*a,y=h.y+(p.y-h.y-66)*a;
  const f=a*(1+.08*jump(b('react',t)))+.14*span(u,.75,.9);
  const k=1+.045*sin(29*t)+.06*jump(b('react',t));
  return at(x,y,f/k,8*sin(16*t),f*k);
}
function film(c,art) {
  const {s,b}=c;
  return s.fade(t=>span(b('act',t),0,.1)*(1-span(b('cross',t),.86,.91)),
    s.move(t=>bubble(c,t),art));
}
export default {
  emitter:'horn',exit:'bypassed',sound:'boing',
  beats:{act:540,react:350,cross:1370},
  cues:[['cross',.22,'flutter'],['cross',.88,'spray']],
  obstacle(c) {
    // Tall flower stalks fill the gap. A passing bubble bends them.
    const {s,b}=c;
    return repeat(3,i=>{
      const x=97+i*52, y=c.dy*x/302-22+(i===1?-6:4);
      const paint=s.gradient(['#fff9e5','#ff8a9b','#ac2771']);
      return s.move(t=>at(x,y+88,1,7*(i-1)+10*jump(span(b('cross',t),.16+i*.14,.55+i*.14))),
        line('M6 156C26 30 -39 7 0 -88','#155775',8)
        +line('M6 156C26 30 -39 7 0 -88','#8acf7f',4)
        +path('M-12 -34Q-40 -36 -34 -64Q-8 -55 -12 -34M-12 -25Q-2 -55 18 -52Q18 -27 -12 -25M-4 44Q-16 10 -41 17Q-30 46 -4 44M-5 38Q21 39 22 3Q-6 10 -5 38',
          '#61ba88','#a1ea7a',1.4)
        +repeat(6,j=>group(at(0,-88,1,60*j+10),oval(0,-11,7,12,paint,'#ffe9b2',1.3)))
        +dot(0,-88,9,'#ffb835')+dot(-2,-90,4,'#ffffbc'));
    });
  },
  act(c) {
    const {s}=c;
    const sheen=s.gradient(['#cbfffcd4','#87c9fd40','#efc2ff1f','#ffbaee8f']);
    const rim=s.gradient(['#9ee3ff','#fff8c4','#f893fd','#8bf9ff']);
    const burst=moment(c,'cross',.88);
    const centre=c.point(burst);
    return film(c,oval(0,0,108,91,sheen,rim,4))
      +repeat(12,i=>{
        const angle=i*tau/12;
        const f=t=>span(t,burst,burst+.13);
        return s.fade(t=>jump(f(t)),s.move(t=>{
          const u=f(t);
          return at(centre.x+cos(angle)*(114+39*u),centre.y-66+sin(angle)*(89+48*u)+91*u*u,.5+u*.44);
        },dot(0,0,5,'#c6fbffac')+dot(-1,-2,2,'#fff')));
      });
  },
  front(c) {
    const {s}=c;
    return light(c)+film(c,line('M-90 -32Q-75 -65 -36 -75','#fffc','9')
      +line('M-26 -78Q-19 -80 -4 -80M74 51Q49 75 4 80','#fff9d8',5)
      +line('M-94 -24Q-104 -5 -93 20M96 16Q89 37 78 44','#9ce9ff',4)
      +s.move(t=>at(91*cos(t*9),76*sin(t*9),.77,180*t),glint(0,0,1)));
  },
  cross(t,c) {
    const {b,dy}=c;
    const u=b('cross',t),lift=26*outCubic(b('react',t));
    const f=u-.032*sin(u*tau);
    const x=302*f;
    const y=dy*f-lift*(1-span(u,.78,1))-41*jump(u)+jump(u)*sin(u*tau*2.5)*7;
    if(lift>4&&u<1) return {x,y,pose:u>.88?'leap':'ride',lean:7*sin(u*tau*1.5)};
    return {x,y};
  }
};
