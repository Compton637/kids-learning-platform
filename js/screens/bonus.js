import { h } from '../core/dom.js';
import { t, tl } from '../core/i18n.js';
import { go } from '../core/app.js';
import { sfx } from '../core/audio.js';
import { getCampaign, getWallet, choosePlane } from '../core/storage.js';
import { LEVELS_PER_BONUS } from '../core/config.js';
import { getModule, course } from '../modules/index.js';
import { bonusRotation, memory, opened, nextPlane, planeFor } from '../games/catalog.js';
import { icons, planeArt } from '../games/art.js';
import { cover, craft } from '../games/covers.js';

// A bonus is a complete game using the level just played for its two stops.
// A saved invitation stores only a count and curriculum IDs, never a URL.
export function invitation(ticket, showTopic=false) {
  if(!ticket) return null;
  const {category,levelId,number}=ticket;
  const mod=course(getModule('arithmetic'),category);
  const level=mod.levels.find(l=>l.id===levelId);
  if(mod.category.id!==category || !level) return null;
  const game=bonusRotation[(number-1)%bonusRotation.length];
  const open=()=>{
    sfx.tap();
    go('arcade',{gameId:game.id,category,levelId,bonusNumber:number});
  };
  return h('button',{class:'bonus-ticket',onclick:open},
    h('span',{class:'ticket-icon','aria-hidden':'true',innerHTML:game===memory?cover(game):craft(game,planeFor(getWallet()),true)}),
    h('span',{},h('small',{},t('bonus'),showTopic && ' · '+tl(level.title)),tl(game.title)),h('b',{'aria-hidden':'true'},'▶'));
}

export function bonusMeter() {
  const count=getCampaign().clears%LEVELS_PER_BONUS;
  return h('div',{class:'bonus-meter'},t('bonusProgress'),
    Array.from({length:LEVELS_PER_BONUS},(_,i)=>h('i',{class:i<count?'lit':''})),
    count+' / '+LEVELS_PER_BONUS,' 🎁');
}

export const gemIcon=()=>h('span',{class:'gem-icon','aria-hidden':'true',innerHTML:icons('gem')});

// What a finished round paid, for any result screen. `saved` is what
// recordRound or addGems returned. A plane that just opened is shown and
// chosen straight away. Otherwise a meter shows the way to the next one.
export function gemReward(saved) {
  if(!saved?.gems) return null;
  const total=saved.had+saved.gems;
  const fresh=opened(saved.had,total).at(-1), next=nextPlane(total);
  if(fresh) choosePlane(fresh.id);
  const picture=plane=>h('span',{class:'game-art','aria-hidden':'true',innerHTML:planeArt(plane)});
  return h('div',{class:'gem-reward'},
    h('strong',{class:'gem-gain','aria-label':tl({fi:'Timantteja',en:'Gems'})+' +'+saved.gems},
      gemIcon(),'+'+saved.gems,saved.doubled && h('small',{},'×2 🎁')),
    fresh ? h('div',{class:'plane-new'},picture(fresh),
        h('span',{},tl({fi:'Uusi lentokone!',en:'New plane!'}),h('b',{},tl(fresh.title))))
      : next && h('div',{class:'plane-meter','aria-label':tl(next.title)+' '+total+' / '+next.cost},picture(next),
        h('span',{class:'plane-progress'},h('i',{style:{transform:'scaleX('+(total/next.cost).toFixed(3)+')'}})),
        h('small',{},total+' / '+next.cost)));
}

export function arcadeParent(p) {
  return p.bonusNumber ? ['map',{moduleId:'arithmetic',category:p.category}] : ['games',p];
}
