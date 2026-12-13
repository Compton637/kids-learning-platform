import { h } from '../core/dom.js';
import { tl } from '../core/i18n.js';
import { sfx } from '../core/audio.js';
import { stillMode } from '../rewards/player.js';
import { HEIGHT, maxRescues, legs, count, createFlight, launch, steer, tick } from './flight.js';
import { icons, mount } from './art.js';

const label=(fi,en)=>tl({fi,en});
const icon=name=>h('span',{class:'game-icon','aria-hidden':'true',innerHTML:icons(name)});
const up=['ArrowUp','w','W'], down=['ArrowDown','s','S'];

export function flightGame({board,game,challenge,ask,finish,backBtn}) {
  const quiet=stillMode();
  let run, scene, rescued=0, frame, last, timer, pointer=null, paused=false, bump;
  let counting=false, countTimer;
  const keys=new Set();
  const leg=h('span',{class:'leg'});
  const tally=h('strong',{'aria-live':'polite'});
  const bar=h('i');
  const fuel=h('div',{class:'fuel',role:'meter','aria-label':label('Polttoaine','Fuel'),
    'aria-valuemin':'0','aria-valuemax':'100'},bar);
  const pauseBtn=h('button',{class:'icon-btn pause-btn',onclick:pause,'aria-label':label('Tauko','Pause')},'Ⅱ');
  const view=h('div',{class:'flight-view'});
  const countdown=h('div',{class:'flight-countdown',hidden:true,'aria-live':'polite'});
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
  function draw() {
    scene.draw();
    bar.style.transform='scaleX('+run.fuel+')';
    const pct=Math.ceil(100*run.fuel);
    if(fuel.getAttribute('aria-valuenow')!==String(pct)) {
      fuel.setAttribute('aria-valuenow',String(pct));
      fuel.classList.toggle('low',pct<=24);
    }
  }
  function prepare(index) {
    scene?.dispose();
    run=createFlight(game,index,challenge);
    scene=mount(view,run,quiet);
    view.append(countdown);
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
    if(run.phase==='missed') return prepare(run.index);
    if(counting || (run.phase!=='ready' && !paused)) return;
    paused=false;
    // A fresh takeoff gets a countdown. A checkpoint resumes immediately.
    if(run.phase!=='ready' || run.hits>0) return fly();
    counting=true;
    show(challenge.id==='easy' ? label('Seuraa pisteitä ja pelasta eläimet!','Follow the dots to rescue the animals!')
      : label('Pelasta kaksi eläintä!','Rescue two animals!'));
    if(document.hidden) return pause();
    countdown.hidden=false;
    let digit=3;
    function next() {
      if(!digit) {
        counting=false;
        countdown.hidden=true;
        fly();
        return;
      }
      countdown.textContent=String(digit--);
      if(!quiet) countdown.animate([{transform:'scale(1.13)'},{transform:'scale(1)'}],
        {duration:280,easing:'ease-out'});
      sfx.tap();
      countTimer=setTimeout(next,500);
    }
    next();
  }
  function fly() {
    launch(run);
    sfx.tap();
    show(game.gap ? label('Pysy tunnelissa. Pelasta eläimet!','Stay in the tunnel. Rescue the animals!')
      : label('Väistä ukkospilviä. Pelasta eläimet!','Dodge storm clouds. Rescue the animals!'));
    last=performance.now();
    frame=requestAnimationFrame(loop);
  }
  function event(name,i) {
    if(name==='rescue') {
      sfx.star(i);
      updateScore();
      if(!quiet) tally.animate([{transform:'scale(1.38)'},{transform:'scale(1)'}],{duration:500});
    } else if(name==='wall' || name==='cloud') {
      clearInput();
      bump=name;
      show(label('Hups!','Oops!'));
    } else if(name==='retry') {
      const help=bump==='cloud' ? label('Kierrä pilvi!','Go around the cloud!') : label('Varo seinää!','Watch the wall!');
      show(help+(run.hits>=2 ? label(' Seuraa pisteitä.',' Follow the dots.') : ''),label('Jatka','Resume'));
    } else if(name==='land') {
      clearInput();
      show(label('Laskeudutaan…','Landing…'));
    } else if(name==='missed') {
      show(label('Lennä ainakin yhden eläimen luo.','Fly to at least one animal.'),label('Uudestaan','Retry'));
    } else if(name==='refuel' || name==='finished') {
      rescued+=count(run);
      show(name==='refuel' ? label('Tankkaustauko!','Time for fuel!') : label('Perillä!','We made it!'));
      if(name==='refuel') timer=setTimeout(()=>ask(()=>prepare(run.index+1)),1050);
      else {
        scene.dispose();
        finish(rescued===maxRescues ? 3 : rescued>=4 ? 2 : 1,
          label('Pelastit eläimiä ','Animals rescued ')+rescued+' / '+maxRescues,1050);
      }
    }
  }
  function loop(now) {
    const axis=Number(down.some(k=>keys.has(k)))-Number(up.some(k=>keys.has(k)));
    tick(run,(now-last)/1000,axis,event);
    last=now;
    draw();
    if(['flying','landing','recovering'].includes(run.phase)) frame=requestAnimationFrame(loop);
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
