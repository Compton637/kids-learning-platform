import { at, repeat, line, path, oval, glint, jump, span, outCubic, outElastic, sin } from '../../../rewards/stage.js';
import { light, moment } from './magic.js';

const pads=[{x:101,at:.29},{x:198,at:.62}];
const height=(dy,x)=>dy*x/302-23*jump(x/302);
function squash(u,pad) {
  const d=u-pad.at;
  return d<=0?0:d<=.052 ? .4*outCubic(d/.052) : .4*(1-outElastic(span(d,.052,.28)));
}

// The first cloud brushes the horn. The second catches the light from it.
// The return arc ends at each platform's actual landing height.
function cloudCentre(c,t,i) {
  const {x}=pads[i];
  const horn=c.anchor('horn',c.timeline.hit[0]);
  const homeY=height(c.dy,x)+19;
  const drift=outCubic(c.b('act',t))*(1-outCubic(c.b('react',t)));
  const px=i?horn.x+108:horn.x+40,py=horn.y+7*i;
  return {x:x+(px-x)*drift,y:homeY+(py-homeY)*drift};
}
function cloud(c,i) {
  const {s,b}=c;
  const grey=s.gradient(['#ced8ef','#96a1d1','#44477f']);
  const white=s.gradient(['#fffdf4','#fdebf8','#e3ddff','#89b8ee']);
  const lit=t=>span(b('react',t),i*.25,i*.25+.17);
  const shape='M-42 9Q-53 -4 -39 -10Q-33 -25 -18 -19C-12 -37 11 -32 17 -18Q31 -24 35 -10C57 -8 50 14 35 13Q21 27 5 18Q-9 30 -24 16Q-37 18 -42 9Z';
  // The storm shape remains in place under a warm sunlit cap.
  const storm=path(shape,grey,'#565684',2)+line('M-34 -11Q-27 -17 -19 -15Q-7 -32 9 -21','#f0f3ffb9',3);
  const fluff=path(shape,white,'#fffae9',2)+path('M-38 7Q-29 -4 -21 1Q-9 -19 10 -7Q25 -15 32 -5Q39 -7 44 2Q25 -5 16 6Q4 -2 -5 11Q-24 2 -38 7','#fffdfb')
    +oval(-1,-18,14,9,'#fffdf5')+oval(-22,-7,11,7,'#fffdfa')
    +line('M25 14Q13 17 10 14M-23 13Q-18 17 -11 16','#ead9eb',2)+glint(33,-8,.42,'#fff');
  const rain=repeat(4,j=>line('M'+(-20+14*j)+' 27l-5 10','#99d4ff',3));
  return s.move(t=>{
    const p=cloudCentre(c,t,i);
    const f=squash(b('cross',t),pads[i]);
    return at(p.x,p.y+9*f,1+.28*f,0,1-f);
  },storm+s.fade(t=>1-lit(t),rain)+s.fade(lit,fluff));
}
export default {
  emitter:'horn',exit:'transformed',sound:'sparkleUp',
  beats:{act:520,react:480,cross:1400},
  cues:[['cross',.33,'boing'],['cross',.66,'boing']],
  obstacle(c) { return cloud(c,1)+cloud(c,0); },
  act(c) {
    return repeat(2,i=>{
      const pad=pads[i],y=height(c.dy,pad.x);
      return c.effect('smoke',pad.x,y+10,moment(c,'cross',pad.at),.12,{scale:.7})
        +c.effect('stars',t=>cloudCentre(c,t,i).x,t=>cloudCentre(c,t,i).y,
          moment(c,'react',i*.25),.11,{count:5,scale:.72});
    });
  },
  front(c) {
    const {s,b}=c;
    return light(c)+s.fade(t=>1-span(b('react',t),.25,.4),s.move(t=>{
      const a=cloudCentre(c,t,0),z=cloudCentre(c,t,1);
      const u=span(b('react',t),0,.25);
      return at(a.x+(z.x-a.x)*u,a.y+(z.y-a.y)*u,u?1:0);
    },glint(0,0,1.3,'#ffdf67')+glint(0,0,.8)));
  },
  cross(t,c) {
    const u=c.b('cross',t);
    if(u===0||u===1) return {x:302*u,y:c.dy*u};
    // Touch, compress, then release the next jump from the same point.
    let x=0,y=0,start=0;
    for(let i=0;i<3;i++) {
      const pad=pads[i]||{x:302,at:1},dest=height(c.dy,pad.x);
      if(u<=pad.at) {
        const f=span(u,start,pad.at);
        return {x:x+(pad.x-x)*f,y:y+(dest-y)*f-[32,42,59][i]*jump(f),
          pose:'leap',lean:9*sin((f-.5)*Math.PI)};
      }
      const k=squash(u,pad);
      if(u<pad.at+.074) return {x:pad.x,y:dest+26*k,sy:1-k*.27,pose:'land'};
      x=pad.x;y=dest+26*squash(pad.at+.074,pad);start=pad.at+.074;
    }
  }
};
