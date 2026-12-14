import { at, group, path, line, oval, repeat, span, jump, sin, tau, outElastic, outCubic } from '../../../rewards/stage.js';
import { leafySprig, beat, blend } from './jungle.js';

// Contact, recoil and take-off share the cap's exact compression curve.
const height=c=>c.dy*.5+6;
const squash=(c,t)=>outCubic(span(c.b('react',t),0,.68))-outElastic(span(c.b('react',t),.68,1)*.25+.75*span(c.b('cross',t),0,.58));

function mushroom(c) {
  const {s}=c;
  const stem=s.gradient(['#92534a','#ffe8a5','#ffc977','#995142'],true);
  const ruby=s.gradient(['#fff1c1','#ff875b','#df324e','#6a2452']);
  const cap=path('M-65 33Q-41 -1 0 0T66 33Q59 48 0 46T-65 33Z',ruby,'#5d2f47',3)
    +path('M-65 33Q-15 48 66 33C54 61 -55 62 -65 33Z','#ffcf81','#793a4d',2)
    +repeat(11,i=>line('M'+(-56+i*11)+' 39l'+(3-i*.6)+' '+(5+(5-Math.abs(5-i))), '#b45d4d',2))
    +line('M-59 32Q-9 44 60 33','#ffede2',2)
    +repeat(8,i=>{
      const x=[-47,-35,-16,3,18,44,31,-6][i], y=[25,15,12,22,10,26,18,29][i];
      return oval(x,y,i%3+4,i%3+2,'#fff6c4','#ffcb83',1.2);
    })
    +line('M-21 7Q-9 3 4 4','#fffae5',2);
  return s.move(t=>{
    const f=squash(c,t);
    return at(141,height(c)+96,1+.21*f,-4*f,1-.34*f);
  },group(at(0,-96),
    path('M-12 42Q-3 72 -22 101H19Q7 76 13 42Z',stem,'#743b38',2)
    +path('M-12 52Q1 65 15 52L22 68 13 65 6 71 -2 66 -11 70 -19 67Z','#ffd697','#a7604c',1.5)
    +cap))+leafySprig(151,height(c)+88,.83,26);
}

export default {
  emitter:'paw',exit:'bypassed',sound:'boing',
  beats:{ready:340,act:570,react:350,cross:1040},
  cues:[['react',.7,'boing'],['cross',.14,'whoosh'],['cross',.67,'flutter']],
  obstacle:mushroom,
  act(c) {
    return repeat(2,i=>c.effect('dust',104+i*67,height(c)+17,beat(c,'react',.8),.24,
      {count:6,color:'#fff5bd',scale:.84,seed:i}))
      +c.effect('leaves',134,height(c)+6,beat(c,'cross',.04),.27,{color:'#ffd965'});
  },
  cross(t,c) {
    const a=span(c.b('act',t),.01,1),r=c.b('react',t),f=c.b('cross',t);
    if(f===0) return {
      x:119*a, y:height(c)*a-38*jump(a)+32.64*squash(c,t),
      lean:9*jump(a)+4*a-4*r, sy:1-.08*jump(r)
    };
    return {
      x:119+183*f, y:blend(height(c)+32.64*squash(c,t),c.dy,f)-81*jump(f),
      pose:f<1?'leap':undefined, lean:-14*sin(f*tau)
    };
  }
};
