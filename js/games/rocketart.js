import { sprite } from '../adventure/paint.js';
import { stage, at, group, path, line, oval, dot, star, glint, repeat, sin, ease, jump, clamp } from '../rewards/stage.js';
import { panel } from '../rewards/characters.js';
import { heart, colors as rainbowColors } from '../rewards/art.js';
import { place, pair, tag, gemArt, jewelArt, orb, shieldArt } from './art.js';
import { planes } from './catalog.js';
import { WIDTH, HEIGHT, SHIP_Y, BOLTS, GOO, things, where, speedOf } from './rocket.js';

const dark='#34264d';

// The rocket points up and is drawn around the same point the simulation
// steers: the nose is at -66 and the nozzle ends at 27. It wears the paint of
// the chosen plane, and the same fox looks out of the window.
function ship(s,plane=planes[0],live=false) {
  const band=plane.rainbow ? s.gradient(rainbowColors,true) : s.gradient(plane.trim);
  const mark=plane.mark==='heart' ? place(0,10,.34,heart)
    : plane.mark==='moon' ? place(-22,10,.7,path('M27 -8 A9 9 0 1 0 38 5 A7 7 0 1 1 27 -8Z','#fff3b0','#c98b1c',1.5))
    : star(0,10,.36);
  const horn=plane.horn ? path('M-5 -60 L0 -92 L5 -60Z',s.gradient(['#fff7c9','#ffcf5a']),'#c98b1c',2.2)
    +line('M-3.4 -68 L3.6 -66 M-2.4 -76 L2.6 -74.4 M-1.2 -84 L1.4 -83','#c98b1c',1.5) : '';
  const shine=plane.shine ? glint(-13,-44,.3,'#fff')+glint(15,6,.26,'#fff')+glint(-31,24,.22,'#fff') : '';
  const flame=path('M-13 0 Q-22 26 0 60 Q22 22 13 0Z',s.gradient(['#ffc256b0','#ff6e9950','#ff527400']))
    +path('M-11 0 Q-16 20 0 42 Q16 20 11 0Z','#ff8651')
    +path('M-9 0 L-7 22 -4 16 0 37 6 15 8 20 9 0Z','#fff882')+oval(0,7,5,12,'#fffada');
  // Only the rocket in the game has parts that come and go.
  const part=(name,art)=>live ? tag(name,art) : '';
  return (live ? tag('flame',flame) : place(0,26,1,flame))
    +part('retro',pair(()=>path('M21 -16 Q57 -31 65 -61 Q38 -55 21 -27Z','#98fbffe0')
      +path('M20 -17 Q44 -29 53 -49 Q29 -40 20 -25Z','#fffdee')
      +dot(48,-58,7,'#c7ffff94')+dot(69,-46,5,'#c7ffff99')))
    +part('twin',pair(()=>panel(20,-36,6,27,3,'#ff6fb5',dark,2)+panel(21,-41,4,7,2,'#fff',dark,1)))
    +horn+sprite('rocket',-30,-68,60)
    +path('M-12 -14 Q0 -7 12 -14 L12 -8 Q0 -2 -12 -8Z',band,'#fce5b5',1)
    +sprite('pin3',-8,-43,16)+mark+shine
    +part('bubble',oval(0,-18,48,62,'#bff6ff3b','#f2ffff',3.4)+line('M-36 -42 Q-28 -64 -8 -72','#ffffffd9',5)
      +line('M22 34 Q34 24 39 8','#ffffff8a',4));
}

