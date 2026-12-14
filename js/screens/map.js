import { chase } from '../adventure/comet.js';
import { token } from '../adventure/paint.js';
// The map of one subject: a winding trail of levels grouped into worlds.
// The guide follows the same dotted path between stops on a return from play.

import { h } from '../core/dom.js';
import { go } from '../core/app.js';
import { t, tl } from '../core/i18n.js';
import { upcoming, cast, portrait } from '../adventure/cast.js';
import { getSettings, getLevelProgress } from '../core/storage.js';
import { sfx } from '../core/audio.js';
import { isUnlocked, currentIndex, levelStars, moduleStars, stickerFor, reviewAvailable } from '../core/progress.js';
import { collection } from '../rewards/catalog.js';
import { companion, stillMode } from '../rewards/player.js';
import { getModule, modules, course } from '../modules/index.js';

const SVG = 'http://www.w3.org/2000/svg';
const lock='<svg width="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 10V7a5 5 0 0 1 10 0v3M4 10H20V22H4ZM12 14v4"/></svg>';

export const starRow = (count) => h('span', { class: 'stars', 'aria-label': `${count} / 3` },
  [0, 1, 2].map((i) => h('span', { class: i < count ? 'star on' : 'star' }, '★')));

// Match the beacons that lit up on the ledges. Saves from before the guide
// was recorded get a gold star. Never pass an imported value to the painter.
const beaconArt = new Map([
  ['robot','sapphire'], ['penguin','crystal'], ['princess','lotus'], ['fox','pin8'], ['unicorn','pin4'],
]);

// Use the very same curve as the trail, including the reversed districts.
// The walker stays behind the buttons, and never handles touches.
function walk(body, leg, id, growth) {
  const rail = document.createElementNS(SVG,'path');
  rail.setAttribute('d',leg.d);
  rail.setAttribute('visibility','hidden');
  body.querySelector('.trail-line').append(rail);
  const length = rail.getTotalLength();
  const ms = Math.min(1320,Math.max(850,length*3.1));
  const frames = ['run1','run2','run4'].map(name =>
    h('span',{innerHTML:portrait(id,growth,name)}));
  const walker = h('div',{class:'map-walker','aria-hidden':'true'},frames);
  body.append(walker);
  let frame, start, previous;
  function dispose() {
    cancelAnimationFrame(frame);
    walker.remove();
    rail.remove();
  }
  function step(now) {
    start ??= now;
    const t = Math.min(1,(now-start)/ms);
    const stride = (now-start)/335;
    const foot = rail.getPointAtLength(length*t);
    const pose = [0,1,2,1][Math.floor(stride*4)%4];
    if(previous!==pose) {
      frames.forEach((f,i)=>{f.hidden=i!==pose;});
      previous=pose;
    }
    const hop = 5*Math.abs(Math.sin(stride*2*Math.PI));
    walker.style.transform = `translate(${foot.x}px,${foot.y-hop}px) translate(-50%,-68%) scaleX(${leg.direction})`;
    if(t<1) frame=requestAnimationFrame(step);
    else {
      dispose();
      leg.target.classList.add('arrived');
    }
  }
  frame=requestAnimationFrame(step);
  return dispose;
}

