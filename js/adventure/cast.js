import { stage, group, at, glint, path, repeat, turn, sin, tau, dot, line, oval, span, outBack, jump } from '../rewards/stage.js';
import { pose, sprite, frameFor, joints, sizes, anchor, localMark } from './paint.js';
import { getSettings, setSetting } from '../core/storage.js';

// One cast shared by every subject. Advancing on entry also varies replays.
export const cast = [
  { id:'fox', title:{fi:'Viidakkoretki',en:'Jungle trek'}, color:'#147565', route:['swing','stairs','trap','raft','gate','mushroom'] },
  { id:'unicorn', title:{fi:'Sateenkaaripolku',en:'Rainbow trail'}, color:'#723fc4', route:['rainbow','crystal','cloud','wings','gate','bubble'] },
  { id:'robot', title:{fi:'Tähtiasema',en:'Star station'}, color:'#284ba9', route:['pulse','magnet','jet','cut','grapple'] },
  { id:'princess', title:{fi:'Ruususilta',en:'Rose bridge'}, color:'#b02c69', route:['dragon','bloom','braid','carpet','drawbridge','musicbox'] },
  { id:'penguin', title:{fi:'Jääseikkailu',en:'Ice adventure'}, color:'#166789', route:['whale','slide','wave','raft','gate','aurora'] },
];

export const upcoming = () => cast[getSettings().journey % cast.length];
export function depart() {
  const hero = upcoming();
  setSetting('journey',getSettings().journey+1);
  return hero;
}

// Separate the moving joint from the original painting at the shoulder or
// neck. Reuse the native colour, light and silhouette on both layers.
export function figure(s,id,name,body) {
  const img=pose(id,frameFor(id,name),sizes[id]);
  body??=img;
  const joint=joints[id],human=id==='robot'||id==='princess';
  if(name==='belly') return group('translate(0 12) '+turn(66,0,-49),body);
  if(!joint||!(name==='act'||(name==='cheer'&&human))) return body;
  const {x,y,outline,angle}=joint;
  const key=s.prefix+'joint-'+id+name;
  const under=human?'':oval(x,y,18,17,id==='fox'?'#ad5727':'#d6cfe0');
  const fill=id==='robot'?'#203148':'#2e3650';
  const base=human?oval(x,y+3,7,10,fill):'';
  const pivot=id==='robot'?dot(x,y,7,'#c29b57','#422f21',1.4)+dot(x,y,4,'#ffecb7')
    :id==='princess'?dot(x,y+2,2.4,'#368aad','#dca763',1.2):'';
  return '<defs><clipPath id="'+key+'"><path d="'+outline+'"/></clipPath>'+
    '<clipPath id="'+key+'-base"><path clip-rule="evenodd" d="M-170 -210H170V80H-170Z '+outline+'"/></clipPath></defs>'+
    under+'<g clip-path="url(#'+key+'-base)">'+body+'</g>'+base+
    group(turn(name==='cheer'?-122:angle,x,y),'<g clip-path="url(#'+key+')">'+img+'</g>')+pivot;
}

// Rear edges of tails, scarf and capes. Each row follows the five native
// paintings in paint.js. [hinge x, top y, bottom y, slope towards the tip].
// The sloping cuts follow the empty wedge between fabric and a trailing leg.
const drapes={
  fox:[[103,120],[434,105,205,.32],[818,117],[1161,103,195],[1520,90,183,.55]],
  unicorn:[[69,360],[413,360,481,.65],[795,365],[1128,359,467,1],[1491,365,485,.55]],
  penguin:[[111,640,730,.82],[450,630,706,.83],[820,625,702,.67],[1154,608,700,.62],[1530,575,678,.58]],
  robot:[[110,150],[436,120,269],[816,135],[1160,107,274],[1486,115]],
  princess:[[89,633],[374,596,753],[760,603,768],[1114,602,760],[1464,536]]
};

// Sample 85 ms of travel at the cloth's root. The tip lags on take-off,
// lifts on descent and follows the body's rebound. No playback state is
// needed, even when the preview seeks directly to a landing.
function deflection(c,t) {
  const prev=c.point(Math.max(0,t-85/c.timeline.total)), now=c.point(t);
  const rise=prev.y-now.y+55*(now.sy-prev.sy);
  const wind=(now.x-prev.x)*.016+(prev.lean-now.lean)*.04;
  const ripple=.2*sin(tau*t*c.timeline.total/370)*jump(c.b('cross',t));
  const slope=.34*Math.tanh(wind-.032*rise+ripple);
  // The train already brushes the ground in the upright painting.
  return c.id==='princess'&&frameFor(c.id,now.pose)===0?Math.max(0,slope):slope;
}

