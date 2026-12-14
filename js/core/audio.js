// Sound effects are synthesised with Web Audio, so there are no audio files.
// Browsers only allow sound after a tap or key press; every sound here is
// triggered from one, and failures are silent.

let ctx = null;
let enabled = true;

export function setSoundEnabled(on) {
  enabled = !!on;
}

function audio() {
  if (!enabled) return null;
  try {
    if (!ctx) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
    }
    // iPad Safari also reports 'interrupted' after a call or an app switch.
    if (ctx.state !== 'running') ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq, delay, duration, type = 'triangle', volume = 0.14) {
  const ac = audio();
  if (!ac) return;
  const start = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(ac.destination);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

// A note that slides from one pitch to another, for whooshes and pops.
function sweep(from, to, delay, duration, type = 'sine', volume = 0.1) {
  const ac = audio();
  if (!ac) return;
  const start = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, start + duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(ac.destination);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

// Gems picked up in a row climb this scale, so a clean line sings.
const climb = [0, 2, 4, 7, 9, 12, 14, 16];

export const sfx = {
  gem: (i = 0) => tone(784 * 2 ** (climb[Math.min(i, climb.length - 1)] / 12), 0, 0.14, 'sine', 0.1),
  jewel: () => [1046.5, 1318.5, 1568, 2093].forEach((f, i) => tone(f, i * 0.06, 0.24, 'triangle', 0.1)),
  power: () => { sweep(330, 990, 0, 0.3, 'triangle', 0.1); tone(1318.5, 0.26, 0.26, 'sine', 0.1); },
  pop: () => sweep(900, 240, 0, 0.2, 'sine', 0.13),
  bump: () => sweep(190, 70, 0, 0.3, 'triangle', 0.16),
  count: () => tone(440, 0, 0.13, 'triangle', 0.09),
  takeoff: () => { tone(880, 0, 0.3, 'triangle', 0.1); sweep(220, 520, 0, 0.45, 'sine', 0.06); },
  land: () => [392, 523.25, 659.25].forEach((f, i) => tone(f, i * 0.12, 0.3, 'sine', 0.1)),
  // The rocket: a laser, stone breaking, a bolt bouncing off metal, slime and a saucer.
  laser: () => sweep(1500, 420, 0, 0.1, 'square', 0.035),
  boom: () => { sweep(240, 55, 0, 0.26, 'triangle', 0.16); sweep(900, 120, 0, 0.12, 'sawtooth', 0.03); },
  crack: () => sweep(520, 210, 0, 0.09, 'triangle', 0.12),
  ping: () => { tone(1976, 0, 0.07, 'sine', 0.07); tone(2637, 0.05, 0.09, 'sine', 0.05); },
  goo: () => sweep(560, 190, 0, 0.16, 'sine', 0.07),
  splat: () => sweep(320, 760, 0, 0.08, 'sine', 0.08),
  zap: (away = false) => away ? [0, 0.09, 0.18].forEach((d, i) => sweep(500 + i * 260, 1300 + i * 320, d, 0.12, 'triangle', 0.09))
    : sweep(900, 300, 0, 0.14, 'triangle', 0.1),
  flip: () => sweep(420, 640, 0, 0.07, 'triangle', 0.06),
  peek: () => sweep(520, 1040, 0, 0.35, 'sine', 0.08),

  boing: () => effects.boing(),
  tap: () => tone(620, 0, 0.07, 'triangle', 0.07),
  correct: () => [523.25, 659.25, 783.99].forEach((f, i) => tone(f, i * 0.09, 0.24)),
  // Deliberately soft and short: a wrong answer should not feel like a buzzer.
  wrong: () => { tone(247, 0, 0.16, 'sine', 0.1); tone(220, 0.11, 0.2, 'sine', 0.09); },
  star: (i = 0) => tone(784 * Math.pow(1.19, i), 0, 0.3),
  sticker: () => [659.25, 880, 1174.66].forEach((f, i) => tone(f, i * 0.1, 0.3, 'sine', 0.12)),
  win: () => [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.12, 0.32)),
};

export const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

// Devices often ship several voices per language. The "enhanced" or "premium"
// ones sound far more natural than the compact default, so prefer those.
function bestVoice(langTag) {
  const prefix = langTag.slice(0, 2).toLowerCase();
  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith(prefix));
  const score = (v) => (/premium/i.test(v.name) ? 3 : /enhanced|natural|neural/i.test(v.name) ? 2 : 0)
    + (v.lang.replace('_', '-').toLowerCase() === langTag.toLowerCase() ? 1 : 0);
  return voices.sort((x, y) => score(y) - score(x))[0] || null;
}

