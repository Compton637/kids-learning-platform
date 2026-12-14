import { at, group, span, outCubic, inCubic, jump, sin, tau, oval, line } from '../../../rewards/stage.js';
import { river, crocodile, surface, blend, beat, log } from './jungle.js';

// The fox lands on the cylinder twice, then pushes off. The log continues
// under the far bank on the current, unaffected by the guide's final hop.
const radius=23;
const waterTop=c=>surface(c)-radius;
const running=f=>span(f,.23,.69);
const bob=f=>9*jump(span(f,.18,.32))+5*jump(span(f,.52,.65))-4*jump(span(f,.7,.84));
const rollingX=f=>112+87*running(f);
const spin=f=>410*running(f)+155*span(f,.69,1);
const load=f=>1-.12*jump(span(f,.18,.32));

function trunk(c) {
  const {s,b}=c;
  const nose=c.anchor('mouth',beat(c,'act',.27));
  const startX=nose.x+14;
  const wood=log(s,radius,t=>100*span(b('act',t),.27,1)+spin(b('cross',t)));
  return s.move(t=>{
    const f=b('cross',t), r=b('react',t), roll=span(b('act',t),.27,1);
    const x=blend(startX,rollingX(f),roll)+105*inCubic(span(f,.69,1));
    const y=blend(-radius,surface(c),inCubic(roll))+15*jump(r)-5*sin(tau*r)+bob(f);
    return at(x,y,1/load(f),0,load(f));
  },wood);
}

export default {
  emitter:'mouth',exit:'moved',sound:'splash',
  beats:{act:520,react:350,cross:1400},
  cues:[['act',.29,'thud'],['cross',.22,'splash'],['cross',.51,'creak'],['cross',.7,'whoosh']],
  behind:c=>river(c)+crocodile(c)+'<g '+c.s.track(t=>({display:c.b('act',t)<1?'none':'inline'}))+'>'+trunk(c)+'</g>',
  obstacle(c) {
    // At rest and during the roll, paint the log above the starting bank.
    // Once it drops clear of the edge, the island occludes the drifting log.
    const {s,b}=c;
    return '<g '+s.track(t=>({display:b('act',t)<1?'inline':'none'}))+'>'+trunk(c)+'</g>';
  },
  act(c) {
    const {s,b}=c;
    const wake=s.fade(t=>span(b('react',t),0,.2)*(1-span(b('cross',t),.7,1)),
      s.move(t=>at(rollingX(b('cross',t)),surface(c)+7),
        oval(0,0,31,5,'none','#d8fff2',1.8)+line('M-42 5H-29M-32 10H-15M14 9H34','#f2fff8',2)));
    return wake+c.effect('splash',112,surface(c),c.timeline.hit[1],.21)
      +c.effect('splash',119,surface(c),beat(c,'cross',.23),.16,{scale:.6,count:6})
      +c.effect('splash',197,surface(c),beat(c,'cross',.69),.15,{scale:.66,count:6});
  },
  cross(t,c) {
    const a=c.b('act',t),r=c.b('react',t),f=c.b('cross',t);
    if(f===0) {
      const shove=span(a,.01,.27);
      return {x:-4*shove+24*span(a,.27,1)-6*r,y:3*jump(a),lean:31*shove-20*span(a,.27,1)-11*r};
    }
    const aboard=span(f,0,.23),leave=span(f,.69,1),trot=running(f);
    const x=blend(14,rollingX(f),aboard)+103*leave;
    const y=blend(0,waterTop(c)+bob(f),aboard)*(1-leave)+c.dy*leave
      -45*jump(aboard)-53*jump(leave)-7*Math.abs(sin(3*tau*trot));
    const lean=-8*jump(aboard)+8*sin(trot*tau*2)-6*jump(leave);
    const pose=f===1?undefined:(f<.23||f>.69?'leap':'run'+(1+Math.floor(12*trot)%6));
    return {x,y,lean,pose};
  }
};
