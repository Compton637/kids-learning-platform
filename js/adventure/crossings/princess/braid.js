import { at, turn, group, path, line, oval, dot, repeat, span, jump, sin, cos, tau, inCubic, outCubic } from '../../../rewards/stage.js';

const hookY=dy=>-144+dy*.32;
const blossom=repeat(5,i=>group(turn(72*i),oval(0,-4,2.7,4.2,'#ffd3e7','#bc6582',.7)))+
  dot(0,0,2.5,'#ffb934');

function roseArbour({dy,s}) {
  const post=s.gradient(['#522642','#a96845','#44223b']);
  const y=hookY(dy);
  const height=dy-y;
  const branch=path('M-6 7Q-5 -58 -22 -74Q-45 -91 -95 -82L-95 -93Q-30 -100 -14 -91L-12 -103L4 -106L7 -8L13 7Z',
    post,'#4a2d37',2)
    +line('M-1 -4Q-4 -87 -18 -91Q-38 -99 -91 -89M3 -68L3 -7','#f7be76',2);
  return group(at(236,dy,1,0,height/70),branch)
    +group(at(151,y),line('M0 '+(-height*.23)+'V-8','#542e3b',5)
      +line('M0 '+(-height*.23)+'V-8','#fbd780',2)
      +oval(0,0,12,12,'none','#753f3d',7)+oval(0,0,12,12,'none','#ffd169',4)
      +line('M-10 -6Q-6 -14 3 -12','#fff8c7',2))
    +repeat(6,i=>group(at(173+i*11,y-height*.23+sin(i*2)*4,.65+i%2*.28,i*67),
      oval(5,2,12,5,'#387052','#2f4544',1.7)+blossom));
}

function lock(t,c) {
  const {b,dy,anchor}=c;
  const hand=anchor('hand',t),head=anchor('head',t);
  const ready=b('ready',t),act=b('act',t),travel=b('cross',t);
  const reach=outCubic(act)-inCubic(span(travel,.68,.94));
  const open=ready-span(travel,.91,1);
  const curl=jump(ready);
  const start={x:head.x-16,y:head.y+18};
  const fist={x:hand.x+32*curl*sin(tau*ready),y:hand.y-35*curl*cos(tau*ready)};
  const x=fist.x+(151-fist.x)*reach;
  const y=fist.y+(hookY(dy)-fist.y)*reach-26*jump(act);
  const tip={x:start.x+(x-start.x)*open,y:start.y+(y-start.y)*open};
  const wave=jump(act)-jump(span(travel,.68,.94));
  const d=Array.from({length:13},(_,i)=>{
    const u=i/12;
    const ripple=30*wave*sin(tau*(u-act+travel));
    const sag=15*(1-reach)+3*jump(b('react',t));
    return (i===0?'M':'L')+(start.x+(tip.x-start.x)*u)+' '+
      (start.y+(tip.y-start.y)*u+(sag+ripple)*jump(u)*open);
  }).join(' ');
  return {...tip,d,open};
}

function toss(c) {
  const {s}=c;
  const tether=s.track(t=>({d:lock(t,c).d}));
  const strand=(color,w,dash='')=>'<path '+tether+' fill="none" stroke="'+color+
    '" stroke-width="'+w+'" '+dash+'/>';
  return s.fade(t=>Math.min(1,lock(t,c).open*4),
    strand('#2d1526',10)+strand('#854037',7)+
    strand('#f8b86c',5,'stroke-dasharray="2 8"')+
    s.move(t=>{
      const end=lock(t,c);
      return at(end.x,end.y,1.08,-360*c.b('act',t));
    },oval(0,0,8,7,'none','#744042',4)+blossom));
}

export default {
  emitter:'head',exit:'bypassed',sound:'click',
  beats:{act:520,react:450,cross:1240},
  cues:[['act',.21,'whoosh'],['react',.22,'creak'],['react',.68,'creak'],['cross',.71,'flutter']],
  obstacle:roseArbour,
  act(c) {
    const [a,z]=c.timeline.cross;
    return toss(c)+c.effect('leaves',151,hookY(c.dy),a+.7*(z-a),.18,{color:'#ffd0eb',count:8});
  },
  cross(t,{b,dy}) {
    const p=b('cross',t),recoil=b('react',t);
    const tug=jump(span(recoil,0,.4))+jump(span(recoil,.49,.93));
    if(p===0) return {x:-9*tug,y:0,...(tug>0?{lean:-11*tug,pose:'act'}:{})};
    if(p===1) return {x:302,y:dy};
    // The highest points of the arc are at release and take-off.
    const u=.5-.5*cos(Math.PI*span(p,.08,.91));
    return {x:302*u-11*jump(span(p,0,.12)),y:dy*u+71*jump(u)-42*jump(p),
      lean:23*sin(tau*p),pose:p<.12?'ready':'leap'};
  },
};