const crackArt=line('M-4 -22 L2 -8 L-8 0 L1 10 L-5 22 M2 -8 L13 -3','#ffcc8a',3.4);
const stone=i=>place(0,0,1,sprite('meteor',-29,-24,58),i*79);
function thing(s,paints,o,i) {
  if(o.type==='rock') return stone(i,paints.rock,'#33244f','#4d3c78');
  if(o.type==='boulder') return place(0,0,1.5,stone(i+1,paints.boulder,'#2c1d47','#47356f')
    +dot(-12,0,2.4,'#47356f')+tag('crack'+i,crackArt));
  if(o.type==='gold') return dot(0,0,40,'#fff6a826')+place(0,0,1.3,stone(i,paints.gold,'#7a4a10','#c47c1c'))
    +place(1,2,.36,jewelArt(s))+glint(-22,-18,.42,'#fffbd0')+glint(24,12,.3,'#fff')
    +place(0,0,1.3,tag('crack'+i,crackArt));
  if(o.type==='comet') return path('M-18 -6 Q-12 -74 0 -128 Q12 -74 18 -6Z',paints.tail)
    +line('M-7 -24 Q-5 -62 -2 -92 M8 -22 Q7 -50 5 -74','#ffffff82',2.4)
    +dot(0,0,29,'#bff6ff38')+oval(0,0,20,20,paints.ice,'#2f63b8',3)+line('M-12 -4 Q-10 -12 -3 -14','#fff',3.4)
    +dot(7,7,3.2,'#8fc4f5');
  // Old satellites: metal that a laser only bounces off.
  const wing=pair(()=>panel(19,-12,25,24,3,'#3566d1',dark,2.6)
    +line('M27 -12V12 M35.5 -12V12 M19 0H44','#a9c8ff',1.6));
  return wing+line('M0 -20 L-9 -37',dark,3.4)+dot(-10,-39,4.6,'#ff5d7a')
    +path('M4 -22 Q6 -36 20 -37 Q20 -24 8 -21Z','#e9edff',dark,2.4)
    +panel(-18,-22,36,44,8,paints.metal,dark,3.2)
    +panel(-12,-15,24,13,4,'#2a2f66',dark,2)+dot(-5,-8.5,2.4,'#7dffb0')+dot(3,-8.5,2.4,'#ffd76a')
    +line('M-12 6H12 M-12 13H12','#6f779f',2.4)+dot(-12,-17,1.6,dark)+dot(12,-17,1.6,dark)+dot(-12,17,1.6,dark)+dot(12,17,1.6,dark);
}

// A saucer with a grumpy passenger. One hit makes its eyes spin.
function saucer(s,paints,k=-1) {
  const eyes=pair(()=>dot(5,-11,2.4,'#fff7c0'));
  const dizzy=pair(()=>line('M2 -14 L8 -8 M8 -14 L2 -8','#ff8691',2));
  return sprite('saucer',-48,-26,96)
    +(k<0 ? eyes : tag('eyes'+k,eyes)+tag('dizzy'+k,dizzy));
}
const gooArt=path('M0 -17 Q11 -3 10 5 Q8 15 0 15 Q-8 15 -10 5 Q-11 -3 0 -17Z','#7be35a','#2e6b2a',2.4)
  +dot(-3,4,2.6,'#e2ffc9');
const boltArt=line('M0 -14V13','#ff5fc88f',13)+line('M0 -14V13','#ffb3e6',8)+line('M0 -14V13','#fff',4);
const twinArt=pair(()=>line('M8 -11V11','#ff5fc8',8)+line('M8 -11V11','#fff',3.4));
const chipArt=path('M-8 -3 L-2 -9 L7 -5 L8 5 L-3 8Z','#8f7bb8','#33244f',2)
  +path('M-7 -3L-2 -8 6 -5 -1 0Z','#ffdcaf')+path('M0 1L7 -4 7 4 -3 7Z','#554387');

