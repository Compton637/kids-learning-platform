import { at, group, path, line, dot, repeat, jump, sin, tau, span, outCubic } from '../../../rewards/stage.js';
import { anchor as poseAnchor, rotatePoint } from '../../paint.js';
import { river, crocodile, leafySprig, surface, beat, blend } from './jungle.js';

const pivot = c => ({ x:178, y:-157+c.dy*.35 });
const release=.73;

// Solve the body from the jaw, rather than stretching a rope to follow a
// hand-drawn trajectory. The vine yields 5% at the bottom of the swing.
const mouth=poseAnchor('fox','act','mouth');
function swingAt(c,u) {
  const hinge=pivot(c);
  const a=-1.16*Math.cos(Math.PI*u), len=90*(1+.05*jump(u));
  const lean=8*a/1.16;
  const jaw=rotatePoint(mouth,0,0,lean);
  return {x:hinge.x+len*sin(a)-jaw.x, y:hinge.y+len*Math.cos(a)-jaw.y,
    lean, pose:'act', sy:1};
}

function branch(c) {
  const {x,y}=pivot(c);
  const wood=c.s.gradient(['#eab15f','#875033','#452e2c']);
  return group(at(x,y),
    path('M82 '+(c.dy-y)+' Q80 17 20 9 L-32 1 -58 -16 -22 -12 Q35 -5 76 -27 L102 -85 96 -20 111 -25 93 29 104 '+(c.dy-y)+'Z',wood,'#4e3026',3)
    +line('M-42 -11Q15 7 70 -15L86 -30M37 1Q80 8 86 39','#f6c577',3)
    +line('M67 1Q84 -6 92 -8M90 27Q87 73 96 113','#5b382d',3)
    +leafySprig(-44,-9,1,-29)+leafySprig(49,-11,.86,13)
    +leafySprig(91,-24,1.35,47)+leafySprig(92,77,.92,-35)
    +repeat(3,i=>line('M'+(-7+i*6)+' -10l-4 18','#8ab849',4)));
}

function vine(c) {
  const {s,b,anchor}=c;
  const hinge=pivot(c), grip=anchor('mouth',c.timeline.hit[0]);
  const out=anchor('mouth',beat(c,'cross',release));
  const len=Math.hypot(out.x-hinge.x,out.y-hinge.y);
  const angle=Math.atan2(out.x-hinge.x,out.y-hinge.y);
  function tip(t) {
    if(t<c.timeline.hit[0]) return grip;
    if(b('cross',t)<release) return anchor('mouth',t);
    // Keep swinging after release, with rapidly decaying amplitude.
    const u=span(t,beat(c,'cross',release),c.timeline.land[1]);
    const a=angle*Math.cos(1.25*tau*u)*(1-u)**2;
    return {x:hinge.x+len*sin(a),y:hinge.y+len*Math.cos(a)};
  }
  const d=t=>{
    const p=tip(t), sag=5*(1-b('act',t))+6*span(b('cross',t),release,1);
    return 'M'+hinge.x+' '+hinge.y+'Q'+((p.x+hinge.x)/2+sag)+' '+((p.y+hinge.y)/2+sag)+' '+p.x+' '+p.y;
  };
  return '<path '+s.track(t=>({d:d(t)}))+' fill="none" stroke="#483222" stroke-width="8"/>'
    +'<path '+s.track(t=>({d:d(t)}))+' fill="none" stroke="#8ac044" stroke-width="5"/>'
    +'<path '+s.track(t=>({d:d(t)}))+' fill="none" stroke="#ffdc72" stroke-dasharray="3 9" stroke-width="3"/>'
    +s.move(t=>at(tip(t).x,tip(t).y),dot(0,0,6,'#a86424')+dot(0,0,4,'#ffe876')+leafySprig(1,1,.41,117));
}

export default {
  emitter:'mouth',exit:'bypassed',sound:'creak',
  beats:{act:420,react:300,cross:1370},
  cues:[['cross',.53,'click'],['cross',.65,'splash'],['cross',release,'whoosh']],
  behind:c=>river(c)+crocodile(c,true)+branch(c),
  obstacle:vine,
  act(c) {
    const {x,y}=pivot(c);
    return c.effect('leaves',x,y,c.timeline.hit[1],.32,{color:'#b8d953',count:6})
      +c.effect('splash',138,surface(c),beat(c,'cross',.58),.16,{scale:.7});
  },
  cross(t,c) {
    const a=c.b('act',t), r=c.b('react',t), x=c.b('cross',t),dy=c.dy;
    if(a<1) {
      const wind=c.b('ready',t), leap=span(a,.18,1);
      const grip=swingAt(c,0);
      return {x:-6*wind+(grip.x+6)*leap,y:grip.y*outCubic(leap),lean:3*sin(wind*tau*2)-8*leap};
    }
    const u=.085*r+.915*span(x,0,release);
    if(x<=release) return swingAt(c,u);
    const kick=span(x,release,1), takeoff=swingAt(c,1);
    return {
      x:blend(takeoff.x,302,kick),
      y:blend(takeoff.y,dy,kick)-26*jump(kick),
      lean:8*(1-kick),
      pose:kick<1?'leap':undefined
    };
  }
};
