// The play screen. It is subject-agnostic: it draws whatever question the
// module hands it (tokens with one blank), offers choices or a number pad,
// and gives gentle feedback.
//
// Think first: a question appears as numbers only. The picture is help. It
// opens from the lightbulb (which wiggles after a long pause) or by itself after
// two misses, and an answer given with the picture open does not count toward
// stars. The one exception is a worked example: the first question of an
// 'intro' level that has not been finished yet.
//
// Touch, mouse and keyboard all work:
//   tap or click an answer / the pad keys
//   or type the number and press Enter (Backspace deletes, Escape leaves)

import { h, burstFrom } from '../core/dom.js';
import { pick, shuffle } from '../core/random.js';
import { go } from '../core/app.js';
import { t, tl, getLang, speechLang } from '../core/i18n.js';
import { getTheme } from '../core/themes.js';
import { getSettings, getLevelProgress, recordRound } from '../core/storage.js';
import { sfx, speak, canSpeak, stopSpeaking } from '../core/audio.js';
import { buildQuestions, createRound } from '../core/session.js';
import { buildReviewQuestions } from '../core/progress.js';
import { stillMode } from '../rewards/player.js';
import { collection, draw, finale, surprises, tricks } from '../rewards/catalog.js';
import { depart, cast, portrait } from '../adventure/cast.js';
import { plan, routeScene, destination } from '../adventure/route.js';
import { getModule, modules, course } from '../modules/index.js';

const STILL_DELAY = 1150;  // leave the solved equation up when motion is off
const NUDGE_AFTER = 12000; // ms of hesitation before the lightbulb starts to wiggle

