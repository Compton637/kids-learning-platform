import { at, repeat, line, dot, path, glint, span, jump, sin, tau, outCubic } from '../../../rewards/stage.js';
import { light, tether, prism, envelope } from './magic.js';

// The moving brush, arc and hooves use the same parabola.
const rise=43;
const height=(dy,u)=>dy*u-rise*jump(u);
const phase=(c,t)=>c.b('act',t)+c.b('react',t)*.77;
const brush=(c,t,i=0)=>span(phase(c,t),.12+i/15,1+i/15);

function band(c,i,colour,offset,width) {
  const track=c.s.track(t=>{
    const f=brush(c,t,i);
    // De Casteljau left subcurve. The far end gives a little on contact.
    const recoil=6*sin(c.b('react',t)*tau)*(1-c.b('react',t))**2;
    const dy=c.dy+recoil;
    return {d:'M0 '+offset+' Q'+(151*f)+' '+(offset+(.5*dy-2*rise)*f)
      +' '+302*f+' '+(offset+height(dy,f)),visibility:f?'visible':'hidden'};
  });
  return '<path '+track+' stroke="'+colour+'" stroke-width="'+width+'" fill="none"/>';
}
export default {
  emitter:'horn',exit:'transformed',sound:'sparkleUp',
  beats:{act:600,react:460,cross:1240},
  cues:[['cross',.22,'flutter'],['cross',.64,'whoosh']],
  obstacle(c) {
    return band(c,0,'#ffecaa66',10,44)
      +repeat(6,i=>band(c,i,prism[i],i*5,6))
      +band(c,0,'#fffada',-2,2);
  },
  act(c) {
    const {s,b,dy}=c;
    const stamps=repeat(6,i=>{
      const u=(i+1)/7;
      return s.fade(t=>envelope(b('cross',t)-u,-.015,.01,.085,.23),
        s.move(t=>at(302*u,height(dy,u)-6,.93-(b('cross',t)-u)*.5,
          Math.atan2(dy-4*rise*(1-2*u),302)*180/Math.PI),
        line('M-7 -4 C-11 7 11 7 7 -4','#fff8ca',6)
        +line('M-7 -4 C-11 7 11 7 7 -4',prism[i],3)
        +glint(11,-5,.34)));
    });
    if(c.seed%10!==3) return stamps;
    // Occasional surprise, a little fish leaps through the newly painted arc.
    return stamps+s.move(t=>{
      const p=span(t,c.timeline.react[0],c.timeline.cross[0]+.1);
      return at(122+p*86,143-(229-dy*.5)*jump(p),.9,-80+160*p);
    },path('M-7 0Q-16 -2 -17 -9Q-19 1 -16 8Q-15 2 -7 0M-9 0Q0 -14 13 -1Q3 13 -9 0','#ff9045','#ffe9b0',1.7)
      +dot(7,-2,1.8,'#492656'));
  },
  front(c) {
    const tip=t=>{
      const u=brush(c,t),f=outCubic(span(c.b('act',t),0,.12));
      const a=c.anchor('horn',t);
      return {x:a.x*(1-f)+302*u*f,y:a.y*(1-f)+height(c.dy,u)*f};
    };
    return light(c)+tether(c,tip,t=>envelope(phase(c,t),0,.1,1,1.38))
      +c.effect('stars',302,c.dy,c.timeline.react[0],.17,{count:8,scale:.72});
  },
  cross(t,c) {
    const u=c.b('cross',t);
    const x=302*u,y=height(c.dy,u)-6*Math.abs(sin(7*Math.PI*u));
    if(!u||u===1) return {x,y:u*c.dy};
    return {x,y,pose:'run',lean:-8*(1-2*u)*jump(u)};
  }
};
