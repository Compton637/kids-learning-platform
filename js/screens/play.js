// The play screen. It is subject-agnostic: it draws whatever question the
// module hands it (tokens with one blank), offers choices or a number pad,
// and gives gentle feedback. Touch, mouse and keyboard all work:
//   tap or click an answer / the pad keys
//   or type the number and press Enter (Backspace deletes, Escape leaves)

import { h, burstFrom } from '../core/dom.js';
import { pick } from '../core/random.js';
import { go } from '../core/app.js';
import { t, getLang, speechLang } from '../core/i18n.js';
import { getTheme } from '../core/themes.js';
import { getSettings, recordRound } from '../core/storage.js';
import { sfx, speak, canSpeak } from '../core/audio.js';
import { buildQuestions, createRound } from '../core/session.js';
import { buildReviewQuestions } from '../core/progress.js';
import { getModule } from '../modules/index.js';

const NEXT_DELAY = 1150; // ms to enjoy a right answer before the next question

export function playScreen(root, { moduleId, levelId, review }) {
  const mod = getModule(moduleId);
  const level = review ? null : mod.levels.find((l) => l.id === levelId) || mod.levels[0];
  const settings = getSettings();
  const theme = getTheme();
  const questions = review
    ? buildReviewQuestions(mod, settings.roundLength)
    : buildQuestions(level, settings.roundLength);
  const round = createRound(mod.id, questions);

  let q = null;          // current question
  let mode = 'choice';   // 'choice' | 'pad' for the current question
  let typed = '';        // digits typed so far
  let busy = false;      // true while celebrating a right answer
  let ghost = false;     // true once the answer is being shown as a model to copy
  let blankEl = null;
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const quit = () => go('map', { moduleId: mod.id });

  // ---------- skeleton ----------
  const fill = h('div', { class: 'track-fill' });
  const runner = h('span', { class: `track-mascot${theme.mascotFacesLeft ? ' flip' : ''}` }, theme.mascot);
  const track = h('div', { class: 'track', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100' },
    fill, runner, h('span', { class: 'track-goal' }, theme.goal));
  const hintBtn = h('button', {
    class: 'icon-btn hint-btn', 'aria-label': t('hint'), title: t('hint'),
    onclick: () => { sfx.tap(); showVisual(); },
  }, '💡');
  const listenBtn = settings.speech && canSpeak() && mod.speech && h('button', {
    class: 'icon-btn', 'aria-label': t('listen'), title: t('listen'),
    onclick: () => speak(mod.speech(q, getLang()), speechLang()),
  }, '🔊');
  const bubble = h('div', { class: 'bubble', 'aria-live': 'polite' });
  const eq = h('div', { class: 'eq' });
  const visual = h('div', { class: 'visual' });
  const stage = h('section', { class: 'stage' }, bubble, eq, visual);
  const answers = h('section', { class: 'answers' });

  root.append(h('main', { class: 'play' },
    h('header', { class: 'play-top' },
      h('button', { class: 'icon-btn quiet', 'aria-label': t('close'), title: t('close'), onclick: quit }, '✕'),
      track, hintBtn, listenBtn),
    h('div', { class: 'play-main' }, stage, answers)));

  // ---------- drawing ----------
  function updateTrack() {
    const pct = Math.round(round.progress * 100);
    fill.style.width = `${pct}%`;
    runner.style.left = `${pct}%`;
    track.setAttribute('aria-valuenow', String(pct));
  }

  function say(text, kind) {
    bubble.textContent = text;
    bubble.className = 'bubble';
    void bubble.offsetWidth;
    bubble.className = `bubble show ${kind}`;
  }

  function drawBlank() {
    if (!blankEl) return;
    const showGhost = ghost && !typed;
    blankEl.textContent = typed || (showGhost ? String(q.answer) : '?');
    blankEl.classList.toggle('typing', !!typed);
    blankEl.classList.toggle('ghost', showGhost);
    for (const btn of answers.querySelectorAll('.choice')) {
      btn.classList.toggle('sel', !!typed && btn.dataset.value === String(Number(typed)));
    }
  }

  function showVisual() {
    if (!mod.renderVisual || visual.childElementCount) return;
    const picture = mod.renderVisual(q);
    if (!picture) return;
    visual.replaceChildren(picture);
    visual.classList.add('shown');
    hintBtn.hidden = true;
  }

  function drawAnswers() {
    answers.replaceChildren();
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
    answers.append(h('div', { class: 'pad' },
      [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => key(String(n), '', () => type(String(n)))),
      key('⌫', 'del', erase, t('back')),
      key('0', '', () => type('0')),
      key('✓', 'ok', () => submit(typed === '' ? '' : Number(typed)), t('ok'))));
  }

  function nextQuestion() {
    q = round.current;
    mode = settings.answerMode === 'auto' ? q.input : settings.answerMode;
    if (mode === 'choice' && !q.choices?.length) mode = 'pad';
    typed = '';
    busy = false;
    ghost = false;
    blankEl = null;

    eq.replaceChildren(...q.tokens.map((tok) => {
      if (!tok.blank) return h('span', { class: `tok ${tok.cls || ''}` }, tok.text);
      blankEl = h('span', { class: 'tok blank' }, '?');
      return blankEl;
    }));
    visual.replaceChildren();
    visual.classList.remove('shown');
    hintBtn.hidden = !mod.renderVisual || q.visual === 'always';
    if (q.visual === 'always') showVisual();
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
    const res = round.answer(value);
    typed = '';

    if (res.correct) {
      busy = true;
      ghost = false;
      blankEl.textContent = String(q.answer);
      blankEl.className = 'tok blank solved';
      for (const b of answers.querySelectorAll('.choice')) {
        b.classList.remove('sel', 'showme');
        if (b.dataset.value === String(q.answer)) b.classList.add('right');
      }
      sfx.correct();
      say(pick(t('praise')), 'good');
      burstFrom(blankEl, theme.sparkles, 12);
      updateTrack();
      runner.classList.remove('hop');
      void runner.offsetWidth;
      runner.classList.add('hop');
      later(() => (res.done ? finish() : nextQuestion()), NEXT_DELAY);
      return;
    }

    sfx.wrong();
    say(pick(t('retry')), 'soft');
    const wrongBtn = btn || [...answers.querySelectorAll('.choice')].find((b) => b.dataset.value === String(value));
    if (wrongBtn) {
      wrongBtn.classList.add('wrong');
      wrongBtn.disabled = true;
    }
    shake(blankEl);
    if (res.showVisual) showVisual();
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
    go('result', {
      moduleId: mod.id,
      levelId: level?.id || null,
      review: !!review,
      stars: result.stars,
      firstTry: result.firstTry,
      total: result.total,
      firstCompletion: saved.firstCompletion,
    });
  }

  function onKey(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape') { quit(); return; }
    if (busy) return;
    if (/^[0-9]$/.test(e.key)) { type(e.key); e.preventDefault(); }
    else if (e.key === 'Backspace') { erase(); e.preventDefault(); }
    else if (e.key === 'Enter' && typed) { submit(Number(typed)); e.preventDefault(); }
  }

  document.addEventListener('keydown', onKey);
  nextQuestion();

  return () => {
    document.removeEventListener('keydown', onKey);
    timers.forEach(clearTimeout);
  };
}
