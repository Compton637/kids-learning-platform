import { group, at, dot, line, oval, path, glint, repeat, span, jump, sin, tau, outBack, outCubic } from '../rewards/stage.js';
import { sprite } from './paint.js';

const inks={fox:'#b4ff98',unicorn:'#ffbcf2',robot:'#7ffaff',princess:'#ffd677',penguin:'#adf3ff'};
const eye=(x,y)=>dot(x,y,2,'#192440')+dot(x+.5,y-.8,.65,'white');

export function follower(id) {
  const rim='#2c304f';
  if(id==='fox') return dot(0,0,18,'#d4ff7540')+oval(-5,-6,4,9,'#defafa','#69968e',1)
    +oval(4,-5,4,8,'#ceffed')+oval(-2,3,7,5,'#fbff92','#e9bb45',1)+dot(5,1,5,rim)+dot(7,0,1.3,'white');
  if(id==='princess') return oval(-1,5,12,8,'#ffb431',rim,1)+dot(6,-3,8,'#ffeb85',rim,1)
    +oval(-5,4,7,4,'#ffe184')+path('M12 -4L19 -2 12 0Z','#f78339')+eye(9,-5);
  if(id==='robot') return oval(-9,0,7,4,'#72ffff77')+dot(0,0,11,'#edd3a1',rim,1.6)+
    oval(3,-1,8,7,rim)+dot(6,-2,3,'#9bffff')+line('M-3 -10L-6 -15',rim,2)+dot(-6,-15,2,'#ffb542');
  if(id==='penguin') return oval(0,0,10,14,rim)+oval(3,3,8,10,'#f1faff')+oval(-6,4,4,7,'#405475')+
    eye(5,-3)+path('M8 -2l7 3 -7 2Z','#ffba43')+line('M-4 14h5M4 13h5','#ffbd5b',3);
  return oval(0,4,15,7,'#aecdfa')+dot(-9,0,6,'#efffff')+dot(0,-4,9,'white')+
    dot(9,0,7,'#fffcfa')+eye(1,0)+eye(9,0)+line('M3 4q2 3 4 0','#965575',1);
}

export function parade(c) {
  const {step,s,b,point,id}=c;
  const count=Math.floor((step+1)/2);
  return repeat(count,i=>{
    const fresh=i>=Math.floor(step/2);
    const lag=.037*(i+1);
    const offset=50+29*i;
    const flap=id==='fox'||id==='robot'||id==='unicorn';
    // Sample the trail with a delay, then close up before the next scene.
    return s.fade(t=>fresh?span(b('land',t),.1,.42):1,s.move(t=>{
      const end=b('land',t);
      const p=point(Math.max(0,t-lag*(1-end)));
      const hop=jump(span(end,.12+i*.045,.76+i*.05));
      const cheer=c.timeline.finale?jump(span(b('finale',t),.22+i*.062,.57+i*.062)):0;
      const arrive=fresh?(1-outCubic(end))*80:0;
      return at(p.x-offset+arrive,p.y-(flap?49:17)-hop*22-cheer*24-
        Math.abs(sin(b('cross',t)*tau*(2+i%2)))*10,1,8*hop-15*cheer);
    },follower(id)));
  });
}

// Each landing lights a beacon on the ledge. During the finale the same
// lights trace a constellation in the shape of the traveller's crown.
export function beacon(c,i) {
  const {s,b,id,step}=c;
  const light=inks[id];
  const lit=t=>i<=step?1:i===step+1?span(b('land',t),.15,.66):0;
  const top={robot:'sapphire',penguin:'crystal',princess:'lotus',fox:'pin8',unicorn:'pin4'}[id];
  return group(at(-64,-8),line('M0 5V-39','#5c3852',5)+line('M0 5V-39','#fdd47b',2)+
    dot(0,-36,10,'#273451','#c6a461',2)+s.fade(lit,dot(0,-36,22,light+'42')+
      dot(0,-36,13,light)+sprite(top,-14,-50,28,28)+glint(-5,-41,.35,'#fff')));
}
export function sky(c,steps) {
  const {id,b,step,s,timeline}=c;
  const finale=t=>timeline.finale?b('finale',t):0;
  const light=inks[id];
  const points=Array.from({length:steps},(_,i)=>[480+(i-(steps-1)*.5)*39,49+(i%2)*24-11*sin(i*2.7)]);
  const lit=(i,t)=>i<step?1:i===step?b('land',t):0;
  const constellation=points.map(([x,y],i)=>{
    const wire=i?line('M'+points[i-1].join(' ')+'L'+x+' '+y,light,1.6):'';
    return dot(x,y,3,'#fff6')+s.fade(t=>lit(i,t),wire+s.move(t=>at(x,y,1+1.4*jump(span(finale(t),i*.035,.35+i*.035))),
      dot(0,0,10,light+'33')+glint(0,0,.49,light)+dot(0,0,2,'#fff')));
  }).join('');
  if(!timeline.finale) return constellation;
  const end=timeline.finale[0];
  const symbol={unicorn:'pin0',robot:'pin2',fox:'pin3',penguin:'pin7',princess:'pin1'}[id];
  const rays=repeat(17,i=>group(at(0,0,1,i*360/17),path('M-3 -49L0 -89 3 -49','#ffee966e')));
  return constellation+s.move(t=>at(480,134-12*finale(t),Math.max(.0001,outBack(span(finale(t),.1,.61)))),
    rays+dot(0,0,48,'#182042','#ffe19d',3)+dot(0,0,42,'#263b5c','#d4a756',1)+sprite(symbol,-37,-37,74,74))+
    repeat(2,i=>c.effect('stars',365+230*i,114,end+.1*(1-end),.85*(1-end),{scale:1.55,seed:i,color:light}));
}
