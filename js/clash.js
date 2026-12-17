"use strict";
/* =====================================================================
   WORLD WATCHER – Kräfte im Kampf, Blut, Effekte (Update 5, in Arbeit)
   ===================================================================== */
const CLASH = { on: false };

// ----- Blut je nach Todesart: 0 natürlich, 1 Unfall, 2 getötet, 3 abgeschlachtet -----
function deathSeverity(cause, killer) {
  cause = cause || '';
  if ((killer && killer.power) || /Schlacht|hingerichtet|Räuber|Turnier|getötet von|Bestie/.test(cause)) return 3;
  if (killer || /ermordet|erschlagen|Blitz|Attentat|Eifersucht|Putsch|gefallen/.test(cause)) return 2;
  if (/Unfall|Meteor|Flut|Erdbeben|Vulkan|Seuche des Gottes/.test(cause)) return 1;
  return 0;
}
function deathBlood(p, cause, killer) {
  const sev = deathSeverity(cause, killer); if (!sev) return;
  if (sev >= 2) fx('blood', '#c4161c', p.x, p.y - 8, { life: 34 });
  fx('pool', 0, Math.round(p.x), Math.round(p.y), { life: 1200 + sev * 700, size: [0, 3, 5, 8][sev], seed: Math.random() * 1000 | 0 });
  if (isAdult(p)) fx('body', Object.assign({}, p.app), p.x, p.y - 2, { life: 900 + sev * 400, sev });
}

// ----- Kraft-Effekte in normalen Kämpfen -----
function powerFx(from, to) {
  if (!from.power || UI.fast()) return;
  const cat = powerCat(from.power), c = POWERS[from.power].c;
  FX.push({ kind: 'pfx', cat, c, x0: from.x, y0: from.y - 12, x: to.x, y: to.y - 10, lv: from.plevel || 5, life: 34, max: 34 });
  if (Math.random() < 0.35) say(from, W.rng.pick(POWER_MOVES[cat]) + '!', 1.6);
}
function hashPx(x, y, s) { const h = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return h - Math.floor(h); }
// gibt true zurück, wenn der Effekt hier gezeichnet wurde
function drawClashFx(g, f) {
  if (f.kind === 'campfire') return drawCampfire(g, f);
  if (f.kind === 'pool') { // pixelige Blutpfütze, die langsam wächst
    const grow = Math.min(1, (f.max - f.life) / 90), r = Math.max(1, f.size * grow), fade = Math.min(1, f.life / 150);
    g.globalAlpha = fade;
    for (let dy = -Math.ceil(r * 0.55); dy <= Math.ceil(r * 0.55); dy++) for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
      const e = (dx * dx) / (r * r) + (dy * dy) / (r * r * 0.3), n = hashPx(dx, dy, f.seed);
      if (e > 1 + (n - 0.5) * 0.6) continue;
      g.fillStyle = e > 0.7 ? '#5c0a0e' : n > 0.85 ? '#b3141b' : '#860f14';
      g.fillRect(f.x + dx, f.y + dy, 1, 1);
    }
    g.globalAlpha = 1; return true;
  }
  if (f.kind === 'body') { // liegender Körper, je nach Todesart blutig
    g.globalAlpha = Math.min(1, f.life / 60);
    g.save(); g.translate(Math.round(f.x), Math.round(f.y)); g.rotate(-Math.PI / 2); const s = personSprite(f.a, 0, 1); g.drawImage(s, -s.width + 2, -s.height / 2 - 2); g.restore();
    const sev = f.sev || 0;
    for (let i = 0; i < sev * 7; i++) { const hx = hashPx(i, 1, f.x), hy = hashPx(i, 2, f.y); g.fillStyle = hx > 0.5 ? '#9b1118' : '#6e0b10'; g.fillRect(Math.round(f.x - 9 + hx * 16), Math.round(f.y - 5 + hy * 6), 1, 1); }
    g.globalAlpha = 1; return true;
  }
  if (f.kind === 'pfx') { // Kraft-Angriff je Kategorie
    const k = 1 - f.life / f.max, px = lerp(f.x0, f.x, Math.min(1, k * 1.6)), py = lerp(f.y0, f.y, Math.min(1, k * 1.6)), big = 2 + f.lv * 0.35;
    g.fillStyle = f.c; g.strokeStyle = f.c;
    if (f.cat === 'bolt') { g.lineWidth = 1; g.beginPath(); g.moveTo(f.x0, f.y0); for (let i = 1; i <= 5; i++) g.lineTo(lerp(f.x0, f.x, i / 5) + (Math.random() - 0.5) * 6, lerp(f.y0, f.y, i / 5) + (Math.random() - 0.5) * 6); g.stroke(); }
    else if (f.cat === 'light' || f.cat === 'tech') { g.globalAlpha = 1 - k; g.fillRect(Math.min(f.x0, f.x), py - 1, Math.abs(f.x - f.x0), 2); g.globalAlpha = 1; }
    else if (f.cat === 'mind' || f.cat === 'space' || f.cat === 'dark') { g.lineWidth = 1; g.globalAlpha = 1 - k; g.beginPath(); g.arc(f.x, f.y, 2 + k * big * 3, 0, Math.PI * 2); g.stroke(); if (f.cat === 'dark') { g.fillStyle = '#1a0b2e'; g.fillRect(f.x - big, f.y - big, big * 2, big * 2); } g.globalAlpha = 1; }
    else { const r = Math.round(big); g.fillRect(Math.round(px - r / 2), Math.round(py - r / 2), r, r); g.fillStyle = '#fff8'; g.fillRect(Math.round(px), Math.round(py), 1, 1); if (k > 0.6) { g.globalAlpha = (1 - k) * 2; g.fillStyle = f.c; for (let i = 0; i < 6; i++) g.fillRect(Math.round(f.x + Math.cos(i) * k * 10), Math.round(f.y + Math.sin(i * 2) * k * 6), 1, 1); g.globalAlpha = 1; } }
    return true;
  }
  return false;
}

