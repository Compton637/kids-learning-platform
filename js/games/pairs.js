import { h } from '../core/dom.js';
import { t, tl } from '../core/i18n.js';
import { shuffle } from '../core/random.js';
import { sfx } from '../core/audio.js';
import { cast, portrait } from '../adventure/cast.js';

export function pairsGame({board,game,backBtn,ask,finish}) {
  const deck=shuffle([...cast,...cast]);
  let pairs=0, moves=0, first=null, waiting=false, timer;
  const score=h('span',{class:'chip','aria-live':'polite'},'0 / 5');
  const cards=deck.map((hero,i)=>h('button',{class:'pair-card',onclick:()=>turn(i),
    'aria-label':t('card')+' '+(i+1)},'?'));
  board.append(h('header',{class:'game-bar'},backBtn,h('h1',{},tl(game.title)),score),
    h('p',{class:'game-guide'},tl({fi:'Etsi viisi paria!',en:'Find five matching pairs!'})),
    h('section',{class:'pair-grid'},cards));

  function turn(i) {
    if(waiting || first===i || cards[i].disabled) return;
    sfx.tap();
    cards[i].classList.add('open');
    cards[i].innerHTML=portrait(deck[i].id);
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
      },1100);
      return;
    }
    sfx.star(pairs++);
    score.textContent=pairs+' / 5';
    for(const k of [a,i]) cards[k].disabled=true;
    const resume=()=>{
      waiting=false;
      cards.find(b=>!b.disabled)?.focus({preventScroll:true});
    };
    if(pairs===5) finish(moves<=9 ? 3 : moves<=13 ? 2 : 1,
      tl({fi:'Viisi paria! Yrityksiä ',en:'Five pairs! Moves '})+moves,850);
    else if(pairs%2===0) timer=setTimeout(()=>ask(resume),700);
    else resume();
  }
  return {dispose:()=>clearTimeout(timer)};
}
