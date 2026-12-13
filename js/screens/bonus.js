import { h } from '../core/dom.js';
import { t, tl } from '../core/i18n.js';
import { go } from '../core/app.js';
import { sfx } from '../core/audio.js';
import { getCampaign } from '../core/storage.js';
import { LEVELS_PER_BONUS } from '../core/config.js';
import { getModule, course } from '../modules/index.js';
import { bonusRotation, memory } from '../games/catalog.js';
import { icons, cover } from '../games/art.js';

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
    h('span',{class:'ticket-icon','aria-hidden':'true',innerHTML:game===memory?cover(game):icons('plane')}),
    h('span',{},h('small',{},t('bonus'),showTopic && ' · '+tl(level.title)),tl(game.title)),h('b',{'aria-hidden':'true'},'▶'));
}

export function bonusMeter() {
  const count=getCampaign().clears%LEVELS_PER_BONUS;
  return h('div',{class:'bonus-meter'},t('bonusProgress'),
    Array.from({length:LEVELS_PER_BONUS},(_,i)=>h('i',{class:i<count?'lit':''})),
    count+' / '+LEVELS_PER_BONUS,' 🎁');
}

export function arcadeParent(p) {
  return p.bonusNumber ? ['map',{moduleId:'arithmetic',category:p.category}] : ['games',p];
}
