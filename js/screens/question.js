import { token } from '../adventure/paint.js';
// Shared untimed question UI for a walking route or a mini-game stop.
import { h, burstFrom } from '../core/dom.js';
import { pick } from '../core/random.js';
import { t, getLang, speechLang } from '../core/i18n.js';
import { getTheme } from '../core/themes.js';
import { getSettings } from '../core/storage.js';
import { sfx, speak, canSpeak, stopSpeaking } from '../core/audio.js';

const NUDGE_AFTER = 12000;

export function questionPanel(mod, round, firstVisit, onCorrect, feedback={}) {
  const settings = getSettings(), theme = getTheme();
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
  const hintBtn = h('button', {
    class: 'icon-btn hint-btn', 'aria-label': t('hint'), title: t('hint'),
    onclick: () => { if (!busy) { sfx.tap(); showVisual(true); } },
    innerHTML:token('🔮'),
  });
  const listenBtn = settings.speech && canSpeak() && mod.speech && h('button', {
    class: 'icon-btn', 'aria-label': t('listen'), title: t('listen'),
    onclick: () => { if (!busy) speak(mod.speech(q, getLang()), speechLang()); },
    innerHTML:'<svg width="25" viewBox="0 0 24 24"><path d="M2 9H6L11 4V20L6 15H2Z" fill="currentColor"/><path d="M14 8Q18 12 14 16 M17 4Q25 12 17 20" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  });
  const bubble = h('div', { class: 'bubble', 'aria-live': 'polite' });
  const eq = h('div', { class: 'eq' });
  const visual = h('div', { class: 'visual' });
  const stage = h('section', { class: 'stage' }, bubble, eq, visual);
  const answers = h('section', { class: 'answers' });

  const prompt = h('div', { class: 'play-main' }, stage, answers);
  function say(text, kind) {
    bubble.textContent = text;
    bubble.className = 'bubble';
    void bubble.offsetWidth;
    bubble.className = `bubble show ${kind}`;
  }

  function drawBlank() {
    if (!blankEl || q.match) return;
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
    if(q.match) {
      stage.classList.add('show-counts');
      hintBtn.disabled=true;
      hintBtn.classList.remove('nudge');
      clearTimeout(nudgeTimer);
      if(asHelp) helped=true;
      return;
    }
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
        if(q.match) {
          const [a,b]=label.split(' × ');
          btn.replaceChildren(h('span',{class:'factor-a'},a),' × ',h('span',{class:'factor-b'},b));
        }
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
    prompt.classList.toggle('matching',!!q.match);
    stage.classList.remove('show-counts');
    mode = q.match ? 'choice' : settings.answerMode === 'auto' ? q.input : settings.answerMode;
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
    if(q.match) {
      blankEl=mod.matchPrompt(q);
      eq.append(blankEl);
    }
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
      if(q.match) stage.classList.add('show-counts');
      else {
        blankEl.textContent = String(q.answer);
        blankEl.className = 'tok blank solved';
      }
      stage.classList.add('solved-stage');
      for (const b of answers.querySelectorAll('.choice')) {
        b.classList.remove('sel', 'showme');
        if (b.dataset.value === String(q.answer)) b.classList.add('right');
      }
      sfx.correct();
      say(pick(t('praise')), 'good');
      // A lesson already carries the solved answer into the scene.
      if(!feedback.delivery) burstFrom(blankEl, theme.sparkles, 12);
      onCorrect(res, asked, q, q.match ? answers.querySelector('.right') : blankEl);
      return;
    }

    feedback.onMiss?.();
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

  function onKey(e) {
    if (e.metaKey || e.ctrlKey || e.altKey || !q || busy) return;
    if(q.match) {
      const buttons=[...answers.querySelectorAll('.choice')].filter(b=>!b.disabled);
      const i=buttons.indexOf(document.activeElement);
      if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key)) {
        const forward=e.key==='ArrowRight'||e.key==='ArrowDown';
        buttons[i<0 ? (forward?0:buttons.length-1) : (i+(forward?1:-1)+buttons.length)%buttons.length]?.focus();
        e.preventDefault();
      } else if(i>=0 && e.key==='Enter') {
        e.preventDefault();
        if(!e.repeat) buttons[i].click();
      }
      return;
    }
    if (/^[0-9]$/.test(e.key)) { type(e.key); e.preventDefault(); }
    else if (e.key === 'Backspace') { erase(); e.preventDefault(); }
    else if (e.key === 'Enter' && typed) { submit(Number(typed)); e.preventDefault(); }
  }

  function dispose() {
    clearTimeout(nudgeTimer);
    stopSpeaking();
  }
  return { hintBtn, listenBtn, prompt, nextQuestion, onKey, dispose };
}
