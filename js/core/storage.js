// Everything the game remembers lives in one JSON object in localStorage.
// Nothing is sent anywhere. If localStorage is unavailable (private mode,
// sandboxed frames) the game still works, it just forgets on reload.

import { LEVELS_PER_BONUS, GEMS_PER_ANSWER, GEMS_PER_STAR, difficultyFor } from './config.js';

const KEY = 'starTrail.v1';

const freshState = () => ({
  version: 1,
  settings: {
    lang: 'fi',          // 'fi' | 'en' (see js/core/i18n.js)
    gameDifficulty: 'normal',
    journey: 0,       // rotate the cast even across reloads
    celebrations: true, // animate travel between stops
    sound: true,         // sound effects
    music: false,        // optional journey music during lessons
    flightFrequency: 'always', // midpoint flight in animated lessons: 'always' | 'alternate' | 'off'
    speech: false,       // "listen" button that reads the question with the device voice
    childName: '',
    missingNumbers: false, // opt into unknown operands when the learner is ready
    unlockAll: false,    // parent testing aid
    answerMode: 'auto',  // 'auto' (level decides) | 'choice' | 'pad'
    roundLength: 8,
  },
  // progress[moduleId] = {
  //   levels: { [levelId]: { stars, plays, bestUnaided, lastPlayed, hero? } },
  //   facts:  { [factKey]: { r, w, s, t } }  r = answered unaided (first try, no picture),
  //                                          w = needed tries or the picture,
  //                                          s = current unaided streak, t = last seen
  // }
  campaign: { clears:0, pending:null },
  // Keep only aggregate counts for the parent's Star flight comparison.
  practice: { afterFlight: { unaided: 0, total: 0 }, other: { unaided: 0, total: 0 } },
  // Gems come from maths answers and from the mini-games. The total only ever
  // grows and opens new planes. `plane` is the one chosen in the hangar.
  wallet: { gems:0, plane:'sun' },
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
  settings.music = settings.music === true;
  if (!['always', 'alternate', 'off'].includes(settings.flightFrequency)) {
    settings.flightFrequency = base.settings.flightFrequency;
  }
  const practice = base.practice;
  for (const key of Object.keys(practice)) {
    const { unaided, total } = saved.practice?.[key] || {};
    if (Number.isSafeInteger(unaided) && Number.isSafeInteger(total) && unaided >= 0 && unaided <= total) {
      practice[key] = { unaided, total };
    }
  }
  const {clears,pending}=saved.campaign || {};
  const campaign=base.campaign;
  if(Number.isSafeInteger(clears) && clears>=0) campaign.clears=clears;
  if(pending && Number.isSafeInteger(pending.number) && pending.number>0 &&
      pending.number<=Math.floor(campaign.clears/LEVELS_PER_BONUS) &&
      typeof pending.levelId==='string' && typeof pending.category==='string') {
    campaign.pending={number:pending.number,category:pending.category,levelId:pending.levelId};
  }
  const wallet=base.wallet;
  if(Number.isSafeInteger(saved.wallet?.gems) && saved.wallet.gems>=0) wallet.gems=saved.wallet.gems;
  if(typeof saved.wallet?.plane==='string') wallet.plane=saved.wallet.plane;
  if (!Number.isSafeInteger(settings.journey) || settings.journey < 0) settings.journey = 0;
  if (![5,8,10].includes(settings.roundLength)) settings.roundLength = 8;
  return {
    version: 1,
    settings, campaign, wallet, practice,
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

/**
 * Save the outcome of one finished round. Returns what was new about it.
 * `gems` is what a mini-game collected. Maths pays for thinking: every answer
 * that was right first time without the picture, and every star.
 */
export function recordRound(moduleId, levelId, { stars, unaided, total }, {category,bonusNumber,gems=0,flightGems=0,hero}={}) {
  const levels = moduleProgress(moduleId).levels;
  const before = levels[levelId];
  const ratio = total ? unaided / total : 0; // share answered first time without the picture
  const arcade = moduleId==='arcade';
  const found = arcade && Number.isSafeInteger(gems) && gems>0 ? gems : 0;
  levels[levelId] = {
    stars: Math.max(stars, before?.stars || 0),
    plays: (before?.plays || 0) + 1,
    bestUnaided: Math.max(ratio, before?.bestUnaided || 0),
    lastPlayed: Date.now(),
  };
  if(arcade) levels[levelId].best=Math.max(found, before?.best || 0);
  const guide = hero ?? before?.hero;
  if (!arcade && typeof guide === 'string') levels[levelId].hero = guide;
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
  // A bonus game that was earned with three levels pays double.
  const doubled = arcade && !!bonusNumber && campaign.pending?.number===bonusNumber;
  if(doubled) campaign.pending=null;
  const rings=Number.isInteger(flightGems) && flightGems>0 && flightGems<=7 ? flightGems : 0;
  const earned = arcade ? (found + unaided*GEMS_PER_ANSWER)*(doubled ? 2 : 1)
    : unaided*GEMS_PER_ANSWER + stars*GEMS_PER_STAR + rings;
  const had = state.wallet.gems;
  state.wallet.gems += earned;
  save();
  return { bonus, firstCompletion: !before, improved: !!before && stars > before.stars,
    gems:earned, had, doubled, record: arcade && !!before && found > (before.best || 0) };
}

export const getWallet = () => state.wallet;

export const getPractice = () => state.practice;

/** Call once per solved lesson question, including ones that took several tries. */
export function recordPractice(afterFlight, unaided) {
  const counts = afterFlight ? state.practice.afterFlight : state.practice.other;
  if (counts.total >= Number.MAX_SAFE_INTEGER) return;
  counts.total++;
  if (unaided) counts.unaided++;
  save();
}

/** Extra gems outside a saved round (review practice, the parent's test button). */
export function addGems(count) {
  const had = state.wallet.gems;
  if(Number.isSafeInteger(count) && count>0) state.wallet.gems += count;
  save();
  return { gems:state.wallet.gems-had, had };
}

export function choosePlane(id) {
  state.wallet.plane = id;
  save();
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
  state = { ...freshState(), settings: state.settings };
  save();
}
