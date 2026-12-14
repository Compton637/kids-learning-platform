import { at, path, line, repeat, span, sin, tau, jump, outCubic, inCubic } from '../../../rewards/stage.js';
import { when } from './ice.js';

const lip = dy => Math.min(0,dy)-7;

// A single quadratic describes the track, the tangent of the belly and the
// root of each spray. The final rotation pivots around the body, not the feet.
function slide(t,c) {
  const fall=c.b('act',t), push=c.b('react',t), u=c.b('cross',t);
  if(!fall) return {x:0,y:0};
  if(!push) return {x:23*fall,y:-11*jump(fall),lean:40*fall**3};
  if(!u) return {x:23+12.5*(outCubic(span(push,0,.42))+outCubic(span(push,.5,.92))),
    y:-2*jump((2*push)%1),lean:-6+4*sin(2*tau*push),pose:'belly'};
  if(u<.5) {
    const f=2*u;
    const d=.39*f+.61*f*f;
    return {x:48+161*d,y:lip(c.dy)*d+34*jump(d),pose:'belly',
      lean:-6+Math.atan((lip(c.dy)+136*(1-2*d))/161)*360/tau*span(f,0,.22)};
  }
  if(u<.87) {
    const f=span(u,.5,.87), spin=-tau*f;
    return {x:209+61*f-43*sin(spin),
      y:lip(c.dy)+(c.dy-lip(c.dy))*f-43*(1-Math.cos(spin))-54*jump(f),
      pose:'leap',lean:-360*f};
  }
  if(u<1) return {x:270+32*outCubic(span(u,.87,1)),y:c.dy,pose:'land',lean:-14*jump(span(u,.87,1))};
  return {x:302,y:c.dy,lean:11*jump(c.b('land',t))};
}

export default {
  emitter:'feet', exit:'bypassed', sound:'thud', beats:{act:385,react:465,cross:1375},
  cues:[['react',.1,'spray'],['react',.56,'spray'],['cross',.48,'whoosh'],['cross',.87,'spray']],
  cross:slide,
  obstacle(c) {
    const y=lip(c.dy);
    const arc='M48 0 Q128.5 '+(68+y/2)+' 209 '+y;
    const ice=c.s.gradient(['#cefaff','#7de6ff','#4a9ae3','#5162b9']);
    return path(arc+' l5 14 Q128.5 '+(99+y/2)+' 42 17Z',ice,'#274684',2) +
      line(arc,'#57c6ed',12)+line(arc,'#eeffff',7)+
      repeat(6,i=>{
        const f=(i+1)/7;
        return path('M'+(48+161*f)+' '+(y*f+34*jump(f)+6)+'l8 3 -8 9 -5 -3Z','#d4fbff9d');
      });
  },
  act(c) {
    const {s}=c;
    // Two flipper strokes under the near shoulder.
    const strokes=s.fade(t=>Math.min(1,8*jump(c.b('react',t))),s.move(t=>{
      const f=c.b('react',t);
      return at(slide(t,c).x+7,-23,1,-17+38*sin(2*tau*f));
    },path('M0 0 Q-10 -4 -21 20 Q0 16 6 3Z','#253453','#182342',1.8)+line('M-16 15 Q-10 5 1 1','#597398',2)));
    return strokes+c.effect('dust',18,0,when(c,'hit'),.14,{color:'#e4ffff'})+
      repeat(3,i=>c.effect('dust',t=>slide(t,c).x-25,t=>slide(t,c).y,when(c,'cross',.08+.15*i),.12,
        {color:'#dffafe',scale:.78,count:5,seed:i+3}))+
      c.effect('shards',268,c.dy,when(c,'cross',.87),.14,{color:'#c6ecff',scale:.6});
  },
  front(c) {
    // A fan of snow rises behind the skater and falls back under gravity.
    return repeat(12,i=>{
      const start=when(c,'cross',.17+i*.029);
      const born=slide(start,c);
      const f=t=>span(t,start,start+.11);
      return c.s.fade(t=>jump(f(t)),c.s.move(t=>at(born.x-26-(22+i*3)*f(t),
        born.y-4-(14+(i*11)%25)*jump(f(t))+23*inCubic(f(t)),1,220*f(t)),
        path('M-4 0 L0 -2 L5 0 L1 3Z',i%2?'#ffffff':'#abecff','#77d1fe',.9)));
    });
  },
};
