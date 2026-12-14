import { at, turn, group, path, line, repeat, span, sin, tau, jump, outCubic, outBack } from '../../../rewards/stage.js';
import { sea, seal, surface, flake, when } from './ice.js';

const crest = (c,f) => c.dy*f-48*jump(f);

// A quadratic crest becomes the physical path of the walk. The wet face and
// the frozen face share an outline so the freeze line can travel across it.
export default {
  emitter:'beak', exit:'transformed', sound:'crackle', beats:{act:585,react:485,cross:1270},
  cues:[['act',.16,'splash'],['react',.52,'crackle'],['cross',.48,'chime']],
  behind(c) {
    const {s}=c;
    const slap=t=>span(c.b('act',t),0,.19);
    const friend=s.move(t=>at(186,surface(c)-6+58*outCubic(span(c.b('act',t),.18,1)),-.98,3,.98),
      seal(c)+s.move(t=>turn(-12+117*slap(t),8,-4),
        path('M7 2 C28 -26 46 -20 36 -11 Q26 -2 7 2Z','#7290af','#25426c',1.8)));
    const shape='M44 0 Q151 '+(c.dy/2-96)+' 258 '+c.dy+' L259 131 H46Z';
    const snow=s.gradient(['#f8ffff','#bbfaff','#7ebced','#3474be','#2567aa']);
    const blue=s.gradient(['#84fff9','#18bbdc','#1879d2','#245aa2']);
    const frost=c.uid('freeze');
    const sweep=t=>span(t,when(c,'act',.99),when(c,'react',.94));
    const wave=s.move(t=>at(0,(surface(c)+103)*(1-outBack(span(c.b('act',t),.16,1),.6))),
      path(shape,blue,'#cdfbff',5)+
      repeat(5,i=>group(at(76+33*i,crest(c,.15+i*.155)+9),line('M0 0 q-12 26 3 53','#ceffff91',2)))+
      '<defs><clipPath id="'+frost+'"><rect x="28" y="-120" height="250" '+
        s.track(t=>({width:260*sweep(t)}))+'/></clipPath></defs>'+
      '<g clip-path="url(#'+frost+')">'+path(shape,snow,'#f1ffff',6)+
        repeat(8,i=>{
          const f=(i+.5)/8;
          return group(at(44+214*f,crest(c,f)),path('M0 3 l19 14 -14 54 -5 -36Z','#f3ffff89')+
            line('M7 10 l-5 15 11 8 -6 21','#dffeff',1.3));
        })+flake(146,0,.92)+flake(173,-15,.59)+flake(121,19,.49)+'</g>');
    return sea(c,friend+wave)+c.effect('splash',167,surface(c),when(c,'act',.15),.14,{scale:.72});
  },
  act(c) {
    const {s}=c;
    // A ribbon of cold breath leaves the beak and strikes the near bank.
    const tip=t=>span(c.b('act',t),.23,1);
    const strike=crest(c,56/214);
    const puff=t=>Math.min(1,tip(t)*6)*(1-span(c.b('react',t),0,.34));
    const breath=repeat(3,i=>'<path fill="none" stroke="'+['#289cd8ab','#7df8ff','#ffffff'][i]+'" stroke-width="'+
      [14,8,2][i]+'" '+s.track(t=>{
        const {x,y}=c.anchor('beak',t);
        const f=tip(t),dx=100-x;
        return {d:'M'+x+' '+y+' q'+(29*f)+' '+(-5*f)+' '+(f*dx)+' '+(f*(strike-y))};
      })+'/>');
    const crystals=repeat(6,i=>s.move(t=>{
      const a=c.anchor('beak',t);
      const f=span(t,when(c,'act',.27+i*.085),when(c,'react',i*.053));
      return at(a.x+(100-a.x)*f+17*sin(f*3+i)*jump(f),a.y+(strike-a.y)*f,.32+.44*f,f*238);
    },flake(0,0)));
    return s.fade(puff,breath+crystals)+
      repeat(4,i=>c.effect('shards',100+35*i,crest(c,.26+.16*i),when(c,'react',.22*i),.12,
        {scale:.5,count:4,color:'#d5ffff',seed:i}));
  },
  cross(t,c) {
    const u=c.b('cross',t);
    if(u<=0 || u>=1) return {x:302*u,y:c.dy*u};
    const f=span(u,.145,.855);
    return {x:302*u,y:crest(c,f)-5*Math.abs(sin(3*tau*u)),lean:6-11*f};
  },
};