export function mapScreen(root, { moduleId, category, fromLevel, returning }) {
  const subject = getModule(moduleId);
  const mod = course(subject,category);
  const now = currentIndex(mod);
  const total = moduleStars(mod);
  const animated = getSettings().celebrations && !stillMode();
  let currentStop = null, guide=upcoming();
  let flight,practice=0;
  const {growth}=collection(modules);
  const title=h('span',{class:'guide-title'},tl(guide.title));
  const options=cast.map(c=>h('button',{'aria-label':tl(c.title),'aria-pressed':String(guide===c),
    onclick:()=>{
      guide=c;
      title.textContent=tl(c.title);
      options.forEach((b,i)=>b.setAttribute('aria-pressed',String(cast[i]===guide)));
      sfx.tap();
    }},companion(growth,c.id)));


  const fly=!stillMode() && h('button',{class:'try-flight',
    'aria-label':tl({fi:'Tähtilento',en:'Star flight'}),
    title:tl({fi:'Tähtilento',en:'Star flight'}),
    innerHTML:token('goldStar')+'<span>'+tl({fi:'Tähtilento',en:'Star flight'})+'</span>',
    onclick:()=>{flight=chase(guide.id,practice++,()=>{flight=null;});},
  });

  const stop = (level, index) => {
    const open = isUnlocked(mod, index);
    const stars = levelStars(mod, level);
    const state = !open ? 'locked' : stars ? 'done' : 'open';
    const node = h('button', {
      class: `node ${state}${index === now ? ' current' : ''}`,
      dataset:{level:level.id},
      'aria-label': `${t('level')} ${index + 1}: ${tl(level.title)}${open ? '' : ` (${t('locked')})`}`,
      title: tl(level.title),
      onclick: () => {
        if (!open) {
          // A lock is a navigation cue. Show the next playable stop.
          sfx.tap();
          currentStop?.scrollIntoView({ block: 'center' });
          currentStop?.querySelector('.node')?.focus({ preventScroll: true });
          return;
        }
        sfx.tap();
        go('play', { moduleId: mod.id, levelId: level.id, guide:guide.id, category });
      },
    },
      open ? String(index + 1) : h('span',{innerHTML:lock}),
      stars > 0 && h('span', {class:'node-beacon','aria-hidden':'true',
        innerHTML:token(beaconArt.get(getLevelProgress(mod.id,level.id)?.hero) || 'goldStar')}),
      stars > 0 && h('span', { class: 'node-sticker',innerHTML:token(stickerFor(subject.levels.indexOf(level))) }));

    const el = h('div', { class:'stop' },node,open && starRow(stars),
      h('span',{class:'node-ex'},level.id==='nests'?tl(level.title):level.example));
    if (index === now) currentStop = el;
    return el;
  };

  const path = document.createElementNS(SVG, 'path');
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('class', 'trail-line');
  svg.append(path);

  const body = h('div', { class: 'map-body' }, svg);
  const worlds=mod.worlds.filter(world=>mod.levels.some(l=>l.world===world.id));
  body.classList.toggle('solo',worlds.length===1);
  for (const world of worlds) {
    const stops=h('div',{class:'stops'});
    mod.levels.forEach((level,index)=>{ if(level.world===world.id) stops.append(stop(level,index)); });
    body.append(h('section',{class:'district'},
      h('h2',{class:'world-head'},h('span',{class:'world-title'},tl(world.title),
        world.about && h('small',{class:'world-about'},tl(world.about)))),stops));
  }
  if (now === -1) body.append(h('div', { class: 'map-finish' }, '✦ ', t('pathDone')));

  root.append(
    h('header', { class: 'topbar' },
      h('button', { class: 'icon-btn', 'aria-label': t('home'), title: t('home'), onclick: () => { sfx.tap(); go('home'); } }, '‹'),
      h('h1', { class: 'topbar-title' }, mod.icon, ' ', tl(mod.title)),
      h('span', { class: 'chip' }, `✦ ${total.earned}`),
      h('button', { class: 'icon-btn', 'aria-label': t('stickers'), title: t('stickers'), onclick: () => { sfx.tap(); go('stickers', { from: 'map', moduleId: mod.id, category }); },innerHTML:token('book')})),
    h('main', { class: 'map',dataset:{motion:animated?'on':'off'} }, body),
    h('div',{class:'guides'},title,options,fly));
  // `root.append(false)` would print the word "false" under the map.
  if (reviewAvailable(mod)) root.append(h('button', {
    class: 'btn review-btn',
    onclick: () => { sfx.tap(); go('play', { moduleId: mod.id, category, guide:guide.id, review: true }); },
  }, '↻ ', t('tricky')));

  // Draw the dotted trail through the middle of every level button.
  function drawTrail() {
    const box = body.getBoundingClientRect();
    const nodes = [...body.querySelectorAll('.node')];
    const points = nodes.map((node) => {
      const r = node.getBoundingClientRect();
      return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top];
    });
    svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
    svg.setAttribute('width', box.width);
    svg.setAttribute('height', box.height);
    let d = '';
    let leg;
    points.forEach(([x, y], i) => {
      if (i === 0) { d = `M ${x} ${y}`; return; }
      const [px, py] = points[i - 1];
      const mid = (py + y) / 2;
      const bend=Math.min(65,Math.abs(px-x)*.28)*(i%2?1:-1);
      const curve = Math.abs(px-x)>Math.abs(py-y)
        ? ` C ${px} ${py+bend}, ${x} ${y+bend}, ${x} ${y}`
        : ` C ${px} ${mid}, ${x} ${mid}, ${x} ${y}`;
      d += curve;
      if(nodes[i-1].dataset.level===fromLevel && !nodes[i].classList.contains('locked'))
        leg = {d:`M ${px} ${py}`+curve,target:nodes[i],direction:px>x?-1:1};
    });
    path.setAttribute('d', d);
    return leg;
  }

  const leg = drawTrail();
  if (currentStop) currentStop.scrollIntoView({ block: 'center' });
  const stopWalk = animated && leg && cast.some(c=>c.id===returning)
    ? walk(body,leg,returning,growth) : null;
  const resize = () => { stopWalk?.(); drawTrail(); };
  window.addEventListener('resize', resize);

  const onKey = (e) => { if (!flight && e.key === 'Escape') go('home'); };
  document.addEventListener('keydown', onKey);
  return () => {
    flight?.();
    stopWalk?.();
    window.removeEventListener('resize', resize);
    document.removeEventListener('keydown', onKey);
  };
}
