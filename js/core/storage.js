// Everything the game remembers lives in one JSON object in localStorage.
// Nothing is sent anywhere. If localStorage is unavailable (private mode,
// sandboxed frames) the game still works, it just forgets on reload.

const KEY = 'starTrail.v1';

const freshState = () => ({
  version: 1,
  settings: {
    lang: 'fi',          // 'fi' | 'en' (see js/core/i18n.js)
    theme: 'unicorn',
    celebrations: true, // show the active character after correct answers and rounds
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
  progress: {},
  rewards: [],
});

let state = freshState();
let persistent = true;

function merge(saved) {
  const base = freshState();
  if (!saved || typeof saved !== 'object') return base;
  const settings = { ...base.settings, ...(saved.settings || {}) };
  // Migrate old device settings and imported backups without touching scores.
  if (settings.theme === 'ocean') settings.theme = 'princess';
  if (settings.theme === 'space') settings.theme = 'robot';
  if (!['unicorn','princess','robot'].includes(settings.theme)) settings.theme = 'unicorn';
  return {
    version: 1,
    settings,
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
export function recordRound(moduleId, levelId, { stars, unaided, total }) {
  const levels = moduleProgress(moduleId).levels;
  const before = levels[levelId];
  const ratio = total ? unaided / total : 0; // share answered first time without the picture
  levels[levelId] = {
    stars: Math.max(stars, before?.stars || 0),
    plays: (before?.plays || 0) + 1,
    bestUnaided: Math.max(ratio, before?.bestUnaided || 0),
    lastPlayed: Date.now(),
  };
  save();
  return { firstCompletion: !before, improved: !!before && stars > before.stars };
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

export function resetProgress() {
  state.rewards = [];
  state.progress = {};
  save();
}
