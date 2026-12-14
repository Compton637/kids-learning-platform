import { h, confetti } from '../core/dom.js';
import { go } from '../core/app.js';
import { t, tl } from '../core/i18n.js';
import { sfx } from '../core/audio.js';
import { arcadeParent, invitation, gemIcon, gemReward } from './bonus.js';
import { difficultyFor, difficultyOptions } from '../core/config.js';
import { getCampaign, getLevelProgress, getSettings, getWallet, setSetting, recordRound, choosePlane } from '../core/storage.js';
import { isUnlocked, moduleStars } from '../core/progress.js';
import { createRound, buildQuestions } from '../core/session.js';
import { course, getModule } from '../modules/index.js';
import { games, flights, memory, rocket, planes, planeFor, nextPlane } from '../games/catalog.js';
import { icons, planeArt } from '../games/art.js';
import { cover, craft, coverPlace } from '../games/covers.js';
import { flightGame } from '../games/pilot.js';
import { rocketGame } from '../games/rocketpilot.js';
import { pairsGame } from '../games/pairs.js';
import { questionPanel } from './question.js';
import { starRow } from './map.js';

const label=(fi,en)=>tl({fi,en});
const art=(html,place)=>h('span',{class:'game-art',dataset:place?{place}:null,'aria-hidden':'true',innerHTML:html});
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
  // Every plane is on the shelf from the start. A closed one shows how many
  // gems it needs, and the next one to open shows how far along she is.
  const wallet=getWallet(), upcoming=nextPlane(wallet.gems);
  let chosen=planeFor(wallet);
  const shelf=planes.map(p=>{
    const open=p.cost<=wallet.gems;
    const button=h('button',{class:'plane-pick'+(open?'':' locked'),'aria-pressed':String(p===chosen),
      'aria-label':tl(p.title)+(open?'':' · '+p.cost),onclick:()=>{
        if(!open) {
          sfx.wrong();
          button.animate?.([{transform:'rotate(-3deg)'},{transform:'rotate(3deg)'},{transform:'rotate(0)'}],{duration:260});
          return;
        }
        sfx.tap();
        chosen=p;
        choosePlane(p.id);
        shelf.forEach((b,i)=>b.setAttribute('aria-pressed',String(planes[i]===p)));
      }},
      art(planeArt(p)),
      open ? h('small',{},tl(p.title)) : h('small',{},'🔒 ',gemIcon(),p.cost),
      p===upcoming && h('span',{class:'plane-progress'},h('i',{style:{transform:'scaleX('+(wallet.gems/p.cost).toFixed(3)+')'}})));
    return button;
  });
  const cards=games.map((g,i)=>{
    const best=getLevelProgress('arcade',g.id)?.stars || 0;
    return h('button',{class:'game-ticket','aria-label':tl(g.title),onclick:()=>{
      sfx.tap();
      go('arcade',{gameId:g.id,category,levelId:difficulty.value});
    }},
      art(cover(g),coverPlace(g)),
      flights.includes(g) && h('span',{class:'flight-number'},i+1),
      h('span',{class:'game-caption'},
        h('span',{},h('strong',{},tl(g.title)),h('small',{},tl(g.hint))),
        starRow(best)));
  });
  root.append(h('main',{class:'hangar'},
    h('header',{class:'game-bar'},back(()=>go('home'),t('home')),h('h1',{},t('games')),
      h('span',{class:'chip gems','aria-label':label('Timantit','Gems')+' '+wallet.gems},gemIcon(),wallet.gems),
      h('span',{class:'chip'},'★ '+earned+' / '+max)),
    invitation(getCampaign().pending,true),
    h('div',{class:'plane-shelf',role:'group','aria-label':label('Valitse lentokone','Choose a plane')},shelf),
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
  const questions=buildQuestions(level,2);
  const round=createRound(mod.id,mod.prepareRound?.(questions) ?? questions);
  const leave=()=>go(...arcadeParent(params));
  const destination=params.bonusNumber ? t('map') : t('games');
  const next=params.bonusNumber && mod.levels[mod.levels.indexOf(level)+1];
  const challenge=difficultyFor(getSettings().gameDifficulty);
  const plane=planeFor(getWallet());
  let solving=false, resume, timer, over=false;
  // A sum answered right first time, without the picture, wins a prize for
  // the game: a bubble shield for the next leg or stage, or a peek at the cards.
  const panel=questionPanel(mod,round,!getLevelProgress(mod.id,level.id),answer=>{
    task.classList.add('solved');
    task.classList.toggle('won',!!answer.unaided);
    if(answer.unaided) sfx.power();
    timer=setTimeout(()=>{
      task.hidden=true;
      board.hidden=false;
      solving=false;
      resume({unaided:!!answer.unaided});
    },answer.unaided ? 1250 : 900);
  });
  const prize=game===memory ? h('span',{class:'prize','aria-hidden':'true'},'👀')
    : h('span',{class:'prize','aria-hidden':'true',innerHTML:icons('shield')});
  const task=h('main',{class:'play game-question',hidden:true},
    h('header',{class:'play-top'},back(leave,destination),
      h('h1',{},game===memory ? label('Laske ja jatka!','Solve to keep playing!')
        : game===rocket ? label('Tankkaa raketti!','Refuel the rocket!') : label('Tankkaa kone!','Refuel the plane!')),
      panel.hintBtn,panel.listenBtn),
    h('div',{class:'task-picture','aria-hidden':'true'},
      game===memory ? art(cover(game)) : [h('span',{class:'game-art'+(game===rocket?' tall':''),'aria-hidden':'true',
        innerHTML:craft(game,plane)}),
        h('span',{class:'fuel-hose',innerHTML:
          '<svg viewBox="0 0 100 80" fill="none" stroke-linecap="round">'+
          '<path d="M96 16 C96 86 13 86 4 25" stroke="#14283b" stroke-width="14"/>'+
          '<path d="M96 16 C96 86 13 86 4 25" stroke="#71f6bd" stroke-width="5"/></svg>'}),
        art(icons('fuel')),
        h('div',{class:'fuel'},h('i'))],prize),
    panel.prompt);

  const board=h('main',{class:'arcade-board'});
  root.append(board,task);
  function ask(next) {
    resume=next;
    solving=true;
    board.hidden=true;
    task.classList.remove('solved','won');
    task.hidden=false;
    panel.nextQuestion();
  }
  function finish(stars,score,delay,{gems=0}={}) {
    if(over) return;
    over=true;
    const saved=recordRound('arcade',game.id,{...round.result(),stars},{bonusNumber:params.bonusNumber,gems});
    // A player who leaves during touchdown still keeps their stars and gems.
    timer=setTimeout(()=>showResult(stars,score,saved),delay);
  }
  function showResult(stars,score,saved) {
    sfx.win();
    confetti(['⭐','✨','🌟']);
    const again=h('button',{class:'btn',onclick:()=>go('arcade',params)},'↻ ',t('again'));
    const resume=next && h('button',{class:'btn',onclick:()=>go('play',{
      moduleId:mod.id,levelId:next.id,category:params.category})},t('next'));
    board.replaceChildren(h('section',{class:'game-end'},art(cover(game),coverPlace(game)),
      h('h1',{},t('levelDone')),starRow(stars),h('strong',{},score),
      saved.record && h('strong',{class:'record'},'🏆 ',label('Uusi ennätys!','New record!')),
      gemReward(saved),
      h('div',{},resume,h('button',{class:'btn white',onclick:leave},destination),again)));
    (resume || again).focus({preventScroll:true});
  }
  const opts={board,game,challenge,plane,ask,finish,backBtn:back(leave,destination)};
  const controller=(game===memory ? pairsGame : game===rocket ? rocketGame : flightGame)(opts);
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
