// The renderer and simulation use the same world coordinates. Distances are
// measured from the aircraft, so screen size never changes collision rules.
export const HEIGHT = 520, PILOT_X = 172, RANGE = 2320, RUNWAY = 2580, GROUND = 424;
export const legs = 3;
export const flights = [
  { id:'meadow', title:{fi:'Pilvipartio',en:'Cloud patrol'}, speed:145, gap:0, storms:[730,1540] },
  { id:'canyon', title:{fi:'Kidekanjoni',en:'Crystal canyon'}, speed:164, gap:134, storms:[] },
  { id:'arctic', title:{fi:'Revontuliretki',en:'Polar rescue'}, speed:190, gap:110, storms:[420,1910] },
];
export const memory = {id:'pairs',title:{fi:'Muistipeli',en:'Matching pairs'}};
export const games = [...flights,memory];

const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x));
const smooth = p => p*p*(3-2*p);
const approach = (a,b,step) => a+clamp(b-a,-step,step);
export const count = run => run.saved.filter(Boolean).length;

// Mirror the path on the return flight. Ledges are a sampled curve, not
// separate invisible hit boxes. Wider entrances give time to find the opening.
export function makeLeg(course, index) {
  const sign = index===1 ? 1 : -1;
  const height = x=>{
    const angle=(x-420)*Math.PI/740;
    // The final tunnel bends earlier on the way down and later on the climb.
    const bend=index===2 && course.gap ? .45*Math.sin(angle) : 0;
    return 260+sign*(course.gap || index===2 ? 132 : 115)*Math.cos(angle+bend);
  };
  const walls=[];
  if(course.gap) {
    for(let x=420;x<=1900;x+=20) {
      const room=course.gap-(index===2 ? 10 : 0)+176*(1-clamp(Math.min(x-420,1900-x)/165,0,1));
      walls.push({x,top:Math.max(-20,height(x)-room),bottom:Math.min(HEIGHT+20,height(x)+room)});
    }
  }
  const pets = [405,1160,1925].map((x,i)=>({x,y:height(x),kind:(index+i)%3}));
  // Two banks with opposite openings make level flight impossible. The
  // first two animals show the safe side of each bank.
  const banks=!course.gap && index===2 ? [...course.storms,2110] : course.storms;
  const storms=banks.flatMap((x,i)=>{
    const phase=i*3+index;
    if(course.gap) return [{x,phase,center:260,drift:28}];
    const side=i%2 ? sign : -sign;
    return [-17,94,202].map(offset=>({x,phase,center:260+side*offset,drift:12}));
  });
  // A dotted route is available at slower speed and after two bumps.
  function guideY(x) {
    if(course.gap) return height(clamp(x,420,1900));
    const turn=(from,to)=>smooth(clamp((x-from)/(to-from),0,1));
    return 260+sign*135*(1-2*turn(845,1135)+2*turn(1645,1910));
  }
  return {course,index,walls,pets,storms,guideY};
}

export const stormY = (storm,time)=>storm.center+storm.drift*Math.sin(time*1.35+storm.phase);
export const petY = (pet,time)=>pet.y+8*Math.sin(time*2.4+pet.kind);
export function createFlight(course, index=0, slow=false) {
  return {
    ...makeLeg(course,index), slow, phase:'ready', d:0, y:260, target:260, tilt:0,
    time:0, hits:0, saved:[false,false,false], fuel:1, elapsed:0,
  };
}

export function steer(run,y) {
  if (run.phase==='flying' || run.phase==='ready') run.target=clamp(y,47,HEIGHT-63);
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
  for(const [dx,radius] of [[-32,12],[0,23],[36,12]]) {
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
    run.d=run.bumpX-295*p;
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
  const speed=run.course.speed*(run.slow ? .76 : 1)*(run.hits>=2 ? .8 : 1);
  run.d+=dt*speed;
  run.fuel=Math.max(0,1-run.d/RANGE);
  const previous=run.y;
  if(axis) steer(run,run.y+axis*dt*290);
  run.y=approach(run.y,run.target,dt*365);
  run.tilt=approach(run.tilt,clamp((run.y-previous)/dt*.045,-15,15),dt*112);
  const hit=contact(run);
  if(hit) {
    run.hits++;
    run.phase='recovering';
    run.elapsed=0;
    run.bumpX=run.d;
    run.bumpY=run.y;
    const back=run.d-295;
    // Never rewind inside a wall or an adjacent cloud.
    run.safeY=run.course.gap ? run.guideY(back) : 260;
    emit(hit);
    return;
  }
  run.pets.forEach((pet,i)=>{
    if(!run.saved[i] && Math.hypot((run.d-pet.x)*.77,run.y-petY(pet,run.time)) < 66) {
      run.saved[i]=true;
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
