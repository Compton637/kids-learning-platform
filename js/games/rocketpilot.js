import { h } from '../core/dom.js';
import { tl } from '../core/i18n.js';
import { sfx } from '../core/audio.js';
import { stillMode } from '../rewards/player.js';
import { WIDTH, SHIP_Y, RANGE, HEARTS, TWIN, stages, createRocket, launch, steer, shoot, tick, where, starsFor } from './rocket.js';
import { icons } from './art.js';
import { mount, rocketIcons } from './rocketart.js';

const label=(fi,en)=>tl({fi,en});
const icon=(html,extra='')=>h('span',{class:'game-icon'+extra,'aria-hidden':'true',innerHTML:html});
const left=['ArrowLeft','a','A'], right=['ArrowRight','d','D'];

export function rocketGame({board,game,challenge,plane,ask,finish,backBtn}) {
  const quiet=stillMode();
  // One seed lays out all three stages. A new game is a new stretch of space.
  const seed=1+Math.floor(Math.random()*2**30);
  let run, scene, banked=0, lost=0, rocks=0, chased=0, frame, last, timer, noteTimer, pointer=null, paused=false;
  let counting=false, countTimer, combo=0, lastGem=-9, shown={}, prize=false, pinged=-9;
  let hitStop=0;
  const keys=new Set();
  const leg=h('span',{class:'leg'});
  const bar=h('i');
  const way=h('div',{class:'fuel',role:'meter','aria-label':label('Matka avaruusasemalle','Way to the space station'),
    'aria-valuemin':'0','aria-valuemax':'100'},bar);
  const hearts=Array.from({length:HEARTS},()=>icon(rocketIcons('heart')));
  const lives=h('div',{class:'tally lives',role:'img'},hearts);
  const pauseBtn=h('button',{class:'icon-btn pause-btn',onclick:pause,'aria-label':label('Tauko','Pause')},'Ⅱ');
  const view=h('div',{class:'flight-view rocket-view'});
  const countdown=h('div',{class:'flight-countdown',hidden:true,'aria-live':'polite'});
  const gemCount=h('strong',{},'0');
  const gemChip=h('span',{class:'hud-chip','aria-label':label('Timantit','Gems')},icon(icons('gem')),gemCount);
  const shieldChip=h('span',{class:'hud-chip power',hidden:true,'aria-label':label('Suojakupla','Bubble shield')},icon(icons('shield')));
  const twinBar=h('i');
  const twinChip=h('span',{class:'hud-chip power',hidden:true,'aria-label':label('Tuplalaser','Twin laser')},
    icon(rocketIcons('twin')),h('span',{class:'hud-timer'},twinBar));
  const hud=h('div',{class:'flight-hud'},gemChip,shieldChip,twinChip);
  // Messages and the one button sit on the picture, so the sky can be tall.
  const message=h('strong',{'aria-live':'polite'});
  const help=h('small',{},label('Ohjaa vetämällä tai nuolilla ← →. Ammu painikkeella tai välilyönnillä.',
    'Drag or use ← → to steer. Use the fire button or Space.'));
  const fire=h('button',{class:'fire-control','aria-label':label('Ammu','Fire'),
    onpointerdown:e=>{
      if(e.button!==0) return;
      e.preventDefault();
      if(!paused) shoot(run);
    },
    onclick:e=>{if(e.detail===0 && !paused) shoot(run);}},
    icon(rocketIcons('twin')),label('Ammu','Fire'));
  const note=h('div',{class:'rocket-note'},h('p',{},message,help));
  const action=h('button',{class:'btn launch',onclick:start});
  const deck=h('div',{class:'rocket-deck'},action);
  board.classList.add('flight-board','rocket-board');
  board.append(h('header',{class:'game-bar'},backBtn,h('h1',{},tl(game.title)),leg,
    h('div',{class:'gauge'},way,icon(rocketIcons('station'),' wide')),lives,pauseBtn),view,fire);

  /** A message stays while the game waits. During flight it fades after a moment. */
  function show(text,button,tips=false) {
    clearTimeout(noteTimer);
    message.textContent=text;
    help.hidden=!tips;
    note.hidden=!text;
    action.hidden=!button;
    action.textContent=button ? '▶  '+button : '';
    fire.disabled=paused || run.phase!=='flying';
    pauseBtn.disabled=paused || (!counting && run.phase!=='flying');
    view.classList.toggle('paused',paused);
    if(text && !button && run.phase==='flying') noteTimer=setTimeout(()=>{ note.hidden=true; },2300);
  }
  function pulse(el,size=1.38) {
    if(!quiet) el.animate([{transform:'scale('+size+')'},{transform:'scale(1)'}],{duration:420,easing:'ease-out'});
  }
  function shake() {
    if(!quiet) view.animate([{transform:'translate(0,0)'},{transform:'translate(-9px,5px)'},
      {transform:'translate(8px,-6px)'},{transform:'translate(-5px,3px)'},{transform:'translate(0,0)'}],{duration:330});
  }
  function once(key,value,apply) {
    if(shown[key]===value) return;
    shown[key]=value;
    apply(value);
  }
  function draw() {
    scene.draw();
    once('way',Math.min(100,Math.round(100*run.d/RANGE)),pct=>{
      bar.style.transform='scaleX('+pct/100+')';
      way.setAttribute('aria-valuenow',String(pct));
    });
    const bankedStage=run.phase==='finished' || run.phase==='refuel';
    once('gems',banked+(bankedStage?0:run.score),n=>{ gemCount.textContent=String(n); });
    once('hearts',run.hearts,n=>{
      hearts.forEach((el,i)=>el.classList.toggle('spent',i>=n));
      lives.setAttribute('aria-label',label('Sydämiä ','Hearts ')+n+' / '+HEARTS);
    });
    once('shield',run.shield,on=>{ shieldChip.hidden=!on; });
    once('twin',run.twin>0,on=>{ twinChip.hidden=!on; });
    if(run.twin>0) twinBar.style.transform='scaleX('+(run.twin/TWIN).toFixed(3)+')';
  }
  /**
   * `shield` is the prize for a refuelling sum answered right first time.
   * `assist` slows a stage that ended with no hearts left.
   */
  function prepare(index,shield=false,assist=false) {
    scene?.dispose();
    hitStop=0;
    prize=shield;
    run=createRocket(index,challenge,seed,{shield,assist});
    scene=mount(view,run,quiet,plane);
    view.append(hud,note,countdown,deck);
    shown={};
    combo=0;
    lastGem=-9;
    leg.textContent=(index+1)+' / '+stages;
    draw();
    start();
  }
  function clearInput() {
    keys.clear();
    pointer=null;
  }
  function pause() {
    clearInput();
    if(paused || (!counting && run.phase!=='flying')) return;
    clearTimeout(countTimer);
    counting=false;
    countdown.hidden=true;
    paused=true;
    cancelAnimationFrame(frame);
    show(label('Tauko','Paused'),label('Jatka','Resume'),true);
  }
  function start() {
    if(run.phase==='down') return prepare(run.index,prize,true);
    if(counting || (run.phase!=='ready' && !paused)) return;
    paused=false;
    if(run.phase!=='ready') return fly();
    counting=true;
    show(run.assist ? label('Nyt lennetään rauhallisemmin.','A calmer pace this time.')
      : run.shield ? label('Oikein heti! Sait suojakuplan.','Right first time! You got a bubble shield.')
      : run.index===1 ? label('Varo ufoja ja niiden limaa!','Watch out for UFOs and their slime!')
      : run.index===2 ? label('Komeetat tulevat vinosti!','Comets come in at a slant!')
      : label('Väistä ja ammu! Lennä avaruusasemalle.','Dodge and shoot! Fly to the space station.'),null,!run.index);
    if(document.hidden) return pause();
    countdown.hidden=false;
    let digit=3;
    function next() {
      if(!digit) {
        counting=false;
        countdown.hidden=true;
        sfx.takeoff();
        fly();
        return;
      }
      countdown.textContent=String(digit--);
      if(!quiet) countdown.animate([{transform:'scale(1.13)'},{transform:'scale(1)'}],
        {duration:280,easing:'ease-out'});
      sfx.count();
      countTimer=setTimeout(next,500);
    }
    next();
  }
  function fly() {
    // The space bar fires, so it must never press a button that kept focus.
    if(board.contains(document.activeElement)) document.activeElement.blur();
    launch(run);
    // The opening message stays for the first moments of a stage.
    show(run.d===0 ? message.textContent : '',null,run.d===0 && !run.index);
    last=performance.now();
    frame=requestAnimationFrame(loop);
  }
  const spot=o=>where(o,run);
  function event(name,i) {
    if(!quiet && (name==='jewel' || (name==='boom' && ['boulder','gold'].includes(run.objects[i].type)))) hitStop=.04;
    if(name==='shot') sfx.laser();
    else if(name==='gem') {
      const gem=run.gems[i];
      combo=run.time-lastGem<1.25 ? combo+1 : 0;
      lastGem=run.time;
      sfx.gem(combo);
      scene.burst(gem.x,SHIP_Y-(gem.along-run.d),4,75);
      pulse(gemChip,1.18);
    } else if(name==='jewel') {
      const p=spot(run.objects[i]);
      sfx.boom();
      sfx.jewel();
      scene.burst(p.x,p.y,10,170,6);
      scene.award(p.x,p.y);
      pulse(gemChip,1.5);
      show(label('Kultainen asteroidi! Sait jalokiven.','A golden asteroid! You got its jewel.'));
    } else if(name==='boom') {
      const p=spot(run.objects[i]);
      sfx.boom();
      scene.burst(p.x,p.y,5,130,7);
    } else if(name==='crack') {
      const p=spot(run.objects[i]);
      sfx.crack();
      scene.burst(p.x,p.y,3,90,3);
    } else if(name==='ping') {
      const p=spot(run.objects[i]);
      sfx.ping();
      scene.burst(p.x,p.y+26,3,70);
      // Said once in a while, not on every bolt that bounces off.
      if(run.time-pinged>6) show(label('Laser ei pure satelliittiin. Kierrä se!','The laser cannot break a satellite. Fly around it!'));
      pinged=run.time;
    } else if(name==='goo') sfx.goo();
    else if(name==='splat') {
      sfx.splat();
    } else if(name==='hurt' || name==='zap') {
      const alien=run.aliens[i];
      sfx.zap(name==='zap');
      scene.burst(alien.x,alien.y,name==='zap' ? 10 : 4,name==='zap' ? 180 : 90);
      if(name==='zap') {
        scene.zap(i,sfx.boing);
        pulse(gemChip,1.3);
        show(label('Ufo lähti karkuun! Sait timantin.','The UFO ran away! You got a gem.'));
      }
    } else if(name==='twin' || name==='shield') {
      const power=run.powers[i];
      sfx.power();
      scene.burst(power.x,SHIP_Y-(power.along-run.d),8,140);
      show(name==='shield' ? label('Suojakupla! Se kestää yhden osuman.','Bubble shield! It takes one hit.')
        : label('Tuplalaser! Kaksi sädettä kerralla.','Twin laser! Two beams at once.'));
    } else if(name==='pop') {
      sfx.pop();
      scene.burst(run.x,SHIP_Y-18,10,190);
      shake();
      show(label('Kupla suojasi sinua!','The bubble saved you!'));
    } else if(name==='bump') {
      sfx.bump();
      scene.burst(run.x,SHIP_Y-18,6,150);
      shake();
      pulse(lives,1.25);
      if(run.hearts>0) show(label('Hups!','Oops!'));
    } else if(name==='down') {
      clearInput();
      lost+=run.lost;
      show(label('Raketti huoltoon! Yritetään uudestaan rauhallisemmin.','Off for repairs! Let’s try again at a calmer pace.'),
        label('Uudestaan','Retry'));
    } else if(name==='dock') {
      clearInput();
      sfx.land();
      show(label('Telakoidutaan…','Docking…'));
    } else if(name==='refuel' || name==='finished') {
      banked+=run.score;
      lost+=run.lost;
      rocks+=run.rocks;
      chased+=run.zapped;
      show(name==='refuel' ? label('Tankkaustauko!','Time for fuel!') : label('Perillä!','We made it!'));
      if(name==='refuel') timer=setTimeout(()=>ask(answer=>prepare(run.index+1,!!answer?.unaided)),1050);
      else {
        scene.dispose();
        finish(starsFor(lost),label('Asteroideja ','Asteroids ')+rocks+'  ·  🛸 '+chased,1050,{gems:banked});
      }
    }
  }
  function loop(now) {
    const axis=Number(right.some(k=>keys.has(k)))-Number(left.some(k=>keys.has(k)));
    // Halt the complete world for the impact. Never catch up later or
    // skip a collision. Input remains active during these 40 milliseconds.
    const dt=(now-last)/1000;
    const hold=Math.min(hitStop,dt);
    hitStop-=hold;
    if(dt>hold) tick(run,dt-hold,axis,event);
    last=now;
    draw();
    if(['flying','docking'].includes(run.phase)) frame=requestAnimationFrame(loop);
  }

  // A short tap aims and fires. A drag solely steers, leaving the other
  // hand free to use the fire button or Space without changing lanes.
  let tap=null;
  const across=e=>{
    const rect=view.getBoundingClientRect();
    return (e.clientX-rect.left)*WIDTH/rect.width;
  };
  const playing=()=>!paused && (counting || run.phase==='flying');
  view.addEventListener('pointerdown',e=>{
    if(e.target.closest?.('button') || (e.pointerType==='mouse' && e.button!==0) || !playing()) return;
    if(pointer===null) {
      pointer=e.pointerId;
      tap=run.phase==='flying' ? {x:e.clientX,y:e.clientY,time:e.timeStamp} : null;
      // Capture lets a drag carry on past the edges of the picture.
      try { view.setPointerCapture(pointer); } catch { /* the finger is already gone */ }
      steer(run,across(e));
      if(e.pointerType==='mouse') { shoot(run,true); tap=null; }
    } else shoot(run);
  });
  view.addEventListener('pointermove',e=>{
    if(tap && e.pointerId===pointer && Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>10) tap=null;
    if(playing() && (e.pointerId===pointer || (pointer===null && e.pointerType==='mouse'))) steer(run,across(e));
  });
  const lift=e=>{ if(e.pointerId===pointer) pointer=null; };
  view.addEventListener('pointerup',e=>{
    if(e.pointerId===pointer && tap && playing() && e.timeStamp-tap.time<280 &&
        Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<=10) shoot(run,true);
    lift(e);
  });
  view.addEventListener('pointercancel',lift);
  view.addEventListener('lostpointercapture',lift);
  view.addEventListener('contextmenu',e=>e.preventDefault());

  function onKey(e) {
    if(e.altKey || e.ctrlKey || e.metaKey) return;
    const flying=run.phase==='flying' && !paused;
    if(left.includes(e.key) || right.includes(e.key)) {
      e.preventDefault();
      if(!e.repeat && paused) start();
      if(counting || (run.phase==='flying' && !paused)) keys.add(e.key);
    } else if(e.key===' ' && (flying || counting)) {
      // One press is one shot, the same as one tap.
      e.preventDefault();
      if(!e.repeat) shoot(run);
    } else if(e.key===' ' || e.key==='Enter' || e.key==='p' || e.key==='P') {
      if(e.key!=='p' && e.key!=='P' && e.target?.tagName==='BUTTON' && !e.target.hidden && !e.target.disabled) return;
      e.preventDefault();
      if(e.repeat) return;
      if(flying || counting) pause();
      else start();
    }
  }
  function release(e) { keys.delete(e.key); }
  function visibility() { if(document.hidden) pause(); }
  window.addEventListener('blur',pause);
  document.addEventListener('visibilitychange',visibility);
  document.addEventListener('keyup',release);
  prepare(0);
  return {onKey,dispose(){
    window.removeEventListener('blur',pause);
    document.removeEventListener('visibilitychange',visibility);
    document.removeEventListener('keyup',release);
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    clearTimeout(countTimer);
    clearTimeout(noteTimer);
    scene.dispose();
  }};
}
