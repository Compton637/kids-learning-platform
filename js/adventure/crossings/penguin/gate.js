import { at, path, line, dot, oval, repeat, span, sin, tau, jump, inCubic, outCubic } from '../../../rewards/stage.js';
import { sea, ripple, surface, when, flake } from './ice.js';

const ground=(c,x)=>c.dy*span(x,46,256);
const ballX = f => 40+60*span(f,0,.55)+46*span(f,.55,1);

// Eight contiguous facets form the barricade. Each stays the same size as
// it breaks free, falls under gravity and settles at the waterline.
function wall(c) {
  const {s}=c;
  const ice=s.gradient(['#f8ffff','#a7edff','#66bde1','#4a78c4']);
  const blocks=repeat(8,i=>{
    const col=i%2, row=i>>1;
    const x=172+col*28, y=ground(c,172)-27*row;
    const toss=t=>span(t,when(c,'react',.1+.043*row),when(c,'cross',.14+.047*row));
    const splash=surface(c)+7*(i%3);
    const move=t=>{
      const f=toss(t);
      const bob=span(t,when(c,'cross',.14+.047*row),when(c,'cross',.98));
      return at(x+(100+16*i-x)*outCubic(f), y+(splash-y)*f*f-24*jump(f)+2.5*sin(2*tau*bob),
        1,(i%2?1:-1)*f*(81+i*30));
    };
    const tile=path('M0 0 L0 -27 L28 -27 L28 0Z',ice,'#b3ffff',1.4)+
      path('M0 -27 L28 -27 L22 -22 L4 -22 L4 -5 L0 0Z','#ffffffa8')+
      path('M28 -27 L28 0 L0 0 L5 -6 L20 -6Z','#456eb4a3')+
      line('M7 -17 L15 -21 M9 -13 L15 -16','#fbffff',1.4);
    return s.move(move,tile);
  });
  const y=ground(c,172)-26;
  const damage=s.move(()=>at(172,y),
    s.fade(t=>span(c.b('act',t),.98,1)*(1-span(c.b('react',t),.07,.2)),
      line('M0 0 L22 -12 L16 -31 L35 -45 L30 -69 M14 -7 L17 7 L34 11 M17 -31 L3 -41','#3155a0',3.3)+
      line('M1 0 L22 -11 L19 -30 L37 -44 L31 -69 M22 -11 L42 -4 L53 -11','#ffffff',2)));
  return blocks+damage;
}

export default {
  emitter:'feet', exit:'broken', sound:'break', beats:{act:590,react:478,cross:1150},
  cues:[['act',.52,'thud'],['react',.16,'crackle'],['cross',.2,'splash']],
  cross(t,c) {
    const f=c.b('act',t), push=outCubic(span(f,0,.6));
    const u=c.b('cross',t);
    const x=57*push+245*u;
    const lean=-8*jump(span(f,.44,.82));
    return {x,y:ground(c,x)-6*jump(span(f,.27,.68))-4*Math.abs(sin(3*tau*u)),
      ...(f>0 && f<1 ? {lean:lean+16*jump(f)} : {})};
  },
  behind(c) {
    return sea(c)+ripple(c,143,surface(c),when(c,'cross',.16),.14,1.3);
  },
  obstacle(c) {
    const {s}=c;
    const bridge='M46 0 L256 '+c.dy;
    const deck=line(bridge,'#286abd',17)+line(bridge,'#a1f2ff',12)+line(bridge,'#fcffff',7);
    const snow=s.gradient(['#ffffff','#ecfaff','#b5ddff']);
    const ball=s.move(t=>{
      const f=c.b('act',t), radius=10+16*outCubic(f), bounce=c.b('react',t);
      const x=ballX(f)-67*bounce;
      return at(x,ground(c,x)-radius-23*jump(bounce)+150*inCubic(bounce),radius/26,420*f-180*bounce);
    },dot(0,0,26,snow,'#4187bc',1.6)+oval(-9,-12,8,4,'#ffffff')+
      line('M-16 13 Q-3 23 14 14','#91c9ef',2)+flake(7,-3,.72));
    return deck+wall(c)+ball;
  },
  front(c) {
    return c.effect('shards',172,ground(c,172)-25,when(c,'hit'),.22,{count:9,color:'#8deafa'})+
      c.effect('dust',152,ground(c,152)-21,when(c,'react'),.17,{color:'#eefaff'})+
      c.effect('splash',152,surface(c),when(c,'cross',.15),.19);
  },
};
