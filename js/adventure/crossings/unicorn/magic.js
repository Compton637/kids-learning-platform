import { at, group, repeat, glint, dot, span, sin, cos, tau } from '../../../rewards/stage.js';

export const prism=['#ff5788','#ffa647','#ffdf65','#5ae997','#55dcff','#9873ff'];
export const moment=(c,name,f=0)=>{
  const [a,b]=c.timeline[name];
  return a+(b-a)*f;
};
export const envelope=(x,a,b,d,e)=>span(x,a,b)*(1-span(x,d,e));
export const beacon=dot(0,0,24,'#ffe58f24')+dot(0,0,15,'#ffecaf68')
  +glint(0,0,1.3,'#ffde5d')+group(at(0,0,.7,45),glint(0,0,1))
  +dot(0,0,5,'#fff');

// The centre follows the horn on every frame, including a change of stance.
export function light(c) {
  const {s,b}=c;
  return s.fade(t=>b('ready',t)*(1-b('react',t)),s.move(t=>{
    const {x,y}=c.anchor('horn',t);
    return at(x,y,.4+b('ready',t)*.48+.18*sin(39*t),t*240);
  },beacon+repeat(6,i=>s.move(t=>{
    const r=6+38*(1-b('ready',t)),a=i*tau/6+t*3;
    return at(cos(a)*r,sin(a)*r,.22);
  },glint(0,0,1,prism[i])))));
}

// A live ribbon of light ends at the spot currently being painted.
export function tether(c,tip,alpha,colour='#ffe5a0') {
  const d=t=>{
    const a=c.anchor('horn',t), b=tip(t);
    return 'M'+a.x+' '+a.y+' Q'+(a.x+b.x)/2+' '+((a.y+b.y)/2-24)+' '+b.x+' '+b.y;
  };
  return c.s.fade(alpha,'<path '+c.s.track(t=>({d:d(t)}))+' stroke="'+colour+'" stroke-opacity=".63" stroke-width="8" fill="none"/>'
    +'<path '+c.s.track(t=>({d:d(t)}))+' stroke="#fffeef" stroke-width="2.4" fill="none"/>'
    +c.s.move(t=>{const p=tip(t);return at(p.x,p.y,.89,t*370);},beacon));
}
