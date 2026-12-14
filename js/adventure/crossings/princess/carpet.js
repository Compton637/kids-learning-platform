import { at, group, path, line, oval, dot, repeat, span, jump, sin, tau, inCubic, outCubic } from '../../../rewards/stage.js';
import { sprite } from '../../paint.js';

function perch(t,{b,dy}) {
  const arrive=1-outCubic(b('act',t)), gone=inCubic(b('land',t));
  const fly=span(b('cross',t),0,.76);
  const tilt=sin(tau*fly);
  return {
    x:70+162*fly+510*arrive-390*gone,
    y:-14+dy*fly-300*arrive-350*gone+8*jump(span(b('react',t),.56,.98))-
      29*jump(fly)-6*tilt,
    bank:-33*arrive+32*gone-11*tilt,
  };
}

function cloth(c) {
  const {s,b}=c;
  const half=84;
  const edge=t=>-half+half*2*(outCubic(span(b('react',t),0,.62))-inCubic(span(b('cross',t),.83,1)));
  const clip=c.uid('carpet');
  const unroll=s.track(t=>({width:edge(t)+half}));
  const stencil='<clipPath id="'+clip+'"><rect x="-84" y="-35" height="88" '+unroll+'/></clipPath>';
  // Join neighbouring sections at the same displacement so the fabric ripples
  // with no gaps, even as the leading edge unrolls.
  const wave=(x,t)=>5*sin(x/32-2*tau*b('cross',t))*x/half;
  const panel=repeat(8,i=>{
    const x=-half+21*i;
    const id=c.uid('silk'+i);
    const mask='<clipPath id="'+id+'"><rect x="'+x+'" y="-35" width="21.4" height="88"/></clipPath>';
    return mask+s.move(t=>{
      const y=wave(x,t),slope=(wave(x+21,t)-y)/21;
      return 'matrix(1 '+slope+' 0 1 0 '+(y-slope*x)+')';
    },'<g clip-path="url(#'+id+')">'+sprite('carpet',-84,-24,168)+'</g>');
  });
  const gold=s.gradient(['#edaf54','#fff1ac','#ebac47','#bf6024'],true);
  const roll=path('M-10 -14Q0 -20 10 -14V17Q1 23 -10 17Z',s.gradient(['#841747','#cb3039','#671845'],true),'#681b3e',1.8)
    +path('M-10 -10Q0 -7 10 -10V-6Q0 -1 -10 -6ZM-10 9Q0 14 10 9V14Q0 19 -10 14Z',gold)
    +oval(0,17,10,5,'#761039','#ffd680',1.7)
    +line('M-6 15Q4 12 6 18Q2 21 -3 18L1 17','#f5af67',1.5)
    +line('M1 22Q7 24 11 31M1 22Q6 26 6 32','#ffe17b',2.4);
  const spindle=s.move(t=>{
    const x=edge(t),a=span(x,64,84);
    return at(x,wave(x,t),1-.91*a,10*sin(t*tau*4));
  },roll);
  return s.move(t=>{
    const seat=perch(t,c);
    return at(seat.x,seat.y,1,seat.bank);
  },stencil+'<g clip-path="url(#'+clip+')">'+panel+'</g>'+spindle);
}

export default {
  emitter:'hand',exit:'bypassed',sound:'flutter',
  beats:{act:525,react:485,cross:1310,land:380},
  cues:[['ready',.91,'click'],['act',.27,'whoosh'],['react',.29,'flutter'],['land',.42,'flutter']],
  obstacle:cloth,
  act(c) {
    const {x,y}=c.anchor('hand',c.timeline.act[0]);
    const fly=c.timeline.cross;
    return c.effect('stars',x,y,c.timeline.act[0],.095,{color:'#ffd089',scale:.7,count:6})+
      c.effect('stars',t=>perch(t,c).x-78,t=>perch(t,c).y,fly[0]+.13,.14,{count:6});
  },
  cross(t,c) {
    const board=span(c.b('react',t),.22,.71),off=span(c.b('cross',t),.76,.94);
    if(board===0) return {x:0,y:0};
    if(off===1) return {x:302,y:c.dy};
    const seat=perch(t,c);
    return {x:seat.x*board*(1-off)+302*off,
      y:seat.y*board*(1-off)+c.dy*off-31*(jump(board)+jump(off)),
      pose:board===1 && off===0?'ride':'leap',lean:seat.bank*.58+4};
  },
};
