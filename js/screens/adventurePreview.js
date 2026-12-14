import { chase } from '../adventure/comet.js';
// Replays a single crossing for the parent without creating a round or
// touching journey, gems, stars, invitations or the child's fact history.
import { h } from '../core/dom.js';
import { tl, t } from '../core/i18n.js';
import { go } from '../core/app.js';
import { crossingSound } from '../core/audio.js';
import { cast, portrait } from '../adventure/cast.js';
import { plan, routeScene, crossingTime } from '../adventure/route.js';
import { stillMode } from '../rewards/player.js';

const names={
  pulse:['Kristallipulssi','Crystal pulse'],magnet:['Magneettisilta','Magnetic bridge'],
  jet:['Rakettikengät','Rocket boots'],cut:['Valosäde','Light beam'],
  dragon:['Lohikäärme','Dragon'],bloom:['Kukkasilta','Flower bridge'],braid:['Taikaletti','Magic braid'],
  carpet:['Lentävä matto','Flying carpet'],crystal:['Kristalliportaat','Crystal steps'],
  rainbow:['Sateenkaari','Rainbow'],cloud:['Pilvihyppy','Cloud bounce'],wings:['Siivet','Wings'],
  whale:['Valaskyyti','Whale ride'],slide:['Jäämäki','Ice slide'],raft:['Lautta','Raft'],
  gate:['Portti','Gate'],trap:['Ansa','Trap'],stairs:['Portaat','Steps'],swing:['Liaani','Vine'],
};

export function adventurePreview(root) {
  const close=()=>go('parent');
  const view=h('div',{class:'landscape','aria-hidden':'true'});
  const choices=h('div',{class:'crossing-options'});
  let stop,hero,flight;
  function show(index,play=true) {
    stop?.();
    const segments=plan(hero,5,index), action=segments[0];
    const clip=routeScene(hero,segments,0);
    [...choices.children].forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)));
    if(!play||stillMode()) view.innerHTML=clip.still(.49);
    else stop=clip.play(view,crossingTime(action),null,crossingSound(action));
  }
  function select(c) {
    hero=c;
    view.dataset.place=c.id;
    people.forEach((el,i)=>el.setAttribute('aria-pressed',String(cast[i]===hero)));
    choices.replaceChildren(...hero.route.map((kind,i)=>{
      const [fi,en]=names[kind];
      return h('button',{class:'btn white',onclick:()=>show(i)},tl({fi,en}));
    }));
    show(0,false);
  }
  const people=cast.map(c=>h('button',{'aria-label':tl(c.title),onclick:()=>select(c),innerHTML:portrait(c.id)}));
  const tryFlight=h('button',{class:'btn try-flight',onclick:()=>{
    stop?.();
    flight=chase(hero.id,0,()=>{flight=null;});
  }},'✦ ',tl({fi:'Tähtilento',en:'Star flight'}));
  root.append(h('header',{class:'topbar'},h('button',{class:'icon-btn','aria-label':t('close'),onclick:close},'✕'),
    h('h1',{class:'topbar-title'},tl({fi:'Seikkailujen esikatselu',en:'Adventure preview'})),!stillMode()&&tryFlight),
    h('main',{class:'adventure-preview'},h('div',{class:'cast-options'},people),
      h('div',{class:'course-view'},view),choices));
  select(cast.find(c=>c.id==='robot'));
  const key=e=>{ if(!flight&&e.key==='Escape') close(); };
  document.addEventListener('keydown',key);
  return ()=>{ flight?.(); stop?.(); document.removeEventListener('keydown',key); };
}
