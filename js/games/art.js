import { sprite } from '../adventure/paint.js';
import { stage, at, group, path, line, oval, dot, star, glint, repeat, sin, clamp, jump } from '../rewards/stage.js';
import { panel } from '../rewards/characters.js';
import { heart } from '../rewards/art.js';
import { portrait } from '../adventure/cast.js';
import { PILOT_X, HEIGHT, RANGE, RUNWAY, GROUND, stormY, petY, makeLeg, assisted } from './flight.js';
import { planes } from './catalog.js';

const dark='#34264d';
export const place=(x,y,k,shape,angle=0)=>group(at(x,y,k,angle),shape);
export const pair=fn=>[-1,1].map(side=>group(at(0,0,side,0,1),fn(side))).join('');
export const tag=(name,art)=>'<g data-part="'+name+'">'+art+'</g>';
const stripe=(x,y,w,paint)=>line('M'+x+' '+y+'h'+w,paint,5);

// Feet are at (0,0), so the same animal can stand on a ledge or settle into
// a passenger seat. Three silhouettes (rabbit, bear, kitten) in two coats each.
export function critter(s,kind) {
  return sprite('pet'+(kind%6),-42,-92,84,94);
}

export function critterPortrait(kind) {
  const s=stage();
  return s.compose(critter(s,kind),'-65 -114 124 120').still(0);
}

function island(s,id) {
  return sprite(flightPlaces[id]||'unicorn',-61,-10,122);
}

const seatX=[-30,-72];
const seatY=8;
// Align every livery to the same propeller hub and passenger seats.
function aircraft(s,riders='',plane=planes[0]) {
  const paint=plane.id==='unicorn'?'pearl':plane.id;
  return riders+sprite(paint,-132,-51,214)
    +sprite('pin3',-23,-36,25)
    +tag('prop',oval(70,0,4,36,'#fff3c965','#fdeabf',1))
    +(plane.shine ? glint(39,-18,.5) : '');
}

const storm=()=>sprite('storm',-80,-50,160);
const boulder=()=>sprite('meteor',-56,-47,112);
export const gemArt=()=>sprite('pin13',-18,-16,36);
export const jewelArt=()=>dot(0,0,40,'#fff6a82b')+sprite('sapphire',-33,-25,66)+glint(-15,-12,.48);

export const orb=inner=>dot(0,0,36,'#ffffff2e')+oval(0,0,27,27,'#c8fbffa6','#ffffff',3)
  +line('M-18 -8 Q-15 -19 -4 -21','#fff',4)+inner;
export const shieldArt=s=>path('M0 -15 L13 -9 V2 Q12 13 0 18 Q-12 13 -13 2 V-9Z',s.gradient(['#9fe9ff','#3a8df0']),'#1b4f9c',2.2)
  +path('M0 -10 L8 -6 V2 Q7 9 0 12Z','#ffffff59');
const magnetArt=()=>path('M-13 -13 V1 A13 13 0 0 0 13 1 V-13 H5 V1 A5 5 0 0 1 -5 1 V-13Z','#f0435c','#8a1730',2.2)
  +path('M-13 -13 H-5 V-6 H-13Z M5 -13 H13 V-6 H5Z','#fff','#8a1730',1.8);
const bubbleArt=oval(-28,-3,118,62,'#bff6ff3b','#f2ffff',3.4)+line('M-118 -22 Q-96 -56 -52 -61','#ffffffd9',5)
  +line('M40 50 Q66 42 80 22','#ffffff8a',4);
const auraArt='<ellipse cx="-28" cy="-3" rx="132" ry="76" fill="#ff8fb814" stroke="#ff7fae" stroke-width="3.4" stroke-dasharray="5 15"/>'
  +place(-28,-92,.82,magnetArt());

