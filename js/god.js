"use strict";
/* =====================================================================
   WORLD WATCHER – Gottesmacht: Werkzeuge (Cheats), Körper übernehmen, Berge abtragen,
   eigenes Ja/Nein-Fenster im Spiel
   ===================================================================== */

// ---------- Ja/Nein-Fenster im Spiel (statt Browser-Abfrage) ----------
function ask(text, onYes, yes = 'Ja', no = 'Nein', danger = true) {
  let el = document.getElementById('askBox');
  if (!el) { el = document.createElement('div'); el.id = 'askBox'; document.body.appendChild(el); }
  el.innerHTML = `<div class="askCard"><div class="askTxt">${text}</div><div class="askBtns"><button id="askNo">${no}</button><button id="askYes" class="${danger ? 'danger' : 'on'}">${yes}</button></div></div>`;
  el.classList.add('show');
  const close = () => el.classList.remove('show');
  el.querySelector('#askNo').onclick = close;
  el.querySelector('#askYes').onclick = () => { close(); onYes && onYes(); };
}
function info(text) { ask(text, null, 'OK', 'Schließen', false); }
// Menü mit mehreren Knöpfen
function choose(title, options) {
  let el = document.getElementById('askBox');
  if (!el) { el = document.createElement('div'); el.id = 'askBox'; document.body.appendChild(el); }
  el.innerHTML = `<div class="askCard"><div class="askTxt">${title}</div><div class="askList">${options.map((o, i) => `<button data-i="${i}" class="${o.cls || ''}">${o.t}</button>`).join('')}<button data-i="-1">✕ Abbrechen</button></div></div>`;
  el.classList.add('show');
  el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { el.classList.remove('show'); const o = options[+b.dataset.i]; if (o) o.f(); });
}

// ---------- Kacheln verändern (wird gespeichert) ----------
const MAP_PATCHES = new Set(); // geänderte 8×8-Blöcke
function setTile(x, y, t) {
  const { w, h } = W.map; if (x < 0 || y < 0 || x >= w || y >= h) return false;
  const i = y * w + x, old = W.map.tiles[i]; if (old === t) return false;
  if (t <= 1 && W.occ && W.occ[i]) return false; // keine Stadt ertränken
  W.map.tiles[i] = t; W.edits[i] = t;
  if (W.map.elev) { if (t === 6) W.map.elev[i] = Math.max(W.map.elev[i], 0.74); else if (t === 7) W.map.elev[i] = Math.max(W.map.elev[i], 0.86); else if (t <= 1) W.map.elev[i] = Math.min(W.map.elev[i], 0.36); else W.map.elev[i] = clamp(W.map.elev[i], 0.44, t === 5 ? 0.66 : 0.6); }
  MAP_PATCHES.add((x >> 3) + ',' + (y >> 3));
  return true;
}
// einmal pro Bild: geänderten Ausschnitt neu zeichnen
function flushMapPatch() {
  if (typeof clashFrame === 'function') clashFrame();
  if (!MAP_PATCHES.size || !W || !W.map.canvas) return;
  let n = 0;
  for (const k of MAP_PATCHES) {
    MAP_PATCHES.delete(k); const [cx, cy] = k.split(',').map(Number);
    renderMap(W.map, { x0: cx * 8 - 1, y0: cy * 8 - 1, x1: cx * 8 + 8, y1: cy * 8 + 8 }, W.map.canvas);
    for (const t of W.towns) if (!t.dead && Math.abs(t.x - cx * 8) < 18 && Math.abs(t.y - cy * 8) < 18) t.cap = calcCap(t);
    if (++n >= 1) break; // höchstens 2 Blöcke pro Bild, damit nichts ruckelt
  }
  if (!MAP_PATCHES.size) W.map.mini = renderMini(W.map);
}

