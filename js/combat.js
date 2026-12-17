"use strict";
/* =====================================================================
   WORLD WATCHER – Schlachten, Kämpfe Mann gegen Mann, Aufträge des Gottes
   ===================================================================== */

// ----- Schlachten -----
function startBattle(a, b) {
  const pickF = t => {
    const cand = t.members.filter(p => p.alive && isAdult(p) && !isElder(p) && p.state !== 'travel' && !p.prophet);
    cand.sort((x, y) => strength(y) - strength(x));
    return cand.slice(0, clamp(Math.round(cand.length * 0.35), 1, 18));
  };
  const fa = pickF(a), fb = pickF(b); if (!fa.length || !fb.length) return;
  const def = W.rng.chance(0.5) ? b : a, att = def === a ? b : a;
  const bx = lerp(att.x, def.x, 0.7) * T + 8, by = lerp(att.y, def.y, 0.7) * T + 8;
  const bt = { a: a.id, b: b.id, x: bx, y: by, t: 0, fa: fa.map(p => p.id), fb: fb.map(p => p.id), la: 0, lb: 0 };
  // Aufstellung: zwei Reihen, die aufeinander zulaufen
  const side = (list, dir) => list.forEach((p, i) => { p.state = 'battle'; p.hp = 2 + Math.round(strength(p) / 3); p.foe = null; p.atkCd = W.rng.int(20, 60); p.tx = bx + dir * (34 + (i % 3) * 8) + W.rng.range(-4, 4); p.ty = by + (Math.floor(i / 3) - 2) * 9 + W.rng.range(-3, 3); p.wait = 0; });
  side(fa, -1); side(fb, 1);
  W.battles.push(bt); W.cur.battles++;
  if (!UI.fast()) log('⚔️', `Die Heere von ${a.name} und ${b.name} ziehen in die Schlacht!`, { x: bx, y: by });
}
function battleSides(bt) { return [bt.fa.map(getP).filter(p => p && p.alive && p.state === 'battle'), bt.fb.map(getP).filter(p => p && p.alive && p.state === 'battle')]; }
// wird jedes Bild aufgerufen (im Zeitraffer sofort entschieden)
function battleTick(bt) {
  if (UI.turbo()) return battleResolve(bt);
  bt.t++;
  const [A, B] = battleSides(bt);
  if (!A.length || !B.length || bt.t > 2600) return battleEnd(bt, A, B);
  if (bt.t < 70) return false; // Aufmarsch
  for (const [mine, foes, isA] of [[A, B, true], [B, A, false]]) {
    for (const p of mine) {
      let f = getP(p.foe);
      if (!f || !f.alive || f.state !== 'battle') { f = null; let bd = 1e9; for (const q of foes) { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; f = q; } } p.foe = f ? f.id : null; }
      if (!f) continue;
      const dx = f.x - p.x, dy = f.y - p.y, d = Math.hypot(dx, dy);
      p.flip = dx < 0;
      const ranged = p.power && d < 80;
      if (d > 11 && !(ranged && d < 60)) { p.tx = f.x - Math.sign(dx || 1) * 8; p.ty = f.y + (p.id % 3 - 1) * 2; continue; }
      p.tx = null; p.walking = false;
      if (--p.atkCd > 0) continue;
      p.atkCd = W.rng.int(28, 60); p.atk = 18;
      if (p.power) powerFx(p, f); else if (ranged && d >= 11) fxProj(p, f); else fx('slash', 0, f.x, f.y - 10, { life: 12 });
      const sp = strength(p), sf = strength(f);
      if (W.rng.chance(clamp(sp / (sp + sf) * 0.85, 0.15, 0.9))) {
        fx('blood', '#c4161c', f.x, f.y - 10, { life: 30 });
        f.hp -= 1 + (W.rng.chance(0.25) ? 1 : 0);
        if (f.hp <= 0) {
          const where = W.towns[isA ? bt.b : bt.a];
          kill(f, `gefallen in der Schlacht gegen ${where ? where.name : 'den Feind'} (durch ${fullName(p)})`, p);
          if (isA) bt.lb++; else bt.la++;
          if (f.role || f.fav || p.fav) log('⚔️', `${nameAlias(p)} erschlägt ${nameAlias(f)} in der Schlacht.`, { pid: p.id });
        }
      }
    }
  }
  return false;
}
function battleResolve(bt) {
  const [A, B] = battleSides(bt);
  const rounds = Math.max(A.length, B.length);
  for (let k = 0; k < rounds; k++) { const x = A[k % A.length], y = B[k % B.length]; if (x && y && x.alive && y.alive) { const r = duel(x, y, 'Krieg'); if (r.died) { if (r.lose === x) bt.la++; else bt.lb++; } } }
  return battleEnd(bt, A, B);
}
function battleEnd(bt) {
  const all = [...bt.fa, ...bt.fb].map(getP).filter(p => p && p.alive);
  for (const p of all) { if (p.state === 'battle') p.state = 'idle'; p.tx = null; p.wait = W.rng.int(10, 60); p.foe = null; p.hp = null; }
  const ta = W.towns[bt.a], tb = W.towns[bt.b];
  if (bt.la + bt.lb > 0) log('⚔️', `Schlacht zwischen ${ta.name} und ${tb.name}: ${ta.name} verliert ${bt.la}, ${tb.name} verliert ${bt.lb}.`, { x: bt.x, y: bt.y });
  recountTowns();
  for (const [win, lose] of [[ta, tb], [tb, ta]]) if (!win.dead && !lose.dead && lose.stat.adults <= 2 && win.stat.adults > 3) conquer(win, lose);
  return true;
}
function conquer(win, lose) {
  for (const p of lose.members) if (p.alive) p.town = win.id;
  for (const h of W.houses.values()) if (h.town === lose.id) h.town = win.id;
  lose.dead = true; lose.conquered = win.id; W.occ[lose.y * W.map.w + lose.x] = 0;
  endWarsOf(lose.id);
  // Grausamkeit hängt von Gesetzen ab
  if (W.cfg.law < 40) { let n = 0; for (const p of lose.members) if (p.alive && isAdult(p) && W.rng.chance(0.25)) { kill(p, `hingerichtet von den Eroberern aus ${win.name}`); n++; } if (n) log('🩸', `Die Sieger aus ${win.name} richten ${n} Gefangene hin.`, { x: lose.x * T, y: lose.y * T }); }
  log('👑', `${win.name} erobert ${lose.name}! Die Überlebenden müssen sich unterwerfen.`, { x: lose.x * T, y: lose.y * T });
}