// The station at the end of a stage. Its port, at the bottom, is at y=80.
function station(s,live=false) {
  const metal=s.gradient(['#f7f8ff','#c3cbec','#8088ba']);
  const glass=s.gradient(['#fdffff','#8fe0ff','#4a8fd6']);
  const wing=pair(()=>line('M60 0H96',dark,9)+line('M60 0H96','#aeb6da',4)
    +panel(94,-26,84,52,6,'#2f5fd0',dark,3)
    +repeat(6,i=>line('M97 '+(-21+i*8)+'h78','#689af8',1.3))
    +path('M99 -24H124L109 26H96Z M135 -24H145L133 24H123Z','#b0d7ff4a')
    +line('M115 -26V26 M136 -26V26 M157 -26V26 M94 0H178','#9fc3ff',2));
  const arms=pair(side=>tag(side<0?'left':'right',
    line('M39 21 V78 L27 105',dark,14)+line('M39 21 V78 L27 105',metal,8)
    +dot(39,77,9,'#ffb93d',dark,3)+dot(39,77,3,dark)
    +panel(19,95,13,22,4,'#ffc252',dark,3)));
  const glove=path('M-3 0L-9 -7Q-11 -12 -6 -11L-5 -18Q0 -25 6 -18L7 -10L4 0Z','#fff6db',dark,2)
    +panel(-5,-4,11,6,2,'#ee8351',dark,1.5);
  const cabin=path('M-41 -40 Q-43 -98 0 -98 Q43 -98 41 -40Z',glass,dark,3)
    +line('M-32 -67 Q-27 -84 -17 -86','#fff',3)
    +sprite('pet1',-24,-92,40,50)+place(17,-58,1,tag('wave',glove));
  return wing+(live?arms:'')+line('M0 -76V-106',dark,3.6)+dot(0,-108,6.5,'#ff5d7a')+dot(-2,-110,2,'#fff')
    +(live?cabin:path('M-31 -44 Q-31 -80 0 -80 Q31 -80 31 -44Z',glass,dark,3)+line('M-20 -56 Q-17 -68 -7 -72','#fff',3.4))
    +panel(-25,44,50,36,9,metal,dark,3.2)+panel(-25,63,50,9,0,'#ffcf4a',dark,2)
    +repeat(4,i=>path('M'+(-21+i*12)+' 63.5 l6 0 -5 8 -6 0Z',dark))
    +oval(0,0,66,53,metal,dark,3.4)
    +path('M-65 -9 Q0 9 65 -9 L65.6 5 Q0 24 -65.6 5Z','#ff8a5c',dark,2.4)
    +[-39,-13,13,39].map((x,i)=>dot(x,-25-Math.abs(x)*.05,9.5,dark)+dot(x,-25-Math.abs(x)*.05,7.4,'#ffe98a')
      +(live?tag('light'+i,dot(x,-25,16,'#58ff9b40')+dot(x,-25-Math.abs(x)*.05,7.4,'#18ed83')):'')
      +dot(x-2,-27-Math.abs(x)*.05,2,'#fff')).join('')
    +star(0,31,.82)+oval(0,80,19,4.6,'#2a2f66');
}

