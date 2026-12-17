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
// ----- Update 5: noch viel mehr Kräfte (angelehnt an Anime, Comics, Serien – mit eigenen Namen) -----
Object.assign(POWERS, {
  silk: { n: 'Silk Swinger', c: '#f1f1f1', adj: 'Ketten', str: 1.2 },
  boneblade: { n: 'Bone Blades', c: '#e9e4d4', adj: 'Grab', str: 1.8 },
  arcarmor: { n: 'Arc Armor', c: '#ff5d5d', adj: 'Stahl', str: 2.2 },
  stormhammer: { n: 'Storm Hammer', c: '#9ad1ff', adj: 'Donner', str: 2.4 },
  lightspeed: { n: 'Lightspeed', c: '#ffd60a', adj: 'Blitz', str: 2.0 },
  sungaze: { n: 'Sun Gaze', c: '#ff4800', adj: 'Sonnen', str: 2.1 },
  oathrope: { n: 'Oath Rope', c: '#ffc300', adj: 'Licht', str: 1.5 },
  willforge: { n: 'Will Forge', c: '#38b000', adj: 'Licht', str: 2.0 },
  arcane: { n: 'Arcane Weave', c: '#ff7b00', adj: 'Seher', str: 2.3 },
  microshift: { n: 'Micro Shift', c: '#d00000', adj: 'Phasen', str: 1.3 },
  phasewalk: { n: 'Phase Walk', c: '#b8b8ff', adj: 'Phasen', str: 1.4, die: 0.3 },
  exorcist: { n: 'Exorcist Seal', c: '#fff3b0', adj: 'Licht', str: 1.6 },
  demonsmoke: { n: 'Demon Smoke', c: '#2b2d42', adj: 'Höllen', str: 1.9 },
  seraph: { n: 'Seraph Blade', c: '#fdfcdc', adj: 'Himmels', str: 2.5 },
  realitybend: { n: 'Reality Bend', c: '#ff00ff', adj: 'Abgrund', str: 3.0, die: 0.2 },
  skyfather: { n: 'Skyfather', c: '#90e0ef', adj: 'Gewitter', str: 2.2 },
  worldorb: { n: 'World Orb', c: '#48cae4', adj: 'Ki', str: 2.6 },
  spiral: { n: 'Spiral Sphere', c: '#4895ef', adj: 'Sturm', str: 2.0 },
  conqueror: { n: "Conqueror's Will", c: '#9d0208', adj: 'Geist', str: 2.4 },
  overdrive: { n: 'Overdrive Gear', c: '#ff477e', adj: 'Gummi', str: 2.1 },
  finalrelease: { n: 'Final Release', c: '#000000', adj: 'Seelen', str: 2.8 },
  transmute: { n: 'Transmute', c: '#f4a261', adj: 'Kristall', str: 1.7 },
  blastpalm: { n: 'Blast Palm', c: '#ff9500', adj: 'Flammen', str: 1.9 },
  inherited: { n: 'Inherited Might', c: '#06d6a0', adj: 'Eisen', str: 2.7 },
  ashform: { n: 'Ash Form', c: '#6c757d', adj: 'Glut', str: 1.8, die: 0.3 },
  sunbreath: { n: 'Sun Breath', c: '#ffba08', adj: 'Sonnen', str: 1.9 },
  waterbreath: { n: 'Water Breath', c: '#00b4d8', adj: 'Wogen', str: 1.8 },
  aurafist: { n: 'Aura Fist', c: '#f72585', adj: 'Ki', str: 1.9 },
  tendrils: { n: 'Crimson Tendrils', c: '#a4161a', adj: 'Blut', str: 2.0 },
  icedragon: { n: 'Ice Dragon Roar', c: '#caf0f8', adj: 'Frost', str: 2.1 },
  dragonflame: { n: 'Dragon Flame', c: '#e85d04', adj: 'Flammen', str: 2.2 },
  sandcoffin: { n: 'Sand Coffin', c: '#e9c46a', adj: 'Fels', str: 1.8 },
  origami: { n: 'Origami Storm', c: '#edf2f4', adj: 'Sturm', str: 1.4 },
  bubble: { n: 'Bubble Prison', c: '#bde0fe', adj: 'Wogen', str: 0.9 },
  endlesshair: { n: 'Endless Hair', c: '#6f4518', adj: 'Masken', str: 0.7 },
  leafwhisper: { n: 'Leaf Whisper', c: '#80ed99', adj: 'Dornen', str: 0.5 },
  glow: { n: 'Glow', c: '#fff9c4', adj: 'Licht', str: 0.4 },
  bloodhound: { n: 'Bloodhound', c: '#bc6c25', adj: 'Wolfs', str: 0.6 },
  feast: { n: 'Feast Maker', c: '#ffb703', adj: 'Glücks', str: 0.5 },
  lullaby: { n: 'Lullaby', c: '#cdb4db', adj: 'Echo', str: 1.1 },
  mirage: { n: 'Mirage', c: '#a2d2ff', adj: 'Spiegel', str: 1.3 },
  soulswap: { n: 'Soul Swap', c: '#7209b7', adj: 'Seelen', str: 1.7 },
  nightblood: { n: 'Nightblood', c: '#590d22', adj: 'Nacht', str: 2.0, die: 0.35 },
  moonhowl: { n: 'Moon Howl', c: '#adb5bd', adj: 'Wolfs', str: 2.0 },
  hexcraft: { n: 'Hex Craft', c: '#5a189a', adj: 'Fluch', str: 1.7 },
  devilpact: { n: 'Devil Pact', c: '#d00000', adj: 'Höllen', str: 2.9 },
  omnipulse: { n: 'Omni Pulse', c: '#ffffff', adj: 'Unendlich', str: 3.4, die: 0.15 },
  starforge: { n: 'Star Forge', c: '#ffd166', adj: 'Sonnen', str: 3.0 },
  mech: { n: 'Mech Pilot', c: '#8d99ae', adj: 'Stahl', str: 2.3 },
  nanoswarm: { n: 'Nano Swarm', c: '#4cc9f0', adj: 'Spiegel', str: 2.0 },
  cyberlimb: { n: 'Cyber Limb', c: '#3a86ff', adj: 'Eisen', str: 1.6 },
  gunkata: { n: 'Gun Kata', c: '#e5e5e5', adj: 'Stahl', str: 1.8 },
  bladesaint: { n: 'Blade Saint', c: '#dee2e6', adj: 'Seelen', str: 2.1 },
  eagleshot: { n: 'Eagle Shot', c: '#a68a64', adj: 'Himmels', str: 1.6 },
  dragonkata: { n: 'Dragon Kata', c: '#e63946', adj: 'Ki', str: 1.9 },
  ironbender: { n: 'Iron Bender', c: '#adb5bd', adj: 'Stahl', str: 1.9 },
  spiritcaller: { n: 'Spirit Caller', c: '#c8b6ff', adj: 'Geister', str: 1.7 },
  loopback: { n: 'Loopback', c: '#64dfdf', adj: 'Chrono', str: 2.5, die: 0.2 }
});
// Coole Namen für alle älteren Kräfte (die Spielstände speichern nur den Schlüssel, nicht den Namen)
const POWER_RENAME = { fire: 'Inferno', ice: 'Frostbite', bolt: 'Thunderclap', flight: 'Skyborne', strength: 'Titan Grip', heal: 'Lifebloom', teleport: 'Blink Step', invis: 'Ghostveil',
  tk: 'Mindhand', shield: 'Ironskin', water: 'Tidecaller', earth: 'Quakebreaker', wind: 'Galeforce', poison: 'Venomancer', sound: 'Banshee Cry', light: 'Solar Lance', shadow: 'Shadowstep',
  time: 'Chrono Freeze', mind: 'Puppeteer', shape: 'Mimic', plant: 'Verdant Wrath', magnet: 'Magnetar', laser: 'Laser Gaze', giant: 'Goliath Surge', speed: 'Hyper Dash', lava: 'Magma Core',
  regen: 'Undying', necro: 'Grave Lord', gravity: 'Gravitas', crystal: 'Prism Guard', blood: 'Blood Rite', storm: 'Stormbringer', animal: 'Beast Tongue', luck: 'Lucky Seven', clone: 'Mirror Legion',
  psychic: 'Third Eye', void: 'Void Walker', spiritk: 'Phantom Partner', domain: 'Sovereign Realm', cursed: 'Hex Pulse', shadowbeast: 'Shadow Hounds', ki: 'Ki Cannon', shadowclone: 'Shade Legion',
  copyeye: 'Mimic Eye', chains: 'Soul Chains', soulcut: 'Spirit Cleaver', beastform: 'Feral Form', barrier: 'Sanctum Ward', reverse: 'Rewind Heal', nullify: 'Null Zone', infinite: 'Infinity Wall',
  flamefist: 'Blaze Knuckle', thunderstep: 'Thunder Rush', stretch: 'Rubber Rush', titan: 'Titan Shift', hellfire: 'Black Inferno' };
