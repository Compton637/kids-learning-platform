import { difficultyFor } from '../core/config.js';

// The renderer and simulation use the same world coordinates. Distances are
// measured from the aircraft, so screen size never changes collision rules.
export const HEIGHT = 520, PILOT_X = 198, RANGE = 8100, RUNWAY = RANGE + 310, GROUND = 424;
export const legs = 3, seats = 2, maxRescues = legs*seats;

const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x));
const smooth = p => p*p*(3-2*p);
const approach = (a,b,step) => a+clamp(b-a,-step,step);
export const count = run => run.saved.filter(Boolean).length;

// One centre line drives the tunnel, the optional guide and the placement of
// the two floating islands. Each row has a different rhythm and rescue points.
const routes=[
  { bends:[540,1340,2080,2900,3680,4450,5260,6090,6810,7570], islands:[0,6] },
  { bends:[510,1250,2050,2780,3630,4350,5190,5990,6760,7510], islands:[2,7] },
  { bends:[480,1180,1890,2680,3520,4290,5110,5900,6680,7470], islands:[1,8] },
];

export function makeLeg(course, index, challenge=difficultyFor('normal')) {
  const {bends,islands}=routes[index];
  const direction=i=>(i+index)%2===0 ? -1 : 1;
  const levels=bends.map((_,i)=>260+direction(i)*(122+((i*17+index*11)%24)));
  function guideY(x) {
    const k=bends.findIndex(b=>b>=x);
    if(k<0) return levels.at(-1);
    if(!k) return levels[0];
    const p=(x-bends[k-1])/(bends[k]-bends[k-1]);
    return levels[k-1]+(levels[k]-levels[k-1])*smooth(p);
  }
  const walls=[];
  if(course.gap) {
    for(let x=420;x<=RANGE-350;x+=20) {
      const room=course.gap+challenge.room-index*4+172*(1-clamp(Math.min(x-420,RANGE-350-x)/210,0,1));
      walls.push({x,top:Math.max(-20,guideY(x)-room),bottom:Math.min(HEIGHT+20,guideY(x)+room)});
    }
  }
  const pets=islands.map((k,i)=>({x:bends[k],y:levels[k],kind:(index+i+course.guest)%3}));
  const storms=bends.flatMap((x,i)=>{
    if(!course.storms || islands.includes(i)) return [];
    const phase=i*2.7+index;
    if(course.gap) {
      return (i+index)%3===1 ? [] : [{x,phase,center:260,drift:18}];
    }
    // The opening follows the bend. Offset the storm fronts to make timing
    // matter, while leaving a wide path for the child's first flights.
    return [-10,96,201].map((offset,j)=>({
      x:x+j*32,phase:phase+j*.4,center:260-direction(i)*(offset+challenge.room),drift:14,
    }));
  });
  return {course,index,challenge,walls,pets,storms,guideY};
}

export const stormY = (storm,time)=>storm.center+storm.drift*Math.sin(time*1.35+storm.phase);
export const petY = (pet,time)=>pet.y+7*Math.sin(time*2.4+pet.kind);
export const assisted = run=>run.challenge.id==='easy' || run.hits>=2;
export const speedOf = run=>run.course.speed*run.challenge.speed*(run.hits>=2 ? .80 : 1);

export function createFlight(course, index=0, challenge=difficultyFor('normal')) {
  const leg=makeLeg(course,index,challenge);
  return {
    ...leg, phase:'ready', d:0, y:260, target:260, tilt:0,
    time:0, hits:0, saved:leg.pets.map(()=>null), fuel:1, elapsed:0,
  };
}

export function steer(run,y) {
  if (run.phase==='flying' || run.phase==='ready') run.target=clamp(y,65,HEIGHT-63);
}

export function launch(run) {
  if(run.phase==='ready') run.phase='flying';
}

