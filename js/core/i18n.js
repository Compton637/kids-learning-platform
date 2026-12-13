// Languages. Finnish is the default; English can be chosen in the parent
// corner. The child sees very little text: numbers, icons and a few short
// words. Most of these strings are for the parent. To add a language: add a block to STRINGS,
// add it to LANGS, and add its text to the `{ en, fi }` objects in themes and modules.

export const LANGS = [
  { id: 'en', name: 'English', speech: 'en-US' },
  { id: 'fi', name: 'Suomi', speech: 'fi-FI' },
];

const STRINGS = {
  en: {
    appName: 'Star Trail',
    hello: 'Hi, {name}!',
    play: 'Play',
    stickers: 'Stickers',
    parents: 'For parents',
    theme: 'Theme',
    sound: 'Sound',
    back: 'Back',
    home: 'Home',
    close: 'Close',
    hint: 'Show me',
    listen: 'Listen',
    next: 'Next',
    again: 'Again',
    map: 'Map',
    levelDone: 'Level complete!',
    newSticker: 'New sticker!',
    allDone: 'You finished every level!',
    tricky: 'Tricky ones',
    praise: ['Great!', 'Wow!', 'Super!', 'Yes!', 'Awesome!', 'Brilliant!', 'You did it!'],
    retry: ['Try again!', 'Almost!', 'Have another go!'],
    locked: 'Locked',
    level: 'Level',
    // Parent corner
    gateTitle: 'Grown-ups only',
    gateQuestion: 'What is {a} × {b}?',
    gateWrong: 'Not quite. Try again.',
    ok: 'OK',
    progress: 'Progress',
    totalStars: 'Stars',
    levelsDone: 'Levels completed',
    rounds: 'Rounds played',
    best: 'Best',
    plays: 'Rounds',
    unaided: 'Without help',
    unaidedNote: 'Stars count answers that were right the first time without opening the picture. "Without help" is the best share of such answers in one round.',
    lastPlayed: 'Last played',
    notPlayed: 'Not played yet',
    trickyFacts: 'Tricky facts',
    trickyNote: 'Facts that needed more than one try or the picture. They come back in the "Tricky ones" round on the map.',
    trickyNone: 'No tricky facts right now.',
    settings: 'Settings',
    childName: "Child's name (optional, stays on this device)",
    language: 'Language',
    sounds: 'Sound effects',
    speech: 'Read questions aloud',
    speechNote: "Adds a listen button. It uses this device's own voice, which can sound robotic. On an iPad, a more natural voice can usually be downloaded in the accessibility settings for spoken content.",
    speechTest: 'Try the voice',
    on: 'On',
    off: 'Off',
    answerMode: 'How to answer',
    modeAuto: 'Automatic (each level decides)',
    modeChoice: 'Always pick from choices',
    modePad: 'Always type the number',
    roundLength: 'Questions per round',
    unlockAll: 'Unlock all levels (for testing)',
    data: 'Saved progress',
    dataNote: 'Progress is saved only in this browser on this device. Export it to make a backup or to move it to another device.',
    notSaved: 'This browser is not letting the game save, so progress will be lost when the page closes.',
    exportBtn: 'Export',
    importBtn: 'Import',
    copy: 'Copy',
    copied: 'Copied!',
    download: 'Download file',
    importHint: 'Paste exported data here, then press Import.',
    importOk: 'Imported.',
    importBad: 'That does not look like exported data.',
    reset: 'Reset all progress',
    resetConfirm: 'Really reset? Press again to confirm.',
    resetDone: 'Progress reset.',
  },
  fi: {
    appName: 'Tähtipolku',
    hello: 'Hei, {name}!',
    play: 'Pelaa',
    stickers: 'Tarrat',
    parents: 'Vanhemmille',
    theme: 'Teema',
    sound: 'Äänet',
    back: 'Takaisin',
    home: 'Alkuun',
    close: 'Sulje',
    hint: 'Vihje',
    listen: 'Kuuntele',
    next: 'Seuraava',
    again: 'Uudestaan',
    map: 'Kartta',
    levelDone: 'Taso läpäisty!',
    newSticker: 'Uusi tarra!',
    allDone: 'Kaikki tasot läpäisty!',
    tricky: 'Hankalat laskut',
    praise: ['Hienoa!', 'Vau!', 'Mahtavaa!', 'Jes!', 'Upeaa!', 'Loistavaa!', 'Hyvä!', 'Sinä osasit!'],
    retry: ['Kokeile uudestaan!', 'Melkein!', 'Yritä vielä!'],
    locked: 'Lukittu',
    level: 'Taso',
    gateTitle: 'Vain aikuisille',
    gateQuestion: 'Paljonko on {a} × {b}?',
    gateWrong: 'Ei aivan. Yritä uudelleen.',
    ok: 'OK',
    progress: 'Edistyminen',
    totalStars: 'Tähdet',
    levelsDone: 'Läpäistyt tasot',
    rounds: 'Pelatut kierrokset',
    best: 'Paras',
    plays: 'Kierrokset',
    unaided: 'Ilman apua',
    unaidedNote: 'Tähtiin lasketaan vastaukset, jotka menivät heti oikein ilman kuvan avaamista. "Ilman apua" on tällaisten vastausten paras osuus yhdellä kierroksella.',
    lastPlayed: 'Viimeksi pelattu',
    notPlayed: 'Ei vielä pelattu',
    trickyFacts: 'Hankalat laskut',
    trickyNote: 'Laskut, joihin tarvittiin useampi yritys tai kuva. Ne tulevat uudelleen kartan "Hankalat laskut" -kierroksella.',
    trickyNone: 'Ei hankalia laskuja juuri nyt.',
    settings: 'Asetukset',
    childName: 'Lapsen nimi (valinnainen, pysyy tällä laitteella)',
    language: 'Kieli',
    sounds: 'Ääniefektit',
    speech: 'Lue tehtävät ääneen',
    speechNote: 'Lisää kuuntelupainikkeen. Se käyttää laitteen omaa ääntä, joka voi kuulostaa konemaiselta. iPadiin voi yleensä ladata luonnollisemman äänen Käyttöapu-asetusten puhutun sisällön äänistä.',
    speechTest: 'Kokeile ääntä',
    on: 'Päällä',
    off: 'Pois',
    answerMode: 'Vastaustapa',
    modeAuto: 'Automaattinen (taso päättää)',
    modeChoice: 'Aina vaihtoehdot',
    modePad: 'Aina numeronäppäimet',
    roundLength: 'Tehtäviä kierroksessa',
    unlockAll: 'Avaa kaikki tasot (testaamista varten)',
    data: 'Tallennettu edistyminen',
    dataNote: 'Edistyminen tallentuu vain tämän laitteen selaimeen. Vie tiedot, jos haluat varmuuskopion tai siirtää ne toiselle laitteelle.',
    notSaved: 'Selain ei anna pelin tallentaa, joten edistyminen katoaa, kun sivu suljetaan.',
    exportBtn: 'Vie',
    importBtn: 'Tuo',
    copy: 'Kopioi',
    copied: 'Kopioitu!',
    download: 'Lataa tiedosto',
    importHint: 'Liitä viedyt tiedot tähän ja paina Tuo.',
    importOk: 'Tuotu.',
    importBad: 'Tämä ei näytä viedyiltä tiedoilta.',
    reset: 'Nollaa koko edistyminen',
    resetConfirm: 'Nollataanko varmasti? Vahvista painamalla uudelleen.',
    resetDone: 'Edistyminen nollattu.',
  },
};

let lang = 'fi';

export function setLang(id) {
  lang = STRINGS[id] ? id : 'fi';
  if (typeof document !== 'undefined') document.documentElement.lang = lang;
}

export const getLang = () => lang;
export const speechLang = () => LANGS.find((l) => l.id === lang)?.speech || 'en-US';

/** Look up a UI string. `t('hello', { name: 'Aino' })`. Arrays come back as arrays. */
export function t(key, vars) {
  let value = STRINGS[lang][key] ?? STRINGS.en[key] ?? key;
  if (typeof value === 'string' && vars) {
    for (const [name, v] of Object.entries(vars)) value = value.replaceAll(`{${name}}`, v);
  }
  return value;
}

/** Pick the current language out of a `{ en, fi }` object (modules and themes use these). */
export function tl(obj) {
  if (obj == null || typeof obj !== 'object') return obj ?? '';
  return obj[lang] ?? obj.en ?? '';
}
