import { at, group, path, line, oval, dot, repeat, sin, tau, jump, span, outBack, inCubic } from '../../../rewards/stage.js';
import { river, log, surface, beat, blend } from './jungle.js';

const steps=[0,88,130,172,214,302];
const beatAt=(c,k)=>beat(c,'act',k ? .99 : .36);
const drumming=a=>jump(span(a,.02,.36))+jump(span(a,.36,1));
const dip=(f,i)=>8*jump(span(f,(i+1)*.2-.038,(i+1)*.2+.038));
const shellTop=c=>surface(c)-24;

function turtles(c) {
  const {s,b}=c;
  const water=surface(c), mask=c.uid('pool');
  const jade=s.gradient(['#fff9aa','#9cca50','#168363','#0a4146']);
  const gold=s.gradient(['#ffdc84','#cf8345']);
  const shell=path('M-21 17Q-18 0 0 0Q17 0 21 17L0 22Z',jade,'#10493f',2)
    +line('M-15 6L-7 11 0 6 7 11 15 6 M0 6V1 M7 11V17 M-7 11V17','#487439',1.8)
    +line('M-12 5Q-4 0 9 4','#fffcce',2)
    +path('M-22 16Q0 21 22 16Q20 23 0 24Q-17 23 -22 16Z',gold,'#2a6053',1.6);
  const rise=(i,t)=>outBack(span(b('react',t),i*.155,i*.155+.5),1.25);
  const sink=(i,t)=>inCubic(span(b('cross',t),i*.2+.28,i*.2+.4));
  return '<defs><clipPath id="'+mask+'"><rect x="37" y="-80" width="228" height="'+(water+84)+'"/></clipPath></defs>'
    +repeat(4,i=>{
      const x=steps[i+1];
      const y=t=>shellTop(c)+dip(b('cross',t),i)+36*(1-rise(i,t)+sink(i,t));
      const blink=t=>1-.92*span(dip(b('cross',t),i),3,8);
      const bubbles=repeat(3,j=>s.fade(t=>jump(span(b('react',t),i*.15+j*.04,i*.15+j*.04+.36)),
        s.move(t=>at(x+9*(j-1),water+5-28*rise(i,t)),oval(0,0,3+j,3+j,'#91fdf855','#eafffd',1.5))));
      const face=dot(12,13,9,'#469c64')
        +oval(16,12,8.5,7.6,'#a8cd4f','#164f40',1.3)
        +s.move(t=>at(17,10,1,0,blink(t)),dot(0,0,3,'#212531')+dot(1,-1,1,'#fff'))
        +line('M15 15q4 2 7 -1','#40783a',1.3);
      return bubbles+'<g clip-path="url(#'+mask+')">'+s.move(t=>at(x,y(t)),
        oval(-11,24,7,5,'#329556')+shell+face)+'</g>'
        +s.fade(t=>span(rise(i,t),0,.8)*(1-sink(i,t)),
          s.move(t=>at(x,water+4,.72+dip(b('cross',t),i)/25,0,.7),oval(0,0,22,4,'none','#d2fff9',2)));
    });
}

export default {
  emitter:'paw',exit:'befriended',sound:'thud',
  beats:{act:585,react:480,cross:1400},
  cues:[['act',.36,'thud'],['react',.32,'splash'],['cross',.2,'boing'],['cross',.4,'boing'],['cross',.6,'boing'],['cross',.8,'boing']],
  behind:river,
  obstacle(c) {
    const {s,anchor,b}=c;
    const paw=anchor('paw',beatAt(c,1));
    return turtles(c)+s.move(t=>at(paw.x,paw.y+14+3*drumming(b('act',t)),1,2*sin(tau*b('act',t))),
      log(s,13));
  },
  act(c) {
    const paw=c.anchor('paw',beatAt(c,1));
    return repeat(2,i=>c.effect('dust',paw.x,paw.y,beatAt(c,i),.14,{count:4,color:'#ffe192',scale:.7}));
  },
  cross(t,c) {
    const a=c.b('act',t),x=c.b('cross',t),r=c.b('react',t);
    if(x===0) {
      const knock=drumming(a);
      return {x:22*(span(a,0,.32)-r),y:-9*knock-6*(span(a,0,.32)-r),lean:-9*knock+4*(span(a,0,.32)-r)};
    }
    const i=Math.min(4,Math.floor(x*5)), u=x*5-i;
    const h=k=>k===0?0:k===5?c.dy:shellTop(c)+dip(x,k-1);
    return {x:blend(steps[i],steps[i+1],u), y:blend(h(i),h(i+1),u)-(i===4?48:32)*jump(u),
      pose:x===1?undefined:(u<.12||u>.88?'land':'leap'),lean:9*sin(tau*u)};
  }
};