// Three stretches of space. Order: sky from top to bottom, two cloud colours
// and the colour of the nearest stars. Each has its own planets to pass.
const spaces=[
  {sky:['#0a0f3c','#16226c','#2b49a6','#5786dc'], haze:['#6aa8ff','#a58bff'], tint:'#e6eeff'},
  {sky:['#12072e','#371565','#742a86','#b94c8d'], haze:['#ff86c8','#ffb870'], tint:'#ffe6f5'},
  {sky:['#020b16','#06283a','#0c4a55','#1b8170'], haze:['#49f0b0','#52b4ff'], tint:'#dcfff1'},
];
const field=(n,seed,size,color)=>repeat(n,i=>{
  const x=(i*211+seed*37)%WIDTH, y=(i*397+seed*91)%HEIGHT;
  return i%6 ? dot(x,y,size*(.55+i%3*.3),color) : glint(x,y,size*.16+.12,color);
});
const tile=art=>art+group(at(0,-HEIGHT),art);
const craters=(list,color)=>list.map(([x,y,r])=>oval(x,y,r,r*.82,color)+line('M'+(x-r*.7)+' '+(y+r*.3)+' Q'+x+' '+(y+r*1.1)+' '+(x+r*.7)+' '+(y+r*.3),'#ffffff40',1.6)).join('');
function bodies(s,index) {
  if(index===0) return dot(300,1012,484,'#bfeaff24')+dot(300,1012,470,s.gradient(['#8fe9ff','#3b97ea','#1d55b4']))
    +path('M120 596 Q170 566 246 574 Q292 590 262 612 Q200 628 150 618Z','#70d98f')
    +path('M352 566 Q420 552 478 586 Q470 612 410 606 Q366 598 352 566Z','#70d98f')
    +line('M176 560 Q230 548 292 556 M330 624 Q392 634 452 626 M92 650 Q150 640 204 648','#ffffffb0',7)
    +dot(486,150,27,s.gradient(['#f3f1ff','#b9b3d6']))+craters([[478,142,6],[494,158,4.5],[492,138,3]],'#a39cc4');
  if(index===1) return oval(456,190,104,24,'none','#ffd9a0a8',9)
    +dot(456,190,58,s.gradient(['#ffe1b0','#ff9f8a','#c9508f']))
    +line('M404 172 Q456 186 510 170 M400 198 Q456 214 512 196 M412 222 Q456 234 500 220','#ffffff52',5)
    +path('M352 190 A104 24 0 0 0 560 190','none','#ffe9c4',9)+path('M352 190 A104 24 0 0 0 560 190','none','#e58fb6',2.4)
    +dot(104,470,21,s.gradient(['#b6fff0','#3fb8b0']))+line('M90 464 Q104 470 119 462','#ffffff70',3);
  return dot(124,176,96,'#8bffcf1a')+dot(124,176,84,s.gradient(['#d9fff4','#8fc9c4','#3f7f86']))
    +craters([[92,150,15],[150,196,20],[112,222,9],[162,140,8],[78,196,7]],'#69a8a8')
    +dot(504,430,19,s.gradient(['#ffc2a0','#d9566a']))+line('M491 426 Q504 432 518 425','#ffffff66',3);
}
function backdrop(s,index) {
  const {sky,haze,tint}=spaces[index];
  // Wisps and star nurseries share stage colours. Use translucent contours
  // instead of filters on the full-height moving field.
  const cloud=(x,y,w,color)=>place(x,y,w/240,
    repeat(5,j=>place(j*16,-j*9,1-j*.12,path(
      'M-321 83 C-254 -74 -204 53 -106 -45 S16 -2 89 -66 Q171 -134 278 -28 Q162 -53 98 18 C24 103 -17 32 -126 108 Q-232 181 -321 83Z',
      s.gradient([color+'00',color+'29',color+'07',color+'00'])),j*9-28))
    +repeat(14,j=>glint(j*117%306-142,j*53%132-83,j%3===0 ? .34 : .17,color+'ad')),-27);
  return panel(0,0,WIDTH,HEIGHT,0,s.gradient(sky.map(c=>c+'82')))
    +cloud(150,210,230,haze[0])+cloud(450,470,250,haze[1])+cloud(90,640,170,haze[1])
    +tag('far',tile(field(46,1+index,1.5,'#ffffffb8')))
    +tag('mid',bodies(s,index))
    +tag('near',tile(field(15,5+index,2.7,tint)));
}

const TRAIL=8, SPARKS=16, CHIPS=10;
const trailArt=plane=>({
  heart:place(0,0,.36,heart), star:star(0,0,.56), glint:glint(0,0,.56,'#fff3a6'),
  bubble:oval(0,0,6,6,'#d6fbff99','#fff',1.6), puff:dot(0,0,7,'#ffffffa8'),
})[plane.trail] || '';

