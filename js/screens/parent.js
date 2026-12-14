// The parent corner: progress report, settings, and backup of saved progress.
// It sits behind a small multiplication question so a child does not wander in.

import { h } from '../core/dom.js';
import { randInt } from '../core/random.js';
import { go, refresh } from '../core/app.js';
import { t, tl, LANGS, getLang, setLang, speechLang } from '../core/i18n.js';
import * as storage from '../core/storage.js';
import { setSoundEnabled, speak, canSpeak } from '../core/audio.js';
import { levelStars, trickyKeys } from '../core/progress.js';
import { modules } from '../modules/index.js';
import { DEVELOPMENT_OPEN_LEVELS } from '../core/config.js';
import { starRow } from './map.js';

let unlocked = false; // stays open until the page is reloaded

export function parentScreen(root) {
  const header = h('header', { class: 'topbar' },
    h('button', { class: 'icon-btn', 'aria-label': t('back'), title: t('back'), onclick: () => go('home') }, '←'),
    h('h1', { class: 'topbar-title' }, '⚙️ ', t('parents')));
  const main = h('main', { class: 'parent' });
  root.append(header, main);
  if (unlocked) panel(main); else gate(main);

  const onKey = (e) => { if (e.key === 'Escape') go('home'); };
  document.addEventListener('keydown', onKey);
  return () => document.removeEventListener('keydown', onKey);
}

function gate(main) {
  const a = randInt(6, 9);
  const b = randInt(6, 9);
  const input = h('input', { class: 'field', type: 'text', inputMode: 'numeric', autocomplete: 'off', 'aria-label': t('gateQuestion', { a, b }) });
  const note = h('p', { class: 'note', 'aria-live': 'polite' });
  const form = h('form', {
    class: 'card gate',
    onsubmit: (e) => {
      e.preventDefault();
      if (Number(input.value.trim()) === a * b) {
        unlocked = true;
        main.replaceChildren();
        panel(main);
      } else {
        note.textContent = t('gateWrong');
        input.value = '';
        input.focus();
      }
    },
  },
    h('h2', null, t('gateTitle')),
    h('p', { class: 'gate-q' }, t('gateQuestion', { a, b })),
    h('div', { class: 'row' }, input, h('button', { class: 'btn', type: 'submit' }, t('ok'))),
    note);
  main.append(form);
  input.focus();
}

function panel(main) {
  main.append(h('button',{class:'btn white',onclick:()=>go('adventurePreview')},
    tl({fi:'Seikkailujen esikatselu',en:'Adventure preview'})),report(), settingsCard(), dataCard());
}