// Each leg changes the tint over the panorama.
// The continuous foreground tiles span the exact wrap distances used by draw().
export const flightPlaces={meadow:'unicorn',canyon:'fox',arctic:'penguin'};
function scenery(s,id,index=0) {
  const ice=id==='arctic';
  const shadow=ice?'#102f50':'#102f3a';
  const hues=[['#14335514','#d9efff20'],['#77353f49','#ffc07e44'],['#09163f99','#1c376486']];
  const sky=panel(0,0,1360,HEIGHT,0,s.gradient(hues[index]))
    +(index===2 ? repeat(40,i=>glint(i*173%1360,11+i*71%294,.12+i%4*.09)):'');
  const haze=s.gradient(['#ffffff00','#ffffff3d','#ffffff00']);
  const clouds=repeat(3,i=>place(i*790,0,1,
    repeat(5,j=>oval(76+j*158,89+j*47%145,139,17+j%3*7,haze))));
  const ridges=repeat(3,i=>place(i*987,0,1,
    path('M0 427L113 377 142 395 239 327 335 386 480 433 706 354 814 397 987 427V520H0Z',
      s.gradient([shadow+'18',shadow+'a9']))));
  const pine=path('M-16 0L-8 -15H-13L-6 -26H-9L0 -47L9 -26H6L13 -15H8L16 0Z',shadow);
  const hills=repeat(3,i=>place(i*720,0,1,
    path('M0 452Q162 383 358 448T720 452V520H0Z',shadow+'cb')
    +panel(0,457,720,63,0,s.gradient([ice?'#638fab':'#44787e',shadow]))
    +repeat(18,j=>stripe(j*311%679,462+j*61%60,6+j%5*7,'#ffffff3d'))));
  const trees=repeat(3,i=>place(i*936,0,1,
    repeat(25,j=>place(j*37+9,524,.55+(j*13%9)*.13,pine))));
  return sky+tag('clouds',clouds)+tag('ridges',ridges)+tag('hills',hills)+tag('trees',trees);
}

function tunnel(s,run) {
  if(!run.walls.length) return '';
  const ice=run.course.id==='arctic';
  return ['top','bottom'].map((side,i)=>{
    const points=run.walls.map(w=>[w.x,w[side]]);
    const edge='M'+points.map(p=>p.join(' ')).join(' L');
    const fill=s.gradient(ice?['#20386f','#4975c7','#94f9fa']:['#432b63','#995287','#f9a166']);
    const wall=path(edge+' V'+(i?580:-60)+' H420Z',fill)
      +points.map(([x,y],j)=>j%3?'':path('M'+x+' '+y+'l-26 '+(i?68:-68)+' 39 '+(i?25:-25)+'Z','#3d195436')).join('')
      +line(edge,ice?'#224176':'#713351',13)+line(edge,ice?'#c0ffff':'#ffd691',6)
      +points.map(([x,y],j)=>j%9?'':place(x,y+(i?25:-25),.8+i*.4,
        path('M0 -14 L9 1 L0 16 L-8 0Z',ice?'#8bf7ff':'#ffc5f4')+glint(1,1,.49))).join('');
    return wall;
  }).join('');
}

function runway() {
  const post=panel(-5,-132,10,132,5,'#fff',dark)+dot(0,-133,8,'#ffb829')
    +path('M3 -132 L93 -117 L93 -100 L3 -91Z','#ff5262',dark,2)
    +path('M22 -127 L36 -125 V-94 L22 -93Z M59 -122 L72 -120 V-98 L59 -96Z','#fff');
  return place(RANGE+65,GROUND+38,1,place(360,0,1,post)
    +panel(0,0,965,76,15,'#504067','#35254c',5)
    +panel(0,0,965,12,6,'#ffeaa3')
    +repeat(17,i=>stripe(i*61+8,30,31,'#fff9cd'))
    +place(475,0,1,panel(-51,-99,107,99,13,'#fff0c4',dark)+panel(-41,-81,89,80,2,'#763e63')
      +path('M-66 -98 L0 -143 L70 -98Z','#ea4852',dark)+star(0,-111,.92)));
}

// Sparks are a small pool of shapes that the renderer moves and fades. The
// first few follow the plane's paint, the rest are plain glints for bursts.
const TRAIL=9, SPARKS=14;
const trailArt=plane=>({
  heart:place(0,0,.42,heart), star:star(0,0,.62), glint:glint(0,0,.62,'#fff3a6'),
  bubble:oval(0,0,7,7,'#d6fbff99','#fff',1.6), puff:dot(0,0,8,'#ffffffb8'),
})[plane.trail] || '';