/** Read a sentence aloud with the device's own voice (the optional "listen" button). */
export function speak(text, langTag) {
  if (!canSpeak()) return;
  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = langTag;
    const voice = bestVoice(langTag);
    if (voice) u.voice = voice;
    u.rate = 0.9;
    synth.speak(u);
  } catch { /* speaking is a nice-to-have */ }
}

export function stopSpeaking() {
  try { if (canSpeak()) window.speechSynthesis.cancel(); } catch { /* ignore */ }
}
// Short filtered noise envelopes add air and impact without loading audio files.
let wind;
function rush(startHz,endHz,length,level) {
  const ac=audio();
  if(!ac) return;
  if(!wind) {
    wind=ac.createBuffer(1,Math.ceil(ac.sampleRate*1.6),ac.sampleRate);
    const samples=wind.getChannelData(0);
    for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
  }
  const src=ac.createBufferSource(), filter=ac.createBiquadFilter(), gain=ac.createGain();
  const t=ac.currentTime;
  src.buffer=wind;
  filter.type='bandpass';
  filter.Q.value=1.1;
  filter.frequency.setValueAtTime(startHz,t);
  filter.frequency.exponentialRampToValueAtTime(endHz,t+length);
  gain.gain.setValueAtTime(.0001,t);
  gain.gain.exponentialRampToValueAtTime(level,t+.045);
  gain.gain.exponentialRampToValueAtTime(.0001,t+length);
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(t); src.stop(t+length);
}
const effects={
  thrusters() { rush(160,2200,1.35,.27); sweep(83,380,0,.98,'triangle',.13); sweep(300,1200,.08,.71,'sine',.055); },
  charge() { sweep(164,880,0,.66,'triangle',.09); sweep(330,1320,.06,.55,'sine',.045); },
  hum() { sweep(1160,210,0,.92,'triangle',.085); rush(1900,480,.74,.1); },
  pulse() { sweep(1400,260,0,.23,'triangle',.095); sweep(390,94,.08,.2); },
  break() { rush(1450,180,.46,.24); sweep(220,58,0,.36); [1320,987,1568].forEach((f,i)=>tone(f,.06*i,.31,'sine',.05)); },
  flutter() { rush(470,1570,.5,.18); sweep(178,58,0,.35,'sine',.07); },
  spray() { rush(3600,340,.69,.15); [310,430,550].forEach((f,i)=>sweep(f,f*2,i*.075,.13)); },
  chime() { [587,880,1175,1319,1760].forEach((f,i)=>tone(f,i*.095,.56,'sine',.07)); },
  click() { tone(311,0,.16); tone(622,.05,.22,'sine'); },
  land() { sweep(184,87,0,.18,'triangle',.07); tone(1175,.03,.35,'sine',.06); },
};
Object.assign(effects,{
  windup(){sweep(230,420,0,.2,'sine',.032);},
  stride(){rush(700,210,.17,.047);},
  rustle(){rush(780,1510,.19,.037);},
  thud(){sweep(135,41,0,.21,'triangle',.13);rush(630,130,.18,.1);},
  crackle(){[0,.024,.062,.105].forEach((d,i)=>sweep(1600-i*110,130,d,.054,'triangle',.057));},
  splash(){rush(1350,3200,.29,.12);rush(2850,525,.48,.12);sweep(270,780,.09,.16,'sine',.05);},
  creak(){[0,.065,.132].forEach((d,i)=>sweep(254+i*89,185+i*68,d,.11,'sawtooth',.021));},
  boing(){sweep(410,150,0,.096,'sine',.1);sweep(150,640,.077,.24,'triangle',.075);},
  whoosh(){rush(380,2070,.31,.095);},
  sparkleUp(){[523,784,1046].forEach((hz,i)=>tone(hz,.05*i,.21,'sine',.047));}
});
const melody=[0,2,4,7,9,12,14,16,19,21];
melody.forEach((n,i)=>effects['note'+i]=()=>tone(440*2**(n/12),0,.41,'sine',.08));