export function contact(run) {
  const {d,y,walls}=run;
  for (const storm of run.storms) {
    if (((d-storm.x)/91)**2 + ((y-stormY(storm,run.time))/65)**2 < 1) return 'cloud';
  }
  // Sample the cabin, nose and tail, allowing a little visual overlap at the tips.
  for(const [dx,radius] of [[-75,10],[0,24],[48,12]]) {
    const x=d+dx;
    if(!walls.length || x<walls[0].x || x>walls.at(-1).x) continue;
    const pos=(x-walls[0].x)/20, i=Math.min(Math.floor(pos),walls.length-2);
    const edge=k=>walls[i][k]+(walls[i+1][k]-walls[i][k])*(pos-i);
    if(y-radius < edge('top') || y+radius > edge('bottom')) return 'wall';
  }
  return null;
}

function advance(run,dt,axis,emit) {
  run.elapsed+=dt;
  run.time+=dt;
  if(run.phase==='recovering') {
    const p=smooth(Math.min(1,run.elapsed/.75));
    run.d=run.bumpX-run.rewind*p;
    run.fuel=1-run.d/RANGE;
    run.y=run.bumpY+(run.safeY-run.bumpY)*p;
    run.tilt=-12*Math.sin(Math.PI*p);
    if(p===1) {
      run.target=run.y;
      run.phase='ready';
      emit('retry');
    }
    return;
  }
  if(run.phase==='landing') {
    const p=Math.min(1,run.elapsed/1.82);
    run.d=RANGE+(RUNWAY-RANGE)*(2*p-p*p);
    run.y=run.landingY+(GROUND-run.landingY)*smooth(Math.min(1,p/.77));
    run.tilt=12*Math.sin(Math.PI*Math.min(1,p/.77));
    if(p===1) {
      run.phase=count(run)===0?'missed':run.index===legs-1?'finished':'refuel';
      emit(run.phase);
    }
    return;
  }
  if(run.phase!=='flying') return;
  const speed=speedOf(run);
  run.d+=dt*speed;
  run.fuel=Math.max(0,1-run.d/RANGE);
  const previous=run.y;
  if(axis) steer(run,run.y+axis*dt*335);
  run.y=approach(run.y,run.target,dt*425);
  run.tilt=approach(run.tilt,clamp((run.y-previous)/dt*.045,-15,15),dt*112);
  const hit=contact(run);
  if(hit) {
    run.hits++;
    run.phase='recovering';
    run.elapsed=0;
    run.bumpX=run.d;
    run.bumpY=run.y;
    run.rewind=Math.min(run.d,Math.max(345,speed*1.5));
    const back=run.d-run.rewind;
    // Never rewind inside a wall or an adjacent cloud.
    run.safeY=run.course.gap ? run.guideY(back) : 260;
    emit(hit);
    return;
  }
  run.pets.forEach((pet,i)=>{
    if(!run.saved[i] && Math.hypot((run.d-pet.x)*.77,run.y-petY(pet,run.time)) < 66) {
      // Store the actual pickup position. The renderer follows a short arc
      // from there into the next free seat, even if the plane turns.
      run.saved[i]={seat:count(run),time:run.time,dx:pet.x-run.d,dy:petY(pet,run.time)-run.y};
      emit('rescue',i);
    }
  });
  if(run.d>=RANGE) {
    run.phase='landing';
    run.elapsed=0;
    run.landingY=run.y;
    emit('land');
  }
}

// Small steps avoid tunnelling at low frame rates. Never fast-forward through
// an obstacle on returning from a background tab.
export function tick(run,seconds,axis=0,emit=()=>{}) {
  if(!['flying','landing','recovering'].includes(run.phase)) return;
  const dt=Math.min(.09,Math.max(0,seconds)), n=Math.ceil(dt*120);
  for(let i=0;i<n;i++) {
    advance(run,dt/n,axis,emit);
    if(!['flying','landing','recovering'].includes(run.phase)) break;
  }
}