// ---------- progress report ----------
function report() {
  const card = h('section', { class: 'card' }, h('h2', null, t('progress')));
  const date = new Intl.DateTimeFormat(getLang(), { dateStyle: 'medium' });
  const { afterFlight, other } = storage.getPractice();
  const firstTry = ({ unaided, total }, label) => stat(
    total ? `${unaided} / ${total} (${Math.round(100 * unaided / total)} %)` : '–',
    tl(label));
  card.append(
    h('h3', null, tl({ fi: 'Heti oikein ilman vihjettä', en: 'Correct on the first try without a hint' })),
    h('div', { class: 'stats' },
      firstTry(afterFlight, { fi: 'Ensimmäinen tehtävä tähtilennon jälkeen', en: 'First question after Star flight' }),
      firstTry(other, { fi: 'Muut tehtävät', en: 'Other questions' })),
    h('p', { class: 'note' }, tl({
      fi: 'Luvut kertovat, kuinka moni tehtävä ratkesi heti ilman apua. Pienissä tehtävämäärissä yksikin vastaus voi muuttaa prosenttia paljon.',
      en: 'Each count shows how many questions were solved unaided out of all questions in that group. With only a few answers, one can change the percentage a lot.',
    })));

  for (const mod of modules) {
    const progress = storage.getModuleProgress(mod.id);
    const played = mod.levels.filter((level) => levelStars(mod, level) > 0);
    const stars = mod.levels.reduce((sum, level) => sum + levelStars(mod, level), 0);
    const rounds = Object.values(progress.levels).reduce((sum, l) => sum + (l.plays || 0), 0);

    card.append(
      h('h3', null, mod.icon, ' ', tl(mod.title)),
      h('div', { class: 'stats' },
        stat(`${stars} / ${mod.levels.length * 3}`, t('totalStars')),
        stat(`${played.length} / ${mod.levels.length}`, t('levelsDone')),
        stat(String(rounds), t('rounds'))),
      h('p', { class: 'note' }, t('unaidedNote')),
      h('div', { class: 'table-wrap' }, h('table', { class: 'table' },
        h('thead', null, h('tr', null,
          h('th', null, t('level')), h('th', null, t('best')), h('th', null, t('plays')),
          h('th', null, t('unaided')), h('th', null, t('lastPlayed')))),
        h('tbody', null, mod.levels.map((level, i) => {
          const p = progress.levels[level.id];
          return h('tr', { class: p ? '' : 'dim' },
            h('td', null, h('strong', null, `${i + 1}. ${tl(level.title)}`), h('span', { class: 'ex' }, level.example)),
            h('td', null, p ? starRow(p.stars) : '–'),
            h('td', null, p ? String(p.plays) : '–'),
            h('td', null, p ? `${Math.round((p.bestUnaided || 0) * 100)} %` : '–'),
            h('td', null, p ? date.format(new Date(p.lastPlayed)) : t('notPlayed')));
        })))));

    const tricky = trickyKeys(mod.id);
    card.append(h('h3', null, t('trickyFacts')), h('p', { class: 'note' }, t('trickyNote')));
    card.append(tricky.length
      ? h('div', { class: 'facts' }, tricky.slice(0, 30).map((key) => {
        const f = progress.facts[key];
        return h('span', { class: 'fact' }, mod.formatFact ? mod.formatFact(key) : key,
          h('small', null, ` ✗${f.w} ✓${f.r}`));
      }))
      : h('p', { class: 'note' }, t('trickyNone')));
  }
  return card;
}

const stat = (value, label) => h('div', { class: 'stat' }, h('strong', null, value), h('span', null, label));

// ---------- settings ----------
function settingsCard() {
  const s = storage.getSettings();
  const row = (label, control, note) => h('label', { class: 'setting' },
    h('span', { class: 'setting-label' }, label, note && h('small', null, note)), control);
  const select = (value, options, onchange) => h('select', {
    class: 'field', onchange: (e) => onchange(e.target.value),
  }, options.map(([v, text]) => h('option', { value: String(v), selected: String(v) === String(value) }, text)));
  const toggle = (value, onchange) => h('input', {
    type: 'checkbox', class: 'switch', checked: !!value, onchange: (e) => onchange(e.target.checked),
  });

  return h('section', { class: 'card' },
    h('h2', null, t('settings')),
    row(t('childName'), h('input', {
      class: 'field', type: 'text', maxLength: 20, value: s.childName, autocomplete: 'off',
      onchange: (e) => storage.setSetting('childName', e.target.value.trim()),
    })),
    row(t('language'), select(s.lang, LANGS.map((l) => [l.id, l.name]), (v) => {
      storage.setSetting('lang', v);
      setLang(v);
      refresh();
    })),
    row(t('sounds'), toggle(s.sound, (on) => { storage.setSetting('sound', on); setSoundEnabled(on); })),
    row(tl({ fi: 'Seikkailumusiikki', en: 'Journey music' }),
      toggle(s.music, on => storage.setSetting('music', on)),
      tl({ fi: 'Musiikki soi vain tehtäväkierroksilla.', en: 'Music plays only during lessons.' })),
    row(t('celebrations'), toggle(s.celebrations, on => storage.setSetting('celebrations', on)), t('celebrationNote')),
    row(tl({ fi: 'Tähtilento', en: 'Star flight' }),
      select(s.flightFrequency, [
        ['always', tl({ fi: 'Joka tasolla', en: 'Every level' })],
        ['alternate', tl({ fi: 'Joka toisella tasolla', en: 'Every other level' })],
        ['off', tl({ fi: 'Pois', en: 'Off' })],
      ], v => storage.setSetting('flightFrequency', v)),
      tl({ fi: 'Lento alkaa tason puolivälissä, jos hahmon liike on käytössä. Kartalta voi aina lähteä harjoituslennolle.',
        en: 'The flight starts halfway through animated levels. Practice flights are always available on the map.' })),
    h('button', { class: 'btn white', onclick: () => go('tricks', { preview: true }) }, '🎬 ', t('previewTricks')),
    canSpeak() && row(t('speech'), h('span', { class: 'row' },
      h('button', {
        class: 'btn white small', type: 'button',
        onclick: () => speak(getLang() === 'fi' ? 'Paljonko on 6 plus 2?' : 'What is 6 plus 2?', speechLang()),
      }, '🔊 ', t('speechTest')),
      toggle(s.speech, (on) => storage.setSetting('speech', on))), t('speechNote')),
    row(tl({fi:'Puuttuvat luvut', en:'Missing numbers'}),
      toggle(s.missingNumbers, on => { storage.setSetting('missingNumbers', on); const reportCard=document.querySelector('.parent .card'); reportCard?.replaceWith(report()); }),
      tl({fi:'Kun valinta on pois päältä, kysymysmerkki on aina lopussa. Ota käyttöön laskut kuten 4 + ? = 10.',
        en:'Leave off for a question mark at the end. Enable for problems such as 4 + ? = 10.'})),
    row(t('answerMode'), select(s.answerMode,
      [['auto', t('modeAuto')], ['choice', t('modeChoice')], ['pad', t('modePad')]],
      (v) => storage.setSetting('answerMode', v))),
    row(t('roundLength'), select(s.roundLength, [[5, '5'], [8, '8'], [10, '10']],
      (v) => storage.setSetting('roundLength', Number(v)))),
    DEVELOPMENT_OPEN_LEVELS ? h('p',{class:'note'},t('openLevels')) :
    row(t('unlockAll'), toggle(s.unlockAll, (on) => storage.setSetting('unlockAll', on))),
    // Lets a parent see the planes without collecting for a week.
    row(t('testGems'), h('button', {
      class: 'btn white small', type: 'button',
      onclick: (e) => { storage.addGems(100); e.target.textContent = '💎 ' + storage.getWallet().gems; },
    }, '💎 ', storage.getWallet().gems, ' + 100')));
}