export function scene(run,plane=planes[0]) {
  const s=stage();
  const paints={
    rock:s.gradient(['#d2c4ea','#917db9','#584681']), boulder:s.gradient(['#c0add9','#7a659f','#463568']),
    gold:s.gradient(['#fff6b8','#ffca4d','#d0801a']), ice:s.gradient(['#ffffff','#bfeeff','#62b4f2']),
    tail:s.gradient(['#bff6ff00','#bff6ff59','#e4fbffd1']), metal:s.gradient(['#f1f3ff','#b5bddf','#7a82ad']),
    saucer:s.gradient(['#d6b8ff','#8453d6','#4a2c93']),
  };
  const small=gemArt(s);
  const world=run.gems.map((gem,i)=>tag('gem'+i,small)).join('')
    +run.powers.map((power,i)=>tag('power'+i,orb(power.kind==='shield'?shieldArt(s):twinArt))).join('')
    +run.objects.map((o,i)=>'<g data-part="obj'+i+'" data-kind="'+o.type+'">'+thing(s,paints,o,i)+'</g>').join('');
  return s.compose(backdrop(s,run.index)+tag('station',station(s,true))+tag('world',world)
    +run.aliens.map((_,k)=>tag('alien'+k,saucer(s,paints,k))+tag('drop'+k,small)).join('')
    +repeat(GOO,j=>tag('goo'+j,gooArt))+repeat(BOLTS,j=>tag('bolt'+j,boltArt))
    +tag('prize',place(0,0,.55,jewelArt(s)))
    +repeat(TRAIL,i=>tag('spark'+i,trailArt(plane)))
    +repeat(3,j=>tag('shock'+j,oval(0,0,35,35,'#ffd67833','#ffe3aa',2.2)
      +oval(0,0,22,22,'#fff2a255','#fff8be',2)+repeat(8,k=>group(at(0,0,1,45*k),line('M0 25V41','#ffb46f',3)))))
    +tag('ship',ship(s,plane,true))
    +repeat(SPARKS,i=>tag('spark'+(TRAIL+i),glint(0,0,.9,i%3?'#fff':'#ffe98a')))
    +repeat(CHIPS,i=>tag('spark'+(TRAIL+SPARKS+i),chipArt)),'0 0 '+WIDTH+' '+HEIGHT).still(0);
}