// =====================================================================
//  KAMPF-SZENE: zwei Kämpfer in groß, mit Attacken, HP-Balken und Effekten
// =====================================================================
const PLAIN_MOVES = ['Haymaker', 'Spinning Kick', 'Iron Fist', 'Rising Knee', 'Brawler Rush', 'Shoulder Slam'];
function clashStage(p) { return !isAdult(p) ? 0 : isElder(p) ? 2 : 1; }
// entscheidet den Kampf wie duel(), aber ohne Effekte; lethal = Sterbe-Chance oder null für normal
function clashDecide(a, b, lethal) {
  const sa = strength(a), sb = strength(b);
  const win = W.rng.chance(sa / (sa + sb)) ? a : b, lose = win === a ? b : a;
  const died = W.rng.chance(lethal != null ? lethal : powerDie(lose));
  return { win, lose, died };
}
function clashApply(r, why) {
  if (r.died) kill(r.lose, why === 'Turnier' ? `im Turnier gefallen gegen ${r.win.alias || fullName(r.win)}` : `getötet von ${r.win.alias || fullName(r.win)}`, r.win);
  else r.lose.agg *= 0.85;
}
// Szene abspielen. o: { why, lethal, title, onDone(r) }
function clashScene(a, b, o = {}) {
  const r = clashDecide(a, b, o.lethal);
  if (CLASH.on || UI.fast() || !document.body) { clashApply(r, o.why); o.onDone && o.onDone(r); return r; }
  CLASH.on = true;
  const prevSpeed = UI.speed; setSpeed(0);
  let box = document.getElementById('clashBox');
  if (!box) { box = document.createElement('div'); box.id = 'clashBox'; document.body.appendChild(box); }
  box.innerHTML = `<div class="clTitle">${o.title || '⚔️ Kampf!'}</div><canvas width="320" height="180"></canvas><button class="clSkip">Überspringen ⏭</button>`;
  box.classList.add('show');
  const cv = box.querySelector('canvas'), g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  // Ablauf: Treffer des Siegers und des Verlierers abwechselnd
  const nw = W.rng.int(3, 4), nl = W.rng.int(1, 3), seq = [];
  const loseDmg = W.rng.range(25, 80);
  for (let i = 0; i < nl; i++) seq.push({ att: r.lose, def: r.win, dmg: loseDmg / nl });
  for (let i = 0; i < nw - 1; i++) seq.splice(W.rng.int(0, seq.length), 0, { att: r.win, def: r.lose, dmg: 0 });
  seq.push({ att: r.win, def: r.lose, dmg: 0, fin: true });
  const winHits = seq.filter(s => s.att === r.win); winHits.forEach((s, i) => s.dmg = i === winHits.length - 1 ? 100 : 100 / winHits.length * (0.7 + W.rng.next() * 0.5));
  let acc = 0; for (const s of winHits) { s.dmg = Math.min(s.dmg, 100 - acc); acc += s.dmg; } winHits[winHits.length - 1].dmg += 100 - acc;
  for (const s of seq) { const cat = s.att.power ? powerCat(s.att.power) : null; s.cat = cat || 'plain'; s.c = s.att.power ? POWERS[s.att.power].c : '#e8d8b0'; s.name = cat ? W.rng.pick(POWER_MOVES[cat]) : W.rng.pick(PLAIN_MOVES); }
  const F = [a, b].map((p, i) => ({ p, hp: 100, shown: 100, x: i ? 236 : 84, side: i, flash: 0, dead: false }));
  const fOf = p => F[p === a ? 0 : 1];
  const stars = []; for (let i = 0; i < 40; i++) stars.push([W.rng.int(0, 319), W.rng.int(0, 100)]);
  const sky = o.why === 'Turnier' ? ['#2a1840', '#5a2e5a'] : ['#101a33', '#3a2a4a'];
  let step = 0, t = 0, shake = 0, done = false, parts = [];
  const finish = () => {
    if (done) return; done = true; box.classList.remove('show'); box.innerHTML = ''; CLASH.on = false;
    setSpeed(prevSpeed || 1); clashApply(r, o.why); o.onDone && o.onDone(r);
  };
  box.querySelector('.clSkip').onclick = finish;
  const MOVE = 62;
  function burst(x, y, c, n) { for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.8) * 3, c, l: 20 + Math.random() * 20 }); }
  function drawFighter(f, ox) {
    const p = f.p, spr = personSprite(p.app, f.walk ? 1 + ((t >> 3) & 1) : 0, clashStage(p)), sc = 3;
    const w = spr.width * sc, h = spr.height * sc, x = Math.round(f.x + (ox || 0) - w / 2), y = 150 - h;
    g.save();
    if (f.dead) { g.translate(f.x, 150); g.rotate(f.side ? Math.PI / 2 : -Math.PI / 2); g.drawImage(spr, -w / 2, -h, w, h); g.restore(); return; }
    if (p.power) { g.fillStyle = POWERS[p.power].c; for (let i = 0; i < 10; i++) { const ph = (t * 1.5 + i * 17) % 60; g.globalAlpha = 1 - ph / 60; g.fillRect(x + ((i * 37 + (t >> 3)) % (w + 8)) - 4, y + h - ph * (h / 50), 2, 2); } g.globalAlpha = 1; }
    if (f.side) { g.translate(x + w, y); g.scale(-1, 1); g.drawImage(spr, 0, 0, w, h); } else g.drawImage(spr, x, y, w, h);
    g.restore();
    if (f.flash > 0) {
      const wc = document.createElement('canvas'); wc.width = spr.width; wc.height = spr.height; const wg = wc.getContext('2d');
      wg.drawImage(spr, 0, 0); wg.globalCompositeOperation = 'source-in'; wg.fillStyle = '#fff'; wg.fillRect(0, 0, wc.width, wc.height);
      g.save(); g.globalAlpha = f.flash / 12; if (f.side) { g.translate(x + w, y); g.scale(-1, 1); g.drawImage(wc, 0, 0, w, h); } else g.drawImage(wc, x, y, w, h); g.restore(); f.flash--;
    }
  }
  function drawBar(f) {
    const x = f.side ? 172 : 8, wd = 140; f.shown = lerp(f.shown, f.hp, 0.12);
    g.fillStyle = '#000a'; g.fillRect(x, 8, wd, 22);
    g.fillStyle = '#3a0a0a'; g.fillRect(x + 2, 20, wd - 4, 7);
    g.fillStyle = '#ffd24a'; g.fillRect(x + 2, 20, (wd - 4) * f.shown / 100, 7);
    g.fillStyle = f.hp > 40 ? '#5be36b' : f.hp > 15 ? '#ffb02e' : '#ff4040'; g.fillRect(x + 2, 20, (wd - 4) * f.hp / 100, 7);
    g.fillStyle = '#fff'; g.font = 'bold 8px monospace'; g.textAlign = f.side ? 'right' : 'left';
    const lbl = (f.p.alias || fullName(f.p)) + (f.p.power ? ' · ' + POWERS[f.p.power].n + ' ' + f.p.plevel : '');
    g.fillText(lbl.slice(0, 30), f.side ? x + wd - 3 : x + 3, 17);
  }
  function drawEffect(s, k) { // k 0..1 Weg des Angriffs
    const A = fOf(s.att), D = fOf(s.def), x0 = A.x + (A.side ? -14 : 14), y0 = 112, x1 = D.x, y1 = 112, c = s.c;
    const px = lerp(x0, x1, k), py = lerp(y0, y1, k) - Math.sin(k * Math.PI) * 10;
    g.fillStyle = c; g.strokeStyle = c;
    switch (s.cat) {
      case 'fire': for (let i = 0; i < 8; i++) { g.fillStyle = i % 3 ? c : '#ffe08a'; g.fillRect(px - i * (A.side ? -3 : 3) - 2, py + Math.sin(t + i) * 2 - 2, 6 - i * 0.6, 6 - i * 0.6); } g.fillStyle = '#fff6'; g.fillRect(px - 2, py - 2, 4, 4); break;
      case 'ice': for (let i = 0; i < 3; i++) { g.fillStyle = i ? c : '#ffffff'; g.fillRect(px - i * 9 * (A.side ? -1 : 1), py - 4 + i * 4, 9, 2); } break;
      case 'bolt': g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y0); for (let i = 1; i <= 7; i++) { const q = Math.min(k, i / 7); g.lineTo(lerp(x0, x1, q), y0 + (Math.random() - 0.5) * 18); } g.stroke(); break;
      case 'water': case 'wind': g.lineWidth = 2; g.globalAlpha = 0.8; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(px, py, 6 + i * 5, s.cat === 'wind' ? t * 0.3 + i : -1, s.cat === 'wind' ? t * 0.3 + i + 2 : 1); g.stroke(); } g.globalAlpha = 1; break;
      case 'light': case 'tech': g.globalAlpha = 0.9; g.fillRect(Math.min(x0, px), y0 - (s.cat === 'light' ? 4 : 1), Math.abs(px - x0), s.cat === 'light' ? 8 : 2); g.fillStyle = '#fff'; g.fillRect(Math.min(x0, px), y0 - 1, Math.abs(px - x0), 2); g.globalAlpha = 1; break;
      case 'mind': g.lineWidth = 1; for (let i = 0; i < 4; i++) { g.globalAlpha = 1 - i * 0.2; g.beginPath(); g.arc(x1, y1, (k * 40 + i * 8) % 40, 0, Math.PI * 2); g.stroke(); } g.globalAlpha = 1; break;
      case 'dark': { const rr = 4 + k * 20; g.fillStyle = '#12061f'; g.beginPath(); g.arc(x1, y1, rr, 0, Math.PI * 2); g.fill(); g.lineWidth = 2; g.strokeStyle = c; g.stroke(); break; }
      case 'nature': for (let i = 0; i < 6; i++) { const hh = k * (20 + i * 6); g.fillStyle = i % 2 ? '#3f9b3a' : c; g.fillRect(x1 - 12 + i * 5, 150 - hh, 3, hh); } break;
      case 'space': g.lineWidth = 1; g.globalAlpha = 1 - k; g.beginPath(); g.arc(x0, y0, k * 20, 0, Math.PI * 2); g.stroke(); g.globalAlpha = k; g.beginPath(); g.arc(x1, y1, (1 - k) * 20, 0, Math.PI * 2); g.stroke(); g.globalAlpha = 1; break;
      case 'heal': for (let i = 0; i < 6; i++) { g.fillStyle = '#7dffa1'; g.fillRect(A.x - 10 + i * 4, 140 - ((t * 2 + i * 9) % 50), 2, 2); } g.fillStyle = c; g.fillRect(px - 3, py - 3, 6, 6); break;
      case 'spirit': { const ss = personSprite({ skin: 2, hair: 0, style: 'irokese', shirt: c, pants: c, beard: false, era: 4 }, 1, 1); g.globalAlpha = 0.6; g.drawImage(ss, px - 20, 150 - 66, 48, 66); g.globalAlpha = 1; for (let i = 0; i < 5; i++) g.fillRect(px + (A.side ? -20 : 20) + Math.random() * 10, 100 + Math.random() * 30, 4, 4); break; }
      default: { // phys / ohne Kraft: Faust-Schlag-Linien
        g.globalAlpha = 0.85; for (let i = 0; i < 4; i++) g.fillRect(px - (A.side ? -1 : 1) * (6 + i * 7), py - 6 + i * 4, 6, 1); g.globalAlpha = 1; g.fillStyle = s.cat === 'phys' ? c : '#fff'; g.fillRect(px - 3, py - 3, 6, 6);
      }
    }
  }
  function frame() {
    if (done) return;
    t++;
    const s = seq[step], k = t / MOVE;
    g.save(); if (shake > 0) { g.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake); shake *= 0.85; if (shake < 0.5) shake = 0; }
    // Hintergrund
    const gr = g.createLinearGradient(0, 0, 0, 150); gr.addColorStop(0, sky[0]); gr.addColorStop(1, sky[1]); g.fillStyle = gr; g.fillRect(-10, -10, 340, 170);
    g.fillStyle = '#fff8'; for (const [sx, sy] of stars) if ((sx + t >> 4) % 7) g.fillRect(sx, sy, 1, 1);
    g.fillStyle = o.why === 'Turnier' ? '#6b6b7a' : '#2f5a28'; g.fillRect(-10, 150, 340, 40);
    g.fillStyle = o.why === 'Turnier' ? '#8a8a9a' : '#3e7a33'; for (let x = 0; x < 320; x += 8) g.fillRect(x + ((x >> 3) % 2) * 2, 150, 4, 2);
    if (s) {
      const A = fOf(s.att), D = fOf(s.def), dir = A.side ? -1 : 1;
      // Ansturm bei Nahkampf, Teleport bei Raum
      let ox = 0;
      if ((s.cat === 'phys' || s.cat === 'plain') && k > 0.15 && k < 0.6) ox = dir * Math.sin((k - 0.15) / 0.45 * Math.PI) * 90;
      A.walk = k < 0.6;
      for (const f of F) drawFighter(f, f === A ? ox : 0);
      if (k < 0.3) { g.fillStyle = s.c; g.globalAlpha = 0.5 + Math.sin(t) * 0.3; g.fillRect(A.x - 22, 150 - 4 - k * 60, 44, 2); g.globalAlpha = 1; }
      if (k >= 0.25 && k < 0.6) drawEffect(s, (k - 0.25) / 0.35);
      if (t === Math.round(MOVE * 0.6)) { D.hp = Math.max(0, D.hp - s.dmg); D.flash = 12; shake = s.fin ? 10 : 5; burst(D.x, 110, s.c, s.fin ? 40 : 18); burst(D.x, 110, '#c4161c', s.fin && r.died ? 25 : 4); }
      // Attacken-Name als Banner
      if (k < 0.75) { g.font = 'bold 13px monospace'; g.textAlign = 'center'; const nm = s.name.toUpperCase() + '!'; g.fillStyle = '#000'; g.fillText(nm, 161, 57); g.fillStyle = s.c; g.fillText(nm, 160, 56); }
      if (t >= MOVE) { t = 0; step++; A.walk = false; if (step >= seq.length) { fOf(r.lose).dead = true; } }
    } else {
      for (const f of F) drawFighter(f, 0);
      g.font = 'bold 14px monospace'; g.textAlign = 'center'; g.fillStyle = '#000';
      const txt = r.died ? tr(`${r.lose.first} ist gefallen!`) : tr(`${r.win.first} gewinnt!`);
      g.fillText(txt, 161, 61); g.fillStyle = '#ffd24a'; g.fillText(txt, 160, 60);
      if (t > 150) { g.restore(); finish(); return; }
    }
    for (const q of parts) { q.x += q.vx; q.y += q.vy; q.vy += 0.15; q.l--; g.fillStyle = q.c; g.fillRect(Math.round(q.x), Math.round(q.y), 2, 2); }
    parts = parts.filter(q => q.l > 0 && q.y < 152);
    for (const f of F) drawBar(f);
    g.restore();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return r;
}

