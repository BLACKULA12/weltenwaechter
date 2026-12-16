"use strict";
/* =====================================================================
   WORLD WATCHER – Superkräfte
   str = Kampfstärke pro Stufe, die = Chance zu sterben, wenn man verliert
   ===================================================================== */
const POWERS = {
  fire: { n: 'Feuer', c: '#ff7a2a', adj: 'Flammen', str: 1.5 },
  ice: { n: 'Eis', c: '#8fe9ff', adj: 'Frost', str: 1.4 },
  bolt: { n: 'Blitz', c: '#ffe94a', adj: 'Donner', str: 1.6 },
  flight: { n: 'Fliegen', c: '#dff6ff', adj: 'Himmels', str: 1.0 },
  strength: { n: 'Superstärke', c: '#ff4d6d', adj: 'Eisen', str: 2.4 },
  heal: { n: 'Heilung', c: '#7dffa1', adj: 'Licht', str: 0.8, die: 0.4 },
  teleport: { n: 'Teleportation', c: '#c77dff', adj: 'Phasen', str: 1.2 },
  invis: { n: 'Unsichtbarkeit', c: '#b8c0d0', adj: 'Schatten', str: 1.1 },
  tk: { n: 'Telekinese', c: '#ff9af0', adj: 'Geister', str: 1.6 },
  shield: { n: 'Unverwundbarkeit', c: '#ffd166', adj: 'Diamant', str: 1.2, die: 0.15 },
  water: { n: 'Wasserkontrolle', c: '#3da8ff', adj: 'Wogen', str: 1.4 },
  earth: { n: 'Erdbeben', c: '#a07040', adj: 'Fels', str: 1.7 },
  wind: { n: 'Windkontrolle', c: '#c8f0e0', adj: 'Sturm', str: 1.3 },
  poison: { n: 'Gift', c: '#9be34a', adj: 'Gift', str: 1.6 },
  sound: { n: 'Schallschrei', c: '#f5e6ff', adj: 'Echo', str: 1.4 },
  light: { n: 'Lichtstrahlen', c: '#fff6a0', adj: 'Sonnen', str: 1.5 },
  shadow: { n: 'Schattenwandeln', c: '#5b4b7a', adj: 'Nacht', str: 1.4 },
  time: { n: 'Zeitstopp', c: '#9fd8ff', adj: 'Chrono', str: 2.0, die: 0.3 },
  mind: { n: 'Gedankenkontrolle', c: '#e07aff', adj: 'Geist', str: 1.8 },
  shape: { n: 'Gestaltwandeln', c: '#ffb86b', adj: 'Masken', str: 1.3 },
  plant: { n: 'Pflanzenmacht', c: '#5bd06a', adj: 'Dornen', str: 1.3 },
  magnet: { n: 'Magnetismus', c: '#c0c6d0', adj: 'Stahl', str: 1.7 },
  laser: { n: 'Laseraugen', c: '#ff3b3b', adj: 'Laser', str: 1.8 },
  giant: { n: 'Riesenwuchs', c: '#ffa94d', adj: 'Titanen', str: 2.2 },
  speed: { n: 'Supergeschwindigkeit', c: '#ffe066', adj: 'Blitz', str: 1.5 },
  lava: { n: 'Lava', c: '#ff5a1f', adj: 'Magma', str: 1.9 },
  regen: { n: 'Regeneration', c: '#ff8fa3', adj: 'Phönix', str: 1.0, die: 0.2 },
  necro: { n: 'Totenbeschwörung', c: '#7cffb2', adj: 'Grab', str: 1.7 },
  gravity: { n: 'Schwerkraft', c: '#8a7cff', adj: 'Gravitations', str: 1.9 },
  crystal: { n: 'Kristallpanzer', c: '#9ff3ff', adj: 'Kristall', str: 1.4, die: 0.25 },
  blood: { n: 'Blutmagie', c: '#b3001b', adj: 'Blut', str: 2.0 },
  storm: { n: 'Gewittersturm', c: '#b8d4ff', adj: 'Gewitter', str: 1.8 },
  animal: { n: 'Tiersprache', c: '#d4a373', adj: 'Wolfs', str: 1.1 },
  luck: { n: 'Glück', c: '#7dff7d', adj: 'Glücks', str: 1.0, die: 0.3 },
  clone: { n: 'Klonen', c: '#a0e0ff', adj: 'Spiegel', str: 1.8 },
  psychic: { n: 'Hellsehen', c: '#ffd6ff', adj: 'Seher', str: 1.0 },
  void: { n: 'Leere', c: '#30203f', adj: 'Abgrund', str: 2.3 },
  // ----- Anime-Fähigkeiten -----
  spiritk: { n: 'Geist-Gefährte', c: '#ffd34d', adj: 'Geister', str: 2.2, anime: 1 },
  domain: { n: 'Domäne', c: '#7b2cbf', adj: 'Domänen', str: 2.6, anime: 1 },
  cursed: { n: 'Fluchenergie', c: '#3c096c', adj: 'Fluch', str: 2.1, anime: 1 },
  shadowbeast: { n: 'Schattenbestien', c: '#1b1b2f', adj: 'Bestien', str: 2.0, anime: 1 },
  ki: { n: 'Ki-Strahl', c: '#4cc9f0', adj: 'Ki', str: 2.0, anime: 1 },
  shadowclone: { n: 'Schattenklone', c: '#ff9f1c', adj: 'Ninja', str: 1.8, anime: 1 },
  copyeye: { n: 'Kopierauge', c: '#d00000', adj: 'Augen', str: 1.7, anime: 1 },
  chains: { n: 'Geisterketten', c: '#adb5bd', adj: 'Ketten', str: 1.7, anime: 1 },
  soulcut: { n: 'Seelenklinge', c: '#e0e1dd', adj: 'Seelen', str: 2.1, anime: 1 },
  beastform: { n: 'Bestienform', c: '#9c6644', adj: 'Bestien', str: 2.2, anime: 1 },
  barrier: { n: 'Bannkreis', c: '#90e0ef', adj: 'Bann', str: 1.3, die: 0.2, anime: 1 },
  reverse: { n: 'Umkehrheilung', c: '#caffbf', adj: 'Umkehr', str: 1.3, die: 0.25, anime: 1 },
  nullify: { n: 'Kraftaufhebung', c: '#f8f9fa', adj: 'Null', str: 1.6, anime: 1 },
  infinite: { n: 'Unberührbarkeit', c: '#a2d2ff', adj: 'Unendlich', str: 2.4, die: 0.1, anime: 1 },
  flamefist: { n: 'Flammenfaust', c: '#f77f00', adj: 'Glut', str: 1.9, anime: 1 },
  thunderstep: { n: 'Donnerschritt', c: '#ffee32', adj: 'Donner', str: 1.9, anime: 1 },
  stretch: { n: 'Gummikörper', c: '#ff006e', adj: 'Gummi', str: 1.6, anime: 1 },
  titan: { n: 'Titanenverwandlung', c: '#bc6c25', adj: 'Titanen', str: 2.7, anime: 1 },
  hellfire: { n: 'Schwarzes Feuer', c: '#240046', adj: 'Höllen', str: 2.3, anime: 1 }
};
const POWER_KEYS = Object.keys(POWERS);
const HERO_NOUNS = ['wächter', 'phönix', 'falke', 'klinge', 'komet', 'titan', 'sturm', 'engel', 'ritter', 'stern', 'herz', 'schild', 'löwe', 'funke'];
const VILLAIN_NOUNS = ['fürst', 'dämon', 'tyrann', 'viper', 'schrecken', 'schlächter', 'hexer', 'wolf', 'könig', 'fluch', 'würger', 'kaiser', 'bestie', 'zorn'];
const HERO_CAPES = ['#d62828', '#1d4ed8', '#f59e0b', '#059669', '#7c3aed', '#0891b2', '#e11d48', '#f8fafc'];
const VILLAIN_CAPES = ['#2a1235', '#4a0e0e', '#2d2d2d', '#3b0a45', '#14213d', '#3f0d12'];
function powerStr(p) { return p.power ? p.plevel * (POWERS[p.power].str || 1.4) * (p.spirit ? 1.35 : 1) : 0; }