function trailingFrames(s,c) {
  const {id}=c;
  let defs='';
  const frames=drapes[id].map(([edge,top,bottom,slope=0],i)=>{
    const {x,y}=localMark(id,i,edge,top);
    const low=bottom===undefined?20:localMark(id,i,edge,bottom).y;
    const key=s.prefix+'cloth-'+i, img=pose(id,i,sizes[id]);
    // Pivot the whole vertical seam in place. A one-unit overlap keeps
    // antialiasing from opening a hairline through the painted silhouette.
    const cut=u=>'M-125 '+y+'H'+u+'V'+low+'L-125 '+(low+(125+x)*slope)+'Z';
    defs+='<clipPath id="'+key+'"><path d="'+cut(x+1)+'"/></clipPath>'+
      '<clipPath id="'+key+'-base"><path clip-rule="evenodd" d="M-145 -210H145V250H-145Z '+cut(x)+'"/></clipPath>';
    return s.move(t=>{
      const name=c.point(t).pose;
      const k=name!=='rest'&&frameFor(id,name)===i?deflection(c,t):0;
      return 'matrix(1 '+k+' 0 1 0 '+(-k*x)+')';
    },'<g clip-path="url(#'+key+')">'+img+'</g>')+
      '<g clip-path="url(#'+key+'-base)">'+img+'</g>';
  });
  return {frames,defs:'<defs>'+defs+'</defs>'};
}

// Each feather fans out on a different beat. The hinge moves with the
// shoulder, including during take-off and braking.
function wings(s,c,permanent) {
  const active=c.kind==='wings';
  if(!active&&!permanent) return '';
  const feather=s.gradient(['#fff9d6','#fff9ff','#adbaf6','#6483ca']);
  const fold=t=>permanent?1:Math.max(0,outBack(c.b('react',t))*(1-c.b('land',t)));
  const beat=t=>active ? -22*sin(tau*c.b('react',t))-36*sin(tau*2*c.b('cross',t)) : 0;
  return repeat(2,side=>s.move(t=>{
    const f=fold(t),p=anchor('unicorn',c.point(t).pose,'back');
    return at(p.x,p.y+7,f>0?(side?.81:1):0,beat(t)*f+(side?19:0),f);
  },repeat(9,i=>s.move(t=>turn((8-i)*6.7*fold(t)-11),
    path('M0 0Q-42 9 -99 -23 Q-98 -7 -76 -2 Q-25 20 0 0Z',feather,'#857cc6',1.3)+
    line('M-3 0 Q-44 4 -83 -13','#fff9de',1.1)))));
}

export function actor(s,c,growth={}) {
  const {id,kind,point,anchor:pin}=c;
  const layer=(fn,art)=>'<g '+s.track(t=>({display:fn(t)?'inline':'none'}))+'>'+art+'</g>';
  const {frames,defs}=trailingFrames(s,c);
  const rest=layer(t=>point(t).pose==='rest',pose(id,0,sizes[id]));
  const images=frames.map((img,i)=>layer(t=>{
    const name=point(t).pose;
    return name!=='rest'&&!separate.includes(name)&&frameFor(id,name)===i;
  },img));
  function special(name) {
    return layer(t=>point(t).pose===name,figure(s,id,name,frames[frameFor(id,name)]));
  }
  const isolated=separate.map(special).join('');
  const feathers=id==='unicorn'?wings(s,c,growth.wings):'';
  const crest=growth.crown ? s.move(t=>{
    const h=anchor(id,point(t).pose,'head');
    return at(h.x-6,h.y-14,.9);
  },sprite('pin1',-18,-31,36)):'';
  const wake=(growth.hair||[]).map((color,i)=>s.move(t=>
    at(-38-i*13,-54+9*sin(i+(t%1)*3*tau),.31,(t%1)*360),glint(0,0,1,color))).join('');
  const signal=s.fade(t=>jump(c.b('ready',t)),s.move(t=>{
    const a=pin(c.powerKey,t);
    return at(a.x,a.y);
  },dot(0,0,18,'#ffcf573c')+glint(0,0,.85,'#fff6b8')));
  return s.move(t=>{const p=point(t);return at(p.x,p.y,p.sx,p.lean,p.sy);},
    '<g class="traveller" '+s.track(t=>({'data-pose':point(t).pose}))+'>'+
    defs+wake+rest+images.join('')+isolated+feathers+crest+'</g>')+signal;
}
const separate=['act','cheer','belly'];

export function portrait(id, growth={},name='rest') {
  const s=stage();
  const head=anchor(id,name,'head');
  const plume=id==='unicorn'&&growth.wings ?
    wings(s,{point:()=>({pose:name}),kind:'rest'},true):'';
  const crown=growth.crown?sprite('pin1',head.x-21,head.y-41,34):'';
  const trail=(growth.hair||[]).map((a,i)=>glint(-43-i*11,-55+8*sin(i),.3,a)).join('');
  return s.compose(trail+figure(s,id,name)+plume+crown,id==='unicorn'?'-103 -188 202 201':'-100 -192 186 203').still(0);
}