// =====================================================================
//  TURNIER DER KRÄFTE (alle 10 Jahre, abschaltbar)
// =====================================================================
function clashYearly() {
  // Altersnormen: einmalige Meldung, wenn große Altersunterschiede unüblich werden
  if (!W.flags.ageNorm && W.towns.some(t => !t.dead && t.tech >= 3)) { W.flags.ageNorm = 1; log('⚖️', 'Die Zeiten ändern sich: Große Altersunterschiede bei Paaren gelten jetzt als unüblich.'); }
  if (W.cfg.tourney === false || year() % 10 !== 0) return;
  const live = W.towns.filter(t => !t.dead);
  const fit = p => p.alive && isAdult(p) && !isElder(p) && p.state !== 'battle' && p.id !== UI.possess;
  const picks = new Set();
  for (const t of live) { const best = t.members.filter(fit).sort((x, y) => strength(y) - strength(x))[0]; if (best) picks.add(best); }
  for (const p of W.living.filter(p => fit(p) && p.power).sort((x, y) => strength(y) - strength(x)).slice(0, 8)) picks.add(p);
  let fighters = [...picks].sort((x, y) => strength(y) - strength(x));
  const size = fighters.length >= 8 ? 8 : fighters.length >= 4 ? 4 : 0;
  if (!size) return;
  fighters = fighters.slice(0, size); W.rng.shuffle ? W.rng.shuffle(fighters) : fighters.sort(() => W.rng.next() - 0.5);
  W.flags.tourneys = (W.flags.tourneys || 0) + 1;
  log('🏟️', `Das ${W.flags.tourneys}. Turnier der Kräfte beginnt! ${size} Kämpfer aus aller Welt treten an.`);
  let round = fighters;
  while (round.length > 2) {
    const next = [];
    for (let i = 0; i < round.length; i += 2) { const r = clashDecide(round[i], round[i + 1], 0.06); clashApply(r, 'Turnier'); if (r.died) log('🩸', `${fullName(r.lose)} stirbt im Turnier durch ${nameAlias(r.win)}.`, { pid: r.win.id }); next.push(r.win); }
    round = next;
  }
  const [x, y] = round;
  const crown = r => {
    const ch = r.win; ch.champ = (ch.champ || 0) + 1; ch.faith = clamp(ch.faith + 0.1, 0, 1);
    if (ch.power && ch.plevel < 10 && W.rng.chance(0.5)) ch.plevel++;
    const t = W.towns[ch.town];
    log('🏆', `${nameAlias(ch)}${t ? ' aus ' + t.name : ''} gewinnt das Turnier der Kräfte und besiegt ${fullName(r.lose)} im Finale!${ch.champ > 1 ? ` (${ch.champ}. Sieg)` : ''}`, { pid: ch.id });
    if (r.died) log('🩸', `${fullName(r.lose)} stirbt im Finale.`, { pid: r.lose.id });
    UI.selDirty = true;
  };
  if (!UI.fast() && UI.speed <= 3 && !CLASH.on) clashScene(x, y, { why: 'Turnier', lethal: 0.06, title: `🏟️ Turnier der Kräfte – Finale<br><small>${esc(fullName(x))} vs. ${esc(fullName(y))}</small>`, onDone: crown });
  else { const r = clashDecide(x, y, 0.06); clashApply(r, 'Turnier'); crown(r); }
}

