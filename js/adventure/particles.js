import {at, dot, glint, line, oval, path, repeat, span, sin, cos, tau, outCubic} from '../rewards/stage.js';

const palette={
  shards:['#b8e4ff','#4384be','#eafaff'], dust:['#ffefce','#a78e76','#f2d794'],
  splash:['#d9fcff','#71e2fe','#fff'], sparks:['#fffbc3','#ff9f3c','#ffc660'],
  leaves:['#ffd474','#ee845d','#fff8c4'], smoke:['#f3fcff','#b3c9df','#e3edf8'],
  stars:['#fff','#ffed82','#ffc337'],
};
const sizes={shards:8,dust:6,splash:12,sparks:9,leaves:7,smoke:5,stars:9};

// Scatter is sampled once per scene. Every displacement is a function of
// the clock, including the bounce. Seeking cannot change a particle's path.
export function particles(s,seed) {
  return (kind,x,y,start,duration,opts={})=>{
    const {count=sizes[kind],scale=1,color}=opts;
    let state=(seed*173+Math.round(start*1000)+(opts.seed||0))>>>0;
    const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
    const water=kind==='splash', leaf=kind==='leaves', spark=kind==='sparks', stone=kind==='shards';
    const puff=kind==='smoke'||kind==='dust';
    const pos=(n,t)=>typeof n==='function'?n(t):n;
    let art=repeat(count,i=>{
      const born=start+duration*random()*.13;
      const ox=pos(x,born),oy=pos(y,born);
      const paint=color||palette[kind][i%3];
      const size=(.52+random()*.65)*scale;
      const angle=(i+random()*.8)*tau/count;
      const vx=(cos(angle)*(puff?34:46+random()*44))*scale;
      const vy=(leaf?-40-random()*65:water||stone?-90-random()*137:
        puff?kind==='dust'?-16:-61:spark?sin(angle)*123:sin(angle)*55)*scale;
      const g=water||stone?-vy/.36:leaf?251*scale:spark?316*scale:0;
      const shape=stone ? path('M-6 -4L5 -7 8 2 -1 9Z',paint,'#fff9',.8)+line('M-6 -4L1 0 5 -7','#fff8',1.3)
        :leaf ? path('M-7 0Q-1 -8 8 0Q1 8 -7 0',paint)+line('M-6 0L5 0','#fff8',.8)
        :spark ? line('M-11 0H2',paint,2.4)+dot(1,0,1.3,'#fff')
        :water ? oval(0,0,2.7,5.1,paint)+dot(-.8,-1,1.1,'#fff')
        :puff ? oval(0,0,12,kind==='dust'?6:11,paint) : glint(0,0,.62,paint);
      return '<g '+s.track(t=>{
        const u=span(t,born,start+duration);
        if(u===0||u===1) return {opacity:0};
        const dx=vx*u+(leaf?sin(11*u)*12:0);
        const dy=stone&&u>.72 ? vy*.34*(u-.72)+g*(u-.72)**2/2 : vy*u+g*u*u/2;
        const spin=spark||water ? Math.atan2(vy+g*u,vx)*180/Math.PI-(water?90:0) : puff?0:angle*55+u*317;
        const k=size*(puff?.35+outCubic(u):1);
        return {opacity:(puff?.47:1)*(1-span(u,puff?.1:.66,1)),transform:at(ox+dx,oy+dy,k,spin)};
      })+'>'+shape+'</g>';
    });
    if(water) art+=repeat(2,i=>s.fade(t=>{
      const f=span(t,start+i*duration*.2,start+duration);
      return f>0 ? 1-f : 0;
    },s.move(t=>at(pos(x,start),pos(y,start),scale*(.15+1.6*span(t,start+i*duration*.2,start+duration))),
        oval(0,0,27,5,'none','#d8fcff',1.7))));
    return art;
  };
}
