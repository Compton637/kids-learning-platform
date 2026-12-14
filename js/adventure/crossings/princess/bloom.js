import { at, group, path, line, oval, dot, repeat, span, jump, outBack, outElastic, inCubic } from '../../../rewards/stage.js';

const pads=[75,126,176,227];
const spring=p=>8*(outElastic(span(p,0,.29))-outElastic(span(p,.24,1)));
const water=dy=>Math.max(31,dy+12);
const height=(i,p,dy)=>dy*pads[i]/302+spring(p*5-i-1);
const frog=oval(0,0,9,6,'#68bf77','#13444f',1.8)
  +repeat(2,i=>group(at(i*11-6,-6),dot(0,0,5,'#c7fc80')+dot(1,-1,2.6,'#19395a')))
  +line('M-3 0Q0 3 4 0M-6 2l-5 3M5 2l6 3','#16433d',1.4);

function cross(t,{b,dy}) {
  const p=b('cross',t),step=Math.min(4,Math.floor(p*5)),u=p*5-step;
  const x0=step===0?0:pads[step-1], x1=step===4?302:pads[step];
  const x=x0+(x1-x0)*u;
  const push=step===0 ? 0 : spring(u)*(1-u);
  const y=dy*x/302+push-jump(u)*(step===0||step===4?32:22);
  return {x,y,...(p>0 && p<1 ? {pose:u<.19?'land':'leap',lean:7*jump(u)}:{})};
}

function flowers(c) {
  const {s,b,timeline,dy}=c;
  const ripple=water(dy);
  const leaf=s.gradient(['#aaf694','#309e83','#174754']);
  const pink=s.gradient(['#ffead9','#ffb3cf','#db377e','#92295f']);
  const petal=path('M0 0Q-11 -7 0 -21Q11 -7 0 0Z',pink,'#fff3d3',1)
    +line('M0 -3V-10','#ffb195',1);
  return repeat(4,i=>{
    const x=pads[i],delay=i*.12;
    const planted=i===0?timeline.hit[0]:timeline.react[0]+delay*(timeline.react[1]-timeline.react[0]);
    const birth=timeline.act[0]+i*.021,origin=c.anchor('hand',birth);
    const f=t=>span(t,birth,planted);
    const seed=s.fade(t=>t>=birth&&t<planted?1:0,s.move(t=>at(origin.x+(x-origin.x)*f(t),
      origin.y+(ripple-origin.y)*f(t)-44*jump(f(t)),1,390*f(t)),
      oval(0,0,5,8,'#dc5c8e','#5b3045',1.4)+oval(-1,-3,2,3,'#fffa8a')));
    const growth=t=>span(b('react',t),delay,delay+.62);
    const y=t=>ripple+(height(i,b('cross',t),dy)-ripple)*outBack(growth(t));
    const stem='<path '+s.track(t=>({d:'M'+(x+2)+' '+(ripple+2)+'Q'+(x-9)+' '+(y(t)+20)+' '+x+' '+y(t)}))+
      ' stroke="#429874" stroke-width="4" fill="none"/>';
    const pad=oval(0,3,26,8,leaf,'#294c49',2)+line('M-22 2Q-8 -3 23 3','#a6f197',1.8)
      +repeat(5,k=>s.move(t=>at(0,1,.95,(k-2)*(7+34*growth(t))),petal))
      +oval(0,-4,7,3,'#fff49a','#faad41',1.5);
    const open=s.move(t=>at(x,y(t),.1+.9*outBack(growth(t)),0,.14+.86*growth(t)),pad);
    const surface=repeat(2,k=>{
      const u=t=>span(t,planted+.023*k,planted+.13+.023*k);
      return s.fade(t=>jump(u(t)),s.move(t=>at(x,ripple,.2+u(t)),oval(0,0,23,5,'none','#d4fff8',1.6)));
    });
    return seed+surface+s.fade(t=>t>=planted?1:0,stem+open);
  });
}

export default {
  emitter:'hand',exit:'transformed',sound:'splash',
  beats:{act:500,react:500,cross:1390},
  cues:[['react',.52,'sparkleUp'],['cross',.2,'chime'],['cross',.4,'chime'],['cross',.6,'chime'],['cross',.8,'chime']],
  cross,
  behind({s,dy}) {
    const pool=s.gradient(['#9dfff3','#1897bc','#154874','#2f396200']);
    return group(at(151,water(dy)),path('M-114 0Q-61 -7 0 0T114 0Q82 17 81 37T100 129H-92Q-69 56 -85 26T-114 0Z',pool)
      +line('M-95 4Q-56 14 -75 109 M-69 4Q-46 17 -54 93 M89 6Q62 14 79 113',s.gradient(['#e4ffea','#a7fff400']),3)
      +line('M-114 0Q-61 -7 0 0T114 0M-64 9h43m27 6h40','#aefff1',2));
  },
  obstacle:flowers,
  act({s,b,dy}) {
    const u=t=>span(b('cross',t),.56,.81);
    return s.move(t=>{
      const p=u(t),lift=outBack(span(b('react',t),.36,.98));
      return at(220-81*p,water(dy)-5+(dy*227/302-water(dy))*lift*(1-p)-58*jump(p),1,-35*jump(p));
    },frog);
  },
  front({s,b,anchor}) {
    const pouch=path('M-6 -4L-8 -10L7 -10L5 -4Q22 15 0 15Q-22 15 -6 -4Z',
      s.gradient(['#fff1c5','#cb7d3b','#853640']),'#5f3143',1.6)
      +line('M-7 -4H7','#ffd771',3)+dot(0,4,3,'#ffe493');
    return s.fade(t=>b('ready',t)-b('react',t),s.move(t=>{
      const hand=anchor('hand',t);
      return at(hand.x,hand.y+6,1,-34*jump(b('act',t)));
    },pouch));
  },
};
