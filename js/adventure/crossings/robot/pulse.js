import { at, group, line, oval, path, repeat, span, sin, jump, outCubic } from '../../../rewards/stage.js';
import { aqua, gold, helper, lens, lit, rail, step } from './hardware.js';

// The scan converges on a flaw about a third of the way into the crystal.
const target=(c,v)=>({x:101-4*sin(6*Math.PI*v),y:c.dy/2-61+5*sin(7*v)});
const origin=(t,c)=>lens(c,t,target);
const focus=148;
const rim=[[-39,-61],[-21,-101],[6,-123],[37,-82],[45,-36],[21,0],[-13,0],[-33,-18]];
const facets=['#6f87ff','#ddaaff','#faf3ff','#9861ff','#5b39af','#8a59dd','#bac6ff','#de82ff'];

function obstacle(c) {
  const {s,b,timeline}=c;
  const [start,end]=timeline.act;
  const thrown=timeline.react[0];
  const shake=t=>{
    const v=b('act',t);
    return sin(52*v)*(span(v,.42,.49)*1.5+span(v,.69,.78)*2.1)*(1-b('react',t));
  };
  // Each triangle is a facet of the intact stone. It moves only after
  // the third wave, so every still contains the original material.
  const stone=repeat(rim.length,i=>{
    const [x,y]=rim[i], [nx,ny]=rim[(i+1)%rim.length];
    const px=(x+nx-17)/3,py=(y+ny-59)/3;
    const paint=s.gradient([facets[i],i%2?'#6436d0':'#9465f6']);
    const face=path('M-17 -59L'+x+' '+y+'L'+nx+' '+ny+'Z',paint,'#dcd7ff',1.2)
      +path('M-17 -59L'+x+' '+y+'L'+(x*.76+nx*.24)+' '+(y*.76+ny*.24)+'Z','#fff8');
    return s.move(t=>{
      const f=span(t,thrown,thrown+.26);
      const vx=(px+10)*4+(i%2?34:-34);
      // The bottom shard bounces on the rail until a boot kicks it clear.
      if(i===5) {
        const a=span(t,thrown,thrown+.124);
        const kick=span(b('cross',t),.43,.68);
        return at(px-26*a+95*kick,py+10*a-29*jump(a)-8*Math.abs(sin(2*Math.PI*a))
          +kick*(330*kick-77),1,78*a+240*kick);
      }
      return at(px+vx*f,py-(104+i*15)*f+510*f*f,1,(i%2?1:-1)*275*f);
    },group(at(-px,-py),face));
  });
  const first=line('M-36 -53L-17 -59L-7 -74L-1 -67L16 -89','#fffada',2.4);
  const branching=line('M-16 -57L-4 -46L-8 -36L11 -26L8 -10M-4 -46L12 -49L32 -40M-9 -74L-15 -94',aqua,3.8);
  const cracks=s.fade(t=>span(b('act',t),.42,.45)*(1-span(b('react',t),0,.05)),
    first+s.fade(t=>span(b('act',t),.69,.72),branching+oval(-17,-59,11,11,'#ffffffaa')));
  return rail(c)+s.move(t=>at(165+shake(t),c.dy/2),stone+cracks)
    +c.effect('dust',165,c.dy/2,thrown,.19,{count:7})
    +c.effect('shards',focus,c.dy/2-59,thrown,.23,{color:'#cfbcff',count:6})
    +c.effect('sparks',focus,c.dy/2-59,start+.68*(end-start),.105,{count:5,color:gold});
}

function act(c) {
  const {s,b}=c;
  const y=c.dy/2-59;
  const ray=s.fade(t=>lit(b('act',t),0,.28),
    '<path '+s.track(t=>{
      const p=origin(t,c);
      const sweep=span(b('act',t),0,.26);
      return {d:'M'+p.x+' '+p.y+'L'+focus+' '+(y-42*sin(2*Math.PI*sweep))};
    })+' stroke="'+aqua+'" stroke-width="2.6"/>');
  const waves=repeat(3,i=>{
    const f=t=>span(b('act',t),.2+.27*i,.43+.285*i);
    return s.fade(t=>span(f(t),0,.1)*(1-span(f(t),.95,1)*span(i===2 ? b('react',t) : 1,0,.1)),
      s.move(t=>{
        const p=origin(t,c),u=f(t);
        return at(p.x+(focus-p.x)*u,p.y+(y-p.y)*u,.32+outCubic(u)*(.4+i*.29));
      },oval(0,0,9,24,'#32ecff44','#22ceff66',11)+oval(0,0,9,24,'none',aqua,5)
        +oval(0,0,9,24,'none','#fff',2.1)));
  });
  return ray+waves+helper(c,t=>origin(t,c),aqua);
}

export default {
  emitter:'companion',exit:'broken',sound:'break',origin,
  beats:{act:600,react:480,hit:75},
  cues:[['ready',.12,'charge'],['act',.18,'pulse'],['act',.46,'pulse'],['act',.74,'pulse'],['cross',.45,'click']],
  obstacle,act,
  cross(t,c) {
    const p=step(t,c);
    if(c.b('react',t)>0 && c.b('react',t)<.66) return {...p,lean:-8,pose:'ready'};
    return p;
  },
};
