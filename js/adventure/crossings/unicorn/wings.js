import { at, repeat, path, line, dot, span, jump, glint, outCubic, sin, tau, keys } from '../../../rewards/stage.js';
import { light, beacon, envelope, moment } from './magic.js';

// Flutter against the wind before the ledge, glide, push off a second
// time and bring the hooves down. The wing rotations live on the guide.
const lift=keys([[0,0],[.24,48,outCubic],[.44,33],[.64,55,outCubic],[.81,43],[1,0]]);
const lean=keys([[0,-5],[.23,-7],[.42,6],[.56,-8],[.8,7],[.93,-6],[1,0]]);
export default {
  emitter:'horn',exit:'bypassed',sound:'flutter',
  beats:{act:430,react:450,cross:1360,land:380},
  cues:[['cross',0,'whoosh'],['cross',.45,'flutter'],['cross',.81,'whoosh']],
  obstacle(c) {
    // A silk streamer at the cliff edge responds to the test downstroke.
    const {s,b}=c;
    return line('M74 2V-48','#7e4f54',4)+line('M73 1V-47','#f7c887',1.8)
      +dot(74,-48,5,'#ffec9e')
      +s.move(t=>{
        const wind=jump(b('react',t))+jump(span(b('cross',t),0,.31));
        return at(75,-43,1,34-wind*55+6*sin(14*t)*wind);
      },path('M0 0 L40 -2 31 6 40 14 0 11Z',s.gradient(['#ff9983','#b62371']),'#ffd480',1.2)
        +path('M4 0L12 6 4 11H10L18 6 10 0Z','#fff2c2'));
  },
  act(c) {
    const {s,b}=c;
    const wind=repeat(3,i=>{
      const along=t=>span(b('react',t)+b('cross',t),.05+.13*i,.92+.16*i);
      return s.fade(t=>.85*jump(along(t)),s.move(t=>{
        const f=along(t);
        return at(-5-90*f,2-6*i-13*jump(f),1,-5+27*f);
      },line('M-3 -5C-18 -9 -5 -20 2 -10S21 -1 49 -6','#f6f9ff',2.2)));
    });
    const tail=repeat(4,i=>{
      const along=t=>span(b('cross',t),.07*i,.69+.07*i);
      return s.fade(t=>jump(along(t)),s.move(t=>{
        const p=c.point(Math.max(0,t-.021*(i+1)));
        return at(p.x-58,p.y-41+sin(t*tau*2+i)*13,.58-.08*i,45*(t*8+i));
      },glint(0,0,1,i%2?'#ffffff':'#ffce87')));
    });
    return wind+tail+c.effect('dust',-14,0,moment(c,'react',.24),.135)
      +c.effect('leaves',-39,-8,moment(c,'react',.16),.21,{color:'#a7e779',count:5})
      +(c.growth.wings?'':c.effect('leaves',291,c.dy-77,moment(c,'land'),.078,{color:'#f9ecff',count:6}));
  },
  front(c) {
    const {s,b}=c;
    return light(c)+s.fade(t=>envelope(b('act',t)+b('react',t),0,.13,1,1.35),
      repeat(5,i=>s.move(t=>{
        const a=c.anchor('horn',t),z=c.anchor('back',t);
        const f=span(b('act',t),.035*i,.84+.035*i);
        return at(a.x+(z.x-a.x)*f,a.y+(z.y-a.y)*f-24*jump(f),
          .53-.09*i,120*f);
      },beacon)));
  },
  cross(t,c) {
    const u=c.b('cross',t);
    if(u===0||u===1) return {x:302*u,y:c.dy*u};
    const f=u+.035*sin((u-.5)*tau);
    return {x:302*f,y:c.dy*f-lift(u),pose:'leap',lean:lean(u)};
  }
};