export function scene(run,plane=planes[0]) {
  const s=stage();
  const guide=repeat(Math.floor((RANGE-350)/38),i=>{
    const x=171+i*38;
    return oval(x,run.guideY(x),6,6,'#ffe273','#754920',1.8);
  });
  const riders=run.pets.map((pet,i)=>tag('rider'+i,critter(s,pet.kind))).join('');
  const families=run.pets.map((pet,i)=>
    tag('family'+i,critter(s,pet.kind))+tag('child'+i,critter(s,pet.kind))+tag('love'+i,heart)).join('');
  const wake=tag('wake',line('M-25 16 Q-95 16 -193 62','#e5fbffbe',3)
    +line('M-35 -13 Q-100 -13 -164 17','#e5fbff99',2))
    +repeat(5,i=>tag('puff'+i,dot(0,0,9,'#e6f4fa')))
    +repeat(7,i=>tag('dust'+i,oval(0,0,18,11,'#ffecbd')));
  const small=gemArt(s), large=jewelArt(s);
  const world=tunnel(s,run)+runway()+tag('guide',guide)
    +run.pets.map((pet,i)=>tag('island'+i,island(s,run.course.id))+tag('pet'+i,critter(s,pet.kind))).join('')
    +run.gems.map((gem,i)=>tag('gem'+i,gem.big?large:small)).join('')
    +run.powers.map((power,i)=>tag('power'+i,orb(power.kind==='shield'?shieldArt(s):magnetArt()))).join('')
    +run.storms.map((cloud,i)=>tag('storm'+i,cloud.look==='rock'?boulder(s):storm(s))).join('')
    +repeat(TRAIL,i=>tag('spark'+i,trailArt(plane)))
    +repeat(SPARKS,i=>tag('spark'+(TRAIL+i),glint(0,0,.9,i%3?'#fff':'#ffe98a')));
  return s.compose(scenery(s,run.course.id,run.index)+tag('world',world)
    +wake+tag('plane',tag('aura',auraArt)+aircraft(s,riders,plane)+tag('bubble',bubbleArt))+families,'0 0 1000 '+HEIGHT).still(0);
}

// The cabin is the moving reference frame. During a jump the pilot may
// change height. Keeping the arc relative to the seat guarantees a landing.
export function passengerPose(run,pick,quiet=false) {
  const age=run.time-pick.time;
  const p=quiet ? 1 : Math.min(1,age/.78);
  const x=pick.dx+(seatX[pick.seat]-pick.dx)*p;
  const lift=Math.min(80,Math.max(28,run.y-59));
  const hop=4*p*(1-p);
  const bob=quiet || p<1 ? 0 : 1.65*sin(age*5+pick.seat);
  const y=(pick.dy+35)*(1-p)+seatY*p-lift*hop+bob;
  return {x,y,size:.86-.24*p,angle:hop*10*sin(2*Math.PI*p)+bob};
}