// One retained SVG with a fixed viewBox. Only transforms and visibility of
// things on screen are written on each frame.
export function mount(view,run,quiet,plane=planes[0]) {
  view.dataset.place='space';
  view.innerHTML=scene(run,plane);
  const svg=view.querySelector('svg');
  const nodes=Object.fromEntries([...svg.querySelectorAll('[data-part]')].map(el=>[el.dataset.part,el]));
  const set=(name,transform)=>nodes[name].setAttribute('transform',transform);
  const shown={}, faded={};
  // `display` and not `visibility`: a crack must go when its asteroid goes.
  function show(name,on) {
    if(shown[name]===on) return;
    shown[name]=on;
    nodes[name].setAttribute('display',on?'inline':'none');
  }
  function fade(name,opacity) {
    if(faded[name]===opacity) return;
    faded[name]=opacity;
    nodes[name].setAttribute('opacity',opacity);
  }
  const pool=TRAIL+SPARKS+CHIPS;
  const sparks=Array.from({length:pool},(_,i)=>({name:'spark'+i,until:-1}));
  sparks.forEach(p=>show(p.name,false));
  const rings=Array.from({length:3},(_,j)=>{
    const name='shock'+j;
    show(name,false);
    return {name,born:null};
  });
  let nextRing=0;
  let nextTrail=0, nextSpark=0, nextChip=0, puffed=-1, prize=null;
  function spark(kind,x,y,vx,vy,life,size) {
    const p=kind===2 ? sparks[TRAIL+SPARKS+(nextChip++%CHIPS)]
      : kind ? sparks[TRAIL+(nextSpark++%SPARKS)] : sparks[nextTrail++%TRAIL];
    const spin=kind===2 ? (nextChip%2?1:-1)*(330+nextChip%4*51) : 90;
    Object.assign(p,{x,y,vx,vy,size,spin,chip:kind===2,born:run.time,until:run.time+life});
  }
  /** Glints fly out from a point on the screen. `chips` adds bits of stone. */
  function burst(x,y,n=6,reach=120,chips=0) {
    if(quiet) return;
    if(chips>=5) Object.assign(rings[nextRing++%rings.length],{x,y,born:run.time});
    const drift=run.phase==='flying' ? speedOf(run)*.8 : 0;
    for(let i=0;i<n;i++) {
      const a=i/n*Math.PI*2+x;
      spark(1,x,y,Math.cos(a)*reach,Math.sin(a)*reach+drift,.42,.7+i%3*.25);
    }
    for(let i=0;i<chips;i++) {
      const a=i/chips*Math.PI*2+y;
      spark(2,x,y,Math.cos(a)*reach*.8,Math.sin(a)*reach*.8+drift,.55,.8+i%3*.35);
    }
  }
  /** The jewel from the golden asteroid flies down to the rocket. */
  function award(x,y) { if(!quiet) prize={x,y,at:run.time}; }
  // The simulation releases the target as soon as the gem is earned.
  // This independent, non-colliding departure starts at its last exact pose.
  const departures=[];
  function zap(k,boing) {
    const {x,y}=run.aliens[k];
    if(!quiet) departures[k]={x,y,at:run.time,boing};
  }
  function depart(k,flight) {
    const {x,y}=flight, age=run.time-flight.at;
    const direction=x<WIDTH/2?1:-1;
    const tip=ease(age,.13,.31), exit=clamp((age-.34)/.37);
    const wobble=sin(age*49)*(1-tip);
    const dx=x+direction*(wobble*9+160*exit*exit);
    const dy=y+tip*21-(y+125)*exit*exit;
    if(exit>0 && flight.boing) { flight.boing(); flight.boing=null; }
    show('alien'+k,exit<1);
    show('dizzy'+k,true);
    show('eyes'+k,false);
    set('alien'+k,at(dx,dy,1-.42*exit,18*wobble+direction*(38*tip-57*exit),1-.26*jump(tip)-.24*exit));
    const fall=clamp((age-.2)/.57);
    show('drop'+k,fall>0 && fall<1);
    set('drop'+k,at(x+(run.x-x)*fall*fall-36*direction*jump(fall),y+18+(SHIP_Y-38-y)*fall*fall,
      .8+.65*jump(fall),360*fall));
    if(fall===1) departures[k]=null;
  }
  // Ship nose (-66) and port (+80) meet at 400. Hold the contact
  // through the clamp and lights, entirely inside the docking interval.
  function dockShip() {
    const age=run.elapsed;
    const approach=quiet?run.dock:ease(age,0,1.33);
    const lock=quiet?run.dock:ease(age,1.32,1.54);
    const braking=quiet?0:jump(clamp((age-.85)/.48));
    set('station',at(WIDTH/2,-250+570*approach));
    for(const side of ['left','right']) set(side,at(18*(1-lock),-55*(1-lock)));
    for(let i=0;i<4;i++) show('light'+i,quiet?approach===1:age>=1.43+.094*i);
    set('wave',at(0,0,1,quiet?18:18+31*sin((age-1)*23)));
    show('retro',braking>0);
    if(braking>0) {
      const size=.68+.45*braking+.14*sin(age*45);
      set('retro',at(0,0,size));
      fade('retro',braking);
    }
    return approach;
  }
  const objectY=(o,d)=>SHIP_Y-(o.along-d);
  run.gems.forEach((gem,i)=>set('gem'+i,at(gem.x,-gem.along,1.05)));
  run.powers.forEach((power,i)=>set('power'+i,at(power.x,-power.along)));
  run.objects.forEach((o,i)=>{ if(nodes['crack'+i]) show('crack'+i,false); });
  for(let j=0;j<GOO;j++) show('goo'+j,false);
  for(let j=0;j<BOLTS;j++) show('bolt'+j,false);
  show('prize',false);
  show('station',false);

  function draw() {
    const {d,time}=run, base=SHIP_Y+d;
    set('world',at(0,base));
    if(!quiet) {
      set('far',at(0,d*.05%HEIGHT));
      set('mid',at(0,d*.075));
      set('near',at(0,d*.2%HEIGHT));
    }
    run.objects.forEach((o,i)=>{
      const name='obj'+i;
      if(o.gone || o.past) return show(name,false);
      const near=Math.abs(objectY(o,d)-HEIGHT/2)<HEIGHT;
      show(name,near);
      if(!near) return;
      const p=where(o,run), hit=Math.max(0,1-(time-o.hurt)/.16);
      const angle=o.type==='comet' ? Math.atan2(-o.vx,o.dive+speedOf(run))*180/Math.PI
        : o.type==='junk' ? 5*sin(time*1.3+o.along) : quiet ? 0 : o.spin*time;
      set(name,at(Math.round(p.x*10)/10,Math.round((p.y-base)*10)/10,1+.16*hit,Math.round(angle)));
      if(nodes['crack'+i]) show('crack'+i,o.hp<things[o.type].hp);
    });
    // A collected gem flies into the rocket.
    run.gems.forEach((gem,i)=>{
      const age=gem.got ? (time-gem.at)/.22 : -1;
      if(age>=1 || (age>=0 && quiet)) return show('gem'+i,false);
      show('gem'+i,Math.abs(objectY(gem,d)-HEIGHT/2)<HEIGHT);
      if(age>=0) set('gem'+i,at(gem.x+(run.x-gem.x)*age,-gem.along+(gem.along-d-24)*age,1.05*(1-.5*age)));
    });
    run.powers.forEach((power,i)=>{
      const near=!power.got && Math.abs(objectY(power,d)-HEIGHT/2)<HEIGHT;
      show('power'+i,near);
      if(near && !quiet) set('power'+i,at(power.x,-power.along+5*sin(time*3.2+i),1+.06*sin(time*6)));
    });
    run.aliens.forEach((alien,k)=>{
      if(departures[k]) return depart(k,departures[k]);
      show('drop'+k,false);
      const name='alien'+k, here=!['away','done','zapped'].includes(alien.state);
      show(name,here);
      if(!here) return;
      const shake=quiet?0:Math.max(0,1-(time-alien.hurt)/.3);
      set(name,at(alien.x,alien.y,1+.1*shake,quiet?0:7*Math.cos(time*alien.rate+alien.phase)+16*shake*sin(time*46)));
      show('dizzy'+k,alien.hurt>=0);
      show('eyes'+k,alien.hurt<0);
    });
    for(let j=0;j<GOO;j++) {
      const blob=run.goo[j];
      show('goo'+j,!!blob);
      if(blob) set('goo'+j,at(Math.round(blob.x),Math.round(blob.y),1+.08*sin(time*14+j)));
    }
    for(let j=0;j<BOLTS;j++) {
      const bolt=run.bolts[j];
      show('bolt'+j,!!bolt);
      if(bolt) set('bolt'+j,at(Math.round(bolt.x),Math.round(bolt.y)));
    }
    if(prize) {
      const age=(time-prize.at)/.42;
      show('prize',age<1);
      if(age<1) set('prize',at(prize.x+(run.x-prize.x)*age*age,prize.y+(SHIP_Y-20-prize.y)*age*age,1.2-.6*age,age*200));
      else prize=null;
    }
    // The station comes down to meet the rocket, which rises to its port.
    const docking=run.phase==='docking' || run.phase==='refuel' || run.phase==='finished';
    show('station',docking);
    if(!docking) show('retro',false);
    const dock=docking?dockShip():0;
    const down=run.phase==='down';
    set('ship',at(Math.round(run.x*10)/10,SHIP_Y-130*dock+(down?10:0),1,down ? 24 : Math.round(run.tilt*10)/10));
    fade('ship',down ? '.6' : run.ghost>0 && Math.floor(time*12)%2 ? '.45' : '1');
    show('bubble',run.shield);
    show('twin',run.twin>0 && (run.twin>1.6 || Math.floor(time*7)%2===0));
    const thrust=down ? 0 : docking ? 1-dock : run.phase==='flying' ? 1 : .45;
    show('flame',thrust>.02);
    if(thrust>.02) set('flame',at(0,26,.8+.2*thrust,0,thrust*(quiet ? 1 : 1+.22*sin(time*41)+.1*sin(time*17))));
    if(!quiet && plane.trail && run.phase==='flying' && Math.floor(time/.085)!==puffed) {
      puffed=Math.floor(time/.085);
      spark(0,run.x+5*sin(time*23),SHIP_Y+58,12*sin(time*9),150,.6,1);
    }
    for(const ring of rings) {
      if(ring.born==null) continue;
      const age=(time-ring.born)/.37;
      if(age>=1) { ring.born=null; show(ring.name,false); continue; }
      show(ring.name,true);
      set(ring.name,at(ring.x,ring.y,.36+1.6*age,22*age));
      fade(ring.name,(1-age).toFixed(2));
    }
    for(const p of sparks) {
      if(p.until<0) continue;
      const age=(time-p.born)/(p.until-p.born);
      if(age>=1 || age<0) { p.until=-1; show(p.name,false); continue; }
      const t=time-p.born;
      show(p.name,true);
      const drop=p.chip?145*t*t:0;
      const scale=p.size*(1-.5*age);
      set(p.name,at(p.x+p.vx*t,p.y+p.vy*t+drop,scale,age*p.spin,p.chip?scale*(.67+.33*sin(12*age)):scale));
      nodes[p.name].setAttribute('opacity',(1-age*age).toFixed(2));
    }
  }
  draw();
  return {draw,burst,award,zap,dispose(){}};
}

