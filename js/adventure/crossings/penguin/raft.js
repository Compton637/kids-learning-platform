import { at, path, line, oval, repeat, span, sin, tau, jump, outCubic, inCubic } from '../../../rewards/stage.js';
import { sea, seal, surface, when, ripple, bubbles } from './ice.js';

function floe(t,c) {
  const u=c.b('cross',t);
  const sail=span(u,.28,.7);
  const push=1-Math.cos(sail*Math.PI);
  const bob=sin(sail*tau*1.5);
  return {
    x:91+19*outCubic(c.b('react',t))+41*push+55*span(t,when(c,'cross',.71),when(c,'land',1)),
    y:surface(c)-14+5*jump(span(u,.23,.36))-4*bob,
    angle:3*bob-6*jump(c.b('react',t))+4*jump(span(u,.23,.38)),
  };
}

function sail(t,c) {
  const act=c.b('act',t), react=c.b('react',t), u=c.b('cross',t);
  if(!u) {
    const peck=inCubic(act)*(1-outCubic(react));
    return {x:6*peck,y:0,...(act>0 ? {lean:61*peck,sy:1-.24*peck} : {})};
  }
  const boat=floe(t,c);
  if(u<.23){
    const f=u/.23;
    return {x:boat.x*f,y:(boat.y+5)*f-48*jump(f),pose:'leap'};
  }
  if(u<.71) return {x:boat.x,y:boat.y+5,lean:boat.angle-9*jump(span(u,.28,.68)),pose:'ride'};
  const f=span(u,.71,1);
  return {x:boat.x+(302-boat.x)*f,y:boat.y+5+(c.dy-boat.y-5)*f-54*jump(f),
    ...(u<1 ? {pose:'leap'} : {})};
}

export default {
  emitter:'beak', exit:'moved', sound:'crackle', beats:{act:420,cross:1400},
  cues:[['cross',.23,'splash'],['cross',.35,'whoosh'],['cross',.47,'boing'],['cross',.72,'spray']],
  cross:sail,
  behind(c) {
    const {s}=c;
    const ice=s.gradient(['#eafefe','#8aebfc','#5693dd','#206299']);
    const raft=s.move(t=>{
      const boat=floe(t,c);
      return at(boat.x,boat.y,1,boat.angle);
    },path('M-42 0 L-14 -7 L26 -7 L47 1 L38 16 L11 22 L-27 21 L-40 13Z',ice,'#1b6197',2)+
      path('M-42 0 L-14 -7 L26 -7 L47 1 L11 7 L-29 5Z','#e7fcff','#ffffff',2)+
      line('M-27 6 L-22 16 M12 9 V18 M27 6 L29 13','#c6feff',2)+
      oval(1,1,24,3,'#559ac457'));
    const friend=s.move(t=>{
      const u=c.b('cross',t);
      const nudge=jump(span(u,.17,.56));
      return at(floe(t,c).x-68+7*nudge,surface(c)+62-74*nudge,1,-17*nudge);
    },seal(c));
    return sea(c,friend+raft)+bubbles(c,83,when(c,'cross',.12),.11)+
      ripple(c,120,surface(c),when(c,'cross',.29),.18,1.4);
  },
  obstacle(c) {
    // Tall brittle seam connecting the sea ice to the bank. Position the
    // crack at the tip of the beak, even if the acting pose is redrawn.
    const {s}=c;
    const {x,y}=c.anchor('beak',when(c,'hit'));
    const hinge=floe(0,c).y;
    const tip=Math.min(hinge-10,y-9);
    const pin='M62 '+hinge+' L'+(x-7)+' '+tip+' L'+(x+9)+' '+(tip+5)+' L99 '+hinge+'Z';
    const shard=path(pin,s.gradient(['#faffff','#a1eeff','#559fcf']),'#d0fbff',2)+
      line('M'+x+' '+(tip+3)+' L80 '+hinge,'#fff',3);
    return s.move(t=>{
      const f=inCubic(c.b('react',t));
      return at(83,hinge+f*145,1,124*f)+' translate(-83 '+(-hinge)+')';
    },shard)+c.effect('shards',x,y,when(c,'hit'),.18,{scale:.7,color:'#b9ebff'});
  },
  front(c) {
    // The scarf unfurls from the neck and catches the gust. Its far corner
    // stays pinned to the board while the top billows with the wind.
    const {s}=c;
    const open=t=>span(c.b('cross',t),.23,.37)*(1-span(c.b('cross',t),.58,.71));
    const scarf=s.move(t=>{
      const a=c.anchor('back',t);
      return at(a.x+2,a.y);
    },'<path fill="'+s.gradient(['#ff745c','#b32249','#821c37'],true)+'" stroke="#812344" stroke-width="1.8" '+
      s.track(t=>{
        const f=open(t), anchor=c.anchor('back',t), boat=floe(t,c);
        const foot=boat.y-anchor.y;
        const x=boat.x+35-anchor.x;
        return {d:'M0 0 Q'+((x+44+6*sin(80*t))*f)+' '+(-30*f)+' '+x*f+' '+foot*f+
          ' Q'+x*f*.84+' '+(foot*f*.27)+' 0 7Z'};
      })+'/>');
    const wind=repeat(3,i=>s.move(t=>at(floe(t,c).x-135+47*span(c.b('cross',t),.24,.68),surface(c)-79+i*14),
      line('M0 0 q30 -8 52 -2 q15 4 12 -5 q-3 -5 -8 -2','#e1ffff',2.3)));
    return s.fade(open,scarf+wind)+c.effect('splash',107,surface(c),when(c,'cross',.23),.16,{scale:.6});
  },
};