// ---------- Menschen tragen Berge ab (Bergbau, Pässe, Tunnel) ----------
function godYearly() {
  if (typeof clashYearly === 'function') clashYearly();
  const live = W.towns.filter(t => !t.dead && t.stat.adults >= 3);
  for (const t of live) {
    if (!W.rng.chance(0.22 + Math.min(t.tech, 6) * 0.1)) continue;
    // nächstgelegene Bergkachel, die an begehbares Land grenzt
    let best = null, bd = 1e9;
    for (let k = 0; k < 60; k++) {
      const x = t.x + W.rng.int(-16, 16), y = t.y + W.rng.int(-16, 16), tt = tileAt(x, y);
      if (tt !== 6 && tt !== 7 && tt !== 5) continue;
      if (tt === 5 && !W.rng.chance(0.3)) continue;
      const d = Math.hypot(x - t.x, y - t.y); if (d < bd) { bd = d; best = { x, y, tt }; }
    }
    if (!best) continue;
    const n = 1 + Math.floor(Math.min(t.tech, 8) / 2);
    let dug = 0;
    for (let i = 0; i < n; i++) {
      const x = best.x + W.rng.int(-1, 1), y = best.y + W.rng.int(-1, 1), tt = tileAt(x, y);
      if (setTile(x, y, tt === 7 ? 6 : tt === 6 ? 5 : tt === 5 ? 3 : tt)) dug++;
    }
    if (dug) {
      t.dug = (t.dug || 0) + dug;
      if (!t.digLog || (t.digLog === 1 && t.dug >= 30)) { t.digLog = t.digLog ? 2 : 1; log('⛏️', t.tech >= 3 ? `Die Leute von ${t.name} sprengen einen Pass durch die Berge.` : `Die Leute von ${t.name} tragen den Berg Stein für Stein ab.`, { x: best.x * T, y: best.y * T }); }
    }
  }
}

