import { at, turn, group, path, line, oval, dot, repeat, span, jump, outCubic, sin, cos, tau } from '../../../rewards/stage.js';
import { arrayLights, band } from '../groups.js';

const iron='#33243d',brass='#cf7e34',rim='#ffe187';
const axle=dot(0,0,9,brass,iron,2)+dot(0,0,5,rim)+dot(-1,-1,2,'#fff9d8');
const pins=(x,y)=>group(at(x,y,.7),axle);
const winch=oval(0,0,19,19,'#552f43',iron,3)+oval(0,0,16,16,'none',rim,3)
  +repeat(6,i=>group(turn(i*60),line('M0 0H16',brass,3)))+axle;
const pull=t=>Math.floor(t*3)+outCubic(span((t*3)%1,.04,.94));
const wheel=(t,b)=>pull(b('act',t));
const boardAt=(i,n)=>.19+i*Math.min(.17,.77/(n-1));

function mechanism(c) {
  const {s,b,dy,quantity,groupSize}=c;
  const count=quantity??6;
  const length=Math.hypot(170,dy);
  const wood=s.gradient(['#fff1b4','#d18947','#803d29','#5d2f29']);
  const enamel=groupSize?s.gradient(['#bbfdff','#35adcf','#224780']):wood;
  const metal=s.gradient(['#9aa4ad','#2e3348','#55587c'],true);
  const pitch=Math.atan2(dy,170)*360/tau;
  const step=length/count;
  // Only the unbroken metal frame is visible while thinking. As the winch
  // turns, each board folds up from the frame and clicks into place on a note.
  const planks=repeat(count,i=>{
    const {amber,left,right}=band(c,i);
    const w=step-1-left-right,lock=boardAt(i,count);
    const lift=t=>span(b('act',t),lock-.18,lock);
    return s.fade(t=>span(lift(t),0,.24),s.move(t=>{
      const up=outCubic(lift(t));
      return at(1+step*i+left,15*(1-up),1,0,Math.max(.001,up));
    },
      path('M0 -1h'+w+'v16H0Z',amber?wood:enamel,'#502c2d',1.8)
      +line('M2 3H'+(w-2),rim,2)+line('M2 11H'+(w-2),'#683838',1.7)
      +oval(w/2,7,2.4,2.4,rim,iron,1)));
  });
  const deck=path('M0 0H'+length+'v21H0Z',metal,iron,2)
    +line('M0 3H'+length,rim,2)+planks
    +line('M0 18H'+length,brass,2)+pins(length-5,10);
  // One tooth of the ratchet releases with each revolution of the crank.
  const angle=t=>-83+(83+pitch)*wheel(t,b)/3-3*jump(span(b('react',t),0,.41));
  const rope=s.track(t=>{
    const rad=angle(t)*tau/360;
    const x=66+(length-5)*cos(rad)-10*sin(rad);
    const y=(length-5)*sin(rad)+10*cos(rad);
    return {d:'M48 -62L48 -124L'+x+' '+y};
  });
  const post=path('M39 7V-123L48 -142L57 -123V7Z',metal,iron,2)
    +line('M41 -119V5',rim,2)+line('M48 -124V-47',brass,2)
    +path('M28 0L37 -21H60L70 0Z',wood,iron,2)+pins(47,-125);
  return post+
    '<path '+rope+' stroke="'+iron+'" stroke-width="5" fill="none"/>'+
    '<path '+rope+' stroke="'+rim+'" stroke-width="3" stroke-dasharray="3 4" fill="none"/>'+
    s.move(t=>at(66,0,1,angle(t)),deck)+group(at(66,6),axle)+
    s.move(t=>at(48,-62,1,wheel(t,b)*360),winch+pins(15,0))+arrayLights(c,21);
}

export default {
  emitter:'hand',exit:'opened',sound:'thud',
  beats:{act:600,react:340,cross:1190},
  cues({quantity}) {
    const notes=quantity ? Array.from({length:quantity},(_,i)=>['act',boardAt(i,quantity),'note'+i])
      : [['act',.32,'click'],['act',.66,'click']];
    return [['act',.12,'creak'],['act',.52,'creak'],...notes];
  },
  obstacle:mechanism,
  act({effect,dy,timeline}) {
    return effect('dust',233,dy,timeline.react[0],.17,{count:7});
  },
  front({anchor,b,s}) {
    const link=s.track(t=>{
      const hand=anchor('hand',t),a=wheel(t,b)*tau;
      const grip=b('ready',t)-b('react',t);
      const x=48+15*cos(a),y=-62+15*sin(a);
      return {d:'M'+x+' '+y+' L'+(x+(hand.x-x)*grip)+' '+(y+(hand.y-y)*grip)};
    });
    return '<path '+link+' stroke="'+iron+'" stroke-width="6"/>'+
      '<path '+link+' stroke="'+rim+'" stroke-width="3"/>';
  },
  cross(t,{b,dy}) {
    const p=b('cross',t),x=302*p;
    return {x,y:dy*span(x,66,236)-5*Math.abs(sin(p*tau*3))};
  },
};
