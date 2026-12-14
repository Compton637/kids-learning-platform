// The same star-station materials, docking cradle and helper on both tools.
import { at, group, path, line, dot, oval, repeat, span, outCubic, sin, jump } from '../../../rewards/stage.js';

export const ink='#111c3f', aqua='#84ffff', gold='#ffc14f';
export const lamp=(r,color)=>dot(0,0,r*2.7,color+'20')+dot(0,0,r*1.6,color+'55')
  +dot(0,0,r,color)+dot(1,-1,r*.48,'#fff');
export const lit=(v,a,b)=>span(v,a,a+.06)*(1-span(v,b-.06,b));
export const deckY=(c,x)=>x*c.dy/302;

export function rail(c) {
  const metal=c.s.gradient(['#dcf6ff','#6790c4','#2e4371','#162444']);
  return group(at(151,c.dy/2,1,Math.atan2(c.dy,302)*180/Math.PI),
    path('M-97 0 H97 L89 15 H-89Z',metal,ink,2)
    +line('M-93 1H93',aqua,2.4)
    +repeat(7,i=>group(at(26*i-78,8),line('M-5 0H5',ink,4)+dot(-8,0,1.8,gold))));
}

// The coordinates of the flying helper always refer to the lens centre.
// Return it to the same cradle after use so it is still there on the next shot.
export function lens(c,t,task) {
  const ready=c.b('ready',t), react=c.b('react',t);
  const u=outCubic(ready)*(1-outCubic(span(react,.15,1)));
  const target=task(c,c.b('act',t));
  return {x:74+(target.x-74)*u, y:-83+(target.y+83)*u-13*jump(u)};
}

export function helper(c,source,color) {
  const {s}=c;
  const ivory=s.gradient(['#ffffff','#ebebf3','#a9adc9','#534683']);
  const brass=s.gradient(['#fff9c8','#ffaa36','#a84b37']);
  const flight=t=>span(c.b('ready',t),0,.4)*(1-span(c.b('react',t),.7,1));
  const dock=group(at(58,0),
    path('M-12 3L-9 -6L-5 -8V-57L-13 -65H13L5 -57V-8L9 -6L12 3Z',ivory,ink,2.5)
    +line('M0 -50V-14',ink,6)+line('M0 -48V-18',aqua,2)
    +line('M-11 -64H11',gold,4));
  const robot=s.move(t=>{
    const p=source(t);
    return at(p.x,p.y,1,flight(t)*(4*sin(47*t)-6));
  },s.fade(flight,oval(-17,20,8,11,'#22eeff44')+oval(-17,16,5,8,aqua))
    +path('M-27 4L-44 1L-48 -12L-34 -8Z',brass,ink,2)
    +line('M-25 -9L-32 -22',ink,3)+dot(-32,-22,3,gold)
    +oval(-19,0,20,16,ivory,ink,2.5)
    +line('M-30 -6Q-25 -12 -18 -11','#fff',3)
    +line('M-35 3L-22 6M-32 8L-23 10','#695888',2)
    +oval(-1,0,12,14,brass,ink,2)+oval(0,0,9.5,11,ink)
    +s.move(t=>at(0,0,.7+flight(t)*(.42+.11*sin(71*t))),lamp(6.7,color)));
  const sneeze=c.seed%10===3 ? c.effect('sparks',79,-83,c.timeline.cross[0]+.02,.09,
    {count:5,color:gold,scale:.55}) : '';
  return dock+robot+sneeze;
}

export function step(t,c) {
  const u=c.b('cross',t);
  return {x:302*u,y:c.dy*u-6*Math.abs(sin(Math.PI*6*u))};
}