// =====================================================================
//  LIEBE: Dates, Zuneigung, zusammenkommen
// =====================================================================
function ageNorm(t) { const e = t ? Math.floor(t.tech) : 0; return e <= 1 ? 2 : e === 2 ? 1.5 : 1; }
function canDate(p, q) { return p && q && p !== q && isAdult(p) && isAdult(q) && !related(p, q); }
function attracted(p, q) { // passt die Orientierung?
  const same = p.sex === q.sex;
  return q.orient === 'same' ? same : !same;
}
const DATE_SPOTS = [['ein Picknick am See', 'ein Spaziergang unter den Sternen', 'ein Abend am Lagerfeuer', 'ein Tanz auf dem Dorffest'], ['ein Ausflug ins Kino', 'ein Essen im Restaurant', 'ein Abend im Café', 'eine Fahrt durch die Stadt']];
function dateResult(p, q) {
  q.likes = q.likes || {}; const before = q.likes[p.id] || 0;
  const t = W.towns[p.town], spot = W.rng.pick(DATE_SPOTS[t && t.tech >= 3 ? 1 : 0]);
  fx('icon', 'heart', (p.x + q.x) / 2, Math.min(p.y, q.y) - 28);
  if (p.partner === q.id) { say(q, W.rng.pick(['Ich liebe dich!', 'Mit dir ist jeder Tag schön.', 'Für immer?'])); log('🌹', `${fullName(p)} und ${fullName(q)} haben ein romantisches Date: ${spot}.`, { pid: p.id }); return; }
  if (!attracted(p, q)) { say(q, 'Ich mag dich… aber nur als Freund.'); fx('icon', 'broken', q.x, q.y - 26); log('🌹', `Date mit ${fullName(q)}: ${spot}. Leider nur Freundschaft.`, { pid: p.id }); return; }
  const chance = clamp(0.55 + q.kind * 0.15 + (q.partner != null ? -0.3 : 0) + before * 0.08, 0.1, 0.9);
  if (W.rng.chance(chance)) {
    q.likes[p.id] = before + 1;
    say(q, W.rng.pick(['Das war schön!', 'Gerne wieder!', 'Du bist süß…', 'Ich hatte lange nicht so viel Spaß.']));
    log('🌹', `Date mit ${fullName(q)}: ${spot}. Es läuft gut! (Zuneigung ${Math.min(3, before + 1)}/3)`, { pid: p.id });
    if (before + 1 >= 2 && p.id === UI.possess) {
      ask(`💍 ${esc(q.first)} mag dich sehr. Wollt ihr zusammenkommen?`, () => {
        if (!p.alive || !q.alive) return;
        const ok = q.partner == null || W.rng.chance(0.35 + (before + 1) * 0.1);
        if (!ok) { say(q, 'Ich kann nicht… ich bin schon vergeben.'); log('💔', `${fullName(q)} bleibt bei ${fullName(getP(q.partner))}.`, { pid: p.id }); return; }
        for (const x of [p, q]) { const old = getP(x.partner); if (old && old.alive && old !== p && old !== q) separate(x, old); }
        marry(p, q); say(q, 'Ja! Ich will!');
        log('💞', `${fullName(p)} und ${fullName(q)} sind jetzt ein Paar!`, { pid: p.id });
      }, '💍 Ja, zusammenkommen', 'Noch nicht', false);
    }
  } else {
    q.likes[p.id] = Math.max(0, before - 0.5);
    say(q, W.rng.pick(['Hmm… das war seltsam.', 'Ich muss jetzt nach Hause.', 'Vielleicht ein andermal.']));
    fx('icon', 'broken', q.x, q.y - 26);
    log('🌹', `Date mit ${fullName(q)}: ${spot}. Es wird eher peinlich…`, { pid: p.id });
  }
}

