import { at, group, path, dot, line, repeat, span, jump, outCubic, sin } from '../../../rewards/stage.js';
import { aqua, gold, helper, ink, lens, lamp, rail, lit } from './hardware.js';

// The lens rides down the seal on the left of the hatch. After the contact
// pause the robot pushes the loose door, leaving a low threshold to step over.
const beamY=(c,f)=>c.dy/2-121+103*f;
const origin=(t,c)=>lens(c,t,(ctx,f)=>({x:108,y:beamY(ctx,f)}));
const push=.56;

function obstacle(c) {
  const {s,b,dy}=c;
  const steel=s.gradient(['#eaf6ff','#729cd2','#374885','#182045'],true);
  const plate=s.gradient(['#2f4090','#7299c1','#dde6ff','#5778b4'],true);
  const caution=s.gradient(['#ffedaa','#f3ac42','#cd5e32']);
  const hinge=group(at(158,dy/2),
    path('M-34 -12L-28 -18H23L32 -10V0H-34Z',steel,ink,2.4)
    +line('M-24 -12H13',gold,3)+dot(19,-8,4,ink)+dot(19,-8,2,aqua));
  const body=path('M-49 0V-101L-38 -111H-10L0 -101V0Z',plate,ink,3)
    +path('M-44 -95L-37 -104H-14V-8H-44Z',steel,ink,2)
    +line('M-5 -96V-12','#e6fbff',3)
    +repeat(3,i=>group(at(-30,-82+32*i),
      path('M-10 -2L10 -13V1L-10 12Z',caution,ink,2)))
    +dot(-34,-96,2.5,gold)+dot(-6,-8,2.5,gold);
  const seal=repeat(8,i=>{
    const f=i/8;
    const piece=line('M-50 '+(-103+103*f)+'v12',i%2?'#ff8b38':'#ffaf5e',4);
    return s.fade(t=>span(b('act',t),f,f+.06)*(1-span(b('react',t),.08,.46)),piece)
      +s.fade(t=>span(b('act',t),f,f+.06)*(1-span(b('act',t)+b('react',t),f+.1,f+.38)),
        line('M-50 '+(-103+103*f)+'v12','#ffffd1',2.2));
  });
  const door=s.move(t=>{
    const p=span(b('react',t),push,1), fall=span(b('cross',t),0,.23);
    return at(183+65*fall,dy/2-18+218*fall*fall,1,86*p*p+104*fall);
  },body+seal);
  return rail(c)+hinge+door;
}

function act(c) {
  const {s,timeline,b}=c;
  const on=t=>span(b('act',t),0,.08)*(1-span(b('react',t),0,.1));
  const beam=s.fade(on,s.move(t=>{
    const p=origin(t,c);
    return at(p.x,p.y);
  },line('M0 0H25','#ff522844',17)+line('M0 0H25','#ff8742',8)
    +line('M0 0H25','#fffbd1',3)+group(at(25,0),lamp(6,'#ffd57f'))));
  const [a,z]=timeline.act;
  return beam+helper(c,t=>origin(t,c),'#ffb73b')
    +repeat(4,i=>c.effect('sparks',133,beamY(c,(i+.5)/4),a+(z-a)*(i+.5)/4,.096,
      {seed:i,count:6,scale:.82,color:gold}))
    +c.effect('dust',185,c.dy/2,timeline.cross[0],.1,{count:4});
}

function front(c) {
  const {s,b}=c;
  const glass=s.gradient(['#3578a2','#0c244e','#342063']);
  const down=t=>span(b('ready',t),.4,1)*(1-span(b('react',t),0,.31));
  const shade=s.fade(down,s.move(t=>{
    const p=c.anchor('head',t);
    return at(p.x,p.y-13*(1-down(t)),1,8);
  },path('M-16 -9Q1 -15 16 -9L15 6Q6 13 -14 8Z',glass,gold,2)
    +line('M-9 -4L-3 -7M-2 -2L5 -6',aqua,2.2)));
  // A telescoping finger on the glove comes forward after the light cools.
  const finger=s.fade(t=>lit(b('react',t),.24,.76),s.move(t=>{
    const p=c.anchor('hand',t),r=b('react',t);
    const v=span(r,.31,push)*(1-span(r,push,.71));
    const dx=133-p.x,dy=c.dy/2-57-p.y;
    return at(p.x,p.y,.3+v*(Math.hypot(dx,dy)/29-.3),Math.atan2(dy,dx)*180/Math.PI,1);
  },line('M0 0H25',ink,10)+line('M0 0H25','#cce3fe',6)
    +dot(8,0,6,gold)+dot(25,0,4,'#fff8c7')));
  return shade+finger;
}

export default {
  emitter:'companion',exit:'moved',sound:'crackle',origin,obstacle,act,front,
  beats:{act:590,react:500,cross:1230},
  cues:[['ready',.8,'click'],['act',.18,'hum'],['react',push,'click'],['cross',.015,'thud']],
  cross(t,c) {
    const {b,dy}=c;
    const r=b('react',t),u=b('cross',t);
    const x=75*outCubic(span(r,.06,.55))+227*u;
    const hop=jump(span(u,.11,.61));
    const p={x,y:x*dy/302-39*hop-5*Math.abs(sin(5*Math.PI*u))};
    if(r>.18 && r<.82) return {...p,pose:'act',lean:7*jump(span(r,.18,.82))};
    if(hop>.18) return {...p,pose:'leap'};
    return p;
  },
};