// ---------- Werkzeuge des Gottes ----------
const GOD_TOOLS = [
  { k: 'dig', i: '⛏️', n: 'Berge abtragen', tap: (x, y) => brush(x, y, 2, t => t === 7 ? 5 : t === 6 ? 3 : t === 5 ? 3 : t) },
  { k: 'mount', i: '⛰️', n: 'Berg erschaffen', tap: (x, y) => brush(x, y, 1, t => isWaterT(t) ? t : t === 6 ? 7 : 6) },
  { k: 'land', i: '🏝️', n: 'Land erschaffen', tap: (x, y) => brush(x, y, 2, t => isWaterT(t) ? 3 : t) },
  { k: 'water', i: '🌊', n: 'Wasser', tap: (x, y) => brush(x, y, 1, t => 1) },
  { k: 'forest', i: '🌳', n: 'Wald pflanzen', tap: (x, y) => brush(x, y, 2, t => isWaterT(t) || t === 6 || t === 7 ? t : 4) },
  { k: 'flower', i: '🌸', n: 'Blumenwiese', tap: (x, y) => brush(x, y, 2, t => isWaterT(t) ? t : 15) },
  { k: 'meteor', i: '☄️', n: 'Meteor', tap: (x, y) => godMeteor(x, y) },
  { k: 'bolt', i: '⚡', n: 'Blitz', person: p => ask(`⚡ Willst du wirklich einen Blitz auf <b>${esc(fullName(p))}</b> schleudern?`, () => godSmite(p), '⚡ Ja, Blitz!', 'Nein') },
  { k: 'human', i: '👶', n: 'Mensch erschaffen', tap: (x, y) => { const near = W.towns.filter(t => !t.dead).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; const p = spawnHuman({ town: near ? near.id : null, here: true }); if (p) { p.x = x * T + 8; p.y = y * T + 8; p.faith = 0.9; fx('flash', '#ffffff', p.x, p.y - 10, { life: 40, r: 30 }); log('✨', `${godName()} erschafft ${fullName(p)}.`, { pid: p.id }); } } },
  { k: 'power', i: '💫', n: 'Superkraft schenken', person: p => givePowerMenu(p) },
  { k: 'possess', i: '👁️', n: 'Körper übernehmen', person: p => possess(p) }
];
const GOD_ACTIONS = [
  { i: '🙏', n: 'Alle glauben an mich', f: () => { for (const p of W.living) if (p.alive) p.faith = Math.max(p.faith, 0.9); log('🙏', `Ein Licht erscheint am Himmel. Alle Menschen glauben an ${godName()}.`); } },
  { i: '🕊️', n: 'Weltfrieden', f: () => { W.wars.clear(); for (const bt of W.battles) battleEnd(bt); W.battles = []; log('🕊️', `${godName()} befiehlt Frieden. Alle Kriege enden.`); } },
  { i: '⚔️', n: 'Weltkrieg', f: () => { const live = W.towns.filter(t => !t.dead); for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) if (W.rng.chance(0.5)) W.wars.add(wkey(live[i].id, live[j].id)); log('⚔️', `${godName()} sät Zwietracht. Die Völker greifen zu den Waffen!`); } },
  { i: '🍞', n: 'Überfluss', f: () => { for (const t of W.towns) if (!t.dead) t.food += t.stat.pop * 10; log('🍞', `${godName()} schenkt allen Städten volle Speicher.`); } },
  { i: '🚀', n: 'Zeitalter +1', f: () => { for (const t of W.towns) if (!t.dead) t.tech = Math.min(MAXERA + 0.99, Math.floor(t.tech) + 1); log('🚀', `${godName()} schenkt den Menschen neues Wissen!`); } },
  { i: '💞', n: 'Liebe für alle', f: () => { let n = 0; for (const p of W.living) if (p.alive && isAdult(p) && p.partner == null && W.rng.chance(0.6)) { const t = W.towns[p.town]; if (t) { findPartner(p, t); if (p.partner != null) n++; } } log('💞', `Liebe liegt in der Luft: ${n} neue Paare finden sich.`); } },
  { i: '👨‍👩‍👧', n: '20 Menschen erschaffen', f: () => { for (let i = 0; i < 20; i++) spawnHuman({}); log('✨', `${godName()} erschafft 20 neue Menschen.`); } },
  { i: '⛏️', n: 'Alle Berge abtragen', danger: true, f: () => ask('Wirklich <b>alle</b> Berge der Welt in Hügel verwandeln?', () => { const { w, h, tiles } = W.map; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const t = tiles[y * w + x]; if (t === 6 || t === 7) setTile(x, y, 5); } log('⛏️', `${godName()} ebnet alle Gebirge der Welt ein.`); }) },
  { i: '🦠', n: 'Seuche', danger: true, f: () => ask('Eine Seuche über die Welt schicken? Viele werden sterben.', () => { let n = 0; for (const p of [...W.living]) if (p.alive && W.rng.chance(0.25)) { kill(p, 'Seuche des Gottes'); n++; } log('🦠', `${godName()} schickt eine Seuche. ${n} Menschen sterben.`); }) },
  { i: '🌋', n: 'Weltuntergang', danger: true, f: () => ask('Wirklich die Apokalypse auslösen? Fast alle sterben.', () => { let n = 0; for (const p of [...W.living]) if (p.alive && W.rng.chance(0.85)) { kill(p, 'Apokalypse'); n++; } UI.shake = 60; log('🌋', `Die Apokalypse! ${n} Menschen sterben.`); }) }
];
function brush(cx, cy, r, f) { for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r + 1) setTile(x, y, f(tileAt(x, y))); }
function godMeteor(tx, ty) {
  const x = tx * T + 8, y = ty * T + 8; let n = 0;
  for (const p of [...W.living]) if (p.alive && Math.hypot(p.x - x, p.y - y) < 4 * T) { kill(p, 'vom Meteor des Gottes getroffen'); n++; }
  for (const h of [...W.houses.values()]) if (Math.hypot(h.x * T - x, h.y * T - y) < 3 * T) h.ab = W.day;
  W.craters.push({ x, y }); fx('flash', '#ff8a1a', x, y, { life: 70, r: 90 }); UI.shake = 40;
  log('☄️', `${godName()} lässt einen Meteor einschlagen${n ? ` – ${n} Menschen sterben` : ''}.`, { x, y });
}
function givePowerMenu(p) {
  choose(`💫 Welche Kraft bekommt ${esc(p.first)}?`, POWER_KEYS.map(k => ({ t: `<span style="color:${POWERS[k].c}">■</span> ${POWERS[k].n}`, f: () => { p.power = k; p.plevel = Math.max(p.plevel || 0, 7); if (!p.role) p.role = p.kind > 0.5 ? 'hero' : 'villain'; if (typeof powerAwaken === 'function') powerAwaken(p); fx('flash', POWERS[k].c, p.x, p.y - 10, { life: 60, r: 40 }); log('💫', `${godName()} schenkt ${fullName(p)} die Kraft „${POWERS[k].n}“.`, { pid: p.id }); UI.selDirty = true; renderTab(true); } })));
}