// Seek silently in the inspector. Real playback consumes each cue once,
// even when several frames are dropped or the tab has just been restored.
export function crossingSound(clip) {
  let index=0;
  return progress=>{
    while(index<clip.cues.length && clip.cues[index][0]<=progress) {
      const [beat,name]=clip.cues[index++];
      if(progress-beat<.065) effects[name]?.();
    }
  };
}

const music={
  fox:[0,7,9,4,7,2,4,0],robot:[0,7,12,14,7,12,4,9],
  princess:[0,4,7,12,11,7,9,4],penguin:[0,5,9,12,7,2,5,9],unicorn:[0,9,7,14,12,7,4,2],
};
// One quiet, optional world motif. Each note has an envelope and every
// running voice is released when leaving a lesson or hiding the game.
export function journeyMusic(id) {
  const pattern=music[id],ac=audio();
  if(!ac || !pattern) return ()=>{};
  const bus=ac.createGain();
  bus.gain.value=.032;
  bus.connect(ac.destination);
  let index=0,handle;
  function play() {
    if(!enabled || document.hidden) return;
    const start=ac.currentTime;
    const osc=ac.createOscillator(),gain=ac.createGain();
    osc.type=id==='robot'?'triangle':'sine';
    osc.frequency.value=196*2**(pattern[index]/12);
    gain.gain.setValueAtTime(.0001,start);
    gain.gain.exponentialRampToValueAtTime(.86,start+.085);
    gain.gain.exponentialRampToValueAtTime(.0001,start+1.6);
    osc.connect(gain).connect(bus);
    osc.start(start); osc.stop(start+1.65);
    index=(index+1)%pattern.length;
  }
  function quiet() { bus.gain.setTargetAtTime(document.hidden?.0001:.032,ac.currentTime,.017); }
  document.addEventListener('visibilitychange',quiet);
  play();
  handle=setInterval(play,id==='robot'?710:895);
  return ()=>{
    clearInterval(handle);
    bus.disconnect();
    document.removeEventListener('visibilitychange',quiet);
  };
}

// The level ending. Each call is one short sound of the show, scheduled by
// the celebration's own cue list. Names match adventure/celebration.js.
export const show={
  rise:i=>{ tone(523.25*2**(melody[i%melody.length]/12),0,.34,'sine',.075); tone(1046.5*2**(melody[i%melody.length]/12),.02,.2,'sine',.03); },
  open() {
    effects.break();
    sweep(180,1500,0,.5,'sine',.06);
    [523.25,659.25,783.99,1046.5,1318.5].forEach((f,i)=>tone(f,.06*i,1,'triangle',.085));
  },
  fanfare() {
    [[523.25,0],[523.25,.14],[523.25,.28],[659.25,.42],[783.99,.62],[1046.5,.84]]
      .forEach(([f,d])=>tone(f,d,d>.8?.9:.2,'triangle',.09));
    [329.63,392,523.25].forEach(f=>tone(f,.84,.9,'sine',.05));
  },
  star:i=>{ tone(784*1.19**i,0,.5,'sine',.11); [1568,2093,2637].forEach((f,k)=>tone(f*1.06**i,.05*k,.3,'sine',.04)); },
  launch() { rush(420,2300,.5,.05); sweep(260,880,0,.48,'sine',.028); },
  burst:i=>{
    sweep(170-(i%5)*14,42,0,.36,'triangle',.12);
    rush(2600,280,.55,.1);
    [.16,.22,.27,.33,.4].forEach((d,k)=>sweep(1900-k*130,500,d,.045,'triangle',.028));
  },
  shimmer() { [784,988,1175,1568,1976,2349].forEach((f,i)=>tone(f,.07*i,.6,'sine',.045)); },
  whoosh() { effects.whoosh(); effects.flutter(); },
  thrusters() { effects.thrusters(); },
  hum() { effects.hum(); },
  splash() { effects.splash(); },
  chime() { effects.chime(); },
};