// A single retained SVG. Reposition layers and actors without rebuilding paths.
export function mount(view,run,quiet,plane=planes[0],counter) {
  view.dataset.place=flightPlaces[run.course.id];
  view.innerHTML=scene(run,plane);
  const svg=view.querySelector('svg');
  const nodes=Object.fromEntries([...svg.querySelectorAll('[data-part]')].map(el=>[el.dataset.part,el]));
  const set=(name,transform)=>nodes[name].setAttribute('transform',transform);
  // Attributes are only written when they change. Most gems never move.
  const shown={};
  function show(name,on) {
    if(shown[name]===on) return;
    shown[name]=on;
    nodes[name].setAttribute('visibility',on?'visible':'hidden');
  }
  let gemTarget;
  const arrived=new Set();
  function resize() {
    gemTarget=null;
    if(!view.clientHeight || !view.clientWidth) return;
    const ratio=view.clientWidth/Math.max(1,view.clientHeight);
    svg.setAttribute('viewBox','0 0 '+Math.round(HEIGHT*ratio)+' '+HEIGHT);
  }
  resize();
  const observer=new ResizeObserver(resize);
  observer.observe(view);

  const sparks=Array.from({length:TRAIL+SPARKS},(_,i)=>({name:'spark'+i,until:-1}));
  sparks.forEach(p=>show(p.name,false));
  let nextTrail=0, nextSpark=0, puffed=-1;
  function spark(pool,x,y,vx,vy,life,size) {
    const p=pool ? sparks[TRAIL+(nextSpark++%SPARKS)] : sparks[nextTrail++%TRAIL];
    Object.assign(p,{x,y,vx,vy,size,born:run.time,until:run.time+life});
  }
  /** A ring of glints flying out from a point in the world. */
  function burst(x,y,n=6,reach=120) {
    if(quiet) return;
    for(let i=0;i<n;i++) {
      const a=i/n*Math.PI*2+x;
      spark(1,x,y,Math.cos(a)*reach,Math.sin(a)*reach,.42,.75+i%3*.25);
    }
  }
  run.gems.forEach((gem,i)=>set('gem'+i,at(gem.x,gem.y,gem.big?1:1.05)));
  run.powers.forEach((power,i)=>set('power'+i,at(power.x,power.y)));

  // Stop effects stay in view coordinates. Once the simulation is parked,
  // the controller supplies a final second of presentation time only.
  function reunion(i,pick,age) {
    const home=PILOT_X+RUNWAY-run.d+140+pick.seat*129;
    const floor=GROUND+46;
    const t=age-.20*pick.seat;
    const p=clamp(t/.54), hug=clamp((t-.54)/.22);
    const bounce=quiet?0:jump(hug);
    set('family'+i,at(home+52-8*hug,floor-12*bounce,-.93,-10*hug,.93));
    if(p===0) return;
    show('rider'+i,false);
    show('child'+i,true);
    const start=PILOT_X+seatX[pick.seat];
    set('child'+i,at(start+(home-start)*p,GROUND+seatY+(46-seatY)*p-114*jump(p),
      .62+.07*bounce,16*sin(2*Math.PI*p)+9*hug,.62-.09*bounce));
    if(hug>0) {
      show('love'+i,true);
      set('love'+i,at(home+19,floor-89-24*hug,.8*hug+.3*bounce));
    }
  }
  function airflow() {
    const turn=run.phase==='flying' ? run.tilt/15 : 0;
    show('wake',Math.abs(turn)>.32);
    if(Math.abs(turn)>.32) {
      set('wake',at(PILOT_X,run.y,1,run.tilt,-turn));
      nodes.wake.setAttribute('opacity',Math.abs(turn));
    }
    for(let i=0;i<5;i++) {
      const t=(run.time*2.7+i*.2)%1;
      const name='puff'+i;
      show(name,run.phase==='flying');
      if(run.phase!=='flying') continue;
      set(name,at(PILOT_X-80-125*t,run.y+7-22*turn-42*t*turn+sin(7*t+i)*8,.22+.89*t));
      nodes[name].setAttribute('opacity',.58*(1-t));
    }
  }
  function touchdown() {
    // At 77% of the 1.82 s glide the wheels meet the runway. Scale around
    // the contact line, then release the suspension against the ground.
    const impact=run.phase==='landing'?clamp((run.elapsed-1.82*.77)/.40):0;
    for(let i=0;i<7;i++) {
      const t=clamp((impact-.027*i)*1.21);
      const name='dust'+i;
      show(name,t>0 && t<1);
      if(t===0 || t===1) continue;
      set(name,at(PILOT_X+12-9*i-(40+14*i)*t,GROUND+38-(12+i%3*13)*t,.38+.92*t));
      nodes[name].setAttribute('opacity',.82*(1-t));
    }
    return .24*sin(impact*2*Math.PI)*(1-impact)**2;
  }
  function draw(reunionAge=0) {
    const d=run.d, time=run.time;
    set('world',at(PILOT_X-d,0));
    nodes.guide.setAttribute('opacity',assisted(run) ? '.88' : '0');
    if(!quiet) {
      set('clouds',at(-(d*.11%790),0));
      set('ridges',at(-(d*.2%987),0));
      set('hills',at(-(d*.38%720),0));
      set('trees',at(-(d*.72%936),0));
      set('prop',at(0,0,1,0,.18+.82*Math.abs(sin(time*39))));
    }
    run.pets.forEach((pet,i)=>{
      const pick=run.saved[i];
      const y=petY(pet,time);
      set('island'+i,at(pet.x,y+37));
      show('pet'+i,!pick);
      show('rider'+i,!!pick);
      const arriving=!!pick && d>=RANGE-1000;
      show('family'+i,arriving);
      show('child'+i,false);
      show('love'+i,false);
      if(!pick) {
        const jump=quiet ? 0 : Math.max(0,sin(time*4+i))**3;
        set('pet'+i,at(pet.x,y+35-13*jump,.86,-5*jump,.86+.06*jump));
      } else {
        const pose=passengerPose(run,pick,quiet);
        set('rider'+i,at(pose.x,pose.y,pose.size,pose.angle));
        if(arriving) reunion(i,pick,reunionAge);
      }
    });
    // Score is immediate. The picture trails it by one arc to the actual
    // HUD icon. Cache its position until resize rather than measuring each frame.
    run.gems.forEach((gem,i)=>{
      const p=gem.got ? clamp((time-gem.at)/.44) : -1;
      if(gem.got && (quiet || p===1)) {
        if(!quiet && !arrived.has(i)) {
          arrived.add(i);
          counter?.bump(gem.big);
        }
        return show('gem'+i,false);
      }
      show('gem'+i,true);
      if(gem.got) {
        if(!gemTarget && counter) {
          const icon=counter.icon.getBoundingClientRect(), box=svg.getBoundingClientRect();
          const scale=HEIGHT/Math.max(1,box.height);
          gemTarget={x:(icon.left+icon.width/2-box.left)*scale,y:(icon.top+icon.height/2-box.top)*scale};
        }
        const {x,y}=gemTarget || {x:38,y:36};
        const dx=d-PILOT_X+x-gem.x;
        set('gem'+i,at(gem.x+dx*p+48*jump(p),gem.y+(y-gem.y)*p-Math.min(63,gem.y*.35)*jump(p),
          (gem.big?1:1.05)*(1-.55*p),330*p));
      } else if(gem.big && !quiet && Math.abs(gem.x-d)<1100) set('gem'+i,at(gem.x,gem.y+5*sin(time*3),1+.06*sin(time*5)));
    });
    run.powers.forEach((power,i)=>{
      show('power'+i,!power.got);
      if(!power.got && !quiet && Math.abs(power.x-d)<1100) set('power'+i,at(power.x,power.y+6*sin(time*3.2+i),1+.05*sin(time*6)));
    });
    run.storms.forEach((cloud,i)=>{
      show('storm'+i,!cloud.gone);
      if(!cloud.gone) set('storm'+i,at(cloud.x,stormY(cloud,time)));
    });
    show('bubble',run.shield);
    show('aura',run.magnet>0 && (run.magnet>1.6 || Math.floor(time*7)%2===0));
    nodes.plane.setAttribute('opacity',run.ghost>0 && Math.floor(time*12)%2 ? '.55' : '1');
    if(!quiet) airflow();
    const spring=quiet?0:touchdown();
    set('plane',at(PILOT_X,run.y+38*spring,1+.28*spring,run.tilt,1-spring));
    if(!quiet && plane.trail && run.phase==='flying' && Math.floor(time/.075)!==puffed) {
      puffed=Math.floor(time/.075);
      spark(0,d-118,run.y+2+6*sin(time*23),-26,10*sin(time*9),.5,1);
    }
    for(const p of sparks) {
      if(p.until<0) continue;
      const age=(time-p.born)/(p.until-p.born);
      if(age>=1 || age<0) { p.until=-1; show(p.name,false); continue; }
      const t=time-p.born;
      show(p.name,true);
      set(p.name,at(p.x+p.vx*t,p.y+p.vy*t,p.size*(1-.5*age),age*70));
      nodes[p.name].setAttribute('opacity',String(1-age*age));
    }
  }
  if(quiet) {
    show('wake',false);
    for(let i=0;i<5;i++) show('puff'+i,false);
    for(let i=0;i<7;i++) show('dust'+i,false);
  }
  draw();
  return {draw,burst,dispose:()=>observer.disconnect()};
}

