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
  void: { n: 'Leere', c: '#30203f', adj: 'Abgrund', str: 2.3 }
};
const POWER_KEYS = Object.keys(POWERS);
const HERO_NOUNS = ['wächter', 'phönix', 'falke', 'klinge', 'komet', 'titan', 'sturm', 'engel', 'ritter', 'stern', 'herz', 'schild', 'löwe', 'funke'];
const VILLAIN_NOUNS = ['fürst', 'dämon', 'tyrann', 'viper', 'schrecken', 'schlächter', 'hexer', 'wolf', 'könig', 'fluch', 'würger', 'kaiser', 'bestie', 'zorn'];
const HERO_CAPES = ['#d62828', '#1d4ed8', '#f59e0b', '#059669', '#7c3aed', '#0891b2', '#e11d48', '#f8fafc'];
const VILLAIN_CAPES = ['#2a1235', '#4a0e0e', '#2d2d2d', '#3b0a45', '#14213d', '#3f0d12'];
function powerStr(p) { return p.power ? p.plevel * (POWERS[p.power].str || 1.4) : 0; }
function powerDie(p) { return p.power && POWERS[p.power].die != null ? POWERS[p.power].die : 0.55; }
