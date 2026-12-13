import { at, group, line, path, oval, dot, glint, repeat, tau, sin, ease, span, jump } from '../rewards/stage.js';
import { sprite } from './paint.js';
import { flower } from '../rewards/art.js';
import { pulse, scatter } from './engineering.js';

const place=(x,y,k,shape,angle=0)=>group(at(x,y,k,angle),shape);
const ivory='#fffabd';

export function companionRide(s,kind,p,x,y) {
  if(kind==='dragon') {
    // Approach from the sky, line up the saddle, carry the rider and peel away.
    const enter=t=>1-ease(p(t),0,.29), exit=t=>ease(p(t),.75,1);
    return s.move(t=>at(x(t)-375*enter(t)+332*exit(t),y(t)+2-350*enter(t)-420*exit(t),
      .86-.5*(enter(t)+exit(t)),22*enter(t)-29*exit(t)),sprite('dragon',-170,-141,370))
      +scatter(s,t=>span(p(t),.17,.43),x(0),y(0)-15,77,'#ffef87',false,8);
  }
  if(kind==='whale') {
    const surf=repeat(2,i=>scatter(s,t=>span(p(t),i?.62:.13,i?.99:.53),
      x(i),y(i),118,'#bbfaff',false,24));
    return surf+s.move(t=>at(x(t),y(t)+198*(1-pulse(p(t),.08,.94)),1,9*sin(tau*p(t))),
      sprite('whale',-178,-28,342));
  }
  return '';
}

export function braid(s,p,x,y,mid) {
  const lock=path('M-5 -5 Q-17 -23 0 -29 Q17 -23 5 -5Z','#f1b245','#8a4c46',2)+dot(0,-16,3,ivory);
  // A lengthening plait joins the hair to the hook and shortens on landing.
  const extent=t=>pulse(p(t),.06,.92);
  const twist=t=>{
    const dx=mid-x(t)+20,dy=y(t)-110;
    return at(x(t)-20,y(t)-80,1,Math.atan2(dx,dy)*180/Math.PI,Math.hypot(dx,dy)*extent(t)/162);
  };
  return place(mid,30,1,line('M0 -46V-9','#774268',6)+oval(0,0,13,13,'none','#ffe38a',6)+lock)
    +s.move(twist,line('M0 0 V-162','#0f1524',11)
      +repeat(16,i=>place(0,-i*10-5,1,oval(0,0,4.6,8.5,i%2?'#594558':'#3e2e46','#15142b',1),i%2?34:-34))
      +repeat(4,i=>place(1,-10-40*i,.38,flower('#fff4bb'))));
}

export function magicSteps(s,kind,p,dy) {
  const ruby=kind==='bloom';
  const color=ruby?'#ef5f8e':'#55e8ef';
  const block=ruby ? sprite('lotus',-44,-19,88) : sprite('crystal',-32,-5,64);
  return repeat(4,i=>{
    const x=70+i*54, y=dy*x/302-43*jump(x/302);
    const rise=t=>ease(p(t),.14+i*.066,.326+i*.066);
    return s.move(t=>at(x,y+207*(1-rise(t)),.48+.52*rise(t),30*(1-rise(t))),block)
      +scatter(s,t=>span(p(t),.22+i*.066,.48+i*.066),x,y,42,ruby?'#ffd965':color,false,6);
  });
}

export function magicTrail(s,p,x,y,colors) {
  return s.fade(t=>pulse(p(t),.1,.96),repeat(17,i=>{
    const lag=(i+1)*.012;
    return s.move(t=>at(x(Math.max(0,t-lag))-18,y(Math.max(0,t-lag))-6+12*sin(i*3.7+t*16),
      (.88-i*.042)*(.9+.16*sin(i+t*21)),i*97+t*210),glint(0,0,1,colors[i%colors.length]));
  }));
}
