import { token } from '../adventure/paint.js';
import { h, burstFrom } from '../core/dom.js';
import { t, tl } from '../core/i18n.js';
import { shuffle } from '../core/random.js';
import { sfx } from '../core/audio.js';
import { stillMode } from '../rewards/player.js';
import { critterPortrait, icons, planeArt } from './art.js';
import { planes } from './catalog.js';
import { cast, portrait } from '../adventure/cast.js';

// Everything that can be on a card. Each game deals a different hand. The
// first list is easy to tell apart. Hard also deals from the look-alikes:
// a second bunny, a second kitten, more planes.
const card=(fi,en,art)=>({title:{fi,en},art});
const animals=[['Pupu','Bunny'],['Karhu','Bear'],['Kissa','Kitten'],
  ['Harmaa pupu','Grey bunny'],['Panda','Panda'],['Oranssi kissa','Ginger kitten']]
  .map(([fi,en],kind)=>card(fi,en,()=>critterPortrait(kind)));
const things=[['Tähti','Star','star'],['Timantti','Gem','gem'],['Polttoaine','Fuel','fuel'],
  ['Saari','Island','island'],['Ukkospilvi','Storm cloud','storm'],['Magneetti','Magnet','magnet'],
  ['Suojakupla','Bubble shield','shield'],['Jalokivi','Jewel','jewel']]
  .map(([fi,en,key])=>card(fi,en,()=>icons(key)));
const fleet=planes.map(plane=>({title:plane.title,art:()=>planeArt(plane)}));
const heroes={fox:['Kettu','Fox'],unicorn:['Yksisarvinen','Unicorn'],robot:['Robotti','Robot'],
  princess:['Prinsessa','Princess'],penguin:['Pingviini','Penguin']};
const distinct=[...cast.map(hero=>card(...(heroes[hero.id] || [hero.id,hero.id]),()=>portrait(hero.id))),
  ...animals.slice(0,3),fleet[0],...things.slice(0,6)];
const lookalikes=[...animals.slice(3),...fleet.slice(1),...things.slice(6)];
/** The hand for one game. Exported for the tests. */
export const deal=challenge=>shuffle(challenge.id==='hard' ? [...distinct,...lookalikes] : distinct).slice(0,challenge.pairs);

export function pairsGame({board,game,backBtn,ask,finish,challenge}) {
  const quiet=stillMode();
  const roster=deal(challenge);
  const target=roster.length;
  const stops=[Math.ceil(target/3),Math.ceil(2*target/3)];
  const deck=shuffle([...roster,...roster]);
  let pairs=0, moves=0, gems=0, streak=0, first=null, waiting=false, timer;
  const score=h('span',{class:'chip','aria-live':'polite'},'0 / '+target);
  const gemCount=h('strong',{},'0');
  const gemChip=h('span',{class:'chip gems','aria-label':tl({fi:'Timantit',en:'Gems'})},
    h('span',{class:'gem-icon','aria-hidden':'true',innerHTML:icons('gem')}),gemCount);
  const combo=h('span',{class:'chip combo',hidden:true,'aria-hidden':'true'});
  const closed=i=>t('card')+' '+(i+1);
  const cards=deck.map((item,i)=>h('button',{class:'pair-card',onclick:()=>turn(i),'aria-label':closed(i)},
    h('span',{class:'card-flip'},h('span',{class:'card-back',innerHTML:token('🧭')}),
      h('span',{class:'card-face',innerHTML:item.art()}))));
  const grid=h('section',{class:'pair-grid pairs-'+target+(quiet?' still':'')},cards);
  board.append(h('header',{class:'game-bar'},backBtn,h('h1',{},tl(game.title)),combo,gemChip,score),
    h('p',{class:'game-guide'},tl({fi:'Etsi '+target+' paria!',en:'Find '+target+' matching pairs!'})),grid);

  const matched=i=>cards[i].classList.contains('matched');
  function open(i,on) {
    cards[i].classList.toggle('open',on);
    cards[i].setAttribute('aria-label',on ? tl(deck[i].title) : closed(i));
  }
  function pulse(el) {
    if(!quiet) el.animate([{transform:'scale(1.35)'},{transform:'scale(1)'}],{duration:420,easing:'ease-out'});
  }
  // The prize for a sum answered right first time: every hidden card turns
  // over for a moment.
  function peek(then) {
    const hidden=cards.map((_,i)=>i).filter(i=>!matched(i));
    sfx.peek();
    hidden.forEach(i=>open(i,true));
    timer=setTimeout(()=>{
      hidden.forEach(i=>open(i,false));
      then();
    },challenge.peek);
  }
  function turn(i) {
    if(waiting || first===i || matched(i)) return;
    sfx.flip();
    open(i,true);
    if(first===null) { first=i; return; }
    const a=first;
    first=null;
    waiting=true;
    moves++;
    if(deck[a]!==deck[i]) {
      streak=0;
      combo.hidden=true;
      timer=setTimeout(()=>{
        for(const k of [a,i]) open(k,false);
        waiting=false;
      },challenge.delay);
      return;
    }
    // Pairs found in a row are worth more: 1, 2, then 3 gems each.
    streak++;
    pairs++;
    gems+=Math.min(3,streak);
    sfx.star(Math.min(streak-1,5));
    score.textContent=pairs+' / '+target;
    gemCount.textContent=String(gems);
    pulse(gemChip);
    combo.hidden=streak<2;
    combo.textContent='🔥 ×'+streak;
    if(streak>1) pulse(combo);
    for(const k of [a,i]) {
      cards[k].classList.add('matched');
      cards[k].setAttribute('aria-disabled','true');
      burstFrom(cards[k],['✨','⭐','💎'],5);
    }
    const resume=()=>{
      waiting=false;
      cards.find((_,k)=>!matched(k))?.focus({preventScroll:true});
    };
    if(pairs===target) finish(moves<=Math.ceil(target*1.8) ? 3 : moves<=Math.ceil(target*2.6) ? 2 : 1,
      tl({fi:target+' paria! Yrityksiä ',en:target+' pairs! Moves '})+moves,850,{gems});
    else if(stops.includes(pairs)) timer=setTimeout(()=>ask(answer=>answer?.unaided ? peek(resume) : resume()),700);
    else resume();
  }
  return {dispose:()=>clearTimeout(timer)};
}
