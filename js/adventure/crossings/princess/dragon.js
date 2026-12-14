import { at, turn, group, path, line, oval, dot, repeat, span, jump, sin, tau, outCubic, inCubic } from '../../../rewards/stage.js';
import { sprite } from '../../paint.js';

// The rider and the saddle share one point, including the dip as she mounts.
const seatY=-44;
function saddle(t,{b,dy}) {
  const arrive=1-outCubic(span(b('act',t),.13,1));
  const board=b('react',t), travel=b('cross',t);
  const fly=span(travel,.03,.77), depart=inCubic(b('land',t));
  const beat=sin(fly*tau*2);
  const weight=jump(span(board,.52,1));
  return {
    x:64-295*arrive+164*fly+590*depart,
    y:seatY+dy*fly-300*arrive-390*depart+8*weight+
      jump(fly)*(-32+beat*10)+5*jump(span(travel,.77,1)),
    bank:28*arrive-34*depart+beat*7-13*jump(span(travel,.63,.85)),
  };
}

function cross(t,c) {
  const board=span(c.b('react',t),.08,.72);
  const off=span(c.b('cross',t),.77,1);
  const seat=saddle(t,c);
  if(board===0) return {x:0,y:0};
  if(off===1) return {x:302,y:c.dy};
  const u=board<1?board:off;
  return {
    x:seat.x*board*(1-off)+302*off,
    y:(seat.y-seatY)*board*(1-off)+c.dy*off-31*jump(u),
    pose:board===1 && off===0?'ride':'leap', lean:seat.bank*.58+7*jump(u),
  };
}

// The native illustration is an articulated rig. Each clipping path follows
// the edge of a painted part and overlaps its neighbour at the hinge.
function dragon(c) {
  const {s,b}=c;
  const piece=(key,d)=>{
    const id=c.uid('dragon-'+key);
    return '<clipPath id="'+id+'"><path d="'+d+'"/></clipPath>'+
      '<g clip-path="url(#'+id+')">'+sprite('dragon',1,510,382)+'</g>';
  };
  const belly=piece('belly','M1 699L133 654L187 638L217 643L250 637L280 631L300 653L324 709L190 740H1Z');
  const neck=piece('neck','M249 646L285 624L291 582L316 553L383 574V642L334 624L319 645L279 682L256 674Z');
  const gold=piece('gold','M1 510H176Q215 518 247 561Q199 591 253 648L231 655Q188 625 136 646L130 635L82 631L65 586L16 582Z');
  const teal=piece('teal','M152 511Q255 510 289 569Q235 584 256 647L227 652L194 606Z');
  const stroke=t=>{
    const f=span(b('cross',t),.03,.77);
    return sin(tau*2*f)-.7*jump(b('react',t))+.6*sin(3*tau*b('act',t))
      -.7*jump(span(b('cross',t),.76,1))+sin(tau*b('land',t));
  };
  const farWing=s.move(t=>turn(5-34*stroke(t),251,644),teal);
  const nearWing=s.move(t=>turn(-23-34*stroke(t),241,645),gold);
  const head=s.move(t=>turn(17*jump(b('react',t))-13*jump(span(b('cross',t),.8,1))
    -10*jump(b('land',t)),268,654),neck);
  const leather=path('M191 638Q216 657 243 635L242 655Q219 682 192 658Z',
    '#852349','#ffd873',3)+line('M199 653Q214 669 231 656','#ffb04e',3)+dot(215,654,4,'#fff6b8');
  return s.move(t=>{
    const {x,y,bank}=saddle(t,c);
    return at(x,y,.58,bank);
  },group(at(-218,-644),farWing+belly+head+nearWing+leather));
}

export default {
  emitter:'mouth',exit:'befriended',sound:'thud',
  beats:{act:590,react:480,cross:1400,land:380},
  cues:[['ready',.83,'chime'],['act',.13,'sparkleUp'],['cross',.14,'flutter'],['cross',.51,'flutter'],['land',.31,'whoosh']],
  cross,
  obstacle:dragon,
  act(c) {
    const {s,timeline}=c;
    const note=path('M-3 3V-17L8 -21V-14L0 -12V3Z','#ffdf63','#702d69',1.8)
      +oval(-6,4,6,4,'#ffec94','#702d69',1.8)+line('M-3 -17L8 -21','#fff6c1',2);
    return repeat(3,i=>{
      const birth=timeline.act[0]+i*.036;
      const origin=c.anchor('mouth',birth);
      const u=t=>span(t,birth,birth+.14);
      return s.fade(t=>Math.min(1,6*jump(u(t))),s.move(t=>
        at(origin.x+60*u(t),origin.y-31*u(t)-13*jump(u(t)),.86,14*sin(tau*u(t))),note));
    })+c.effect('dust',66,0,timeline.react[0],.14,{count:7})
      +c.effect('dust',69,0,timeline.cross[0],.11,{count:6});
  },
};