for (const k in POWER_RENAME) if (POWERS[k]) POWERS[k].n = POWER_RENAME[k];
// Art der Kraft: bestimmt Kampf-Effekte, Attacken-Namen und was man im Alltag damit machen kann
const POWER_CAT = {
  fire: 'fire', lava: 'fire', flamefist: 'fire', blastpalm: 'fire', dragonflame: 'fire', sunbreath: 'fire', sungaze: 'fire',
  ice: 'ice', crystal: 'ice', icedragon: 'ice', bolt: 'bolt', storm: 'bolt', thunderstep: 'bolt', stormhammer: 'bolt', skyfather: 'bolt', lightspeed: 'bolt',
  water: 'water', waterbreath: 'water', bubble: 'water', wind: 'wind', spiral: 'wind', origami: 'wind', flight: 'wind', sound: 'wind',
  strength: 'phys', giant: 'phys', titan: 'phys', beastform: 'phys', stretch: 'phys', speed: 'phys', overdrive: 'phys', inherited: 'phys', moonhowl: 'phys', boneblade: 'phys', bladesaint: 'phys', dragonkata: 'phys', aurafist: 'phys', endlesshair: 'phys', silk: 'phys', eagleshot: 'phys', shield: 'phys', earth: 'phys', sandcoffin: 'phys', ironbender: 'phys', magnet: 'phys',
  mind: 'mind', tk: 'mind', psychic: 'mind', conqueror: 'mind', lullaby: 'mind', mirage: 'mind', soulswap: 'mind', oathrope: 'mind', copyeye: 'mind',
  shadow: 'dark', void: 'dark', hellfire: 'dark', cursed: 'dark', shadowbeast: 'dark', necro: 'dark', blood: 'dark', demonsmoke: 'dark', nightblood: 'dark', hexcraft: 'dark', devilpact: 'dark', tendrils: 'dark', ashform: 'dark', invis: 'dark',
  light: 'light', laser: 'light', exorcist: 'light', seraph: 'light', willforge: 'light', glow: 'light', worldorb: 'light', ki: 'light',
  plant: 'nature', poison: 'nature', animal: 'nature', leafwhisper: 'nature', bloodhound: 'nature', transmute: 'nature', luck: 'nature', feast: 'nature',
  teleport: 'space', gravity: 'space', time: 'space', phasewalk: 'space', realitybend: 'space', arcane: 'space', loopback: 'space', microshift: 'space', starforge: 'space', omnipulse: 'space', domain: 'space', infinite: 'space', barrier: 'space', nullify: 'space', shape: 'space',
  heal: 'heal', regen: 'heal', reverse: 'heal',
  arcarmor: 'tech', mech: 'tech', nanoswarm: 'tech', cyberlimb: 'tech', gunkata: 'tech', clone: 'tech', shadowclone: 'tech',
  spiritk: 'spirit', soulcut: 'spirit', chains: 'spirit', finalrelease: 'spirit', spiritcaller: 'spirit'
};
function powerCat(k) { return POWER_CAT[k] || 'phys'; }
const POWER_MOVES = {
  fire: ['Blaze Cannon', 'Inferno Spiral', 'Phoenix Drive', 'Crimson Nova'], ice: ['Frost Lance', 'Glacier Coffin', 'Absolute Zero', 'Blizzard Waltz'],
  bolt: ['Thunder Fang', 'Volt Storm', 'Sky Drop', 'Plasma Rail'], water: ['Tidal Crash', 'Aqua Blade', 'Maelstrom', 'Hydro Cannon'],
  wind: ['Gale Cutter', 'Cyclone Kick', 'Sky Slash', 'Tempest Wall'], phys: ['Titan Smash', 'Meteor Fist', 'Rush Barrage', 'Earth Breaker'],
  mind: ['Psi Crush', 'Mind Shatter', 'Thought Spear', 'Dream Prison'], dark: ['Void Eater', 'Shadow Bind', 'Night Reaper', 'Abyss Gate'],
  light: ['Solar Flare', 'Holy Lance', 'Prism Ray', 'Radiant Burst'], nature: ['Thorn Whip', 'Venom Bloom', 'Wild Howl', 'Gaia Crush'],
  space: ['Warp Strike', 'Gravity Well', 'Phase Blink', 'Singularity'], heal: ['Rebirth Pulse', 'Life Ward', 'Second Wind'],
  tech: ['Laser Volley', 'Rail Shot', 'Missile Rain', 'Overclock'], spirit: ['Phantom Barrage', 'Soul Cleave', 'Spirit Chain', 'Realm Unfolding']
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
