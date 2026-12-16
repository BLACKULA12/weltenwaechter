"use strict";
/* =====================================================================
   WELTENWÄCHTER – Geschichten: kleine Alltagsmomente (Sprechblasen) und große Ereignisse
   ===================================================================== */
const SMALLTALK = {
  any: ['Schönes Wetter heute!', 'Hast du schon gehört?', 'Ich bin so müde…', 'Was gibt es zu essen?', 'Hihi!', 'Pass auf, wo du hinläufst!', 'Na, alles gut?', 'Ich hab Hunger.', 'Was für ein Tag!', 'Hmm…'],
  faith: ['Gepriesen sei {G}!', 'Hast du gebetet?', '{G} wacht über uns.', 'Ich spüre {G} heute.'],
  doubt: ['Götter gibt es nicht.', 'Wer glaubt noch an {G}?'],
  war: ['Der Krieg macht mir Angst.', 'Tod unseren Feinden!', 'Ich will nicht kämpfen…'],
  hunger: ['Die Vorräte sind leer!', 'Mein Magen knurrt…'],
  love: ['Ich liebe dich!', 'Hand in Hand ♥', 'Du bist so schön.'],
  kid: ['Fang mich doch!', 'Mama!', 'Spielen wir?', 'Ich bin schneller!', 'Buh!'],
  villain: ['Alle werden vor mir knien!', 'Hahaha!', 'Aus dem Weg!'],
  hero: ['Ich beschütze euch!', 'Keine Angst!', 'Gerechtigkeit!'],
  angry: ['Ich räche mich!', 'Du wirst bezahlen…', 'Grrr!']
};
const MINI_EVENTS = [
  p => `${p.first} hat einen riesigen Fisch gefangen.`, p => `${p.first} findet eine alte Münze im Gras.`, p => `${p.first} singt am Abend ein Lied für alle.`,
  p => `${p.first} streitet sich laut mit den Nachbarn.`, p => `${p.first} hat sich beim Arbeiten verletzt.`, p => `${p.first} erzählt den Kindern Geschichten von früher.`,
  p => `${p.first} hat das beste Essen der Stadt gekocht.`, p => `${p.first} verirrt sich und findet erst nachts heim.`, p => `${p.first} baut etwas Seltsames aus Holz.`
];
// alle paar Sekunden echter Zeit: jemand sagt etwas (macht langsame Zeit lebendig)
function ambientLife() {
  if (!W || UI.speed === 0 || UI.turbo() || !W.living.length) return;
  if (frameNo % 90 !== 0) return;
  const { w: vw, h: vh } = viewSize();
  const vis = W.living.filter(p => p.alive && p.x > cam.x && p.x < cam.x + vw && p.y > cam.y && p.y < cam.y + vh);
  if (!vis.length) return;
  const p = W.rng.pick(vis), t = W.towns[p.town], G = godName();
  let pool = SMALLTALK.any;
  if (!isAdult(p)) pool = SMALLTALK.kid;
  else if (p.grudge && getP(p.grudge) && getP(p.grudge).alive && W.rng.chance(0.5)) pool = SMALLTALK.angry;
  else if (p.role === 'villain' && W.rng.chance(0.5)) pool = SMALLTALK.villain;
  else if (p.role === 'hero' && W.rng.chance(0.5)) pool = SMALLTALK.hero;
  else if (t && t.food < t.stat.pop * 0.4) pool = SMALLTALK.hunger;
  else if (t && [...W.wars].some(k => k.split('-').map(Number).includes(t.id)) && W.rng.chance(0.5)) pool = SMALLTALK.war;
  else if (p.partner != null && W.rng.chance(0.25)) pool = SMALLTALK.love;
  else if (W.rng.chance(0.3)) pool = p.faith >= 0.5 ? SMALLTALK.faith : SMALLTALK.doubt;
  say(p, W.rng.pick(pool).replace('{G}', G));
  if (W.rng.chance(0.12) && isAdult(p)) log('💬', W.rng.pick(MINI_EVENTS)(p), { pid: p.id });
}

