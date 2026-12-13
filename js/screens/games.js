import { h, confetti } from '../core/dom.js';
import { go } from '../core/app.js';
import { t, tl } from '../core/i18n.js';
import { sfx } from '../core/audio.js';
import { arcadeParent, invitation } from './bonus.js';
import { difficultyFor, difficultyOptions } from '../core/config.js';
import { getCampaign, getLevelProgress, getSettings, setSetting, recordRound } from '../core/storage.js';
import { isUnlocked, moduleStars } from '../core/progress.js';
import { createRound, buildQuestions } from '../core/session.js';
import { course, getModule } from '../modules/index.js';
import { games, memory } from '../games/catalog.js';
import { cover, icons } from '../games/art.js';
import { flightGame } from '../games/pilot.js';
import { pairsGame } from '../games/pairs.js';
import { questionPanel } from './question.js';
import { starRow } from './map.js';

const label=(fi,en)=>tl({fi,en});
const art=html=>h('span',{class:'game-art','aria-hidden':'true',innerHTML:html});
const back=(fn,name)=>h('button',{class:'icon-btn','aria-label':name,title:name,onclick:fn},'‹');
const subject=getModule('arithmetic');

export function gamesScreen(root, params) {
  const {earned,max}=moduleStars({id:'arcade',levels:games});
  const challenge=h('select',{class:'game-speed','aria-label':t('gameDifficulty'),title:t('gameDifficulty'),
    onchange:e=>setSetting('gameDifficulty',e.target.value)},
    difficultyOptions.map(d=>h('option',{value:d.id,selected:getSettings().gameDifficulty===d.id},tl(d.title))));
  const difficulty=h('select',{'aria-label':t('level')});
  let category=params.category || subject.categories[0].id;
  const buttons=subject.categories.map(c=>h('button',{'aria-label':tl(c.title),title:tl(c.title),
    onclick:()=>{ sfx.tap(); choose(c.id); }},c.sign));
  function choose(id,levelId) {
    category=id;
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(subject.categories[i].id===id)));
    const mod=course(subject,id);
    difficulty.replaceChildren(...mod.levels.filter((_,i)=>isUnlocked(mod,i))
      .map(l=>h('option',{value:l.id,selected:l.id===levelId},tl(l.title))));
  }
  choose(category,params.levelId);
  const cards=games.map((g,i)=>{
    const best=getLevelProgress('arcade',g.id)?.stars || 0;
    return h('button',{class:'game-ticket','aria-label':tl(g.title),onclick:()=>{
      sfx.tap();
      go('arcade',{gameId:g.id,category,levelId:difficulty.value});
    }},
      art(cover(g)),
      g!==memory && h('span',{class:'flight-number'},i+1),
      h('span',{class:'game-caption'},
        h('span',{},h('strong',{},tl(g.title)),h('small',{},tl(g.hint))),
        starRow(best)));
  });
  root.append(h('main',{class:'hangar'},
    h('header',{class:'game-bar'},back(()=>go('home'),t('home')),h('h1',{},t('games')),
      h('span',{class:'chip'},'★ '+earned+' / '+max)),
    invitation(getCampaign().pending,true),
    h('div',{class:'game-settings'},
      h('div',{class:'game-subject',role:'group','aria-label':tl(subject.title)},buttons),
      difficulty,
      challenge),
    h('div',{class:'tickets'},cards)));
  function onKey(e) { if(e.key==='Escape' && e.target!==difficulty && e.target!==challenge) go('home'); }
  document.addEventListener('keydown',onKey);
  return ()=>document.removeEventListener('keydown',onKey);
}

// Each game controls its own pacing. Only two safe stops can request maths.
// A question records practice for that subject but cannot pass a regular level.
export function arcadeScreen(root, params) {
  const mod=course(subject,params.category);
  const level=mod.levels.find(l=>l.id===params.levelId) || mod.levels[0];
  const game=games.find(g=>g.id===params.gameId);
  const round=createRound(mod.id,buildQuestions(level,2));
  const leave=()=>go(...arcadeParent(params));
  const destination=params.bonusNumber ? t('map') : t('games');
  const next=params.bonusNumber && mod.levels[mod.levels.indexOf(level)+1];
  const challenge=difficultyFor(getSettings().gameDifficulty);
  let solving=false, resume, timer, over=false;
  const panel=questionPanel(mod,round,!getLevelProgress(mod.id,level.id),()=>{
    task.classList.add('solved');
    timer=setTimeout(()=>{
      task.hidden=true;
      board.hidden=false;
      solving=false;
      resume();
    },900);
  });
  const task=h('main',{class:'play game-question',hidden:true},
    h('header',{class:'play-top'},back(leave,destination),
      h('h1',{},game===memory ? label('Laske ja jatka!','Solve to keep playing!') : label('Tankkaa kone!','Refuel the plane!')),
      panel.hintBtn,panel.listenBtn),
    h('div',{class:'task-picture','aria-hidden':'true'},
      game===memory ? art(cover(game)) : [art(icons('plane')),art(icons('fuel')),
        h('div',{class:'fuel'},h('i'))]),
    panel.prompt);

  const board=h('main',{class:'arcade-board'});
  root.append(board,task);
  function ask(next) {
    resume=next;
    solving=true;
    board.hidden=true;
    task.classList.remove('solved');
    task.hidden=false;
    panel.nextQuestion();
  }
  function finish(stars,score,delay) {
    if(over) return;
    over=true;
    recordRound('arcade',game.id,{...round.result(),stars},{bonusNumber:params.bonusNumber});
    // A player who leaves during touchdown still keeps their stars.
    timer=setTimeout(()=>showResult(stars,score),delay);
  }
  function showResult(stars,score) {
    sfx.win();
    confetti(['⭐','✨','🌟']);
    const again=h('button',{class:'btn',onclick:()=>go('arcade',params)},'↻ ',t('again'));
    const resume=next && h('button',{class:'btn',onclick:()=>go('play',{
      moduleId:mod.id,levelId:next.id,category:params.category})},t('next'));
    board.replaceChildren(h('section',{class:'game-end'},art(cover(game)),
      h('h1',{},t('levelDone')),starRow(stars),h('strong',{},score),
      h('div',{},resume,h('button',{class:'btn white',onclick:leave},destination),again)));
    (resume || again).focus({preventScroll:true});
  }
  const opts={board,game,challenge,ask,finish,backBtn:back(leave,destination)};
  const controller=game===memory ? pairsGame(opts) : flightGame(opts);
  function onKey(e) {
    if(e.key==='Escape') leave();
    else if(solving) panel.onKey(e);
    else if(!over) controller.onKey?.(e);
  }
  document.addEventListener('keydown',onKey);
  return ()=>{
    clearTimeout(timer);
    document.removeEventListener('keydown',onKey);
    controller.dispose();
    panel.dispose();
  };
}