export function cover(game) {
  if(game.id==='pairs') return '<div class="memory-cover">'+['fox','penguin','fox'].map((id,i)=>
    '<span>'+(i===1?'?':portrait(id))+'</span>').join('')+'</div>';
  const s=stage();
  const run=makeLeg(game,0);
  run.walls=run.walls.filter(point=>point.x<1230); // Keep the poster small.
  const stageArt=scenery(s,game.id)+place(32,14,.62,tunnel(s,run))
    +place(267,235,1.78,aircraft(s),-10)
    +place(504,224,1.34,island(s,game.id))+place(504,221,1.32,critter(s,game.guest),-4)
    +place(596,112,1.25,gemArt(s),12)+place(668,170,1.05,gemArt(s),-8)
    +(game.gap?'':place(622,321,1.04,storm(s)));
  return s.compose(stageArt,'0 0 740 420').still(0);
}

/** One plane on its own, for the hangar and the result screen. */
export function planeArt(plane) {
  const s=stage();
  return s.compose(aircraft(s,'',plane),'-136 -62 222 108').still(0);
}

export function icons(key) {
  const s=stage();
  const shapes={
    star:()=>s.compose(sprite('goldStar',-22,-21,44),'-22 -22 44 44'),
    plane:()=>s.compose(aircraft(s),'-136 -58 217 104'),
    pet:()=>s.compose(critter(s,1),'-50 -92 98 97'),
    gem:()=>s.compose(gemArt(s),'-18 -18 36 37'),
    jewel:()=>s.compose(jewelArt(s),'-42 -42 84 84'),
    shield:()=>s.compose(orb(shieldArt(s)),'-38 -38 76 76'),
    magnet:()=>s.compose(orb(magnetArt()),'-38 -38 76 76'),
    storm:()=>s.compose(storm(s),'-84 -78 170 128'),
    island:()=>s.compose(island(s,'meadow'),'-62 -28 124 80'),
    fuel:()=>s.compose(panel(-16,-19,23,37,4,'#22897b',dark)
      +panel(-12,-15,15,12,2,'#b4ffff')+line('M7 1 Q13 -3 13 6 T20 7 V-9 L14 -14',dark,4)
      +stripe(-19,18,28,dark),'-24 -24 49 48'),
  };
  return shapes[key]().still(0);
}
