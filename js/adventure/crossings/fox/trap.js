import { at, group, path, line, dot, oval, repeat, span, jump, outBack, outCubic } from '../../../rewards/stage.js';
import { sprite } from '../../paint.js';
import { deck, beat, blend } from './jungle.js';

const plateX=107;
const pressure=(c,t)=>outCubic(span(c.b('react',t),0,.21));

function trap(c) {
  const {s,b}=c;
  const steel=s.gradient(['#346c83','#c6eff6','#548097','#20314e'],true);
  const slit=c.uid('slots');
  const teeth=repeat(5,i=>{
    const x=134+i*18;
    const cog=t=>outCubic(span(b('react',t),.1+i*.135,.43+i*.135));
    // The paw has cleared the final slot when the sticky cog releases.
    const jam=t=>i===4 ? outBack(span(b('cross',t),.83,.96)) : 0;
    const tooth=path('M-8 7L-6 -23 0 -43 6 -23 8 7Z',steel,'#193d4a',2)
      +line('M0 -37V1','#eafffd',2)+path('M-7 -6L-7 -11 0 -16 7 -11 7 -6 0 -10Z','#f78d27');
    return oval(x,0,9,3,'#211926')
      +'<g clip-path="url(#'+slit+')">'+s.move(t=>at(x,46*(cog(t)-jam(t))),tooth)+'</g>'
      +line('M'+(x-8)+' 2h16','#ffd174',2)
      +dot(x,9,4,'#432d33')+s.move(t=>at(x,9,1,135*(cog(t)-jam(t))),line('M-2 0H2','#f1c479',1.8));
  });
  const button=s.move(t=>at(plateX,-7+7*pressure(c,t)),
    path('M-18 7V0L-14 -4H14L18 0V7Z','#f2ac33','#653425',2)
    +line('M-12 -2H12','#fff5a2',2));
  return '<defs><clipPath id="'+slit+'"><rect x="122" y="-55" width="100" height="56"/></clipPath></defs>'
    +group(deck(c.dy),sprite('bridge',53,-4,196)+button+teeth);
}

function coconut(c) {
  const {s,b}=c;
  const start=c.anchor('mouth',beat(c,'act',.34));
  const x=start.x+12,y=start.y+3;
  const tee=path('M'+(x-4)+' 2V'+(y+12)+'h8V2Z','#ad6b35','#633428',2)
    +line('M'+(x-10)+' '+(y+10)+'q10 6 20 0','#844329',5);
  const shell=dot(0,0,13,s.gradient(['#fdd069','#ab5927','#633126']))
    +line('M-11 0Q-7 -10 3 -11 M-9 5Q-5 -2 -5 -5 M3 9Q9 4 9 0','#ecb461',1.6)
    +dot(2,-4,2,'#432126')+dot(6,-1,2,'#432126')+dot(1,1,2,'#432126');
  return tee+s.move(t=>{
    const f=span(b('act',t),.34,1);
    return at(blend(x,plateX,f),blend(y,plateX*c.dy/302-24,f)-29*jump(f)+7*pressure(c,t),1,352*f);
  },shell);
}

export default {
  emitter:'mouth',exit:'opened',sound:'click',beats:{act:590,react:480,cross:1360},
  cues:[['act',.33,'thud'],['react',.32,'click'],['react',.56,'click'],['react',.84,'click'],['cross',.89,'boing']],
  obstacle:trap,
  act:c=>coconut(c)+c.effect('dust',plateX,c.dy*plateX/302-7,c.timeline.hit[1],.12,{scale:.62}),
  cross(t,c) {
    const a=c.b('act',t), r=c.b('react',t), f=c.b('cross',t);
    if(f===0) {
      const toss=span(a,.01,.34)-span(a,.34,.8);
      return {x:-6*toss, y:-6*jump(r),lean:10*toss-5*jump(r)};
    }
    const x=302*f;
    const hop=jump(span(f,.04,.48)), high=jump(span(f,.71,1));
    const steps=f>.48 && f<.71 ? Math.abs(Math.sin((f-.48)*Math.PI*3/.23)) : 0;
    return {x,y:c.dy*f-48*hop-10*steps-51*high,lean:8*hop-8*high,
      pose:hop>.08||high>.08?'leap':undefined};
  }
};
