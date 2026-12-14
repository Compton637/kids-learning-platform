import { h } from '../core/dom.js';
import { tl } from '../core/i18n.js';
import { sfx } from '../core/audio.js';
import { stillMode } from '../rewards/player.js';
import { HEIGHT, MAGNET, maxRescues, legs, count, createFlight, launch, steer, tick, stormY } from './flight.js';
import { icons, mount } from './art.js';

const label=(fi,en)=>tl({fi,en});
const icon=name=>h('span',{class:'game-icon','aria-hidden':'true',innerHTML:icons(name)});
const up=['ArrowUp','w','W'], down=['ArrowDown','s','S'];

export function flightGame({board,game,challenge,plane,ask,finish,backBtn}) {
  const quiet=stillMode();
  // One seed lays out all three legs. A new game is a new sky.
  const seed=1+Math.floor(Math.random()*2**30);
  let run, scene, rescued=0, banked=0, frame, last, timer, pointer=null, paused=false, bump;
  let counting=false, countTimer, combo=0, lastGem=-9, shown={}, legShield=false;
  let parkedAt;
  const keys=new Set();
  const leg=h('span',{class:'leg'});
  const tally=h('strong',{'aria-live':'polite'});
  const bar=h('i');
  const fuel=h('div',{class:'fuel',role:'meter','aria-label':label('Polttoaine','Fuel'),
    'aria-valuemin':'0','aria-valuemax':'100'},bar);
  const pauseBtn=h('button',{class:'icon-btn pause-btn',onclick:pause,'aria-label':label('Tauko','Pause')},'Ⅱ');
  const view=h('div',{class:'flight-view'});
  const countdown=h('div',{class:'flight-countdown',hidden:true,'aria-live':'polite'});
  // What the pilot is carrying sits on the picture itself, like a game HUD.
  const gemCount=h('strong',{},'0');
  const gemChip=h('span',{class:'hud-chip','aria-label':label('Timantit','Gems')},icon('gem'),gemCount);
  const shieldChip=h('span',{class:'hud-chip power',hidden:true,'aria-label':label('Suojakupla','Bubble shield')},icon('shield'));
  const magnetBar=h('i');
  const magnetChip=h('span',{class:'hud-chip power',hidden:true,'aria-label':label('Magneetti','Magnet')},
    icon('magnet'),h('span',{class:'hud-timer'},magnetBar));
  const hud=h('div',{class:'flight-hud'},gemChip,shieldChip,magnetChip);
  const message=h('strong',{'aria-live':'polite'});
  const action=h('button',{class:'btn launch',onclick:start});
  const instructions=label('Ohjaa vetämällä ylös ja alas tai nuolilla ↑ ↓','Drag up and down or use ↑ ↓');
  const guide=h('span',{class:'flight-help'},instructions);
  const deck=h('div',{class:'cockpit'},h('div',{},message,guide),action);
  board.classList.add('flight-board');
  board.append(h('header',{class:'game-bar'},backBtn,h('h1',{},tl(game.title)),leg,
    h('div',{class:'gauge'},icon('fuel'),fuel),h('div',{class:'tally'},icon('pet'),tally),pauseBtn),
    view,deck);

  function show(text,button) {
    message.textContent=text;
    guide.hidden=run.phase==='landing' || run.phase==='refuel' || run.phase==='finished';
    action.hidden=!button;
    action.textContent=button ? '▶  '+button : '';
    pauseBtn.disabled=paused || (!counting && run.phase!=='flying');
    view.classList.toggle('paused',paused);
  }
  function updateScore() {
    tally.textContent=(rescued+count(run))+' / '+maxRescues;
  }
  function pulse(el,size=1.38) {
    if(!quiet) el.animate([{transform:'scale('+size+')'},{transform:'scale(1)'}],{duration:420,easing:'ease-out'});
  }
  function shake() {
    if(!quiet) view.animate([{transform:'translate(0,0)'},{transform:'translate(-9px,5px)'},
      {transform:'translate(8px,-6px)'},{transform:'translate(-5px,3px)'},{transform:'translate(0,0)'}],{duration:330});
  }
  // The HUD only touches the page when a value changes.
  function once(key,value,apply) {
    if(shown[key]===value) return;
    shown[key]=value;
    apply(value);
  }
  function draw(reunionAge=0) {
    scene.draw(reunionAge);
    bar.style.transform='scaleX('+run.fuel+')';
    const pct=Math.ceil(100*run.fuel);
    if(fuel.getAttribute('aria-valuenow')!==String(pct)) {
      fuel.setAttribute('aria-valuenow',String(pct));
      fuel.classList.toggle('low',pct<=24);
    }
    once('gems',banked+(parkedAt==null?run.score:0),n=>{ gemCount.textContent=String(n); });
    once('shield',run.shield,on=>{ shieldChip.hidden=!on; });
    once('magnet',run.magnet>0,on=>{ magnetChip.hidden=!on; });
    if(run.magnet>0) magnetBar.style.transform='scaleX('+(run.magnet/MAGNET).toFixed(3)+')';
  }
  /** `shield` is the prize for a refuelling sum answered right first time. */
  function prepare(index,shield=false) {
    cancelAnimationFrame(frame);
    parkedAt=undefined;
    scene?.dispose();
    legShield=shield;
    run=createFlight(game,index,challenge,seed,{shield});
    scene=mount(view,run,quiet,plane,{icon:gemChip.firstElementChild,bump:big=>pulse(gemChip,big?1.5:1.18)});
    view.append(hud,countdown);
    shown={};
    combo=0;
    lastGem=-9;
    leg.textContent=(index+1)+' / '+legs;
    updateScore();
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
    show(label('Tauko','Paused'),label('Jatka','Resume'));
  }
  function start() {
    if(run.phase==='missed') return prepare(run.index,legShield);
    if(counting || (run.phase!=='ready' && !paused)) return;
    paused=false;
    // A fresh takeoff gets a countdown. A checkpoint resumes immediately.
    if(run.phase!=='ready' || run.hits>0) return fly();
    counting=true;
    show(run.shield ? label('Oikein heti! Sait suojakuplan.','Right first time! You got a bubble shield.')
      : challenge.id==='easy' ? label('Seuraa pisteitä ja pelasta eläimet!','Follow the dots to rescue the animals!')
      : label('Pelasta kaksi eläintä ja kerää timantteja!','Rescue two animals and collect gems!'));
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
    launch(run);
    show(game.gap ? label('Pysy tunnelissa. Pelasta eläimet!','Stay in the tunnel. Rescue the animals!')
      : label('Väistä ukkospilviä. Pelasta eläimet!','Dodge storm clouds. Rescue the animals!'));
    last=performance.now();
    frame=requestAnimationFrame(loop);
  }
  function event(name,i) {
    if(name==='gem' || name==='jewel') {
      const gem=run.gems[i], big=name==='jewel';
      combo=run.time-lastGem<1.25 ? combo+1 : 0;
      lastGem=run.time;
      if(big) sfx.jewel(); else sfx.gem(combo);
      scene.burst(gem.x,gem.y,big?10:4,big?170:75);
    } else if(name==='shield' || name==='magnet') {
      const power=run.powers[i];
      sfx.power();
      scene.burst(power.x,power.y,8,140);
      show(name==='shield' ? label('Suojakupla! Se kestää yhden törmäyksen.','Bubble shield! It takes one bump.')
        : label('Magneetti! Timantit lentävät luoksesi.','Magnet! Gems fly to you.'));
    } else if(name==='pop') {
      sfx.pop();
      scene.burst(run.d-28,run.y,10,190);
      shake();
      show(label('Kupla suojasi sinua!','The bubble saved you!'));
    } else if(name==='burst') {
      const cloud=run.storms[i];
      scene.burst(cloud.x,stormY(cloud,run.time),8,150);
    } else if(name==='rescue') {
      sfx.star(i);
      updateScore();
      pulse(tally);
    } else if(name==='wall' || name==='cloud' || name==='rock') {
      clearInput();
      bump=name;
      sfx.bump();
      shake();
      show(label('Hups!','Oops!'));
    } else if(name==='retry') {
      const help=bump==='cloud' ? label('Kierrä pilvi!','Go around the cloud!')
        : bump==='rock' ? label('Kierrä lohkare!','Go around the boulder!') : label('Varo seinää!','Watch the wall!');
      show(help+(run.hits>=2 ? label(' Seuraa pisteitä.',' Follow the dots.') : ''),label('Jatka','Resume'));
    } else if(name==='land') {
      clearInput();
      sfx.land();
      show(label('Laskeudutaan…','Landing…'));
    } else if(name==='missed') {
      show(label('Lennä ainakin yhden eläimen luo.','Fly to at least one animal.'),label('Uudestaan','Retry'));
    } else if(name==='refuel' || name==='finished') {
      rescued+=count(run);
      banked+=run.score;
      show(name==='refuel' ? label('Tankkaustauko!','Time for fuel!') : label('Perillä!','We made it!'));
      if(name==='refuel') timer=setTimeout(()=>ask(answer=>prepare(run.index+1,!!answer?.unaided)),1050);
      else {
        scene.dispose();
        finish(rescued===maxRescues ? 3 : rescued>=4 ? 2 : 1,
          label('Pelastit eläimiä ','Animals rescued ')+rescued+' / '+maxRescues,1050,{gems:banked});
      }
    }
  }
  function loop(now) {
    const axis=Number(down.some(k=>keys.has(k)))-Number(up.some(k=>keys.has(k)));
    if(parkedAt==null) tick(run,(now-last)/1000,axis,event);
    last=now;
    // The leg has been banked. Let the passengers disembark during the
    // existing pause before refuelling or results. No extra physics ticks.
    if(run.phase==='finished' || run.phase==='refuel') parkedAt??=now;
    const reunionAge=parkedAt==null?0:quiet?1:(now-parkedAt)/1000;
    draw(reunionAge);
    if(['flying','landing','recovering'].includes(run.phase) || (parkedAt!=null && reunionAge<.97))
      frame=requestAnimationFrame(loop);
  }

  // Capture allows a drag to continue past the edges. Touch anywhere ahead
  // of the aircraft to avoid covering it with a finger.
  function move(e) {
    if(e.pointerId!==pointer) return;
    const rect=view.getBoundingClientRect();
    steer(run,(e.clientY-rect.top)*HEIGHT/rect.height);
  }
  view.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0 || !['ready','flying'].includes(run.phase)) return;
    pointer=e.pointerId;
    view.setPointerCapture(pointer);
    start();
    move(e);
  });
  view.addEventListener('pointermove',move);
  view.addEventListener('lostpointercapture',e=>{ if(e.pointerId===pointer) pointer=null; });
  view.addEventListener('pointercancel',pause);
  view.addEventListener('contextmenu',e=>e.preventDefault());

  function onKey(e) {
    if(e.altKey || e.ctrlKey || e.metaKey) return;
    if(up.includes(e.key) || down.includes(e.key)) {
      e.preventDefault();
      if(!e.repeat && (run.phase==='ready' || paused)) start();
      if(counting || (run.phase==='flying' && !paused)) keys.add(e.key);
    } else if(e.key===' ' || e.key==='Enter') {
      if(e.target?.tagName==='BUTTON' && !e.target.hidden && !e.target.disabled) return;
      e.preventDefault();
      if(e.repeat) return;
      if(counting || (run.phase==='flying' && !paused)) pause();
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
    scene.dispose();
  }};
}
