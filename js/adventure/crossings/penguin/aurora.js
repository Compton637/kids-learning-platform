import { at, path, line, oval, repeat, span, sin, tau, jump, outCubic, inCubic, outBack } from '../../../rewards/stage.js';
import { sea, flake, when } from './ice.js';

// A whistle calls a fold of northern lights down to make a ribbon bridge.
// The top strand also defines the rider's contact point across the sky.
function thread(c,t,f) {
  const arrive=span(t,when(c,'hit'),when(c,'react',.97));
  const leave=span(t,when(c,'cross',.95),when(c,'land',1));
  const raised=1-outBack(arrive,.67)+inCubic(leave);
  const u=c.b('cross',t);
  const lift=jump(u)*jump(f);
  return c.dy*f-(107-13*jump(f))*raised-56*lift+10*sin(tau*f)*jump(u);
}
const width=216;
const left=43;
const ice='#bcffff';

export default {
  emitter:'beak', exit:'befriended', sound:'sparkleUp', beats:{act:540,cross:1375},
  cues:[['act',.12,'chime'],['cross',.27,'sparkleUp'],['cross',.7,'flutter']],
  cross(t,c) {
    const u=c.b('cross',t);
    const f=span(u,.17,.83);
    if(u<.17) return {x:left*u/.17,y:-19*jump(u/.17),...(u>0?{pose:'leap'}:{})};
    if(u>.83) return {x:259+43*span(u,.83,1),y:c.dy-18*jump(span(u,.83,1)),...(u<1?{pose:'leap'}:{})};
    return {x:left+width*f,y:thread(c,t,f),lean:11*sin(tau*f),pose:'ride'};
  },
  behind(c) { return sea(c); },
  obstacle(c) {
    const {s}=c;
    const glow=s.gradient(['#80fff6','#72ec9a','#9d77ff','#ff9df2','#b6edf7'],true);
    // Keep the ribbon present while choosing an answer. One wide glow
    // under the moving filaments avoids per-node blur filters on iPad.
    const band=(offset,index)=>t=>{
      let d='';
      for(let j=0;j<=18;j++) {
        const f=j/18;
        const wave=offset*(1+.35*sin(f*tau*2+index+10*t));
        d+=(j===0?'M':'L')+(left+f*width)+' '+(thread(c,t,f)+wave);
      }
      return {d};
    };
    const stroke=(dy,i,colour,weight,opacity)=>'<path fill="none" stroke="'+colour+
      '" stroke-width="'+weight+'" opacity="'+opacity+'" '+s.track(band(dy,i))+'/>';
    return stroke(-5,0,glow,36,.16)+stroke(-2,0,glow,19,.37)+stroke(0,0,glow,9,1)+
      stroke(0,0,'#f8ffea',2,1)+stroke(-12,1,ice,2,.75)+stroke(-19,2,'#98ffba',1.8,.72)+
      repeat(13,i=>{
        const f=i/12;
        return s.move(t=>at(left+f*width,thread(c,t,f),1,0,.68+.28*sin(10*t+12*f)),
          path('M-3 -1 L-1 -48 L3 -16 L4 -3Z',i%2?'#aafef454':'#c3ffc138'));
      });
  },
  act(c) {
    const {s}=c;
    const notes=repeat(3,i=>{
      const f=t=>span(t,when(c,'act',i*.19),when(c,'act',.62+i*.19));
      return s.fade(t=>jump(f(t)),s.move(t=>{
        const a=c.anchor('beak',t);
        return at(a.x+(100+i*24-a.x)*outCubic(f(t)),a.y+(thread(c,t,(57+i*24)/width)-a.y)*f(t)-18*jump(f(t)),.95,-14+22*f(t));
      },oval(0,0,5,4,'#ffe18a','#7f408a',1.4)+line('M4 0 v-15 q15 5 9 10','#ffe18a',3)));
    });
    const stars=repeat(7,i=>s.move(t=>at(43+36*i,thread(c,t,i/6),.5,121*t+34*i),flake(0,0)));
    return notes+stars+c.effect('stars',150,thread(c,when(c,'hit'),.5),when(c,'hit'),.18,{scale:.58,color:'#bffff6'});
  },
};
