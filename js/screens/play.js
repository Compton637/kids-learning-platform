import { chase } from '../adventure/comet.js';
// Regular routes always have one animated crossing per solved question.
import { h } from '../core/dom.js';
import { go } from '../core/app.js';
import { t, tl } from '../core/i18n.js';
import { getSettings, getLevelProgress, recordRound, addGems } from '../core/storage.js';
import { GEMS_PER_ANSWER } from '../core/config.js';
import { buildQuestions, createRound } from '../core/session.js';
import { buildReviewQuestions } from '../core/progress.js';
import { stillMode } from '../rewards/player.js';
import { collection, draw, finale, surprises, tricks } from '../rewards/catalog.js';
import { depart, cast } from '../adventure/cast.js';
import { crossingSound } from '../core/audio.js';
import { plan, routeScene, crossingTime } from '../adventure/route.js';
import { getModule, modules, course } from '../modules/index.js';
import { questionPanel } from './question.js';

export function playScreen(root, { moduleId, levelId, category, review, guide }) {
  const subject = getModule(moduleId);
  const mod = course(subject,category);
  const level = review ? null : mod.levels.find((l) => l.id === levelId) || mod.levels[0];
  const settings = getSettings();
  const questions = review
    ? buildReviewQuestions(mod, settings.roundLength)
    : buildQuestions(level, settings.roundLength);
  const round = createRound(mod.id, mod.prepareRound?.(questions) ?? questions);
  const { growth } = collection(modules);
  const animated = settings.celebrations && !stillMode();
  const surpriseAt = Math.max(2, Math.ceil(questions.length / 2));
  const next=depart();
  const hero=cast.find(c=>c.id===guide)||next;
  const segments = plan(hero,questions.length,review ? 0 : mod.levels.indexOf(level),settings.journey);
  let step = 0, stopTravel, timer, stopFlight, flightGems=0;
  const quit = () => go('map', { moduleId: mod.id, category });
  const firstVisit = !review && !getLevelProgress(mod.id,level.id);
  const panel = questionPanel(mod,round,firstVisit,advance);
  const { hintBtn, listenBtn, prompt } = panel;
  const landscape = h('div',{class:'landscape',dataset:{place:hero.id,motion:animated?'on':'off'},'aria-hidden':'true'});
  const counter = h('span',{class:'cleared'});
  const dots = questions.map(()=>h('i'));
  const track = h('div',{class:'checkpoints',role:'progressbar','aria-label':t('steps'),
    'aria-valuemin':'0','aria-valuemax':String(questions.length)},...dots);
  const courseView = h('div',{class:'course-view'},landscape);
  root.append(h('main', { class: 'play',style:{'--route':hero.color} },
    h('header', { class: 'play-top' },
      h('button', { class: 'icon-btn quiet', 'aria-label': t('close'), title: t('close'), onclick: quit }, '✕'),
      h('h1',{class:'route-title'},tl(hero.title)),track,counter,hintBtn,listenBtn),
    courseView, prompt));

  function updateTrack() {
    const cleared = Math.round(round.progress*questions.length);
    counter.textContent = cleared+' / '+questions.length;
    track.setAttribute('aria-valuenow',String(cleared));
    dots.forEach((dot,i)=>dot.classList.toggle('filled',i<cleared));
  }

  function advance(res, asked) {
    updateTrack();
    draw(asked === surpriseAt && !res.done ? surprises : tricks);
    const result = res.done ? finish() : null;
    const kind = segments[step];
    const clip = routeScene(hero,segments,step++,growth);
    const land = () => {
      if(animated && asked===surpriseAt && !res.done && !review) {
        stopFlight=chase(hero.id,settings.journey+mod.levels.indexOf(level),gems=>{
          stopFlight=null;
          flightGems=gems;
          panel.nextQuestion();
        });
        return;
      }
      timer = setTimeout(()=>result ? go('result',result) : panel.nextQuestion(),result ? 1050 : 245);
    };
    if (animated) stopTravel = clip.play(landscape,crossingTime(kind),land,crossingSound(kind));
    else {
      landscape.innerHTML = clip.still(1);
      timer = setTimeout(land,905);
    }
  }

  function finish() {
    const result = round.result();
    // Review practice saves no level, but thinking still pays.
    const saved = review ? { firstCompletion: false, ...addGems(result.unaided*GEMS_PER_ANSWER) }
      : recordRound(mod.id, level.id, result, {category,flightGems});
    finale(subject,level,saved.firstCompletion);
    return {
      category, hero:hero.id,
      moduleId: mod.id,
      levelId: level?.id || null,
      review: !!review,
      stars: result.stars,
      firstCompletion: saved.firstCompletion,
      bonus: saved.bonus,
      gems: saved.gems, had: saved.had,
    };
  }

  // A worked example is unscored. It never advances the route, spends a
  // question or alters fact history, even when re-opened after leaving early.
  let example;
  function begin() {
    example?.remove();
    example=null;
    prompt.hidden=false;
    if(listenBtn) listenBtn.hidden=false;
    panel.nextQuestion();
  }
  function introduce() {
    if(!round.current.match || getLevelProgress(mod.id,'nests')?.stars) return begin();
    prompt.hidden=true;
    hintBtn.disabled=true;
    if(listenBtn) listenBtn.hidden=true;
    example=h('section',{class:'play-main matching worked'},
      h('div',{class:'stage show-counts'},mod.matchExample()),
      h('div',{class:'answers'},h('div',{class:'example-factors'},
        h('span',{class:'factor-a'},'2'),' × ',h('span',{class:'factor-b'},'3')),
        h('button',{class:'btn',onclick:begin},tl({fi:'Kokeile itse',en:'Your turn'}))));
    prompt.parentNode.append(example);
  }
  function onKey(e) {
    if(stopFlight) return;
    if (e.key === 'Escape') quit();
    else if(example) {
      // Enter must still activate Close when a keyboard user has focused it.
      if(e.key==='Enter' && !e.repeat && !e.target.closest?.('button')) {
        e.preventDefault();
        begin();
      }
    } else panel.onKey(e);
  }

  landscape.innerHTML = routeScene(hero,segments,0,growth).still(0);
  updateTrack();
  introduce();
  document.addEventListener('keydown', onKey);
  return () => {
    document.removeEventListener('keydown', onKey);
    panel.dispose();
    stopFlight?.();
    stopTravel?.();
    clearTimeout(timer);
  };
}
