import { at, turn, group, path, line, oval, dot, repeat, span, jump, sin, tau, outBack, outElastic } from '../../../rewards/stage.js';

const melody=[0,2,4,5,7];
const metals=['#cf4d7b','#ef8851','#e6b542','#36b5a1','#7f6ecb'];
const edge='#542642',brass='#ffcc63';
const top=(dy,u)=>dy*u-25*jump(u);
const tileX=i=>85+33*i;
const arrival=(c,i)=>c.timeline.hit[0]+i*.029;

// The first key on the box follows the hand. Its bell turns the tune into
// a sequence of stepping stones, with an answering note under each foot.
function box(c) {
  const {s,b,anchor}=c;
  const gold=s.gradient(['#fff9ac','#ec9844','#863a31'],true);
  const wood=s.gradient(['#e57c78','#8f294c','#4f2340']);
  const casework=path('M-25 -31H23V0H-25Z',wood,edge,2)
    +line('M-23 -4H21M-25 -27H22',gold,4)
    +repeat(7,i=>group(at(-22+6.6*i,-24),path('M0 0H6V10H0Z','#fff2c7',edge,1)
      +([2,6].includes(i)?'':line('M5 0V5',edge,2))))
    +path('M-14 -34H12V-27H-14Z',gold,edge,1.3);
  const bell=path('M-8 -35Q7 -42 4 -51Q-1 -67 13 -81L39 -55Q14 -50 12 -46Q10 -38 4 -35Z',gold,edge,2)
    +group(at(26,-68,1,44),oval(0,0,20,7,'#c96140',brass,2)+oval(0,2,14,4,'#60263e'));
  const hand=s.track(t=>{
    const f=b('ready',t)-b('react',t),h=anchor('hand',t);
    return {d:'M-16 -31L'+(-16+(h.x-24)*f)+' '+(-31+(h.y+31)*f)};
  });
  const crank='<path '+hand+' fill="none" stroke="'+brass+'" stroke-width="4"/>';
  return group(at(40,0),bell+casework+crank+dot(-16,-31,5,brass,edge,2));
}

function keys(c) {
  const {s,b,dy}=c;
  const trim=s.gradient(['#ffec93','#d57533','#5c2742']);
  return repeat(melody.length,i=>{
    const x=tileX(i),y=top(dy,x/302);
    const rose=t=>outBack(span(t,arrival(c,i)-.035,arrival(c,i)+.051));
    const resonance=t=>span(b('cross',t)*302,x,x+53);
    const key=path('M-13 0H13V12L6 23H-6L-13 12Z',metals[i],edge,2)
      +path('M-17 0Q0 -6 17 0L13 5H-13Z',trim,edge,1.5)
      +line('M-8 12H8',brass,1.5)+dot(0,23,4,brass,edge,1.4);
    return s.move(t=>at(x,y+(198-y)*(1-rose(t))+8*(1-outElastic(resonance(t)))*Math.min(1,18*resonance(t)),
      1,4*jump(resonance(t))),key);
  });
}

function tune(c) {
  const {s,b,dy}=c;
  return repeat(melody.length,i=>{
    const end=arrival(c,i);
    const u=t=>span(t,end-.13,end);
    const note=path('M-1 0V-22L10 -18V-13L2 -16V0Z',metals[i],edge,1.5)
      +oval(-5,0,7,5,metals[i],edge,1.5)+dot(-8,-2,2,'#fff4bc');
    const x=tileX(i),y=top(dy,x/302);
    return s.fade(t=>Math.min(1,7*jump(u(t))),s.move(t=>
      at(66+(x-66)*u(t),-68+(y+68)*u(t)-54*jump(u(t)),1,21*sin(u(t)*tau)),note))
      +c.effect('stars',x,y,end,.083,{count:3,scale:.38,color:'#fff3ae'});
  });
}

export default {
  emitter:'hand',exit:'transformed',sound:'chime',
  beats:{act:560,react:500,cross:1370},
  cues:melody.map((n,i)=>['cross',tileX(i)/302,'note'+n]),
  obstacle:c=>box(c)+keys(c),
  act:tune,
  cross(t,{b,dy}) {
    const p=b('cross',t),x=302*p;
    const foot=x<85?x/85:x>217?(x-217)/85:((x-85)%33)/33;
    return {x,y:top(dy,p)-jump(foot)*(x<85||x>217?25:10)};
  },
};