// ----- Große Ereignisse (monatlich, Chance einstellbar) -----
const BEASTS = [['ein Säbelzahntiger', 'ein Rudel Wölfe', 'ein wütendes Mammut'], ['ein Drache', 'ein Troll', 'ein Werwolf'], ['eine Bande Gesetzloser', 'ein Bär'], ['eine Gang', 'ein entlaufener Tiger'], ['ein Killerroboter', 'ein Mutant'], ['ein Alien-Spähtrupp', 'ein Weltraumparasit'], ['ein Sternenkraken', 'eine Schattenflotte'], ['ein Riss im Raum', 'ein Lichtfresser'], ['ein Echo aus der Leere']];
function storyEvents() {
  const c = W.cfg; if (!c.events) return;
  if (!W.rng.chance(c.events / 100 * 0.045)) return; // im Schnitt ca. alle 2–3 Jahre etwas Großes
  const live = W.towns.filter(t => !t.dead && t.stat.pop > 2); if (!live.length) return;
  const t = W.rng.pick(live), r = W.rng, era = clamp(Math.floor(t.tech), 0, MAXERA), pos = { x: t.x * T + 8, y: t.y * T + 8 };
  const adults = t.members.filter(p => p.alive && isAdult(p)); if (!adults.length) return;
  const small = t.stat.pop < 14; // kleine Dörfer werden nicht durch tödliche Ereignisse ausgelöscht
  const type = r.wpick([3, small ? 0 : 2, 2, 2, 2, small ? 0 : 2, small ? 0 : 1.5, 1.5, 1, 1.5, small ? 0 : 1, small ? 0 : (c.law < 50 ? 2 : 0.5)]);
  const heroes = t.stat.heroes.filter(h => h.alive);
  switch (type) {
    case 0: { // Fest
      log('🎉', `In ${t.name} wird ein großes Fest gefeiert! Es wird getanzt bis in die Nacht.`, pos);
      for (const p of t.members.slice(0, 40)) if (p.alive && r.chance(0.4)) say(p, r.pick(['Juhu!', 'Prost!', 'Was für ein Fest!', '♪ ♫ ♪']));
      for (const p of adults) if (p.faith >= 0.5) p.faith = clamp(p.faith + 0.03, 0, 1);
      break;
    }
    case 1: { // Bestie / Angriff
      const beast = r.pick(BEASTS[era]);
      if (heroes.length) { const h = r.pick(heroes); log('🐉', `${beast[0].toUpperCase() + beast.slice(1)} greift ${t.name} an – doch ${nameAlias(h)} stellt sich in den Weg und besiegt es!`, { pid: h.id }); h.fav = true; }
      else { let n = 0; for (let i = 0; i < r.int(1, 4); i++) { const v = r.pick(t.members); if (v && v.alive) { kill(v, `getötet von ${beast.replace(/^(ein|eine) /, '')}`); n++; } } const brave = r.pick(adults); log('🐉', `${beast[0].toUpperCase() + beast.slice(1)} greift ${t.name} an! ${n} Menschen sterben, bevor ${brave.alive ? fullName(brave) : 'die Wachen'} es vertreib${brave.alive ? 't' : 'en'}.`, pos); }
      break;
    }
    case 2: { // Liebesdrama
      const p = adults.find(q => q.partner != null && r.chance(0.3)); if (!p) break;
      const partner = getP(p.partner), rival = adults.find(q => q !== p && q !== partner && q.partner == null && q.sex !== p.sex);
      if (!partner || !rival) break;
      if (r.chance(0.5 + partner.agg * 0.3) && c.law < 90) { log('💔', `${fullName(partner)} erwischt ${p.first} mit ${fullName(rival)}! Es kommt zum Kampf.`, { pid: partner.id }); const d = duel(partner, rival, 'Eifersucht'); if (d.died) log('🩸', `Aus Eifersucht stirbt ${fullName(d.lose)}.`, { pid: d.win.id }); }
      else { separate(p, partner); log('💔', `${fullName(p)} verlässt ${partner.first} für ${fullName(rival)}.`, { pid: p.id }); }
      break;
    }
    case 3: { // Goldfund / reiche Ernte
      t.food += t.stat.pop * 3; const p = r.pick(adults); p.fav = true;
      log('💰', era <= 1 ? `${fullName(p)} findet Gold in den Hügeln bei ${t.name}! Die Stadt blüht auf.` : `Rekordernte in ${t.name}! ${fullName(p)} wird als Held gefeiert.`, { pid: p.id });
      break;
    }
    case 4: { // Ketzer: falscher Prophet eines anderen Gottes
      if (c.faith <= 0) break; const p = r.pick(adults); if (p.prophet || p.faith > 0.6) break;
      p.heretic = true; p.fav = true; p.faith = 0;
      for (const q of t.members) if (q.alive && q !== p && r.chance(0.4)) q.faith = clamp(q.faith - 0.15, 0, 1);
      log('🔥', `${fullName(p)} predigt in ${t.name} gegen ${godName()} und verehrt ${t.oldGod}. Viele beginnen zu zweifeln!`, { pid: p.id });
      break;
    }
    case 5: { // Expedition: neue Siedlung in einer fernen Region
      if (t.stat.pop < 10) break; const s = findTownSpot(20); if (!s) break;
      const nt = foundTown(s.x, s.y, adults[0]); const group = adults.filter(() => r.chance(0.25)).slice(0, 6);
      for (const p of group) { p.town = nt.id; p.home = null; p.state = 'travel'; const ps = homePos(p); p.tx = ps.x; p.ty = ps.y; }
      const reg = regionAt(s.x, s.y);
      log('🧭', `Eine Expedition aus ${t.name} bricht auf und gründet ${nt.name}${reg ? ' in ' + reg.name : ' in fernem Land'}.`, { x: s.x * T, y: s.y * T });
      break;
    }
    case 6: { // Attentat auf den Anführer
      const L = getP(t.leader); if (!L || !L.alive) break; const a = adults.filter(q => q !== L).sort((x, y) => y.agg - x.agg)[0]; if (!a || c.law > 85) break;
      if (r.chance(0.5)) { kill(L, `ermordet von ${fullName(a)}`, a); log('🗡️', `Attentat in ${t.name}! ${fullName(a)} ermordet ${leaderTitle(t, L)} ${fullName(L)}.`, { pid: a.id }); }
      else { log('🛡️', `Ein Attentat auf ${fullName(L)} in ${t.name} scheitert. ${fullName(a)} wird gefasst.`, { pid: a.id }); if (c.law > 40) kill(a, 'hingerichtet als Attentäter'); }
      break;
    }
    case 7: { // Turnier
      if (adults.length < 4) break; const [x, y] = [r.pick(adults), r.pick(adults)]; if (x === y) break;
      const sx = strength(x), sy = strength(y), win = r.chance(sx / (sx + sy)) ? x : y; win.fav = true;
      log('🏆', `Großes Turnier in ${t.name}: ${fullName(win)} gewinnt gegen ${fullName(win === x ? y : x)}!`, { pid: win.id });
      break;
    }
    case 8: { // Wunderkind
      const kid = t.members.find(p => p.alive && !isAdult(p) && r.chance(0.3)); if (!kid) break; kid.fav = true; t.tech = Math.min(MAXERA + 0.999, t.tech + 0.06);
      log('🧠', `${fullName(kid)} aus ${t.name} ist ein Wunderkind und bringt allen neue Ideen bei!`, { pid: kid.id });
      break;
    }
    case 9: { // Rache für ermordete Familie
      const p = adults.find(q => q.grudge && getP(q.grudge) && getP(q.grudge).alive && !q.mission); if (!p) break;
      const foe = getP(p.grudge); p.mission = { type: 'attack', target: foe.id, start: W.day, frames: 0 }; p.state = 'hunt';
      log('😠', `${fullName(p)} schwört Rache an ${fullName(foe)} und zieht los!`, { pid: p.id });
      break;
    }
    case 10: { // Seuche der Neuzeit / Heiler
      const h = t.members.find(q => q.alive && q.power === 'heal');
      if (h) log('💚', `${nameAlias(h)} heilt in ${t.name} eine ganze Familie von einer schweren Krankheit.`, { pid: h.id });
      else { const v = r.pick(t.members); if (v && v.alive) { kill(v, 'Fieber'); log('🤒', `Ein Fieber geht in ${t.name} um. ${fullName(v)} stirbt daran.`, pos); } }
      break;
    }
    case 11: { // Räuberbande
      const n = r.int(2, 6), def = adults.filter(q => !isElder(q)).slice(0, 8); let lost = 0, won = 0;
      for (let i = 0; i < n; i++) { const d = r.pick(def); if (!d || !d.alive) continue; if (r.chance(strength(d) / (strength(d) + 3.5))) won++; else { kill(d, 'erschlagen von Räubern'); lost++; } }
      t.food = Math.max(0, t.food - t.stat.pop * 2);
      log('🏴', `Räuber überfallen ${t.name}! ${won} werden in die Flucht geschlagen${lost ? `, aber ${lost} Verteidiger sterben` : ''}. Die Vorräte sind geplündert.`, pos);
      break;
    }
  }
}
