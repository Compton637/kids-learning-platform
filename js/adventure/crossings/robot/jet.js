import { at, turn, group, path, dot, line, oval, repeat, span, sin, tau, jump, outCubic } from '../../../rewards/stage.js';
import { aqua, lamp, ink, gold, lit } from './hardware.js';

function obstacle(c) {
  const {s,b,dy}=c;
  const blades=s.gradient(['#f8feff','#9fd2ee','#497ab1']);
  const metal=s.gradient(['#fff9e4','#bf7c42','#563f84']);
  const fanY=dy/2+40;
  const fan=group(at(151,fanY,1,0,.49),
    oval(0,13,51,50,metal,ink,3)
    +dot(0,0,53,metal)+dot(0,0,47,ink)
    +s.move(t=>turn(280*b('act',t)+450*b('react',t)+1510*b('cross',t)),
      repeat(7,i=>group(turn(360*i/7),path('M-3 -8Q-28 -29 -9 -43Q8 -40 6 -33L6 -6Z',blades,ink,2))))
    +dot(0,0,13,gold)+dot(0,0,8,ink)+dot(0,0,4,aqua)
    +line('M-42 -30A52 52 0 0 1 43 -29','#fff9d8',3));
  const draft=repeat(8,i=>{
    const distance=t=>((t*6+i*.34)%1);
    return s.fade(t=>jump(distance(t))*lit(b('cross',t),.19,.76),s.move(t=>
      at(112+i*11+4*sin(50*t+i),fanY-distance(t)*(i%2?78:60)),
      line('M-3 -2Q-8 -14 0 -21','#a5f2ff',2.4)));
  });
  const soot=s.fade(t=>span(b('act',t),.49,1),
    oval(0,3,41,7,'#170e2f79')+oval(0,3,34,5,'#060c1eb5')+oval(0,3,24,3,'#cd68403a'));
  return soot+fan+draft;
}

// One nozzle per boot. Both feet change places in the airborne pose.
function act(c) {
  const {s,b,timeline,dy}=c;
  const flame=s.gradient(['#fffede','#8cffff','#2ab2ff','#623dff22']);
  const jets=['bootL','bootR'].map((name,i)=>{
    const thrust=t=>span(b('act',t),.39,.9)*(1-span(b('cross',t),.64,.8));
    return s.fade(thrust,s.move(t=>{
      const p=c.anchor(name,t);
      const burn=.28+.64*b('react',t)+.19*sin(t*92+i);
      return at(p.x,p.y,.98,-10+28*jump(b('cross',t)),burn);
    },path('M-15 -1 Q-20 23 0 83 Q18 28 15 -1Z','#54affe4a')
      +path('M-10 -2Q-11 38 0 73Q12 33 10 -2Z',flame)
      +path('M-6 0Q-5 24 0 38Q7 24 6 0Z','#fff8c7')
      +oval(0,-1,12,4,'#edfaff',ink,2)+lamp(5,aqua)));
  }).join('');
  const ring=s.fade(t=>jump(b('react',t)),s.move(t=>at(0,3,.5+outCubic(b('react',t))),
    oval(0,0,46,8,'none','#cbffff',2.5)));
  const skid=timeline.cross[0]+.85*(timeline.cross[1]-timeline.cross[0]);
  return jets+ring+c.effect('smoke',0,2,timeline.hit[0],.18,{scale:1.2})
    +c.effect('sparks',253,dy,skid,.11,{color:gold,count:8})
    +c.effect('smoke',273,dy,skid+.03,.09,{count:3,scale:.7});
}

export default {
  emitter:'feet',exit:'bypassed',sound:'thrusters',beats:{act:360,react:380,cross:1370},obstacle,act,
  cues:[['ready',.23,'charge'],['cross',.28,'whoosh'],['cross',.79,'crackle']],
  cross(t,c) {
    const {b,dy}=c;
    const h=b('react',t),u=b('cross',t);
    const v=span(u,0,.85),skid=span(u,.85,1);
    const x=251*v+51*outCubic(skid);
    const rise=24*outCubic(h)+4*jump(h)*sin(2*tau*h);
    const lift=32*jump(v)+23*jump(span(v,.34,.92));
    const y=dy*v-rise*(1-v)-lift-5*Math.abs(sin(tau*skid));
    if(h>.06 && u<.85) return {x,y,pose:'leap',lean:7*sin(h*tau)*(1-h)+10*jump(v)-6*span(v,.84,1)};
    return {x,y};
  },
};