// ----- Aufträge des Gottes: jemanden angreifen oder eine Familie gründen -----
function giveMission(p, type, target, why) {
  p.mission = { type, target: target.id, start: W.day, frames: 0, why, scene: type === 'attack' };
  p.state = 'hunt'; p.wait = 0; p.tx = null;
  log(type === 'love' ? '💘' : '😠', type === 'love' ? `Auf Befehl von ${godName()} macht sich ${fullName(p)} auf den Weg zu ${fullName(target)}.` : `Auf Befehl von ${godName()} zieht ${fullName(p)} los, um ${fullName(target)} anzugreifen!`, { pid: p.id });
}
function endMission(p) { p.mission = null; if (p.state === 'hunt') p.state = 'idle'; p.tx = null; }
// pro Bild; im Zeitraffer wird der Auftrag sofort ausgeführt
function missionStep(p, instant) {
  const m = p.mission, q = getP(m.target);
  if (!q || !q.alive) { if (m.type === 'attack' && q && !q.alive) say(p, 'Er ist schon tot…'); endMission(p); return; }
  m.frames++;
  const d = Math.hypot(q.x - p.x, q.y - p.y);
  if (!instant && d > 10 && m.frames < 60 * 240) { p.tx = q.x + (p.x < q.x ? -7 : 7); p.ty = q.y; return; }
  p.tx = null; p.flip = q.x < p.x;
  if (m.type === 'date') { dateResult(p, q); endMission(p); return; }
  if (m.type === 'attack') {
    p.atk = 18; fx('slash', 0, q.x, q.y - 10, { life: 12 });
    if (m.scene && !instant && !UI.fast()) { if (CLASH.on) return; endMission(p); clashScene(p, q, { why: 'Befehl', title: `⚔️ ${esc(fullName(p))} vs. ${esc(fullName(q))}`, onDone: r => attackDone(p, q, r) }); return; }
    attackDone(p, q, duel(p, q, 'Befehl'));
  } else {
    const ok = q.partner == null && isAdult(q) && !related(p, q);
    const yes = ok && W.rng.chance(clamp(0.35 + q.faith * 0.4 + (q.orient === 'same') * (p.sex === q.sex ? 0.3 : -0.4) - (q.orient !== 'same' && p.sex === q.sex ? 0.5 : 0), 0.05, 0.95));
    if (yes) {
      const old = getP(p.partner); if (old && old.alive) separate(p, old);
      marry(p, q); p.wantKids = q.wantKids = Math.max(p.wantKids, W.rng.int(2, 5));
      log('💞', `${fullName(p)} und ${fullName(q)} gründen eine Familie – so wie ${godName()} es wollte.`, { pid: p.id });
      say(q, 'Ja! Ich will!'); fx('icon', 'heart', (p.x + q.x) / 2, p.y - 28);
    } else { say(q, q.partner != null ? 'Ich bin schon vergeben!' : 'Nein danke…'); log('💔', `${fullName(q)} weist ${fullName(p)} zurück.`, { pid: p.id }); fx('icon', 'broken', q.x, q.y - 26); }
  }
  endMission(p);
}
function attackDone(p, q, r) {
  if (r.died) log('🩸', r.lose === q ? `${fullName(p)} hat den Befehl ausgeführt: ${fullName(q)} ist tot.` : `${fullName(p)} wollte ${fullName(q)} töten – und ist selbst gestorben.`, { pid: r.win.id });
  else log('⚔️', `${fullName(r.win)} gewinnt den Kampf gegen ${fullName(r.lose)}, aber beide überleben.`, { pid: r.win.id });
  if (!r.died && r.win === p) say(p, `Für ${godName()}!`);
  // Rache: Angehörige des Opfers werden wütend
  if (r.died && r.lose === q) for (const id of [...q.kids, ...q.parents, q.partner]) { const k = getP(id); if (k && k.alive && isAdult(k)) { k.agg = clamp(k.agg + 0.25, 0, 1); k.grudge = p.id; } }
}
function say(p, t, secs = 3.5) { p.say = { t, until: frameNo + Math.round(secs * 60) }; }

