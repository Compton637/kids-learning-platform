import { at, turn, path, oval, line, repeat, span, sin, tau, jump, outCubic, inCubic } from '../../../rewards/stage.js';
import { sprite } from '../../paint.js';
import { sea, ripple, surface, when, bubbles } from './ice.js';

// The moving origin is the joint of the body and flukes. Both the rider and
// the fountain sample this same transform, including pitch and the landing dip.
function whale(t,c) {
  const u=c.b('cross',t);
  const breach=outCubic(span(t,when(c,'act',.69),when(c,'react',.88)));
  const dive=span(t,when(c,'cross',.6),when(c,'land',.61));
  const dip=7*jump(span(u,.23,.38));
  return {
    x:26 + 73*span(u,0,.79) + 60*dive,
    y:surface(c) + 75 - 121*breach + dip + 3*sin(u*tau*2) + 150*inCubic(dive),
    angle:-6*(1-breach) + 2.8*sin(u*tau) + 44*outCubic(dive),
  };
}
function back(t,c,f) {
  const whaleBody=whale(t,c);
  const angle=whaleBody.angle*tau/360;
  const x=74+47*f, y=10-11*f;
  return {x:whaleBody.x+x*Math.cos(angle)-y*sin(angle),y:whaleBody.y+y*Math.cos(angle)+x*sin(angle)};
}
function ride(t,c) {
  const u=c.b('cross',t);
  if (!u) {
    const taps=c.b('act',t)*3;
    return {x:0, y:-9*jump(taps%1)};
  }
  const seat=back(t,c,span(u,.23,.57));
  if(u<.23){
    const f=u/.23;
    return {x:seat.x*f,y:seat.y*f-39*jump(f),pose:'leap'};
  }
  if(u<=.57) return {...seat,pose:'ride',lean:7*sin(u*tau)};
  const launch=back(when(c,'cross',.57),c,1);
  const f=span(u,.57,1);
  return {x:launch.x+(302-launch.x)*f,y:launch.y+(c.dy-launch.y)*f-58*jump(f),
    ...(u<1 ? {pose:'leap',lean:14*sin(f*tau)} : {})};
}

export default {
  emitter:'feet', exit:'befriended', sound:'splash', beats:{act:585,cross:1390},
  cues:[['act',.33,'click'],['act',.66,'click'],['react',.4,'spray'],['cross',.57,'whoosh'],['cross',.87,'splash']],
  cross:ride,
  behind(c) {
    const {s}=c;
    const body=c.uid('whale-body'), tail=c.uid('whale-tail');
    // Cut at the narrowest part. A small overlap keeps the hinge watertight.
    const picture=sprite('whale',-72,-36,381);
    const flukes=s.move(t=>turn(17*sin(15*t)+32*jump(span(c.b('cross',t),.64,.96))),
      '<g clip-path="url(#'+tail+')">'+picture+'</g>');
    const animal='<defs><clipPath id="'+tail+'"><rect x="-72" y="-36" width="79" height="172"/></clipPath>'+
      '<clipPath id="'+body+'"><rect x="-4" y="-36" width="314" height="172"/></clipPath></defs>'+
      flukes+'<g clip-path="url(#'+body+')">'+picture+'</g>';
    const swimmer=s.move(t=>{
      const w=whale(t,c);
      return at(w.x,w.y,.69,w.angle);
    },animal);
    const shadow=s.fade(t=>.64*jump(c.b('act',t)),s.move(t=>at(101+75*c.b('act',t),surface(c)+3,.48+c.b('act',t)*.64),
      oval(0,0,85,11,'#102463')));
    return sea(c,shadow+swimmer)+bubbles(c,151,when(c,'act',.25),.15)+
      ripple(c,151,surface(c),when(c,'act',.8),.27,1.65)+
      c.effect('splash',172,surface(c),when(c,'hit'),.22,{scale:.88})+
      c.effect('splash',145,surface(c),when(c,'cross',.93),.13,{scale:.78});
  },
  act(c) {
    const {s}=c;
    const f=t=>.65*jump(span(c.b('react',t),.26,1))+jump(span(c.b('cross',t),.54,.82));
    const water=s.gradient(['#f8ffff','#7cdeff','#119dcf']);
    const fountain=s.move(t=>{
      const tip=back(t,c,1);
      return at(tip.x,tip.y,1,7,.01+1.12*f(t));
    },path('M-6 2 C-1 -46 -3 -59 -24 -54 Q-13 -69 -2 -57 Q4 -75 20 -65 Q9 -63 6 -54 Q18 -62 27 -48 Q0 -53 6 2Z',water,'#d7ffff',1.8)
      +line('M0 0 Q-6 -61 11 -67','#fff',3));
    return repeat(3,i=>ripple(c,0,0,when(c,'act',(i+1)/3),.15,1+i*.25))+
      s.fade(t=>Math.min(1,9*f(t)),fountain)+
      c.effect('splash',t=>back(t,c,1).x,t=>back(t,c,1).y-44,when(c,'cross',.63),.18,{scale:.72})+
      c.effect('splash',302,c.dy,when(c,'land'),.09,{scale:.46,count:6});
  },
};
