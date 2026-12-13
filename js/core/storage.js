// Everything the game remembers lives in one JSON object in localStorage.
// Nothing is sent anywhere. If localStorage is unavailable (private mode,
// sandboxed frames) the game still works, it just forgets on reload.

import { LEVELS_PER_BONUS, difficultyFor } from './config.js';

const KEY = 'starTrail.v1';

const freshState = () => ({
  version: 1,
  settings: {
    lang: 'fi',          // 'fi' | 'en' (see js/core/i18n.js)
    gameDifficulty: 'normal',
    journey: 0,       // rotate the cast even across reloads
    celebrations: true, // animate travel between stops
    sound: true,         // sound effects
    speech: false,       // "listen" button that reads the question with the device voice
    childName: '',
    unlockAll: false,    // parent testing aid
    answerMode: 'auto',  // 'auto' (level decides) | 'choice' | 'pad'
    roundLength: 8,
  },
  // progress[moduleId] = {
  //   levels: { [levelId]: { stars, plays, bestUnaided, lastPlayed } },
  //   facts:  { [factKey]: { r, w, s, t } }  r = answered unaided (first try, no picture),
  //                                          w = needed tries or the picture,
  //                                          s = current unaided streak, t = last seen
  // }
  campaign: { clears:0, pending:null },
  progress: {},
  rewards: [],
});

let state = freshState();
let persistent = true;

function merge(saved) {
  const base = freshState();
  if (!saved || typeof saved !== 'object') return base;
  const settings = { ...base.settings, ...(saved.settings || {}) };
  delete settings.theme;
  settings.gameDifficulty=difficultyFor(settings.gameDifficulty).id;
  const {clears,pending}=saved.campaign || {};
  const campaign=base.campaign;
  if(Number.isSafeInteger(clears) && clears>=0) campaign.clears=clears;
  if(pending && Number.isSafeInteger(pending.number) && pending.number>0 &&
      pending.number<=Math.floor(campaign.clears/LEVELS_PER_BONUS) &&
      typeof pending.levelId==='string' && typeof pending.category==='string') {
    campaign.pending={number:pending.number,category:pending.category,levelId:pending.levelId};
  }
  if (!Number.isSafeInteger(settings.journey) || settings.journey < 0) settings.journey = 0;
  if (![5,8,10].includes(settings.roundLength)) settings.roundLength = 8;
  return {
    version: 1,
    settings, campaign,
    rewards: Array.isArray(saved.rewards) ? [...new Set(saved.rewards.filter(id => typeof id === 'string'))] : [],
    progress: saved.progress && typeof saved.progress === 'object' ? saved.progress : {},
  };
}

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    state = merge(raw ? JSON.parse(raw) : null);
  } catch {
    persistent = false;
    state = freshState();
  }
  return state;
}

function save() {
  if (!persistent) return;
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    persistent = false;
  }
}

export const isPersistent = () => persistent;
export const getSettings = () => state.settings;

export function setSetting(key, value) {
  state.settings[key] = value;
  save();
}

function moduleProgress(moduleId) {
  if (!state.progress[moduleId]) state.progress[moduleId] = { levels: {}, facts: {} };
  const p = state.progress[moduleId];
  p.levels ||= {};
  p.facts ||= {};
  return p;
}

export const getModuleProgress = (moduleId) => moduleProgress(moduleId);
export const getLevelProgress = (moduleId, levelId) => moduleProgress(moduleId).levels[levelId] || null;

/** Save the outcome of one finished round. Returns what was new about it. */
export function recordRound(moduleId, levelId, { stars, unaided, total }, {category,bonusNumber}={}) {
  const levels = moduleProgress(moduleId).levels;
  const before = levels[levelId];
  const ratio = total ? unaided / total : 0; // share answered first time without the picture
  levels[levelId] = {
    stars: Math.max(stars, before?.stars || 0),
    plays: (before?.plays || 0) + 1,
    bestUnaided: Math.max(ratio, before?.bestUnaided || 0),
    lastPlayed: Date.now(),
  };
  // Save the level and the bonus in one write. Only completed campaign
  // rounds pass a category. Replays count, review and arcade practice don't.
  const campaign=state.campaign;
  let bonus=null;
  if(category && moduleId==='arithmetic') {
    campaign.clears++;
    if(campaign.clears%LEVELS_PER_BONUS===0) {
      bonus={number:campaign.clears/LEVELS_PER_BONUS,category,levelId};
      campaign.pending=bonus;
    }
  }
  if(moduleId==='arcade' && campaign.pending?.number===bonusNumber) campaign.pending=null;
  save();
  return { bonus, firstCompletion: !before, improved: !!before && stars > before.stars };
}

/** Remember how one question went, so tricky facts can come back later. */
export function recordFact(moduleId, factKey, unaided) {
  const facts = moduleProgress(moduleId).facts;
  const f = facts[factKey] || { r: 0, w: 0, s: 0, t: 0 };
  if (unaided) { f.r += 1; f.s = (f.s || 0) + 1; }
  else { f.w += 1; f.s = 0; }
  f.t = Date.now();
  facts[factKey] = f;
  save();
}

export function exportData() {
  return JSON.stringify({ app: 'star-trail', exportedAt: new Date().toISOString(), ...state }, null, 2);
}

export function importData(text) {
  const data = JSON.parse(text);
  if (!data || data.app !== 'star-trail' || typeof data.progress !== 'object') {
    throw new Error('not star-trail data');
  }
  state = merge(data);
  save();
}

export const getRewards = () => [...state.rewards];

export function saveRewards(ids) {
  state.rewards = ids;
  save();
}

export const getCampaign = () => state.campaign;

export function resetProgress() {
  state.campaign=freshState().campaign;
  state.rewards = [];
  state.progress = {};
  save();
}
