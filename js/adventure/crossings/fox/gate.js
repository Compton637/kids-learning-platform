import { at, group, path, line, oval, dot, repeat, span, outCubic, sin, tau, jump } from '../../../rewards/stage.js';
import { sprite } from '../../paint.js';
import { leafySprig, deck, blend, beat } from './jungle.js';

const socketY=c=>c.dy*.5-55;
const socketX=132;

// The key and its socket travel as one when the panels slide apart.
function slide(b,t) {
  const f=span(b('react',t),.1,1)-outCubic(span(b('cross',t),.91,1));
  return 45*f+1.2*sin(34*f)*jump(f);
}

function gate(c) {
  const {s,b}=c;
  const mask=c.uid('door');
  const stone=s.gradient(['#fce5a4','#b0aa75','#50625b']);
  const bronze=s.gradient(['#fff9a6','#f4ac2a','#994622']);
  const slab=s.gradient(['#aab783','#68877b','#455665'],true);
  const gold='#f5cb6b', dark='#353f48', jade='#6dfcd6';
  const lit=t=>span(b('act',t),.94,1)-span(b('land',t),.2,.7);
  const panel=path('M0 0H44V111H0Z',slab,dark,2)
    +line('M3 107V4H41 M6 85H16L22 91H34V69 M6 12H20L30 22H37','#ffec99',2.2)
    +line('M6 17H16L26 27H37 M5 91H13L18 97H36 M5 101H22','#284849',2.6)
    +path('M7 39L14 32H33L40 39V71L32 78H14L7 71Z',stone,'#384a49',2);
  const socket=dot(0,0,18,bronze)+dot(0,0,15,'#2a3944')
    +path('M0 -12L4 -4 12 -3 6 3 8 11 0 7 -8 11 -6 3 -12 -3 -4 -4Z','#172832',gold,1.3);
  const shift=t=>slide(b,t);
  const doors=repeat(2,i=>{
    const dir=i?1:-1;
    return s.move(t=>at(dir*shift(t),-110,dir,0,1),panel)
      +(!i?s.move(t=>at(socketX-151-shift(t),-55),
        socket+s.fade(t=>lit(t),dot(0,0,21,'#ffe57b88'))):'');
  });
  const posts=repeat(2,i=>group(at(i?46:-46,0,i?1:-1,0,1),
    path('M-3 -116H17V-16L21 6H-6Z',stone,dark,2)
    +repeat(4,j=>group(at(0,-95+23*j),
      path('M0 -5L8 -13 16 -5 8 3Z',dark)+dot(8,-5,3,gold)))
    +line('M-3 -111H17 M-5 -14H19',gold,5)
    +path('M-7 -8H20L23 3H-9Z',stone,dark,2)));
  const lintel=path('M-64 -108L-76 -126H-36L-26 -139H26L36 -126H76L64 -108Z',stone,dark,2.4)
    +line('M-67 -122H-27 M67 -122H27 M-61 -113H61',gold,2.5)
    +path('M-29 -138L-11 -144H11L29 -138 23 -113 13 -103H-13L-23 -113Z',stone,dark,2)
    +repeat(2,i=>group(at(0,0,i?1:-1,0,1),
      path('M5 -126L23 -132 20 -121 10 -119Z',dark,gold,1.7)
      +s.fade(lit,dot(14,-125,11,'#57ffe944')+oval(14,-125,6,4,jade)+dot(15,-126,2,'#fff'))))
    +path('M-7 -115H7L0 -110Z',dark)+dot(0,-134,4,bronze)
    +leafySprig(48,-123,.74,10)+leafySprig(-51,-123,.68,-20);
  return group(deck(c.dy),sprite('bridge',47,-5,208))
    +group(at(151,c.dy*.5),
      '<defs><clipPath id="'+mask+'"><rect x="-45" y="-112" width="90" height="114"/></clipPath></defs>'
      +'<g clip-path="url(#'+mask+')">'+doors+'</g>'+posts+lintel)
    +c.effect('dust',108,c.dy*.5,beat(c,'react',.32),.21,{count:5})
    +c.effect('dust',194,c.dy*.5,beat(c,'react',.45),.21,{count:5,seed:1});
}

function keyArt(c) {
  const {s,b,anchor}=c;
  const y=socketY(c), start=anchor('mouth',beat(c,'act',.16));
  const key=s.move(t=>{
    const a=b('act',t), reach=span(a,.08,.16), lock=span(a,.77,1);
    const jaw=anchor('mouth',t);
    const x=blend(start.x+10,jaw.x+10,reach);
    const h=blend(start.y+1,jaw.y+1,reach);
    return at(blend(x,socketX,lock)-slide(b,t),blend(h,y,lock),1,9*sin(tau*a));
  },sprite('goldStar',-13,-13,26));
  // Once fitted, the key disappears behind the left post with its panel.
  const mask=c.uid('key');
  const edge=t=>blend(-60,106,span(b('act',t),.8,1));
  return '<defs><clipPath id="'+mask+'"><rect '+s.track(t=>({x:edge(t)}))+' y="-200" width="300" height="270"/></clipPath></defs>'
    +'<g clip-path="url(#'+mask+')">'+key+'</g>'
    +c.effect('stars',socketX,y,c.timeline.hit[1],.17,{count:6,scale:.7});
}

export default {
  emitter:'mouth',exit:'opened',sound:'creak',
  beats:{act:590,react:500,cross:1230},
  cues:[['act',.16,'click'],['react',.7,'thud'],['cross',.97,'thud']],
  obstacle:gate,
  act(c) {
    // The amber key waits on a stone pedestal within reach of the muzzle.
    const {x,y}=c.anchor('mouth',beat(c,'act',.16));
    return keyArt(c)+group(at(x+10,y+13),
      path('M-8 0H8L5 6 11 '+(-y-9)+'H-11L-5 6Z','#74836b','#314947',2)
      +line('M-10 1H10','#efbd55',4));
  },
  cross(t,c) {
    const a=c.b('act',t),f=c.b('cross',t), r=c.b('react',t);
    const x=6*span(a,0,.16)+60*outCubic(span(a,.16,1))-9*jump(r)+236*f;
    return {x,y:c.dy*x/302-7*Math.abs(sin(f*3*tau)),lean:4*jump(a)-3*jump(r)};
  }
};