/** The poster on the game shelf and the result card. */
export function rocketCover() {
  const s=stage();
  const paints={rock:s.gradient(['#d2c4ea','#917db9','#584681']), boulder:s.gradient(['#c0add9','#7a659f','#463568']),
    saucer:s.gradient(['#d6b8ff','#8453d6','#4a2c93'])};
  const rock=(x,y,k,i,angle)=>place(x,y,k,stone(i,i%2?paints.boulder:paints.rock,'#33244f','#4d3c78'),angle);
  return s.compose(panel(0,0,740,420,0,s.gradient(spaces[1].sky.map(c=>c+'75')))
    +oval(190,130,260,130,'#ff86c81c')+oval(560,330,280,150,'#ffb87020')
    +repeat(60,i=>i%7 ? dot(i*197%740,i*89%420,.8+i%3*.6,'#ffffffc4') : glint(i*197%740,i*89%420,.34,'#ffe6f5'))
    +place(-338,-96,1,bodies(s,1))
    +rock(470,236,1.9,0,18)+rock(650,286,1.35,2,-24)+rock(118,304,1.15,1,40)+rock(556,96,.8,1,10)
    +place(606,196,1.5,saucer(s,paints),-8)
    +place(238,262,1.9,line('M0 -150V-96','#ff5fc88f',13)+line('M0 -150V-96','#ffb3e6',8)+line('M0 -150V-96','#fff',4),38)
    +place(238,262,1.9,ship(s),38)
    +place(318,96,1.5,gemArt(s),10)+place(64,228,1.2,gemArt(s),-12)+place(400,330,1.1,gemArt(s),8),'0 0 740 420').still(0);
}

/** The rocket on its own, in the paint of a plane. `sideways` lays it flat for a wide space. */
export function rocketArt(plane=planes[0],sideways=false) {
  const s=stage();
  return sideways ? s.compose(place(0,0,1,ship(s,plane),90),'-72 -46 168 92').still(0)
    : s.compose(ship(s,plane),'-46 -96 92 168').still(0);
}

export function rocketIcons(key) {
  const s=stage();
  return ({
    heart:()=>s.compose(heart,'-29 -26 58 46'),
    twin:()=>s.compose(orb(twinArt),'-38 -38 76 76'),
    station:()=>s.compose(station(s),'-184 -118 368 206'),
  })[key]().still(0);
}