// ---------- backup ----------
function dataCard() {
  const area = h('textarea', { class: 'field area', rows: 6, placeholder: t('importHint'), spellcheck: false });
  const note = h('p', { class: 'note', 'aria-live': 'polite' });
  let resetArmed = false;

  const resetBtn = h('button', {
    class: 'btn danger small', type: 'button',
    onclick: () => {
      if (!resetArmed) {
        resetArmed = true;
        resetBtn.textContent = t('resetConfirm');
        return;
      }
      storage.resetProgress();
      refresh();
    },
  }, t('reset'));

  return h('section', { class: 'card' },
    h('h2', null, t('data')),
    h('p', { class: 'note' }, storage.isPersistent() ? t('dataNote') : t('notSaved')),
    area,
    h('div', { class: 'row wrap' },
      h('button', {
        class: 'btn white small', type: 'button',
        onclick: () => { area.value = storage.exportData(); area.select(); note.textContent = ''; },
      }, t('exportBtn')),
      h('button', {
        class: 'btn white small', type: 'button',
        onclick: async () => {
          if (!area.value) area.value = storage.exportData();
          try {
            await navigator.clipboard.writeText(area.value);
            note.textContent = t('copied');
          } catch {
            area.select(); // clipboard blocked: leave it selected for a manual copy
          }
        },
      }, t('copy')),
      h('button', {
        class: 'btn white small', type: 'button',
        onclick: () => {
          const blob = new Blob([storage.exportData()], { type: 'application/json' });
          const link = h('a', { href: URL.createObjectURL(blob), download: 'star-trail-progress.json' });
          link.click();
          setTimeout(() => URL.revokeObjectURL(link.href), 1000);
        },
      }, t('download')),
      h('button', {
        class: 'btn white small', type: 'button',
        onclick: () => {
          try {
            storage.importData(area.value);
            const s = storage.getSettings();
            setLang(s.lang);
            setSoundEnabled(s.sound);
            refresh();
          } catch {
            note.textContent = t('importBad');
          }
        },
      }, t('importBtn'))),
    note,
    h('hr'),
    resetBtn);
}