// ----- Göttliche Macht -----
function godSmite(p) {
  fx('bolt', 0, p.x, p.y - 4, { life: 26 }); fx('flash', '#fff6a0', p.x, p.y - 10, { life: 50, r: 70 }); UI.shake = 25;
  for (const q of W.living) if (q.alive && q !== p && Math.hypot(q.x - p.x, q.y - p.y) < 8 * T) { q.faith = clamp(q.faith + W.rng.range(0.05, 0.3), 0, 1); if (W.rng.chance(0.3)) say(q, W.rng.pick(['Gnade!', 'Der Zorn der Götter!', 'Lauft!', 'Was hat er getan?!'])); }
  kill(p, `vom Blitz von ${godName()} erschlagen`);
  log('⚡', `${godName()} schleudert einen Blitz: ${fullName(p)} ist tot. Alle, die es sahen, zittern.`, { x: p.x, y: p.y });
}
function godHeal(p) {
  if (isFinite(p.L)) p.L = Math.max(p.L, age(p) + W.cfg.lifespan * 0.3);
  p.faith = clamp(p.faith + 0.25, 0, 1); fx('flash', '#7dffa1', p.x, p.y - 10, { life: 60, r: 40 }); fx('icon', 'light', p.x, p.y - 28);
  say(p, 'Ich fühle mich wie neu geboren!');
  log('💚', `${godName()} heilt ${fullName(p)}.`, { pid: p.id });
}