// =====================================================================
//  KRÄFTE IM ALLTAG (wenn du jemanden übernommen hast)
// =====================================================================
function amaze(me, r, line) { for (const q of W.living) if (q.alive && q !== me && Math.hypot(q.x - me.x, q.y - me.y) < r) { q.faith = clamp(q.faith + 0.03, 0, 1); if (W.rng.chance(0.3)) say(q, line || W.rng.pick(['Wow!', 'Unglaublich!', 'Wie macht er das?!', 'Magie!']), 2); } }
function nearPeople(x, y, r) { return W.living.filter(q => q.alive && Math.hypot(q.x - x, q.y - y) < r); }
function powerUses(me) {
  const cat = powerCat(me.power), c = POWERS[me.power].c, U = [];
  const G = (t, f) => U.push({ t, tap: 'ground', f }), P = (t, f) => U.push({ t, tap: 'person', f }), S = (t, f) => U.push({ t, f });
  if (cat === 'fire') { G('🔥 Lagerfeuer anzünden', (x, y, wx, wy) => { fx('campfire', 0, wx, wy, { life: 3600 }); amaze(me, 80, 'Ein Feuer! Wie gemütlich.'); say(me, 'Setzt euch ans Feuer!'); }); S('🎆 Feuerwerk', () => { for (let i = 0; i < 5; i++) fx('flash', ['#ff8a1a', '#ffd24a', '#ff4d6d'][i % 3], me.x + W.rng.int(-30, 30), me.y - 40 - W.rng.int(0, 30), { life: 50, r: 25 }); amaze(me, 120); }); }
  if (cat === 'ice') G('❄️ Wasser gefrieren lassen', (x, y) => { let n = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (dx * dx + dy * dy <= 5 && isWaterT(tileAt(x + dx, y + dy)) && setTile(x + dx, y + dy, 12)) n++; if (n) { amaze(me, 90, 'Das Wasser ist gefroren!'); fx('flash', c, x * T + 8, y * T + 8, { life: 40, r: 40 }); } else toast('Tippe auf Wasser.'); });
  if (cat === 'water') { G('💧 Teich erschaffen', (x, y) => { if (setTile(x, y, 1)) { fx('flash', c, x * T + 8, y * T + 8, { life: 40, r: 30 }); amaze(me, 80, 'Frisches Wasser!'); } }); S('🌧️ Regen für die Felder', () => { const t = W.towns[me.town]; if (t) t.food += 40; fx('flash', c, me.x, me.y - 30, { life: 60, r: 60 }); amaze(me, 120, 'Regen! Die Ernte ist gerettet!'); }); }
  if (cat === 'bolt') { G('⚡ Blitz in den Himmel', (x, y, wx, wy) => { fx('bolt', 0, wx, wy, { life: 26 }); fx('flash', '#fff6a0', wx, wy - 10, { life: 40, r: 50 }); UI.shake = 10; amaze(me, 120); }); S('💡 Stadt mit Strom versorgen', () => { const t = W.towns[me.town]; if (t) t.tech = Math.min(MAXERA + 0.99, t.tech + 0.1); fx('flash', c, me.x, me.y - 10, { life: 50, r: 50 }); amaze(me, 100, 'Licht! Überall Licht!'); }); }
  if (cat === 'wind' || cat === 'space') G(cat === 'wind' ? '🌪️ Mit dem Wind springen' : '🌀 Teleportieren', (x, y, wx, wy) => { fx('flash', c, me.x, me.y - 10, { life: 30, r: 25 }); me.x = wx; me.y = wy; me.tx = null; fx('flash', c, wx, wy - 10, { life: 30, r: 25 }); });
  if (cat === 'phys') { G('💥 Berg zertrümmern', (x, y) => { let n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const tt = tileAt(x + dx, y + dy); if ((tt === 6 || tt === 7 || tt === 5) && setTile(x + dx, y + dy, tt === 7 ? 6 : tt === 6 ? 5 : 3)) n++; } if (n) { UI.shake = 20; fx('flash', '#c8b08a', x * T + 8, y * T + 8, { life: 40, r: 45 }); amaze(me, 120, 'Er hat den Berg zertrümmert!'); } else toast('Tippe auf einen Berg oder Hügel.'); }); S('🏗️ Beim Hausbau helfen', () => { const t = W.towns[me.town]; const h = t ? buildHouse(t) : null; if (h != null) { amaze(me, 100, 'Ein Haus in Sekunden!'); fx('flash', c, me.x, me.y - 10, { life: 30, r: 30 }); } else toast('Hier ist kein Platz für ein Haus.'); }); }
  if (cat === 'nature') { G('🌳 Wald wachsen lassen', (x, y) => brush(x, y, 1, t => isWaterT(t) || t === 6 || t === 7 ? t : 4)); G('🌸 Blumen blühen lassen', (x, y) => brush(x, y, 1, t => isWaterT(t) ? t : 15)); }
  if (cat === 'mind' || cat === 'space' || me.power === 'magnet' || me.power === 'gravity') P('🪨 Mit Telekinese hochheben', (x, y, wx, wy, q) => { q.lev = frameNo + 240; say(q, W.rng.pick(['Hiilfe! Lass mich runter!', 'Ich fliege?!', 'Wahnsinn!'])); amaze(me, 90); });
  if (cat === 'mind') { P('🌀 Gedankenkontrolle: folge mir', (x, y, wx, wy, q) => { q.ctrl = { by: me.id, until: W.day + 90 }; q.faith = clamp(q.faith + 0.2, 0, 1); say(q, 'Ja, Meister…'); fx('flash', c, q.x, q.y - 12, { life: 30, r: 20 }); }); P('😌 Beruhigen', (x, y, wx, wy, q) => { q.agg = Math.max(0, q.agg - 0.3); q.grudge = null; say(q, 'Ich… bin plötzlich ganz ruhig.'); }); }
  if (cat === 'dark') S('😱 Furcht verbreiten', () => { for (const q of nearPeople(me.x, me.y, 90)) if (q !== me) { q.tx = q.x + (q.x - me.x) * 2; q.ty = q.y + (q.y - me.y) * 2; if (!WALK[tileAtPx(q.tx, q.ty)]) q.tx = null; if (W.rng.chance(0.4)) say(q, 'Lauft!', 2); } fx('flash', '#1a0b2e', me.x, me.y - 10, { life: 50, r: 70 }); });
  if (cat === 'light') S('✨ Hell erstrahlen', () => { fx('flash', c, me.x, me.y - 10, { life: 70, r: 80 }); amaze(me, 120, 'Ein Engel!'); });
  if (cat === 'heal') P('💚 Heilen', (x, y, wx, wy, q) => { if (isFinite(q.L)) q.L = Math.max(q.L, age(q) + 10); q.faith = clamp(q.faith + 0.15, 0, 1); fx('flash', '#7dffa1', q.x, q.y - 10, { life: 50, r: 30 }); say(q, 'Ich fühle mich wie neu!'); });
  if (cat === 'tech') S('⚙️ Eine Erfindung bauen', () => { const t = W.towns[me.town]; if (t) t.tech = Math.min(MAXERA + 0.99, t.tech + 0.15); fx('flash', c, me.x, me.y - 10, { life: 40, r: 30 }); log('⚙️', `${fullName(me)} baut mit der Kraft „${POWERS[me.power].n}“ eine neue Erfindung${t ? ' für ' + t.name : ''}.`, { pid: me.id }); });
  if (cat === 'spirit') S('👻 Geist erscheinen lassen', () => { fx('flash', c, me.x, me.y - 20, { life: 60, r: 40 }); amaze(me, 100, 'Ein Geist?!'); });
  S('💪 Kraft vorführen', () => { fx('flash', c, me.x, me.y - 10, { life: 50, r: 40 }); me.atk = 18; say(me, W.rng.pick(POWER_MOVES[cat]) + '!'); amaze(me, 100); });
  return U;
}
function powerUseMenu() {
  const me = getP(UI.possess); if (!me || !me.power) return;
  choose(`✨ ${esc(me.first)}: ${POWERS[me.power].n} (Stufe ${me.plevel}) – was willst du tun?`, powerUses(me).map(u => ({ t: u.t, f: () => {
    if (!u.tap) { u.f(); return; }
    UI.powerArm = u; toast(u.tap === 'person' ? 'Tippe auf einen Menschen.' : 'Tippe auf einen Ort auf der Karte.');
  } })));
}
// wird aus godTap aufgerufen, wenn eine Kraft „scharf“ ist
function powerArmTap(me, wx, wy, person) {
  const u = UI.powerArm; UI.powerArm = null;
  if (u.tap === 'person') { if (!person || person === me) { toast('Tippe auf einen Menschen.'); UI.powerArm = u; return; } u.f(0, 0, wx, wy, person); return; }
  u.f(Math.floor(wx / T), Math.floor(wy / T), wx, wy);
}
// pro Bild: Gedankenkontrolle (folgen)
function clashFrame() {
  if (!W || UI.speed === 0) return;
  if (frameNo % 20) return;
  for (const q of W.living) if (q.ctrl) {
    const m = getP(q.ctrl.by);
    if (!q.alive || !m || !m.alive || W.day > q.ctrl.until) { q.ctrl = null; continue; }
    if (Math.hypot(m.x - q.x, m.y - q.y) > 14) { q.tx = m.x + W.rng.int(-10, 10); q.ty = m.y + W.rng.int(-6, 6); q.wait = 0; }
  }
}
// Lagerfeuer zeichnen (true = gezeichnet)
function drawCampfire(g, f) {
  const x = Math.round(f.x), y = Math.round(f.y), a = Math.min(1, f.life / 120);
  g.globalAlpha = a * (0.18 + Math.sin(frameNo * 0.2) * 0.04); g.fillStyle = '#ffb347'; g.beginPath(); g.arc(x, y - 3, 14, 0, Math.PI * 2); g.fill();
  g.globalAlpha = a; g.fillStyle = '#5a3620'; g.fillRect(x - 5, y - 1, 10, 2); g.fillStyle = '#3e2414'; g.fillRect(x - 4, y - 2, 3, 1); g.fillRect(x + 1, y, 3, 1);
  for (let i = 0; i < 6; i++) { const h = hashPx(i, frameNo >> 2, x); g.fillStyle = h > 0.6 ? '#ffe08a' : h > 0.3 ? '#ff8a1a' : '#e0401a'; g.fillRect(x - 3 + i, y - 2 - Math.round(h * 6) - (i === 2 || i === 3 ? 2 : 0), 1, Math.round(1 + h * 3)); }
  if ((frameNo >> 3) % 3 === 0) { g.fillStyle = '#9998'; g.fillRect(x + ((frameNo >> 4) % 3) - 1, y - 12 - ((frameNo >> 1) % 8), 1, 1); }
  g.globalAlpha = 1; return true;
}