// ---------- Körper übernehmen ----------
function possess(p) {
  if (!p || !p.alive) return;
  UI.possess = p.id; UI.follow = p.id; UI.tool = null; p.mission = null; p.tx = null; p.wait = 0; p.faith = Math.max(p.faith, 0.5);
  if (cam.z < 3) cam.z = 3;
  updateGodBar(); toast(`👁️ Du bist jetzt ${p.first}. Tippe auf die Karte, um zu laufen.`);
}
function unpossess() { UI.powerArm = null; UI.possess = null; UI.follow = null; updateGodBar(); }
// gibt true zurück, wenn der Tipp vom Gott-Modus verbraucht wurde
function godTap(wx, wy, person) {
  const tx = Math.floor(wx / T), ty = Math.floor(wy / T);
  if (UI.tool) {
    const tool = GOD_TOOLS.find(t => t.k === UI.tool);
    if (tool.person) { if (person) tool.person(person); else toast('Tippe auf einen Menschen.'); }
    else tool.tap(tx, ty);
    return true;
  }
  if (UI.possess) {
    const me = getP(UI.possess); if (!me || !me.alive) { unpossess(); return false; }
    if (UI.powerArm) { powerArmTap(me, wx, wy, person); return true; }
    if (person && person !== me) {
      const dateOpt = canDate(me, person) ? [{ t: '🌹 Date', f: () => { me.mission = { type: 'date', target: person.id, start: W.day, frames: 0 }; me.state = 'hunt'; } }] : [];
      choose(`Du bist ${esc(me.first)}. Was tust du mit <b>${esc(fullName(person))}</b>?`, [
        { t: '⚔️ Angreifen', cls: 'danger', f: () => { me.mission = { type: 'attack', target: person.id, start: W.day, frames: 0, scene: true }; me.state = 'hunt'; } },
        ...dateOpt,
        { t: '💘 Liebe gestehen', f: () => { me.mission = { type: 'love', target: person.id, start: W.day, frames: 0 }; me.state = 'hunt'; } },
        { t: '💬 Ansprechen', f: () => openChat(person) },
        { t: '🔍 Ansehen', f: () => select({ type: 'p', id: person.id }) }
      ]);
      return true;
    }
    if (person === me) { select({ type: 'p', id: me.id }); return true; }
    if (!WALK[tileAt(tx, ty)] && !['flight', 'wind', 'gravity'].includes(me.power)) { toast('Dort kannst du nicht hin.'); return true; }
    me.tx = wx; me.ty = wy; me.wait = 0; if (me.state !== 'hunt') me.state = 'idle';
    fx('icon', 'spark', wx, wy, { life: 20 });
    return true;
  }
  return false;
}
// Werkzeugleiste unten im Bild
function updateGodBar() {
  let bar = document.getElementById('godBar');
  if (!bar) { bar = document.createElement('div'); bar.id = 'godBar'; document.getElementById('viewWrap').appendChild(bar); }
  const me = UI.possess ? getP(UI.possess) : null;
  if (me) { bar.innerHTML = `<span>👁️ Du bist <b>${esc(me.first)}</b> – tippe zum Laufen, tippe Menschen an</span>${me.power ? '<button id="gbPower">✨<small>Kraft einsetzen</small></button>' : ''}<button id="gbLeave">Körper verlassen</button>`; bar.style.display = 'flex'; bar.querySelector('#gbLeave').onclick = unpossess; if (me.power) bar.querySelector('#gbPower').onclick = powerUseMenu; return; }
  if (!UI.godOpen) { bar.style.display = 'none'; return; }
  bar.style.display = 'flex';
  bar.innerHTML = GOD_TOOLS.map(t => `<button data-tool="${t.k}" class="${UI.tool === t.k ? 'on' : ''}" title="${t.n}">${t.i}<small>${t.n}</small></button>`).join('') + `<button id="gbMore">✨<small>Wunder</small></button>`;
  bar.querySelectorAll('[data-tool]').forEach(b => b.onclick = () => { UI.tool = UI.tool === b.dataset.tool ? null : b.dataset.tool; updateGodBar(); if (UI.tool) toast(GOD_TOOLS.find(t => t.k === UI.tool).n + ': tippe auf die Karte'); });
  bar.querySelector('#gbMore').onclick = () => choose('✨ Weltwunder', GOD_ACTIONS.map(a => ({ t: a.i + ' ' + a.n, cls: a.danger ? 'danger' : '', f: a.f })));
}
function toggleGodBar() { UI.godOpen = !UI.godOpen; if (!UI.godOpen) UI.tool = null; updateGodBar(); }
