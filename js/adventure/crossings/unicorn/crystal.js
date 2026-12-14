import { at, repeat, line, path, glint, span, jump, outBack, outCubic } from '../../../rewards/stage.js';
import { light, tether, envelope } from './magic.js';
import { arrayLights, band } from '../groups.js';

// Every column the learner sees has one matching hoofbeat.
const count=c=>c.quantity??6;
const position=(i,n)=>(61+180*(i+.5)/n)/302;
const height=(dy,u)=>dy*u-35*jump(u);

function crystal(c,i,n,ice,sun) {
  const {s,b,dy}=c;
  const {amber,left,right}=band(c,i);
  const u=position(i,n), x=302*u, y=height(dy,u);
  const frost=t=>span(b('react',t),.64*i/n,.64*i/n+.35);
  const shine=t=>envelope(b('cross',t)-u,-.018,.001,.025,.11);
  const width=180/n-2-left-right;
  const body=path('M-16 4L-10 -2H9L16 4L12 87L-3 118L-15 76Z',
    amber?sun:ice,amber?'#ffea97':'#76f4ff',1.5)
    +path('M-16 4L-6 10L-3 118L-15 76Z','#4042b3b0')
    +path('M16 4L6 10L-3 118L12 87Z','#964acf91')
    +path('M-16 4L-10 -2H9L16 4L5 9H-5Z','#e4fcff','#ffffff',1.4)
    +path('M-6 10L-3 86L3 10Z','#ffffff77')
    +line('M-14 40L14 17M-14 49L14 26','#f9ffff63',2);
  return s.move(t=>{
    const f=outBack(frost(t),.95);
    return at(x+(left-right)/2,y+230*(1-f)+3*shine(t),width/32,0,1);
  },body+s.fade(shine,path('M-16 4L-10 -2H9L16 4L10 67L-12 73Z','#ecffffcf')
    +glint(3,-11,.82,'#fffada')));
}
export default {
  emitter:'horn',exit:'transformed',sound:'crackle',
  beats:{act:460,react:500,cross:1400},
  cues:c=>Array.from({length:count(c)},(_,i)=>['cross',position(i,count(c)),'note'+i]),
  obstacle(c) {
    const {s,b,dy}=c;
    const ice=s.gradient(['#95fff4','#3e9ee9','#574bc1','#302469']);
    const sun=c.groupSize?s.gradient(['#fff699','#ffb43c','#c34464','#682875']):ice;
    const vein='M55 -4l13 11 8 -6 15 11 9 -3 32 11 16 -11 10 5 31 -8 19 8 21 -10 19 7';
    const track=s.track(t=>({'stroke-dashoffset':260*(1-span(b('react',t),0,.64))}));
    const crack='<g '+track+' stroke-dasharray="260 260" transform="skewY('
      +Math.atan2(dy,302)*180/Math.PI+')">'+line(vein,'#52ddeb',8)+line(vein,'#fff',3)+'</g>';
    // Future gaps and the question still show the same chasm. Only reveal
    // the answer-sized bridge once the spell has struck the ground.
    const n=count(c);
    const columns=s.fade(t=>span(b('react',t),0,.05),repeat(n,i=>crystal(c,i,n,ice,sun)));
    return s.fade(t=>b('act',t),crack)+columns+arrayLights(c,4);
  },
  act(c) {
    return c.effect('stars',55,-4+c.dy*55/302,c.timeline.react[0],.14,{color:'#c6fdff',count:6});
  },
  front(c) {
    const tip=t=>{
      const a=c.anchor('horn',t), u=outCubic(span(c.b('act',t),.15,1));
      return {x:a.x+(55-a.x)*u,y:a.y+(-4+c.dy*55/302-a.y)*u};
    };
    return light(c)+tether(c,tip,t=>span(c.b('act',t),.13,.45)
      *(1-span(c.b('react',t),0,.35)),'#88faff');
  },
  cross(t,c) {
    const u=c.b('cross',t);
    if(u===0||u===1) return {x:302*u,y:c.dy*u};
    const n=count(c);
    // Interpolate between actual contact times, including takeoff and landing.
    const i=Math.max(-1,Math.min(n-1,Math.floor((u*302-61)*n/180-.5)));
    const a=i<0?0:position(i,n),z=i>=n-1?1:position(i+1,n);
    const p=span(u,a,z);
    const y=height(c.dy,u)-Math.min(18,70*(z-a))*jump(p);
    return {x:u*302,y,pose:jump(p)>.6&&n<6?'leap':'run'};
  }
};
