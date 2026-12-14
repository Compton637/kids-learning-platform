import { at, turn, group, path, dot, line, oval, repeat, span, jump, outCubic, sin, tau } from '../../../rewards/stage.js';
import { aqua, gold, ink, lamp } from './hardware.js';

const loop=c=>({x:233,y:c.dy-102});

function obstacle(c) {
  const {s,b}=c;
  const post=s.gradient(['#bde6ff','#425784','#17183f'],true);
  const brass=s.gradient(['#fff9ec','#ffca50','#b45724']);
  const clip=loop(c);
  const locked=t=>span(b('act',t),.98,1)*(1-span(b('cross',t),.55,.65));
  return group(at(clip.x,clip.y),
    path('M9 -14H42V93L50 102H24L27 83V7H10Z',post,ink,3)
    +line('M30 12V75',aqua,2)
    +repeat(3,i=>group(at(35,21+i*20),line('M-3 -7L0 -2L3 -7',gold,2.4)))
    +dot(33,-6,5,gold)+dot(33,-6,2,ink)
    +oval(0,0,16,16,'none',ink,12)
    +oval(0,0,16,16,'none',brass,7)
    +s.fade(locked,oval(0,0,20,20,'#69ffff55',aqua,2.5)));
}

function act(c) {
  const {s,timeline}=c,p=loop(c);
  return c.effect('sparks',p.x,p.y,timeline.hit[0],.106,{scale:.7,color:gold,count:8})
    +s.fade(t=>jump(c.b('react',t)),group(at(p.x,p.y),lamp(11,aqua)));
}

function front(c) {
  const {s,b}=c;
  const exposed=t=>span(b('ready',t),.16,.65)*(1-span(b('cross',t),.67,.78));
  function tip(t) {
    const wrist=c.anchor('hand',t),ring=loop(c);
    const f=outCubic(b('act',t))*(1-span(b('cross',t),.55,.71));
    return {x:wrist.x+(ring.x-wrist.x)*f,y:wrist.y+(ring.y-wrist.y)*f-17*jump(f)};
  }
  const cable=(width,color)=>'<path '+s.track(t=>{
    const p=c.anchor('hand',t),q=tip(t);
    const sag=15*b('act',t)*(1-b('react',t));
    return {d:'M'+p.x+' '+p.y+'Q'+(p.x+q.x)/2+' '+((p.y+q.y)/2+sag)+' '+q.x+' '+q.y};
  })+' fill="none" stroke="'+color+'" stroke-width="'+width+'"/>';
  const claw=s.move(t=>{
    const p=tip(t);
    return at(p.x,p.y,1,58*b('react',t));
  },path('M-12 0H6L10 -7Q22 6 8 8H-12Z',gold,ink,2.5)
    +line('M-4 4H9','#fff1b0',2));
  const winch=s.move(t=>{
    const p=c.anchor('hand',t);
    return at(p.x,p.y,1,-580*b('act',t)+570*b('cross',t));
  },dot(0,0,12,ink)+dot(0,0,9,gold)+dot(0,0,5,ink)
    +repeat(3,i=>group(turn(120*i),line('M1 0H8',aqua,2.6))));
  return s.fade(exposed,cable(6,ink)+cable(2.6,aqua)+claw+winch);
}

export default {
  emitter:'hand',exit:'bypassed',sound:'click',beats:{act:440,cross:1150},obstacle,act,front,
  cues:[['act',.08,'whoosh'],['react',.32,'creak'],['cross',.53,'click']],
  cross(t,c) {
    const r=c.b('react',t),u=c.b('cross',t);
    const f=span(u,0,.79);
    const swing=jump(f);
    const p={x:13*r+227*f+62*span(u,.79,1),
      y:c.dy*f-48*swing-6*Math.abs(sin(tau*span(u,.79,1)))};
    if(r>0 && u<.63) return {...p,pose:'act',lean:14*r-8*swing};
    if(u>=.63 && u<.79) return {...p,pose:'leap'};
    return p;
  },
};
