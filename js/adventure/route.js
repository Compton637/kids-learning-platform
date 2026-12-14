import { stage, at, group, line, path, dot, oval, glint, repeat, tau, sin, jump, ease, span } from '../rewards/stage.js';
import { sprite } from './paint.js';
import { vista } from './vistas.js';
import { bindClock, freeze, context, schedule, score } from './timeline.js';
import { parade, beacon, sky } from './procession.js';
import { crossings } from './crossings/index.js';
import { actor } from './cast.js';
import { crossFx } from './crossfx.js';

// One crossing per answer. The optional flight does not consume a step.
// Keep a level's first obstacle recognisable. On repeat visits, deal the
// rest of each set without replacement, avoiding duplicates at the seam.
export function plan(hero,count,levelIndex,visit=0) {
  const offset=Math.max(0,levelIndex)%hero.route.length;
  const route=hero.route.slice(offset).concat(hero.route.slice(0,offset));
  const result=[];
  let seed=(visit+1)*173+levelIndex*31;
  while(result.length<count) {
    const bag=route.slice();
    while(bag.length && result.length<count) {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      let slot=!result.length || (!visit && result.length<route.length) ? 0 : seed%bag.length;
      if(bag[slot]===result.at(-1)) slot=(slot+1)%bag.length;
      result.push(bag.splice(slot,1)[0]);
    }
  }
  return result;
}

const W=960, H=348, gap=302;
const worldX=i=>162+i*gap;
const camera=(i,n)=>Math.max(0,Math.min(worldX(i)-306,worldX(n)-762));
const elevation=[249,224,266,239,211,256,223,260,237,214,258];
const place=(x,y,k,shape,rotation=0)=>group(at(x,y,k,rotation),shape);
function island(id,i) {
  const deck={fox:45,princess:34,penguin:27,unicorn:36,robot:12};
  const width=[210,183,204,174][i%4];
  return sprite(id,-width/2,-deck[id]*width/500,width);
}

// Crossing modules draw relative to the departing ledge. Never send text,
// fact keys, saved records or arithmetic operators into a crossing.
export function routeScene(hero,segments,index,growth={},round={}) {
  const stageRoot=stage(), id=hero.id, n=segments.length, kind=segments[index];
  const phase=hero.route.indexOf(segments[0]);
  const floor=i=>elevation[(i+phase)%elevation.length];
  const left=worldX(index), a=floor(index);
  const scene=(i,active)=>{
    const info={step:i,seed:(round.seed||0)*31+i,final:i===n-1,
      repeated:segments.indexOf(segments[i])<i,growth,...round.steps?.[i]};
    const prefix=stageRoot.prefix+'gap'+i+'-';
    const entry=crossings[id][segments[i]];
    const s=active?bindClock(stageRoot,prefix,schedule(entry,info.repeated,info.final).warp)
      :freeze(stageRoot,prefix,i<index?1:0);
    return context(s,id,segments[i],floor(i+1)-floor(i),info);
  };
  const c=scene(index,true),{s,b,timeline,point}=c;
  const {total,warp:clock}=timeline;
  const cameraX=t=>camera(index,n)+(camera(index+1,n)-camera(index,n))*ease(b('cross',t));
  const contact=timeline.hit[0];
  const impact=t=>span(t,contact,contact+180/total);
  const heavy=['broken','opened','moved'].includes(c.entry.exit);
  const shake=t=>sin(impact(t)*Math.PI*5)*(1-impact(t))**2*(heavy?6:2);
  const cameraAt=t=>{
    const f=clock(t);
    const zoom=1+.095*b('ready',f)*(1-b('cross',f));
    const x=left+point(f).x+70-cameraX(f);
    return {tx:-cameraX(f)*zoom+x*(1-zoom)+shake(t),
      ty:174*(1-zoom)+shake(t)*.43,zoom};
  };
  const screen=(x,y,t)=>{
    const {tx,ty,zoom}=cameraAt(t);
    return {x:(x+left)*zoom+tx,y:(y+a)*zoom+ty};
  };
  let behind='',land='',props='',front='';
  for(let i=Math.max(0,index-2);i<=Math.min(n,index+3);i++) {
    const put=art=>art?'<g data-ledge="'+i+'" transform="'+at(worldX(i),floor(i))+'">'+art+'</g>':'';
    // The near ledge yields as the dragon settles, then releases on takeoff.
    const pad=island(id,i)+beacon(c,i);
    land+=put(i===index&&kind==='dragon' ? s.move(t=>{
      const dip=6*jump(span(b('react',t),0,.7));
      const spring=4*jump(span(b('cross',t),0,.17));
      return at(0,dip-spring);
    },pad) : pad);
    if(i>index) {
      const star=sprite('goldStar',-21,-21,42)+glint(-7,-8,.45);
      const above=place(0,-62,1,star);
      land+=put(i===index+1?s.fade(t=>1-span(b('land',t),0,.1),above):above);
    }
    if(i===n) continue;
    const g=i===index?c:scene(i,false);
    const e=g.entry;
    behind+=put(e.behind?.(g));
    props+=put((e.obstacle?.(g)||'')+(e.act?.(g)||''));
    front+=put(e.front?.(g));
  }
  const shade=s.move(t=>{
    const p=point(t),floorY=c.dy*p.x/gap;
    return at(p.x,floorY+4,Math.max(.15,1-Math.abs(p.y-floorY)/115));
  },oval(0,0,40,6,'#06193266'));
  // Only the crossing's own bursts are echoed in light. The landing has its own.
  const marks=[...c.marks];
  const dust=c.effect(id==='penguin'?'leaves':'dust',gap,c.dy,timeline.land[0],
    (timeline.land[1]-timeline.land[0])*.95,{color:id==='penguin'?'#d7faff':undefined,count:6});
  const friends=parade(c);
  const pose=actor(s,c,growth);
  const mark=c.origin(contact);
  const highlight=stageRoot.fade(t=>.31*jump(span(t,contact,contact+50/total)),
    dot(mark.x,mark.y,21,'#fff9ce')+dot(mark.x,mark.y,33,'#fff8cb77'));
  const clean=c.streak>=3?c.effect('stars',gap,c.dy-48,timeline.land[0],.09,{color:'#fff298'}):'';
  const world=stageRoot.move(t=>{
    const {tx,ty,zoom}=cameraAt(t);
    return at(tx,ty,zoom);
  },behind+land+props+place(left,a,1,shade+friends+pose+highlight+dust+clean)+front);
  // One continuous sky across scenes, including the end of the last stride.
  const scenery=vista(s,id,cameraX,t=>(index+b('cross',t))/n);
  const skyTint=s.fade(t=>.21*(index+b('cross',t))/n,path('M0 0H960V348H0Z','#352069'));
  const clip=stageRoot.compose(scenery+skyTint+world+sky(c,n),'0 0 '+W+' '+H);
  const project=t=>{
    const pin=c.anchor(c.powerKey,clock(t));
    return {power:screen(pin.x,pin.y,t),star:screen(gap,c.dy-62,t)};
  };
  // The Canvas light layer shares this camera. See crossfx.js.
  const view=t=>({...cameraAt(t),left,floor:a});
  return {...clip,ms:total,timeline,contact,project,cues:score(c.entry,c),fx:crossFx(c,{gap,marks}),view,
    sample(t) {
      const f=clock(t),p=point(f);
      return {...p,...screen(p.x,p.y,t),origin:c.origin(f),emitter:c.entry.emitter,
        exit:c.entry.exit,anchor:c.anchor(c.entry.emitter,f),wings:!!growth.wings,
        friends:Math.floor((index+(t===1?1:0))/2)};
    }};
}