export function playScreen(root, { moduleId, levelId, category, review }) {
  const subject = getModule(moduleId);
  const mod = course(subject,category);
  const level = review ? null : mod.levels.find((l) => l.id === levelId) || mod.levels[0];
  const settings = getSettings();
  const theme = getTheme();
  const questions = review
    ? buildReviewQuestions(mod, settings.roundLength)
    : buildQuestions(level, settings.roundLength);
  const round = createRound(mod.id, questions);
  const { growth } = collection(modules);
  const animated = settings.celebrations && !stillMode();
  const surpriseAt = Math.max(2, Math.ceil(questions.length / 2));
  const hero = depart();
  const segments = plan(hero,questions.length,review ? 0 : mod.levels.indexOf(level));
  let step = 0, stopTravel, hopping = false, matching = false;

  let q = null;          // current question
  let mode = 'choice';   // 'choice' | 'pad' for the current question
  let typed = '';        // digits typed so far
  let busy = false;      // lock input while moving or resolving a pair
  let ghost = false;     // true once the answer is being shown as a model to copy
  let helped = false;    // true once the picture was opened as help for this question
  let asked = 0;         // questions shown so far
  let nudgeTimer = 0;
  let blankEl = null;
  let checkButton;
  const firstVisit = !review && !getLevelProgress(mod.id, level.id);
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const quit = () => go('map', { moduleId: mod.id, category });

  // ---------- skeleton ----------
  const landscape = h('div',{class:'landscape','aria-hidden':'true'});
  const counter = h('span',{class:'cleared'});
  const dots = questions.map(()=>h('i'));
  const track = h('div',{class:'checkpoints',role:'progressbar','aria-label':t('steps'),
    'aria-valuemin':'0','aria-valuemax':String(questions.length)},...dots);
  const jumpButton = h('button',{class:'jump-target','aria-label':t('hop'),hidden:true,
    onclick:()=>hop()}, '★');
  const courseView = h('div',{class:'course-view'},landscape,jumpButton);
  const skip = h('button',{class:'btn white small', onclick:()=>{
    if(!hopping || busy) return;
    while(['hop','match'].includes(segments[step])) step++;
    arrive();
  }},t('skipHops'));
  const task = h('strong',{'aria-live':'polite'});
  const cards = h('div',{class:'pairs'});
  const instructions = h('div',{class:'jump-instructions',hidden:true},task,cards,skip);
  const hintBtn = h('button', {
    class: 'icon-btn hint-btn', 'aria-label': t('hint'), title: t('hint'),
    onclick: () => { if (!busy) { sfx.tap(); showVisual(true); } },
  }, '💡');
  const listenBtn = settings.speech && canSpeak() && mod.speech && h('button', {
    class: 'icon-btn', 'aria-label': t('listen'), title: t('listen'),
    onclick: () => { if (!busy) speak(mod.speech(q, getLang()), speechLang()); },
  }, '🔊');
  const bubble = h('div', { class: 'bubble', 'aria-live': 'polite' });
  const eq = h('div', { class: 'eq' });
  const visual = h('div', { class: 'visual' });
  const stage = h('section', { class: 'stage' }, bubble, eq, visual);
  const answers = h('section', { class: 'answers' });

  const prompt = h('div', { class: 'play-main' }, stage, answers);
  root.append(h('main', { class: 'play',style:{'--route':hero.color} },
    h('header', { class: 'play-top' },
      h('button', { class: 'icon-btn quiet', 'aria-label': t('close'), title: t('close'), onclick: quit }, '✕'),
      h('h1',{class:'route-title'},tl(hero.title)),track,counter,hintBtn,listenBtn),
    courseView, instructions, prompt));

  // The camera follows the same route during both maths and hands-on sections.
  function updateTrack() {
    const cleared = Math.round(round.progress*questions.length);
    counter.textContent = cleared+' / '+questions.length;
    track.setAttribute('aria-valuenow',String(cleared));
    dots.forEach((dot,i)=>dot.classList.toggle('filled',i<cleared));
  }

  function travel(done) {
    const clip = routeScene(hero,segments,step,growth);
    const isHop = segments[step]==='hop';
    const land = () => {
      step++;
      stopTravel = null;
      later(done,step===segments.length ? 1050 : isHop ? 45 : 245);
    };
    if(animated) stopTravel = clip.play(landscape,isHop?630:1750,land);
    else {
      landscape.innerHTML = clip.still(1);
      later(land,isHop?140:STILL_DELAY-245);
    }
  }

  function hop() {
    if(!hopping || matching || busy) return;
    busy=true;
    jumpButton.hidden=true;
    skip.disabled=true;
    sfx.star(step%3);
    travel(arrive);
  }

  function deal() {
    // All four cards stay in place. A mismatch simply turns back over.
    const [a,b]=shuffle(cast);
    let first=null, pairs=0;
    const deck=shuffle([a,a,b,b]);
    cards.replaceChildren(...deck.map((friend,i)=>{
      const label=t('card')+' '+(i+1);
      const card=h('button',{class:'pair-card','aria-label':label,onclick:()=>{
        if(busy || card.disabled || !matching) return;
        card.disabled=true;
        card.innerHTML=portrait(friend.id);
        card.setAttribute('aria-label',label+' · '+tl(friend.title));
        if(!first) { first={card,friend}; sfx.tap(); return; }
        const previous=first;
        first=null;
        if(previous.friend===friend) {
          pairs++;
          sfx.star(pairs);
          previous.card.classList.add('found');
          card.classList.add('found');
          if(pairs===2) {
            skip.disabled=true;
            busy=true;
            later(()=>travel(arrive),350);
          }
        } else {
          busy=true;
          skip.disabled=true;
          later(()=>{
            for(const tile of [previous.card,card]) {
              tile.textContent='?';
              tile.disabled=false;
              tile.setAttribute('aria-label',tile.dataset.label);
            }
            skip.disabled=false;
            busy=false;
          },950);
        }
      }},'?');
      card.dataset.label=label;
      return card;
    }));
  }

  function arrive() {
    matching = segments[step]==='match';
    hopping = matching || segments[step]==='hop';
    busy=false;
    landscape.innerHTML = routeScene(hero,segments,step,growth).still(0);
    instructions.hidden=!hopping;
    prompt.hidden=hopping;
    jumpButton.hidden=!hopping || matching;
    updateTrack();
    if(!hopping) { nextQuestion(); return; }
    hintBtn.disabled=true;
    if(listenBtn) listenBtn.disabled=true;
    skip.disabled=false;
    cards.hidden=!matching;
    task.textContent=t(matching?'match':'collect');
    if(matching) { deal(); return; }
    const dest = destination(step,segments.length);
    jumpButton.style.left=dest.x*100+'%';
    jumpButton.style.top=dest.y*100+'%';
  }

  function say(text, kind) {
    bubble.textContent = text;
    bubble.className = 'bubble';
    void bubble.offsetWidth;
    bubble.className = `bubble show ${kind}`;
  }

  function drawBlank() {
    if (!blankEl) return;
    if (checkButton) checkButton.disabled = !typed;
    const showGhost = ghost && !typed;
    blankEl.textContent = typed || (showGhost ? String(q.answer) : '?');
    blankEl.classList.toggle('typing', !!typed);
    blankEl.classList.toggle('ghost', showGhost);
    for (const btn of answers.querySelectorAll('.choice')) {
      btn.classList.toggle('sel', !!typed && btn.dataset.value === String(Number(typed)));
    }
  }

  /** `asHelp` is false only for the worked example at the start of a new level. */
  function showVisual(asHelp) {
    if (!mod.renderVisual || visual.childElementCount) return;
    const picture = mod.renderVisual(q);
    if (!picture) return;
    visual.replaceChildren(picture);
    visual.classList.add('shown');
    hintBtn.disabled = true;
    hintBtn.classList.remove('nudge');
    clearTimeout(nudgeTimer);
    if (asHelp) helped = true;
  }

  function drawAnswers() {
    answers.replaceChildren();
    checkButton = null;
    if (mode === 'choice') {
      answers.append(h('div', { class: `choices n${q.choices.length}` }, q.choices.map((choice) => {
        const value = typeof choice === 'object' ? choice.value : choice;
        const label = typeof choice === 'object' ? choice.label : choice;
        const btn = h('button', { class: 'choice', dataset: { value: String(value) }, onclick: () => submit(value, btn) }, String(label));
        return btn;
      })));
      return;
    }
    const key = (label, cls, fn, aria) => h('button', { class: `key ${cls}`, 'aria-label': aria || label, onclick: fn }, label);
    checkButton = key('✓', 'ok', () => { if (typed) submit(Number(typed)); }, t('ok'));
    answers.append(h('div', { class: 'pad' },
      [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => key(String(n), '', () => type(String(n)))),
      key('⌫', 'del', erase, t('back')),
      key('0', '', () => type('0')),
      checkButton));
  }

  function nextQuestion() {
    q = round.current;
    mode = settings.answerMode === 'auto' ? q.input : settings.answerMode;
    if (mode === 'choice' && !q.choices?.length) mode = 'pad';
    typed = '';
    busy = false;
    ghost = false;
    helped = false;
    blankEl = null;

    bubble.textContent = '';
    bubble.className = 'bubble';
    hintBtn.disabled = false;
    if (listenBtn) listenBtn.disabled = false;
    eq.replaceChildren(...q.tokens.map((tok) => {
      if (!tok.blank) return h('span', { class: `tok ${tok.cls || ''}` }, tok.text);
      blankEl = h('span', { class: 'tok blank' }, '?');
      return blankEl;
    }));
    stage.classList.remove('solved-stage');
    visual.replaceChildren();
    visual.classList.remove('shown');
    hintBtn.hidden = !mod.renderVisual;
    hintBtn.classList.remove('nudge');
    if (q.visual === 'intro' && firstVisit && asked === 0) showVisual(false); // worked example
    asked += 1;
    clearTimeout(nudgeTimer);
    if (!hintBtn.hidden && !hintBtn.disabled) {
      nudgeTimer = setTimeout(() => hintBtn.classList.add('nudge'), NUDGE_AFTER);
    }
    drawAnswers();
    drawBlank();
    updateTrack();
    stage.classList.remove('enter');
    void stage.offsetWidth;
    stage.classList.add('enter');
  }

  // ---------- input ----------
  function type(digit) {
    if (busy || typed.length >= (q.maxLength || 3)) return;
    typed += digit;
    sfx.tap();
    drawBlank();
  }

  function erase() {
    if (busy) return;
    typed = typed.slice(0, -1);
    drawBlank();
  }

  function shake(el) {
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
  }

  function submit(value, btn) {
    if (busy || value === '' || value == null) return;
    const res = round.answer(value, helped);
    typed = '';

    if (res.correct) {
      busy = true;
      clearTimeout(nudgeTimer);
      stopSpeaking();
      hintBtn.disabled = true;
      hintBtn.classList.remove('nudge');
      if (listenBtn) listenBtn.disabled = true;
      ghost = false;
      blankEl.textContent = String(q.answer);
      blankEl.className = 'tok blank solved';
      stage.classList.add('solved-stage');
      for (const b of answers.querySelectorAll('.choice')) {
        b.classList.remove('sel', 'showme');
        if (b.dataset.value === String(q.answer)) b.classList.add('right');
      }
      sfx.correct();
      say(pick(t('praise')), 'good');
      burstFrom(blankEl, theme.sparkles, 12);
      updateTrack();
      // The book remains optional. No movie interrupts the journey.
      draw(asked === surpriseAt && !res.done ? surprises : tricks);
      // Save synchronously on the final answer, even if the tab closes during landing.
      const result = res.done ? finish() : null;
      travel(() => result ? go('result',result) : arrive());
      return;
    }

    sfx.wrong();
    if (!hintBtn.hidden && !hintBtn.disabled) hintBtn.classList.add('nudge');
    say(res.showAnswer ? t('copyAnswer') : pick(t('retry')), 'soft');
    const wrongBtn = btn || [...answers.querySelectorAll('.choice')].find((b) => b.dataset.value === String(value));
    if (wrongBtn) {
      wrongBtn.classList.add('wrong');
      wrongBtn.disabled = true;
    }
    shake(blankEl);
    if (res.showVisual) showVisual(true);
    if (res.showAnswer) {
      ghost = true;
      const rightBtn = [...answers.querySelectorAll('.choice')].find((b) => b.dataset.value === String(q.answer));
      if (rightBtn) rightBtn.classList.add('showme');
    }
    drawBlank();
  }

  function finish() {
    const result = round.result();
    const saved = review ? { firstCompletion: false } : recordRound(mod.id, level.id, result);
    finale(subject,level,saved.firstCompletion);
    return {
      category, hero:hero.id,
      moduleId: mod.id,
      levelId: level?.id || null,
      review: !!review,
      stars: result.stars,
      firstCompletion: saved.firstCompletion,
    };
  }

  function onKey(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape') { quit(); return; }
    if(matching) return;
    if(hopping) {
      if((e.key===' ' || e.key==='Enter') && e.target!==skip && e.target?.tagName!=='BUTTON') {
        e.preventDefault();
        if(!e.repeat) hop();
      }
      return;
    }
    if (busy) return;
    if (/^[0-9]$/.test(e.key)) { type(e.key); e.preventDefault(); }
    else if (e.key === 'Backspace') { erase(); e.preventDefault(); }
    else if (e.key === 'Enter' && typed) { submit(Number(typed)); e.preventDefault(); }
  }

  document.addEventListener('keydown', onKey);
  arrive();

  return () => {
    document.removeEventListener('keydown', onKey);
    stopTravel?.();
    timers.forEach(clearTimeout);
    clearTimeout(nudgeTimer);
  };
}
