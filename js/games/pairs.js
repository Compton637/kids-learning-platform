import { h } from '../core/dom.js';
import { t, tl } from '../core/i18n.js';
import { shuffle } from '../core/random.js';
import { sfx } from '../core/audio.js';
import { critterPortrait, icons } from './art.js';
import { cast, portrait } from '../adventure/cast.js';

export function pairsGame({board,game,backBtn,ask,finish,challenge}) {
  const roster=[...cast,...[
    {fi:'Pupu',en:'Bunny'},{fi:'Karhu',en:'Bear'},{fi:'Kissa',en:'Kitten'}
  ].map((title,kind)=>({title,kind})),
    {title:{fi:'Lentokone',en:'Plane'},icon:'plane'},
    {title:{fi:'Tähti',en:'Star'},icon:'star'},
  ].slice(0,challenge.pairs);
  const target=roster.length;
  const stops=[Math.ceil(target/3),Math.ceil(2*target/3)];
  const deck=shuffle([...roster,...roster]);
  let pairs=0, moves=0, first=null, waiting=false, timer;
  const score=h('span',{class:'chip','aria-live':'polite'},'0 / '+target);
  const cards=deck.map((hero,i)=>h('button',{class:'pair-card',onclick:()=>turn(i),
    'aria-label':t('card')+' '+(i+1)},'?'));
  board.append(h('header',{class:'game-bar'},backBtn,h('h1',{},tl(game.title)),score),
    h('p',{class:'game-guide'},tl({fi:'Etsi '+target+' paria!',en:'Find '+target+' matching pairs!'})),
    h('section',{class:'pair-grid pairs-'+target},cards));

  function turn(i) {
    if(waiting || first===i || cards[i].disabled) return;
    sfx.tap();
    cards[i].classList.add('open');
    const {id,icon,kind}=deck[i];
    cards[i].innerHTML=id ? portrait(id) : icon ? icons(icon) : critterPortrait(kind);
    cards[i].setAttribute('aria-label',tl(deck[i].title));
    if(first===null) { first=i; return; }
    const a=first;
    first=null;
    waiting=true;
    moves++;
    if(deck[a]!==deck[i]) {
      timer=setTimeout(()=>{
        for(const k of [a,i]) {
          cards[k].classList.remove('open');
          cards[k].textContent='?';
          cards[k].setAttribute('aria-label',t('card')+' '+(k+1));
        }
        waiting=false;
      },challenge.delay);
      return;
    }
    sfx.star(pairs++);
    score.textContent=pairs+' / '+target;
    for(const k of [a,i]) cards[k].disabled=true;
    const resume=()=>{
      waiting=false;
      cards.find(b=>!b.disabled)?.focus({preventScroll:true});
    };
    if(pairs===target) finish(moves<=Math.ceil(target*1.8) ? 3 : moves<=Math.ceil(target*2.6) ? 2 : 1,
      tl({fi:target+' paria! Yrityksiä ',en:target+' pairs! Moves '})+moves,850);
    else if(stops.includes(pairs)) timer=setTimeout(()=>ask(resume),700);
    else resume();
  }
  return {dispose:()=>clearTimeout(timer)};
}
