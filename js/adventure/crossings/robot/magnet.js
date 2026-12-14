import { at, group, line, dot, path, repeat, span, outBack, jump, sin } from '../../../rewards/stage.js';
import { aqua, gold, ink, deckY, lamp } from './hardware.js';
import { arrayLights, band } from '../groups.js';

// All links are stacked in one dispenser while thinking. The deck fills
// from the near side to the far side. A small dip follows each footfall.
const count=c=>c.quantity??4;
const length=168;
const stagger=n=>Math.min(90,360/(n-1));
const afterContact=(c,t)=>500*c.b('react',t)-600*(1-c.b('act',t));

function position(c,i,t) {
  const n=count(c), width=length/n, wait=stagger(n)*i;
  const f=span(afterContact(c,t),wait-330,wait);
  const x=229-(229-67-(i+.5)*width)*outBack(f,.74);
  const u=c.b('cross',t), dip=3*jump(span(16+286*u,x-width/2,x+width/2));
  // Fold each link to the same storage size so the unseen answer cannot
  // change the picture before the magnet is switched on.
  return {x,y:deckY(c,x)+dip-8*jump(f),scale:24/width+(1-24/width)*span(f,0,.4),released:f>0};
}

function obstacle(c) {
  const {s,timeline}=c;
  const n=count(c), w=length/n, half=w/2;
  const steel=s.gradient(['#e4faff','#5699ce','#323974','#1d1b3c']);
  const brass=c.groupSize?s.gradient(['#fff8cb','#ffbf44','#c56126','#5d302b']):steel;
  const angle=Math.atan2(c.dy,302)*180/Math.PI;
  const socket=x=>group(at(x,deckY(c,x),1,angle),
    path('M-14 1L12 1L10 22H-12Z',steel,ink,2)+line('M-6 10H4',gold,4));
  const links=repeat(n,i=>{
    const {amber,left,right}=band(c,i);
    const latch=timeline.react[0]+(timeline.react[1]-timeline.react[0])*i*stagger(n)/500;
    const plate=path('M'+(-half+1)+' 0h'+(w-2)+'v13l-3 5h-'+(w-8)+'l-3 -5Z',amber?brass:steel,ink,2)
      +line('M'+(-half+3)+' 1h'+(w-6),amber?gold:aqua,3)
      +line('M'+(-half+4)+' 10h'+(w-8),ink,4)
      +dot(0,10,3,gold)+s.fade(t=>span(afterContact(c,t),i*stagger(n)-8,i*stagger(n)),dot(0,10,2.6,aqua));
    const joint=67+w*i;
    // Until a link leaves the dispenser only the fixed casing is visible.
    // Neighbouring scenes do not know the number of links yet.
    const link=s.track(t=>{
      const p=position(c,i,t);
      return {display:p.released?'inline':'none',
        transform:at(p.x+(left-right)/2,p.y,p.scale*(w-left-right)/w,angle,1)};
    });
    return '<g '+link+'>'+plate+'</g>'
      +c.effect('sparks',joint,deckY(c,joint),latch,.077,{count:4,color:gold,scale:.56,seed:i+1});
  });
  const dispenser=group(at(229,deckY(c,229),1,angle),
    path('M-12 0H19L15 21H-10Z',steel,ink,2)+line('M-10 1H16',aqua,3)
    +line('M-8 9H11',ink,4)+dot(2,9,3,gold));
  return socket(67)+dispenser+links+arrayLights(c,20);
}

function tool(c) {
  const {s,b}=c;
  const n=count(c);
  const fieldTime=t=>span(b('act',t),0,.22)*(1-span(afterContact(c,t),(n-1)*stagger(n),460));
  const tip=t=>{
    const i=Math.min(n-1,Math.max(0,Math.ceil(afterContact(c,t)/stagger(n))));
    const p=position(c,i,t);
    return {x:p.x,y:p.y+2};
  };
  // Hinged to the glove while in use. The field begins at the two
  // polished tips and converges on just the next metal section.
  const transform=t=>{
    const {x,y}=c.anchor('hand',t),p=tip(t);
    const angle=Math.atan2(p.y-y,p.x-x);
    const open=span(b('ready',t),0,.89)*(1-span(b('react',t),.81,1));
    return {x,y,angle,open};
  };
  const arc=side=>'<path '+s.track(t=>{
    const {x,y,angle}=transform(t), p=tip(t);
    const dx=Math.cos(angle),dy=Math.sin(angle),k=side*12;
    const sx=x+34*dx-k*dy, sy=y+34*dy+k*dx;
    const bend=side*(15+4*sin(105*t));
    return {d:'M'+sx+' '+sy+' Q'+((sx+p.x)/2-bend*dy)+' '+((sy+p.y)/2+bend*dx)+' '+p.x+' '+p.y};
  })+' stroke="'+(side===1?aqua:'#ffb6cc')+'" stroke-width="3" fill="none"/>';
  const metal=s.gradient(['#fff','#c8ebf3','#a29ac9']);
  const red=s.gradient(['#fff3d4','#ff6072','#b1204b']);
  const magnet=s.move(t=>{
    const {x,y,open,angle}=transform(t);
    return at(x,y,.14+.86*open,angle*180/Math.PI-50*(1-open));
  },path('M26 -16H15a16 16 0 0 0 0 32H26V7H15a7 7 0 0 1 0 -14H26Z',red,ink,2.2)
    +line('M14 -12H24','#ffedb9',2)
    +repeat(2,j=>group(at(29,j?12:-12),path('M-5 -6H5V6H-5Z',metal,ink,1.8)
      +s.fade(fieldTime,group(at(5,0),lamp(3,j?aqua:'#ff8e83'))))));
  return s.fade(fieldTime,arc(-1)+arc(1))+s.fade(t=>span(b('ready',t),.04,.2)*(1-span(b('react',t),.92,1)),magnet);
}

export default {
  emitter:'hand',exit:'moved',sound:'click',beats:{act:600,react:500},obstacle,
  act(c) { return c.s.fade(t=>span(c.b('act',t),0,.22)*(1-span(c.b('act',t),.42,1)),
    c.s.move(t=>at(229,deckY(c,229)),lamp(11,aqua))); },
  front:tool,
  cues(c) {
    const n=count(c);
    return [['act',.16,'hum'],...Array.from({length:n-1},(_,i)=>['react',(i+1)*stagger(n)/500,'click'])];
  },
  cross(t,c) {
    const {b,dy}=c;
    const release=span(b('react',t),.64,1);
    const u=b('cross',t), brace=b('ready',t)*(1-release);
    const x=16*release+286*u;
    const p={x,y:dy*x/302-7*jump(release)-6*Math.abs(sin(6*Math.PI*u))};
    if (b('act',t)>0 && b('react',t)<1) return {...p,pose:'act',lean:-9*brace+11*jump(release)};
    return brace ? {...p,lean:-9*brace} : p;
  },
};