// ----- Geist-Gefährten: ein sichtbarer Kampfgeist, der hinter seinem Träger schwebt -----
const SPIRIT_A = ['Goldene', 'Silberne', 'Purpurne', 'Kristallene', 'Scharlachrote', 'Stille', 'Ewige', 'Brüllende', 'Lachende', 'Gläserne', 'Eiserne', 'Verrückte', 'Tanzende', 'Weinende', 'Leuchtende', 'Schwarze'];
const SPIRIT_B = ['Faust', 'Krone', 'Sonate', 'Uhr', 'Maske', 'Rüstung', 'Hymne', 'Klinge', 'Puppe', 'Sphinx', 'Dame', 'Ballade', 'Bestie', 'Melodie', 'Göttin', 'Statue'];
const SPIRIT_SKILL = [
  ['Faustsalve', 'schlägt hundertmal in einer Sekunde zu'], ['Zeitsprung', 'hält für einen Herzschlag die Zeit an'], ['Heilberührung', 'setzt Wunden wieder zusammen'],
  ['Wandelhand', 'verwandelt alles, was sie berührt'], ['Seelenraub', 'reißt Seelen aus Körpern'], ['Spiegelung', 'wirft jeden Angriff zurück'],
  ['Explosionsberührung', 'lässt Dinge explodieren'], ['Geisterpfeile', 'feuert Pfeile aus Licht'], ['Rückspulen', 'dreht Ereignisse zurück']];
function powerAwaken(p) {
  // Wer die Kraft „Geist-Gefährte“ hat (oder selten auch andere Starke), bekommt einen eigenen Kampfgeist
  if (!p.power || p.spirit) return;
  const rnd = (typeof W !== 'undefined' && W && W.rng) ? () => W.rng.next() : Math.random;
  if (p.power !== 'spiritk' && !(p.plevel >= 8 && rnd() < 0.15)) return;
  const pick = a => a[Math.floor(rnd() * a.length)], sk = pick(SPIRIT_SKILL);
  const col = ['#ffd34d', '#c77dff', '#4cc9f0', '#ff4d6d', '#7ae582', '#f8f9fa', '#ff9f1c'][Math.floor(rnd() * 7)];
  p.spirit = { n: pick(SPIRIT_A) + ' ' + pick(SPIRIT_B), c: col, s: sk[0], d: sk[1] };
}
function powerDie(p) { return p.power && POWERS[p.power].die != null ? POWERS[p.power].die : 0.55; }
