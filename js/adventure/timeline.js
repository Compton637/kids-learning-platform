import { beats, span, jump, keys, tau, sin, outCubic } from '../rewards/stage.js';
import {anchor,rotatePoint} from './paint.js';
import {particles} from './particles.js';
import {crossings} from './crossings/index.js';

const defaults={power:300,ready:300,act:510,hit:65,react:450,cross:1280,land:360};

export function schedule(entry,repeat=false,final=false) {
  const ms={...defaults,...entry.beats};
  const normal=beats(ms);
  // Preserve the short contact hold. Take time out of the wind-up first.
  if(repeat) {
    ms.ready=Math.round(ms.ready*.7);
    const target=Math.max(2600,Math.round(normal.total*.85));
    const k=(target-ms.hit-ms.ready)/(normal.total-ms.hit-(entry.beats?.ready??defaults.ready));
    for(const key of ['power','act','react','cross','land']) ms[key]*=k;
  }
  if(final) ms.finale=1480;
  return beats(ms);
}

export function score(entry,c) {
  const cues=[
    ['power',.78,'sparkleUp'],['ready',.08,'windup'],['act',.12,'whoosh'],
    ['hit',0,'thud'],['hit',0,entry.sound==='thud'?'click':entry.sound],
    ['react',.32,'rustle'],['cross',.14,'stride'],['land',0,'land'],['land',.67,'note'+c.step],
    ...(typeof entry.cues==='function'?entry.cues(c):entry.cues||[])
  ];
  if(c.timeline.finale) cues.push(['finale',.16,'chime'],['finale',.65,'sparkleUp']);
  return cues.map(([beat,f,effect])=>{
    const [start,end]=c.timeline[beat];
    return [start+(end-start)*f,effect];
  }).sort((a,b)=>a[0]-b[0]);
}

const landSquash=keys([[0,1],[.18,.88,outCubic],[.44,1.04],[.78,1]]);
function motion(c,entry,t) {
  const {b,dy,id}=c, f=b('cross',t), a=b('act',t), w=b('ready',t);
  const ready=jump(w), hit=b('react',t), land=b('land',t);
  const human=id==='robot'||id==='princess';
  const custom=entry.cross?.(t,c);
  let {x,y,lean,pose,flip=false,sy}=custom||{x:302*f,y:dy*f-6*Math.abs(sin(f*3*tau))};
  if(t===0||land>=1) return {x:t===0?0:302,y:t===0?0:dy,lean:0,pose:'rest',sx:1,sy:1};
  pose ||= land>0||f===1 ? (land<.26?'land':land<.78?'cheer':'rest')
    : f>0 ? 'run' : hit>.66 ? 'ready' : a>0||w===1 ? 'act' : w>0 ? 'ready' : 'rest';
  if(pose==='run') {
    // The paint is planted on the passing frames, then airborne in bounds.
    const stride=Math.abs(x)/15.1;
    pose='run'+(1+Math.floor(stride)%6);
    y-=(human?3:10)*Math.abs(sin(stride*tau/6));
  }
  if(land>0) {
    x+=7*jump(span(land,0,.65))*(1-land);
    y-=9*jump(span(land,.32,.82));
  }
  y-=6*jump(b('power',t));
  lean??=-7*ready+5*jump(a)+7*jump(f)-4*jump(land);
  sy??=land>0 ? landSquash(land) : 1-.09*ready+.065*jump(span(f,0,.24));
  if(human) sy=Math.min(1.1,Math.max(.9,sy));
  return {x,y,pose,lean,sx:(flip?-1:1)/sy,sy};
}

// The exact same pose transform positions the illustration, its emitter,
// the crosshairs in the inspector and the destination of the answer.
export function context(s,id,kind,dy,info={}) {
  const entry=crossings[id][kind];
  const timeline=schedule(entry,info.repeated,info.final);
  const seed=info.seed??0;
  const c={id,kind,dy,s,seed,timeline,b:timeline.progress,entry,step:info.step||0,
    growth:info.growth||{},streak:info.streak||0,firstTry:!!info.firstTry,
    quantity:info.quantity??null,groupSize:info.groupSize??null,
    uid:key=>s.prefix+key,marks:[]};
  // Each burst a crossing places is also noted, so the Canvas light layer
  // can add glow and sparks at the same place and moment. See crossfx.js.
  const burst=particles(s,seed);
  c.effect=(kind,x,y,start,duration,opts={})=>{
    c.marks.push({kind,x,y,start,duration,...opts});
    return burst(kind,x,y,start,duration,opts);
  };
  let cachedTime,cached;
  c.point=t=>{
    if(t!==cachedTime) {
      cached=motion(c,entry,t);
      cachedTime=t;
    }
    return cached;
  };
  c.anchor=(key,t)=>{
    if(key==='companion'||key==='world') return entry.origin(t,c);
    const p=c.point(t), mark=anchor(id,p.pose,key);
    const local=rotatePoint({x:mark.x*p.sx,y:mark.y*p.sy},0,0,p.lean);
    return {x:p.x+local.x,y:p.y+local.y};
  };
  c.powerKey=['companion','world'].includes(entry.emitter)?'hand':entry.emitter;
  c.origin=t=>entry.origin?.(t,c)||c.anchor(entry.emitter,t);
  return c;
}

// A neighbouring prop is frozen at one end. The active prop and the
// guide share one warped time. Impact lighting and shake stay on wall time.
export function bindClock(stage,prefix,clock) {
  const track=fn=>stage.track(t=>fn(clock(t)));
  return {...stage,prefix,track,
    move:(fn,art)=>'<g '+track(t=>({transform:fn(t)}))+'>'+art+'</g>',
    fade:(fn,art)=>'<g '+track(t=>({opacity:Math.min(1,Math.max(0,fn(t)))}))+'>'+art+'</g>'};
}
export function freeze(stage,prefix,t) {
  const track=fn=>Object.entries(fn(t)).map(([k,v])=>k+'="'+v+'"').join(' ');
  return {...stage,prefix,track,
    move:(fn,art)=>'<g transform="'+fn(t)+'">'+art+'</g>',
    fade:(fn,art)=>fn(t)>0?'<g opacity="'+fn(t)+'">'+art+'</g>':''};
}
