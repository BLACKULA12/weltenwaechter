"use strict";
/* =====================================================================
   WORLD WATCHER – Grafik im Stil klassischer Handheld-RPGs:
   Konturen, 3 Schattierungsstufen, Relief-Schatten (fast 3D), Biome mit eigenen Pflanzen.
   ===================================================================== */
const OUTLINE = '#1e1628';
function gridToCanvas(W, H, cells, outline = true, oc = OUTLINE) {
  const c = cnv(W + 2, H + 2), g = c.getContext('2d');
  if (outline) {
    g.fillStyle = oc;
    for (const k of cells.keys()) {
      const x = k % W, y = (k / W) | 0;
      if (!cells.has(k + 1) || x === W - 1) g.fillRect(x + 2, y + 1, 1, 1);
      if (!cells.has(k - 1) || x === 0) g.fillRect(x, y + 1, 1, 1);
      if (!cells.has(k + W)) g.fillRect(x + 1, y + 2, 1, 1);
      if (!cells.has(k - W)) g.fillRect(x + 1, y, 1, 1);
    }
  }
  for (const [k, col] of cells) { g.fillStyle = col; g.fillRect(k % W + 1, ((k / W) | 0) + 1, 1, 1); }
  return c;
}
function makeGrid(W, H) {
  const cells = new Map();
  const set = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < W && y < H) cells.set(y * W + x, c); };
  const rect = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, c); };
  const get = (x, y) => cells.get(y * W + x);
  const del = (x, y) => cells.delete(y * W + x);
  return { cells, set, rect, get, del, W, H };
}
const tone = c => [shade(c, 0.28), c, shade(c, -0.25), shade(c, -0.45)]; // hell, mittel, dunkel, sehr dunkel

// =====================================================================
//  MENSCHEN – große Köpfe, klare Augen, Kleidung je Zeitalter
// =====================================================================
const SPR = new Map();
function personSprite(a, frame, stage) {
  const key = [a.skin, a.hair, a.style, a.shirt, a.pants, a.dress ? 1 : 0, a.beard ? 1 : 0, a.cape || '', frame, stage, a.era || 0, a.prophet ? 1 : 0].join('|');
  let s = SPR.get(key); if (s) return s;
  if (SPR.size > 6000) SPR.clear();
  const child = stage === 0, elder = stage === 2, Wd = 16, oy = 2, H = child ? 18 : 22;
  const { cells, set, rect, get } = makeGrid(Wd, H);
  const [skL, sk, skD] = tone(SKIN[a.skin] || SKIN[2]);
  const hairC = (elder && a.style !== 'glatze' && a.hair < 6) ? HAIR[6] : (HAIR[a.hair] || HAIR[0]);
  const [hL, hM, hD, hDD] = tone(hairC);
  const [sL, sM, sD, sDD] = tone(a.shirt), [pL, pM, pD] = tone(a.pants);
  const era = a.era || 0, shoe = era >= 5 ? '#cbd5e1' : era >= 3 ? '#2b2b3a' : '#4a3020', shoeL = shade(shoe, 0.3);
  // Körpermaße
  const HY = oy, BODY = HY + 10, LEG = child ? BODY + 3 : BODY + 6, FOOT = child ? LEG + 2 : LEG + 3;
  const lUp = frame === 1 ? 1 : 0, rUp = frame === 2 ? 1 : 0;
  // Umhang hinter dem Körper
  if (a.cape && !child) { const [cL, cM, cD] = tone(a.cape); for (let y = BODY; y <= FOOT - 1; y++) for (let x = 3; x <= 12; x++) set(x, y, x <= 4 ? cL : x >= 11 ? cD : cM); }
  // Beine & Schuhe
  if ((a.dress || a.prophet) && !child) {
    const robe = a.prophet ? ['#ffffff', '#eceef6', '#c9cddc'] : [sL, sM, sD];
    for (let y = BODY + 5; y <= LEG + 2; y++) { const wd = Math.min(5, 3 + ((y - BODY - 5) >> 1)); for (let x = 8 - wd; x <= 7 + wd; x++) set(x, y, x <= 8 - wd ? robe[0] : x >= 7 + wd ? robe[2] : robe[1]); }
    set(6, FOOT - lUp, shoe); set(5, FOOT - lUp, shoe); set(9, FOOT - rUp, shoe); set(10, FOOT - rUp, shoe);
  } else {
    for (let y = LEG; y < FOOT; y++) {
      if (y < FOOT - lUp) { set(5, y, pM); set(6, y, pD); }
      if (y < FOOT - rUp) { set(9, y, pM); set(10, y, pD); }
    }
    rect(5, LEG, 6, 1, pM); set(7, LEG, pD); set(8, LEG, pD);
    for (const [x0, up] of [[4, lUp], [9, rUp]]) { set(x0, FOOT - up, shoe); set(x0 + 1, FOOT - up, shoe); set(x0 + 2, FOOT - up, shoe); set(x0 + (x0 < 8 ? 0 : 2), FOOT - up, shoeL); }
  }
  // Oberkörper
  const tL = child ? 5 : 4, tR = child ? 10 : 11, top = BODY, bot = LEG - 1;
  for (let y = top; y <= bot; y++) for (let x = tL; x <= tR; x++) set(x, y, x === tL ? sL : x === tR ? sD : (y === bot ? sD : sM));
  if (!child) {
    // Kleidung je Zeitalter
    if (era === 0) { set(6, top + 2, sDD); set(9, top + 3, sDD); set(5, top + 4, sDD); for (let x = tL; x <= tR; x += 2) set(x, bot, sDD); set(7, top, skD); set(8, top, skD); }
    else if (era === 1) { rect(tL, bot - 1, tR - tL + 1, 1, '#5a3a1e'); set(8, bot - 1, '#d9b54a'); set(7, top, skD); set(8, top, sk); }
    else if (era === 2) { for (let y = top + 1; y < bot; y++) set(8, y, sDD); set(7, top + 2, '#d9b54a'); set(7, top + 4, '#d9b54a'); set(6, top, '#f2f2f2'); set(9, top, '#f2f2f2'); }
    else if (era === 3) { set(7, top, '#f4f4f4'); set(8, top, '#dcdcdc'); set(6, top + 2, sL); set(7, top + 2, sL); set(9, top + 3, sL); }
    else if (era === 4) { for (let y = top; y < bot; y++) set(7, y, sL); set(8, top + 2, '#5ef2ff'); rect(tL, bot - 1, tR - tL + 1, 1, sDD); }
    else { rect(tL + 1, top + 1, tR - tL - 1, 1, era >= 7 ? '#fff6b0' : '#5ef2ff'); set(7, top + 3, '#ffffff'); set(8, top + 3, era >= 7 ? '#ffe680' : '#5ef2ff'); }
  }
  // Arme (schwingen beim Gehen)
  const armT = top + 1, armLen = child ? 2 : 4, lo = frame === 1 ? 1 : 0, ro = frame === 2 ? 1 : 0;
  for (let i = 0; i < armLen; i++) { set(tL - 1, armT + i + lo, i < armLen - 1 ? sL : sk); set(tR + 1, armT + i + ro, i < armLen - 1 ? sD : skD); }
  set(tL - 1, armT, sL); set(tR + 1, armT, sD);
  // Hals
  set(7, BODY - 1, skD); set(8, BODY - 1, skD);
  // Kopf (rund, 10 breit)
  const head = [[5, 10], [4, 11], [3, 12], [3, 12], [3, 12], [3, 12], [3, 12], [3, 12], [4, 11], [5, 10]];
  head.forEach(([x0, x1], i) => { for (let x = x0; x <= x1; x++) set(x, HY + i, x >= x1 - 1 && i > 2 ? skD : (x <= x0 + 1 && i > 2 && i < 7 ? skL : sk)); });
  // Augen (2 Pixel hoch mit Glanz), Augenbrauen, Wangen, Mund
  const eyeY = HY + 5, eye = '#231b30';
  for (const ex of [5, 10]) { set(ex, eyeY, eye); set(ex, eyeY + 1, eye); set(ex + (ex === 5 ? 1 : -1), eyeY, '#ffffff'); }
  set(5, eyeY + 1, eye); set(6, eyeY, skL); set(9, eyeY, skL);
  set(6, eyeY + 1, eye === '#231b30' ? sk : sk);
  if (!child) { set(5, eyeY - 1, hD); set(6, eyeY - 1, hD); set(9, eyeY - 1, hD); set(10, eyeY - 1, hD); }
  set(4, eyeY + 2, mixHex(sk, '#ff6b6b', 0.35)); set(11, eyeY + 2, mixHex(skD, '#ff6b6b', 0.3));
  set(7, eyeY + 3, mixHex(sk, '#7a2f2f', 0.55)); set(8, eyeY + 3, mixHex(sk, '#7a2f2f', 0.4));
  if (elder) { set(4, eyeY + 1, skD); set(11, eyeY + 1, skD); }
  if (a.beard && !child) { for (let x = 4; x <= 11; x++) { set(x, eyeY + 3, x === 7 || x === 8 ? hD : hM); set(x, eyeY + 4, hD); } set(3, eyeY + 2, hM); set(12, eyeY + 2, hD); for (let x = 5; x <= 10; x++) set(x, eyeY + 5, hDD); set(7, eyeY + 3, mixHex(sk, '#7a2f2f', 0.5)); }
  // Haare
  const fringe = () => {
    for (let x = 5; x <= 10; x++) set(x, HY, x === 6 || x === 7 ? hL : hM);
    for (let x = 4; x <= 11; x++) set(x, HY + 1, x === 5 || x === 6 ? hL : hM);
    for (let x = 3; x <= 12; x++) set(x, HY + 2, x >= 11 ? hD : hM);
    for (let x = 3; x <= 12; x++) if (x === 3 || x === 12 || x % 3 !== 1) set(x, HY + 3, x >= 11 ? hD : hM);
    set(3, HY + 4, hM); set(12, HY + 4, hD);
  };
  switch (a.style) {
    case 'kurz': fringe(); break;
    case 'lang': fringe(); for (let y = HY + 3; y <= HY + (child ? 9 : 12); y++) { set(2, y, hM); set(3, y, y > HY + 8 ? hM : get(3, y) || hM); set(13, y, hD); set(12, y, y > HY + 8 ? hD : get(12, y) || hD); } break;
    case 'glatze': set(6, HY + 1, '#ffffff'); set(7, HY + 1, skL); break;
    case 'zopf': fringe(); set(13, HY + 2, hM); set(14, HY + 3, hM); set(14, HY + 4, hD); set(14, HY + 5, hD); set(13, HY + 6, hDD); break;
    case 'afro': for (let y = HY - 2; y <= HY + 4; y++) for (let x = 1; x <= 14; x++) { const dx = x - 7.5, dy = (y - HY - 1) * 1.25; if (dx * dx + dy * dy < 42) set(x, y, (x + y) % 3 === 0 ? hD : (x < 6 && y < HY + 1 ? hL : hM)); } for (let x = 4; x <= 11; x++) set(x, HY + 4, sk); break;
    case 'irokese': for (let y = HY - 2; y <= HY + 2; y++) { set(7, y, hL); set(8, y, hD); } set(3, HY + 3, hDD); set(12, HY + 3, hDD); break;
    case 'dutt': fringe(); rect(6, HY - 2, 4, 2, hM); set(6, HY - 2, hL); set(9, HY - 1, hD); break;
    case 'locken': fringe(); for (let y = HY + 2; y <= HY + 8; y++) { set(2, y, y % 2 ? hM : hD); set(13, y, y % 2 ? hD : hM); } set(5, HY - 1, hM); set(9, HY - 1, hM); set(7, HY - 1, hL); break;
    default: fringe();
  }
  if (a.prophet && !child) {
    for (let y = BODY; y <= LEG + 1; y++) for (let x = tL; x <= tR; x++) set(x, y, x <= tL + 1 ? '#ffffff' : x >= tR ? '#c9cddc' : '#eef0f8');
    for (let y = BODY; y <= LEG; y++) set(7, y, '#d9b54a');
    for (let x = 4; x <= 11; x++) set(x, 0, x === 4 || x === 11 ? '#d9b54a' : '#ffe680');
  }
  s = gridToCanvas(Wd, H, cells, true, shade(OUTLINE, 0));
  SPR.set(key, s);
  return s;
}

// ----- Waffen je Zeitalter -----
const WEAPON_SPR = new Map();
function weaponSprite(era) {
  era = clamp(era | 0, 0, MAXERA); if (WEAPON_SPR.has(era)) return WEAPON_SPR.get(era);
  const { cells, set, rect } = makeGrid(5, 11);
  if (era === 0) { rect(2, 0, 2, 3, '#8a5a33'); set(1, 1, '#8a5a33'); set(2, 0, '#b07a48'); rect(2, 3, 1, 8, '#6b4423'); set(1, 0, '#9a9a9a'); } // Keule mit Stein
  else if (era === 1) { rect(2, 0, 1, 7, '#e8eef6'); set(3, 1, '#a9b4c4'); for (let y = 1; y < 7; y++) set(3, y, '#a9b4c4'); rect(0, 7, 5, 1, '#d9b54a'); rect(2, 8, 1, 2, '#5a3a1e'); set(2, 10, '#d9b54a'); } // Schwert
  else if (era === 2) { rect(2, 0, 1, 7, '#d8dee8'); set(1, 1, '#d8dee8'); rect(1, 7, 3, 1, '#8a6a2a'); rect(2, 8, 1, 3, '#3a2a1a'); } // Säbel
  else if (era === 3) { rect(2, 0, 1, 5, '#3a3a44'); rect(1, 5, 3, 4, '#2a2a33'); set(3, 9, '#2a2a33'); set(2, 0, '#666677'); } // Gewehr
  else { rect(2, 0, 1, 8, era >= 6 ? '#ff6bd6' : '#5ef2ff'); set(1, 1, '#ffffff'); rect(1, 8, 3, 1, '#cbd5e1'); rect(2, 9, 1, 2, '#64748b'); } // Lichtklinge
  const s = gridToCanvas(5, 11, cells); WEAPON_SPR.set(era, s); return s;
}

// =====================================================================
//  HÄUSER (Draufsicht von schräg oben, 20×22) & Dorfmitte
// =====================================================================
const HOUSE_SPR = new Map();
function houseSprite(lvl, roof, ruined) {
  const key = lvl + roof + (ruined ? 'r' : '');
  let s = HOUSE_SPR.get(key); if (s) return s;
  const { cells, set, rect } = makeGrid(20, 22);
  const [rL, rM, rD, rDD] = tone(roof);
  if (ruined) {
    rect(2, 14, 16, 8, '#776c62'); rect(3, 11, 4, 3, '#8d8277'); rect(12, 10, 5, 4, '#8d8277'); rect(7, 16, 5, 6, '#3d342c');
    for (let x = 2; x < 18; x += 3) set(x, 14, '#5a4f45'); set(4, 12, '#a29788'); set(13, 11, '#a29788'); set(16, 18, '#4f7f2e'); set(3, 20, '#4f7f2e');
  } else if (lvl === 0) { // Strohhütte
    for (let y = 2; y <= 14; y++) { const half = Math.round((y - 1) * 0.7); for (let x = 10 - half; x < 10 + half; x++) set(x, y, (x + y) % 4 === 0 ? '#b8903f' : x < 10 - half / 2 ? '#e8c66e' : x > 10 + half / 3 ? '#a67c34' : '#d4ad55'); }
    for (let x = 2; x < 18; x++) set(x, 14, rM);
    rect(4, 15, 12, 6, '#8a6a46'); for (let x = 4; x < 16; x += 2) set(x, 16, '#76583a'); rect(4, 20, 12, 1, '#5a4230');
    rect(8, 16, 4, 5, '#3a2414'); set(9, 16, '#2a180c'); set(10, 1, '#8a6a2a'); set(9, 0, '#8a6a2a'); set(11, 0, '#8a6a2a');
  } else if (lvl === 1) { // Fachwerkhaus
    for (let y = 1; y <= 10; y++) { const off = Math.max(0, 9 - y); for (let x = off; x < 20 - off; x++) set(x, y, y === 10 ? rDD : (y % 2 ? (x < 10 ? rL : rM) : rD)); }
    rect(14, 0, 3, 5, '#7a6a5a'); set(14, 0, '#9a8a7a');
    rect(2, 11, 16, 10, '#efe3c8'); rect(2, 11, 16, 1, '#5a3a1e'); rect(2, 15, 16, 1, '#5a3a1e'); for (const x of [2, 9, 17]) rect(x, 11, 1, 10, '#5a3a1e');
    set(4, 13, '#5a3a1e'); set(6, 13, '#5a3a1e'); set(13, 13, '#5a3a1e'); set(15, 13, '#5a3a1e');
    rect(4, 16, 3, 3, '#7fc4ec'); set(4, 16, '#d8f2ff'); rect(5, 16, 1, 3, '#5a3a1e'); rect(13, 16, 3, 3, '#7fc4ec'); set(13, 16, '#d8f2ff');
    rect(10, 16, 3, 5, '#6b4423'); set(12, 18, '#d9b54a'); rect(2, 21, 16, 1, '#8d877d');
  } else if (lvl === 2) { // Backsteinhaus
    for (let y = 2; y <= 9; y++) { const off = Math.max(0, 8 - y); for (let x = off; x < 20 - off; x++) set(x, y, y === 9 ? '#2c3440' : (x < 10 ? '#5f6b7c' : '#4a5566')); }
    rect(0, 9, 20, 1, rM); rect(3, 0, 3, 5, '#8a3b2e'); rect(3, 0, 3, 1, '#5a5a5a');
    rect(1, 10, 18, 11, '#b5503a'); for (let y = 11; y < 21; y += 2) for (let x = (y % 4 ? 1 : 3); x < 19; x += 4) set(x, y, '#8a3b2e'); for (let y = 10; y < 21; y += 2) rect(1, y, 18, 1, mixHex('#b5503a', '#d8c8b0', 0.25));
    for (const x of [3, 13]) { rect(x, 12, 4, 4, '#f2f2f2'); rect(x + 1, 13, 2, 2, '#8fd0f0'); set(x + 1, 13, '#e0f6ff'); }
    rect(8, 14, 4, 7, '#3d2a1a'); rect(8, 14, 4, 1, '#f2f2f2'); set(11, 17, '#d9b54a'); rect(0, 21, 20, 1, '#6a6a6a');
  } else if (lvl === 3) { // Modernes Haus
    for (let y = 1; y <= 9; y++) { const off = Math.max(0, 7 - y); for (let x = off; x < 20 - off; x++) set(x, y, y === 9 ? rDD : (y <= 2 ? rL : (x % 4 === 0 ? rD : rM))); }
    rect(1, 10, 18, 11, '#f4efe4'); rect(1, 10, 18, 1, '#d8d0c0'); rect(1, 10, 1, 11, '#ffffff'); rect(18, 10, 1, 11, '#cfc6b4'); rect(1, 19, 18, 2, '#d8cfbd');
    for (const x of [3, 13]) { rect(x, 12, 4, 4, '#5aaee6'); rect(x, 12, 2, 1, '#e8f8ff'); set(x, 13, '#a8dcfa'); rect(x, 16, 4, 1, '#bdb4a2'); }
    rect(8, 13, 4, 8, '#7a5236'); rect(8, 13, 4, 1, '#5a3a22'); set(11, 17, '#ffd34d'); rect(7, 21, 6, 1, '#b8b0a0'); rect(17, 17, 2, 3, rM);
  } else if (lvl === 4) { // Zukunft: Kuppel
    for (let y = 3; y < 21; y++) for (let x = 0; x < 20; x++) { const dx = x - 9.5, dy = y - 20; const d = dx * dx + dy * dy * 1.05; if (d < 100) set(x, y, d < 30 && dx < 0 ? '#ffffff' : dx < -2 ? '#d8f6ff' : dx < 3 ? '#b4e8fb' : '#86cde8'); }
    rect(1, 18, 18, 3, rM); rect(1, 18, 18, 1, rL); rect(8, 14, 4, 4, '#1e3a52'); rect(8, 14, 4, 1, '#5ef2ff'); rect(0, 21, 20, 1, '#94a3b8');
  } else if (lvl === 5) { // Raumfahrt-Turm
    rect(5, 3, 10, 18, '#d6dde7'); rect(5, 3, 2, 18, '#f1f5f9'); rect(13, 3, 2, 18, '#9aa4b2');
    for (let y = 5; y < 18; y += 3) { set(8, y, '#ffd970'); set(11, y, '#5ef2ff'); }
    rect(4, 2, 12, 1, rM); rect(9, 0, 1, 2, '#9aa4b2'); set(9, 0, '#ff4d4d'); rect(8, 17, 3, 4, '#334155'); rect(3, 21, 14, 1, '#64748b');
  } else if (lvl === 6) { // schwebende Plattform
    rect(3, 3, 14, 9, '#1e1b4b'); rect(3, 3, 14, 1, rL); rect(4, 5, 12, 4, '#5ef2ff'); rect(4, 5, 12, 1, '#c0fbff');
    rect(2, 12, 16, 2, rM); rect(5, 14, 10, 1, '#7c3aed'); set(6, 17, '#5ef2ff'); set(10, 19, '#5ef2ff'); set(13, 17, '#c0fbff'); set(9, 16, '#c0fbff');
  } else if (lvl === 7) { // Lichtpyramide
    for (let y = 2; y < 21; y++) { const w = Math.floor((y - 1) * 0.5); for (let x = 10 - w; x < 10 + w; x++) set(x, y, x < 10 ? '#fff6c8' : '#f2c94c'); }
    for (let y = 6; y < 21; y += 4) set(9, y, '#ffffff'); rect(1, 21, 18, 1, rM);
  } else { // Lichtkugel
    for (let y = 1; y < 20; y++) for (let x = 0; x < 20; x++) { const dx = x - 9.5, dy = y - 10, d = dx * dx + dy * dy; if (d < 72) set(x, y, d < 14 ? '#ffffff' : d < 38 ? '#fff6c8' : mixHex(roof, '#ffffff', 0.5)); }
    rect(6, 20, 8, 1, roof);
  }
  s = gridToCanvas(20, 22, cells);
  HOUSE_SPR.set(key, s);
  return s;
}
function centerSprite(lvl, color, anim) {
  const key = 'c' + lvl + color + anim;
  let s = HOUSE_SPR.get(key); if (s) return s;
  const { cells, set, rect } = makeGrid(20, 26);
  const [cL, cM, cD] = tone(color);
  rect(16, 0, 1, 19, '#5a4a3a'); rect(17, 1, 3, 4, cM); rect(17, 1, 3, 1, cL); set(17 + (anim ? 2 : 1), 5, cD);
  if (lvl === 0) { // Lagerfeuer mit Steinkreis
    for (const [x, y] of [[4, 22], [6, 23], [9, 23], [12, 23], [14, 22], [5, 20], [13, 20]]) { rect(x, y, 2, 2, '#8d8a95'); set(x, y, '#b4b1bb'); }
    rect(6, 21, 8, 2, '#6b4423'); rect(7, 20, 6, 1, '#8a5a33');
    const fl = anim ? [[8, 17], [9, 15], [10, 16], [11, 18], [9, 18], [10, 18], [8, 19], [9, 19], [10, 19], [11, 19]] : [[9, 16], [10, 15], [8, 18], [11, 17], [9, 18], [10, 18], [11, 18], [8, 19], [9, 19], [10, 19]];
    for (const [x, y] of fl) set(x, y, '#ff8a1a'); set(9, 18, '#ffe14a'); set(10, 19, '#ffe14a'); set(9, 17, '#ffd04a');
  } else if (lvl === 1) { // Brunnen mit Dach
    rect(4, 17, 12, 7, '#9a948a'); for (let x = 4; x < 16; x += 3) rect(x, 17, 1, 7, '#7d776d'); rect(5, 17, 10, 2, '#2f78c4'); set(6, 17, '#8fd0ff');
    rect(4, 7, 1, 10, '#6b4423'); rect(15, 7, 1, 10, '#6b4423');
    for (let y = 3; y <= 7; y++) { const off = 7 - y; for (let x = 2 + off; x <= 17 - off; x++) set(x, y, y === 7 ? cD : x < 10 ? cL : cM); }
    rect(8, 9, 4, 1, '#8a6a46'); rect(9, 10, 1, 4, '#bfa070');
  } else if (lvl === 2) { // Brunnen mit Statue
    rect(2, 18, 16, 6, '#a9a396'); rect(3, 18, 14, 3, '#3d8fd6'); set(5, 19, '#a8dcfa'); set(12, 18, '#a8dcfa');
    rect(8, 8, 4, 10, '#d8d2c4'); rect(8, 5, 4, 3, '#d8d2c4'); rect(7, 9, 1, 4, '#d8d2c4'); rect(12, 9, 1, 4, '#d8d2c4'); rect(8, 8, 1, 10, '#f0ebe0'); rect(8, 14, 4, 1, color);
    if (anim) { set(6, 16, '#a8dcfa'); set(13, 15, '#a8dcfa'); }
  } else if (lvl === 3) { // Rathaus mit Uhrturm
    rect(1, 13, 18, 11, '#e6dfcf'); rect(1, 13, 18, 1, '#c8bfa9'); for (const x of [3, 7, 12, 16]) rect(x, 15, 1, 8, '#ffffff');
    rect(6, 3, 8, 10, '#d8d2c4'); rect(5, 1, 10, 2, cM); rect(5, 1, 10, 1, cL); rect(8, 5, 4, 4, '#ffffff'); set(9, 6, '#000'); set(10, 7, '#000');
    rect(8, 18, 4, 6, '#5a4632'); rect(0, 24, 20, 1, '#a39b8a');
  } else if (lvl === 4) { // Kristallturm
    for (let y = 2; y < 24; y++) { const w = Math.max(1, Math.round((y - 2) * 0.3)); for (let x = 10 - w; x <= 9 + w; x++) set(x, y, x < 9 ? '#d8faff' : x < 10 ? '#b9f6ff' : '#64d8f5'); }
    set(9, 2, '#ffffff'); rect(5, 23, 10, 2, color);
  } else if (lvl === 5) { // Rakete
    rect(8, 4, 4, 16, '#f1f5f9'); rect(11, 4, 1, 16, '#b8c2d0'); rect(9, 2, 2, 2, cM); set(9, 1, cM); rect(9, 8, 2, 2, '#5ef2ff');
    rect(6, 16, 2, 5, cM); rect(12, 16, 2, 5, cM); rect(4, 21, 12, 3, '#64748b'); if (anim) { set(9, 20, '#ff9a2a'); set(10, 20, '#ffe14a'); }
  } else if (lvl === 6) { // Sternentor
    for (let y = 2; y < 23; y++) for (let x = 1; x < 19; x++) { const dx = x - 9.5, dy = y - 12, d = Math.sqrt(dx * dx + dy * dy * 0.8); if (d > 6 && d < 8.4) set(x, y, d < 7 ? '#a78bfa' : '#4c1d95'); else if (d <= 6) set(x, y, anim ? '#5ef2ff' : '#3b82f6'); }
    rect(4, 22, 12, 2, color);
  } else if (lvl === 7) { // Obelisk
    rect(8, 1, 4, 22, '#fff6c8'); rect(11, 1, 1, 22, '#f2c94c'); set(9, 0, '#ffffff'); set(10, 0, '#ffffff'); rect(5, 22, 10, 2, color); if (anim) { set(6, 3, '#ffffff'); set(14, 7, '#ffffff'); }
  } else { // Sonne
    for (let y = 1; y < 22; y++) for (let x = 0; x < 20; x++) { const dx = x - 9.5, dy = y - 10, d = dx * dx + dy * dy; if (d < 56) set(x, y, d < 16 ? '#ffffff' : '#ffe680'); else if (d < 72 && ((x + y + (anim ? 1 : 0)) % 2)) set(x, y, '#fff6c8'); }
    rect(5, 23, 10, 1, color);
  }
  s = gridToCanvas(20, 26, cells);
  HOUSE_SPR.set(key, s);
  return s;
}
function templeSprite(era) {
  const key = 'temple' + Math.min(era, 4);
  let s = HOUSE_SPR.get(key); if (s) return s;
  const { cells, set, rect } = makeGrid(20, 22);
  const stone = era >= 3 ? '#f4f4f8' : '#d8cfb8', stoneD = shade(stone, -0.2);
  for (let y = 2; y <= 7; y++) { const off = 7 - y; for (let x = off + 1; x <= 18 - off; x++) set(x, y, y === 7 ? stoneD : stone); }
  set(9, 4, '#d9b54a'); set(10, 4, '#d9b54a'); set(9, 5, '#ffe680'); set(10, 5, '#ffe680'); // Auge-Symbol
  rect(1, 8, 18, 1, stoneD);
  for (const x of [2, 6, 13, 17]) { rect(x, 9, 1, 10, stone); set(x, 9, '#ffffff'); }
  rect(8, 11, 4, 8, '#3a2a1a'); rect(9, 12, 2, 2, '#ffe680');
  rect(0, 19, 20, 3, stoneD); rect(0, 19, 20, 1, stone);
  s = gridToCanvas(20, 22, cells); HOUSE_SPR.set(key, s); return s;
}

// ----- Symbole über den Köpfen -----
const ICON_DEF = {
  heart: { c: '#ff4d6d', p: ['.XX.XX.', 'XWXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'] },
  skull: { c: '#ececec', p: ['.XXXXX.', 'XXXXXXX', 'X..X..X', 'XXXXXXX', '.XX.XX.', '.X.X.X.'] },
  star: { c: '#ffd34d', p: ['...X...', '..XWX..', 'XXXXXXX', '.XXXXX.', '.XX.XX.', 'X.....X'] },
  baby: { c: '#ffb3d1', p: ['..XXX..', '.XWWWX.', '.XWWWX.', '..XXX..', '.XXXXX.', '.XXXXX.', '..XXX..'] },
  sword: { c: '#d7dde8', p: ['......X', '.....X.', '....X..', 'X..X...', '.XX....', '.XX....', 'X..X...'] },
  crown: { c: '#ffd34d', p: ['X..X..X', 'XX.X.XX', 'XWXXXWX', 'XXXXXXX'] },
  broken: { c: '#a06cff', p: ['.XX.XX.', 'XXX.XXX', 'XX.XXXX', '.XX.XX.', '..X.X..', '...X...'] },
  spark: { c: '#ffffff', p: ['...X...', '...X...', 'XXXXXXX', '...X...', '...X...'] },
  light: { c: '#ffe680', p: ['X..X..X', '.X.X.X.', '..XXX..', 'XXXWXXX', '..XXX..', '.X.X.X.', 'X..X..X'] },
  speech: { c: '#ffffff', p: ['XXXXXXX', 'X.....X', 'X.X.X.X', 'X.....X', 'XXXXXXX', '.X.....', 'X......'] },
  anger: { c: '#ff3b3b', p: ['X.X.X', '.XXX.', 'XX.XX', '.XXX.', 'X.X.X'] },
  note: { c: '#9fe8ff', p: ['..XXX', '..X.X', '..X.X', 'XXX.X', 'XXX..'] }
};
const ICONS = {};
function icon(name) {
  if (ICONS[name]) return ICONS[name];
  const d = ICON_DEF[name] || ICON_DEF.spark, W = d.p[0].length, H = d.p.length;
  const { cells, set } = makeGrid(W, H);
  d.p.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === 'X') set(x, y, d.c); else if (ch === 'W') set(x, y, '#ffffff'); }));
  return ICONS[name] = gridToCanvas(W, H, cells);
}

// =====================================================================
//  PFLANZEN, FELSEN, BERGE
// =====================================================================
function blob(set, cx, cy, rx, ry, cols, lightDir = -1) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const dx = (x - cx) / rx, dy = (y - cy) / ry, d = dx * dx + dy * dy; if (d > 1) continue;
    const l = (dx + dy) * lightDir; set(x, y, l > 0.55 ? cols[0] : l > -0.2 ? cols[1] : l > -0.75 ? cols[2] : cols[3] || cols[2]);
  }
}
const PLANT = {};
function plantSprite(kind) {
  if (PLANT[kind]) return PLANT[kind];
  let g;
  if (kind === 'oak' || kind === 'oak2') {
    g = makeGrid(18, 22); const c = kind === 'oak' ? ['#7ed85a', '#4fae3c', '#2f7d2e', '#1f5a24'] : ['#a4d84f', '#6fae35', '#4a8a2a', '#2f6420'];
    g.rect(8, 14, 3, 8, '#6b4423'); g.set(8, 15, '#8a5a33'); g.set(10, 18, '#4a2e17'); g.set(7, 21, '#6b4423'); g.set(11, 21, '#6b4423');
    blob(g.set, 9, 9, 8.2, 7.5, c); blob(g.set, 5, 7, 3.5, 3, c); blob(g.set, 12.5, 6, 3.8, 3.2, c); blob(g.set, 9, 3.8, 4, 3, c);
    for (const [x, y] of [[6, 5], [10, 3], [13, 5], [4, 9]]) g.set(x, y, '#b6f08a');
  } else if (kind === 'pine' || kind === 'snowpine') {
    g = makeGrid(14, 24); const c = ['#4fa35a', '#2f7a46', '#1f5a3a', '#16402c'];
    g.rect(6, 19, 2, 5, '#5b3a1e');
    for (let tier = 0; tier < 4; tier++) { const y0 = 2 + tier * 4, wMax = 2 + tier * 1.6; for (let y = 0; y < 6; y++) { const w = Math.min(wMax, 1 + y * 0.9); for (let x = Math.round(7 - w); x <= Math.round(6 + w); x++) g.set(x, y0 + y, kind === 'snowpine' && y < 2 ? (x < 7 ? '#ffffff' : '#d8e6f0') : x < 6 ? c[0] : x < 8 ? c[1] : c[2]); } }
    g.set(6, 0, c[1]); g.set(7, 1, c[1]); g.set(6, 1, c[0]);
  } else if (kind === 'palm') {
    g = makeGrid(18, 22); for (let y = 7; y < 22; y++) { const x = 8 + Math.round(Math.sin(y / 5) * 1.5); g.set(x, y, y % 3 ? '#a77a45' : '#7a5530'); g.set(x + 1, y, '#8a6238'); }
    const fr = (x0, y0, dx, dy) => { for (let i = 0; i < 7; i++) { const x = x0 + dx * i, y = y0 + dy * i + (i * i) / 10; g.set(x, y, i < 3 ? '#4fae3c' : '#2f7d2e'); g.set(x, y + 1, '#1f5a24'); } };
    fr(9, 6, 1, -0.3); fr(9, 6, -1, -0.3); fr(9, 6, 1.1, 0.5); fr(9, 6, -1.1, 0.5); fr(9, 6, 0.2, -0.9); g.set(8, 7, '#6b4423'); g.set(10, 7, '#6b4423');
  } else if (kind === 'jungle') {
    g = makeGrid(22, 22); const c = ['#46b04a', '#1f8a3e', '#16632c', '#0d4220'];
    g.rect(10, 13, 3, 9, '#4a3020'); g.set(9, 21, '#4a3020'); g.set(13, 21, '#4a3020');
    blob(g.set, 11, 8, 10, 7, c); blob(g.set, 6, 6, 4, 3, c); blob(g.set, 16, 6, 4.5, 3.5, c);
    for (const x of [4, 9, 15, 18]) for (let y = 10; y < 15 + (x % 3); y++) g.set(x, y, y % 2 ? '#2f9a3e' : '#1f7a2e');
    g.set(7, 4, '#ff5a8a'); g.set(15, 3, '#ffd34d');
  } else if (kind === 'acacia') {
    g = makeGrid(22, 16); g.rect(10, 7, 2, 9, '#6b4a2a'); g.set(8, 8, '#6b4a2a'); g.set(9, 7, '#6b4a2a'); g.set(13, 8, '#6b4a2a'); g.set(12, 7, '#6b4a2a');
    blob(g.set, 11, 4, 10.5, 3.2, ['#a9c95a', '#7ea33f', '#5e7f2e', '#45601f']);
  } else if (kind === 'cactus') {
    g = makeGrid(12, 16); const c = ['#7cc46a', '#4a9a48', '#2f6e34'];
    g.rect(5, 2, 3, 14, c[1]); g.rect(5, 2, 1, 14, c[0]); g.rect(7, 2, 1, 14, c[2]);
    g.rect(1, 6, 2, 5, c[1]); g.rect(1, 10, 4, 2, c[1]); g.rect(9, 4, 2, 4, c[1]); g.rect(8, 8, 3, 2, c[1]); g.set(6, 1, '#ff6b8a');
  } else if (kind === 'swamp') {
    g = makeGrid(18, 20); g.rect(8, 8, 2, 12, '#4a3a2a'); g.set(7, 19, '#4a3a2a'); g.set(10, 19, '#4a3a2a');
    blob(g.set, 9, 6, 8, 5, ['#7a9a4a', '#56733a', '#3e5a2c', '#2c4220']);
    for (const x of [2, 5, 12, 15]) for (let y = 8; y < 13 + (x % 4); y++) g.set(x, y, '#56733a');
  } else if (kind === 'bush' || kind === 'berry') {
    g = makeGrid(10, 7); blob(g.set, 5, 3.5, 4.6, 3.2, ['#7ed85a', '#4fae3c', '#2f7d2e', '#1f5a24']); if (kind === 'berry') { g.set(3, 3, '#e8434a'); g.set(6, 2, '#e8434a'); g.set(7, 4, '#e8434a'); }
  } else if (kind === 'rock' || kind === 'snowrock') {
    g = makeGrid(10, 7); blob(g.set, 5, 4, 4.5, 3, kind === 'snowrock' ? ['#ffffff', '#c8d4e0', '#8a97a8', '#6a7688'] : ['#c4c0cc', '#95919e', '#6d6a78', '#504d5a']);
  } else if (kind === 'reed') {
    g = makeGrid(7, 9); for (const x of [1, 3, 5]) { for (let y = 2 + (x % 3); y < 9; y++) g.set(x, y, '#4f7f2e'); g.set(x, 1 + (x % 3), '#7a5a2e'); g.set(x, 2 + (x % 3), '#7a5a2e'); }
  } else if (kind === 'tallgrass') {
    g = makeGrid(9, 9); for (let x = 0; x < 9; x++) { if (x === 4) continue; const hgt = 4 + ((x * 7) % 5) - (x === 0 || x === 8 ? 2 : 0); for (let y = 9 - hgt; y < 9; y++) g.set(x, y, y < 9 - hgt + 2 ? '#7fd66a' : x % 2 ? '#3f9a3a' : '#2f7d2e'); }
  } else if (kind === 'mushroom') {
    g = makeGrid(6, 5); g.rect(1, 0, 4, 2, '#e0443a'); g.set(2, 0, '#ffffff'); g.rect(2, 2, 2, 3, '#f4ead8');
  } else if (kind === 'deadtree') {
    g = makeGrid(12, 16); g.rect(5, 4, 2, 12, '#6a5a4a'); g.set(4, 6, '#6a5a4a'); g.set(3, 5, '#6a5a4a'); g.set(7, 7, '#6a5a4a'); g.set(8, 6, '#6a5a4a'); g.set(9, 5, '#6a5a4a'); g.set(5, 3, '#6a5a4a'); g.set(6, 2, '#6a5a4a');
  } else if (kind === 'flowers') {
    g = makeGrid(8, 5); const cols = ['#ffffff', '#ffd34d', '#ff8fb8', '#b98cff', '#ff6b5a']; for (let i = 0; i < 5; i++) { const x = (i * 3) % 7, y = (i * 2) % 4; g.set(x, y, cols[i]); g.set(x, y + 1, '#3e8d2f'); }
  }
  return PLANT[kind] = g ? gridToCanvas(g.W, g.H, g.cells, kind !== 'flowers' && kind !== 'tallgrass', '#14221a') : null;
}
function mountainSprite(v, snowy) {
  const key = 'mt' + v + snowy; if (PLANT[key]) return PLANT[key];
  const W2 = 34, H2 = 30, { cells, set } = makeGrid(W2, H2), R = new RNG(v * 131 + (snowy ? 7 : 3));
  const peak = 12 + R.int(-3, 3), ph = R.int(0, 3);
  for (let y = ph; y < H2; y++) {
    const t = (y - ph) / (H2 - ph), half = Math.round(t * 16 + 1);
    for (let x = peak - half; x <= peak + half + Math.round(t * 4); x++) {
      if (x < 0 || x >= W2) continue;
      const lit = x < peak - (y - ph) * 0.15;
      let col = lit ? (y % 5 === 0 ? '#b8b4c2' : '#a6a2b2') : (x > peak + half * 0.6 ? '#5c5868' : '#78748a');
      if ((x * 7 + y * 3) % 11 === 0) col = shade(col, -0.15);
      const snowLine = snowy ? 12 : 6;
      if (y - ph < snowLine + ((x * 5) % 3)) col = lit ? '#ffffff' : '#cad6e6';
      set(x, y, col);
    }
  }
  // Grat-Linie
  for (let y = ph + 2; y < H2 - 4; y++) { const x = peak + Math.round((y - ph) * 0.15); set(x, y, snowy && y - ph < 12 ? '#e4ecf5' : '#8e8a9e'); }
  return PLANT[key] = gridToCanvas(W2, H2, cells, true, '#262033');
}
// ----- Große Berge: ein Gebirge wird aus wenigen großen Massiven gezeichnet, nicht aus vielen kleinen -----
function mountainPeaks(map, x0, y0, x1, y1) {
  const { w, h, tiles, elev } = map, isM = t => t === 6 || t === 7, cand = [];
  const M = 5; // auch Gipfel knapp außerhalb, damit Ausschnitte zusammenpassen
  for (let y = Math.max(0, y0 - M); y <= Math.min(h - 1, y1 + M); y++) for (let x = Math.max(0, x0 - M); x <= Math.min(w - 1, x1 + M); x++) {
    const t = tiles[y * w + x]; if (!isM(t)) continue;
    cand.push({ x, y, e: (elev ? elev[y * w + x] : 0.7) + (t === 7 ? 0.1 : 0) + hash2(x, y, 61) * 0.03, t });
  }
  cand.sort((a, b) => b.e - a.e);
  const placed = [], out = [];
  for (const c of cand) {
    let n = 0; for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) { const xx = c.x + dx, yy = c.y + dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h && isM(tiles[yy * w + xx])) n++; }
    const size = n >= 50 ? 3 : n >= 26 ? 2 : n >= 10 ? 1 : 0, rad = [3, 5, 7.5, 10][size];
    if (placed.some(p => Math.hypot(p.x - c.x, (p.y - c.y) * 1.3) < Math.max(rad, p.rad) * 0.95)) continue;
    placed.push({ x: c.x, y: c.y, rad });
    out.push({ kind: 'peak', x: c.x * T + 8, y: c.y * T + 18 + size * 9, size, v: (c.x * 7 + c.y * 13) % 3, snow: c.t === 7 || c.e > 0.8 });
  }
  return out.filter(o => o.x >= (x0 - 2) * T && o.x <= (x1 + 3) * T && o.y >= (y0 - 2) * T && o.y <= (y1 + 8) * T);
}
function bigMountainSprite(size, v, snowy) {
  const key = 'big' + size + v + snowy; if (PLANT[key]) return PLANT[key];
  const Wd = [60, 110, 170, 230][size], Hd = Math.round(Wd * (size >= 2 ? 0.55 : 0.68)), { cells, set } = makeGrid(Wd, Hd), R = new RNG(size * 977 + v * 131 + (snowy ? 7 : 0));
  const cx = Wd / 2, rx = Wd / 2 - 1;
  // Unterkante als flacher Bogen – kein eckiger Sockel
  const bottom = x => { const k = (x - cx) / rx; return Hd - 1 - (1 - Math.sqrt(Math.max(0, 1 - k * k))) * Hd * 0.32; };
  // Hauptgipfel + Nebengipfel; die Hänge laufen bis zum Rand aus
  const main = { x: cx + R.range(-0.1, 0.1) * Wd, y: 1 };
  const peaks = [main];
  for (let i = 0; i < 1 + size * 2; i++) peaks.push({ x: R.range(Wd * 0.12, Wd * 0.88), y: R.range(Hd * 0.12, Hd * 0.42) });
  const prof = new Float32Array(Wd), side = new Int8Array(Wd);
  for (let x = 0; x < Wd; x++) {
    let top = Hd, bestP = main;
    for (const p of peaks) { const edge = x < p.x ? p.x : Wd - 1 - p.x, sl = (bottom(x < p.x ? 0 : Wd - 1) - p.y) / Math.max(1, edge) * (p === main ? 1 : 2.1); const tp = p.y + Math.abs(x - p.x) * sl; if (tp < top) { top = tp; bestP = p; } }
    side[x] = Math.abs(x - bestP.x) < 2 ? 1 : x < bestP.x ? 2 : 0; // links vom Gipfel = Licht
    prof[x] = top + (vnoise(x / 5, v * 3.7, 77 + size) - 0.5) * Hd * 0.1 + (vnoise(x / 1.7, v, 78) - 0.5) * 2.5; // gezackter Grat
  }
  const snowLine = Hd * (snowy ? 0.4 : 0.18);
  for (let x = 0; x < Wd; x++) {
    const b = bottom(x);
    for (let y = Math.floor(prof[x]); y <= b; y++) {
      const lit = side[x], n = hash2(x, y, size * 7 + v), depth = y - prof[x];
      let col = lit === 2 ? (n < 0.15 ? '#c8c4d2' : '#b2aec0') : lit === 1 ? (n < 0.15 ? '#9a96a8' : '#8a8698') : (n < 0.15 ? '#6a6678' : '#5c586a');
      if ((y + Math.round(x * 0.4)) % 7 === 0 && depth > 3) col = shade(col, -0.12);
      const foot = (y - (b - Hd * 0.22)) / (Hd * 0.22); if (foot > 0) col = mixHex(col, '#5f8a42', Math.min(0.85, foot * 0.9)); // grüner Fuß
      if (y < snowLine + (hash2(x, 3, v) - 0.5) * 6 && depth < Hd * 0.55) col = lit === 2 ? '#ffffff' : lit === 1 ? '#e2eaf4' : '#b8c6da';
      set(x, y, col);
    }
  }
  for (const p of peaks) for (let y = Math.ceil(p.y) + 2; y < p.y + Hd * 0.3; y++) { const x = Math.round(p.x + (y - p.y) * 0.35); if (cells.has(y * Wd + x)) set(x, y, y < snowLine ? '#cad6e6' : '#4c4858'); }
  return PLANT[key] = gridToCanvas(Wd, Hd, cells, true, '#262033');
}
// Bäume, die auf baubarem Land stehen: dort werden keine Häuser gebaut
function isLoneTree(x, y, t) {
  if (!W || !W.map) return false;
  if ((W.map.ver || 1) < 3) return t === 3 && hash2(x, y, 31) < 0.035;
  const p = hash2(x, y, 31);
  return (t === 3 && p < 0.04) || (t === 15 && p < 0.03) || (t === 9 && p < 0.06) || (t === 8 && p < 0.03) || (t === 12 && p < 0.05) || (t === 2 && p < 0.04);
}

// =====================================================================
//  BODEN-TEXTUREN (32×32, kachelbar)
// =====================================================================
const TEX_DEF = {
  0: { b: ['#1d4a8a', '#1a4280', '#21529a'], wave: '#2c63ad' }, 1: { b: ['#2f7fcf', '#2a75c2', '#3a8ad9'], wave: '#6ab4f0' }, 14: { b: ['#3d8fd6', '#3585cc', '#4a9ae0'], wave: '#8cc8f4' },
  2: { b: ['#f0dc9e', '#e6cf8a', '#f6e6b4'], dots: '#d4b874' }, 3: { b: ['#6cc04e', '#64b547', '#74c956'], tuft: '#4e9e3a', tuftL: '#8ed86e' },
  4: { b: ['#4a9a3c', '#438f36', '#52a443'], tuft: '#357a2c', tuftL: '#62b04e' }, 5: { b: ['#93b85a', '#88ac52', '#9ec463'], tuft: '#6f9040', tuftL: '#aed176' },
  6: { b: ['#8a8696', '#807c8c', '#96929f'], dots: '#6a6676' }, 7: { b: ['#eef3f8', '#e2eaf2', '#f6f9fc'], dots: '#cfdbe8' },
  8: { b: ['#ecca82', '#e2bd72', '#f2d692'], dune: '#d1aa62' }, 9: { b: ['#c9b65e', '#bfab55', '#d3c068'], tuft: '#a08c3c', tuftL: '#e0cf7a' },
  10: { b: ['#2f8a3c', '#2a7f36', '#359544'], tuft: '#1f6a2c', tuftL: '#46a854' }, 11: { b: ['#4f8a5a', '#477f52', '#579461'], tuft: '#3a6a46', tuftL: '#6aa874' },
  12: { b: ['#dfe9ee', '#d4e0e7', '#e9f1f5'], dots: '#b9cbd6' }, 13: { b: ['#5f7a40', '#56703a', '#68854a'], puddle: '#3e5a4a' },
  15: { b: ['#72c552', '#6aba4b', '#7ccf5c'], tuft: '#509f3d', tuftL: '#98e07a', flowers: 1 }
};
let TEXCACHE = null;
function buildTextures() {
  if (TEXCACHE) return TEXCACHE;
  TEXCACHE = [];
  for (let t = 0; t < 16; t++) {
    const d = TEX_DEF[t], S = 32, data = new Uint8ClampedArray(S * S * 4), R = new RNG(t * 7919 + 13);
    const put = (x, y, c) => { x = ((x % S) + S) % S; y = ((y % S) + S) % S; const o = (y * S + x) * 4; data[o] = parseInt(c.slice(1, 3), 16); data[o + 1] = parseInt(c.slice(3, 5), 16); data[o + 2] = parseInt(c.slice(5, 7), 16); data[o + 3] = 255; };
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const n = hash2(x, y, t * 3 + 1); put(x, y, n < 0.55 ? d.b[0] : n < 0.8 ? d.b[1] : d.b[2]); }
    if (d.tuft) for (let i = 0; i < 9; i++) { const x = R.int(0, 31), y = R.int(0, 31); put(x, y, d.tuft); put(x + 2, y, d.tuft); put(x + 1, y - 1, d.tuft); put(x + 1, y - 2, d.tuftL); } // „w“-Grasbüschel
    if (d.dots) for (let i = 0; i < 14; i++) { const x = R.int(0, 31), y = R.int(0, 31); put(x, y, d.dots); if (R.chance(0.4)) put(x + 1, y, d.dots); }
    if (d.wave) for (let i = 0; i < 5; i++) { const x = R.int(0, 31), y = R.int(0, 31); for (let k = 0; k < 4; k++) put(x + k, y - (k === 1 || k === 2 ? 1 : 0), d.wave); }
    if (d.dune) for (let y = 0; y < S; y += 8) for (let x = 0; x < S; x++) put(x, y + Math.round(Math.sin(x / 32 * Math.PI * 2) * 2), d.dune);
    if (d.puddle) for (let i = 0; i < 3; i++) { const x = R.int(0, 31), y = R.int(0, 31); for (let k = -2; k <= 2; k++) { put(x + k, y, d.puddle); if (Math.abs(k) < 2) put(x + k, y + 1, d.puddle); } put(x - 1, y, '#7aa0a0'); }
    if (d.flowers) for (let i = 0; i < 7; i++) { const x = R.int(0, 31), y = R.int(0, 31); put(x, y, R.pick(['#ffffff', '#ffd34d', '#ff8fb8', '#b98cff', '#ff7a5a'])); }
    TEXCACHE.push(data);
  }
  return TEXCACHE;
}

// =====================================================================
//  KARTE ZEICHNEN: weiche Grenzen, Relief-Schatten, Küsten mit Schaum, Klippen, Pflanzen je Biom
// =====================================================================
// rect (in Kacheln) = nur einen Ausschnitt neu zeichnen, z. B. nachdem ein Berg abgetragen wurde
function renderMap(map, rect, target) {
  const { w, h, tiles } = map, W2 = w * T, H2 = h * T;
  const c = target || cnv(W2, H2), g = c.getContext('2d');
  const RX0 = rect ? Math.max(0, rect.x0 * T) : 0, RY0 = rect ? Math.max(0, rect.y0 * T) : 0, RX1 = rect ? Math.min(W2, (rect.x1 + 1) * T) : W2, RY1 = rect ? Math.min(H2, (rect.y1 + 1) * T) : H2;
  const MX0 = Math.max(0, RX0 - 14), MY0 = Math.max(0, RY0 - 14), MX1 = Math.min(W2, RX1 + 14), MY1 = Math.min(H2, RY1 + 14);
  const tex = buildTextures();
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h) ? 0 : tiles[y * w + x];
  const elev = map.elev;
  const E = (px, py) => { // Höhe bilinear zwischen Kachelmitten
    if (!elev) return 0.5;
    const fx = px / T - 0.5, fy = py / T - 0.5, x0 = clamp(Math.floor(fx), 0, w - 1), y0 = clamp(Math.floor(fy), 0, h - 1), x1 = Math.min(w - 1, x0 + 1), y1 = Math.min(h - 1, y0 + 1), tx = clamp(fx - x0, 0, 1), ty = clamp(fy - y0, 0, 1);
    return lerp(lerp(elev[y0 * w + x0], elev[y0 * w + x1], tx), lerp(elev[y1 * w + x0], elev[y1 * w + x1], tx), ty);
  };
  // 1) Gelände pro Pixel mit welligen (nicht eckigen) Grenzen
  const MW = MX1 - MX0, terr = new Uint8Array(MW * (MY1 - MY0)); // nur der benötigte Ausschnitt
  const JG = 4, jw = Math.ceil(W2 / JG) + 2, jh = Math.ceil(H2 / JG) + 2, jit = map._jit || (map._jit = { jx: new Float32Array(jw * jh), jy: new Float32Array(jw * jh), done: false }), jx = jit.jx, jy = jit.jy;
  if (!jit.done) { jit.done = true; for (let y = 0; y < jh; y++) for (let x = 0; x < jw; x++) { jx[y * jw + x] = (vnoise(x / 3.2, y / 3.2, 71) - 0.5) * 12; jy[y * jw + x] = (vnoise(x / 3.2 + 40, y / 3.2, 72) - 0.5) * 12; } }
  for (let py = MY0; py < MY1; py++) {
    const gy = py / JG, gy0 = Math.floor(gy), fy = gy - gy0;
    for (let px = MX0; px < MX1; px++) {
      const gx = px / JG, gx0 = Math.floor(gx), fx = gx - gx0, i00 = gy0 * jw + gx0;
      const ox = lerp(lerp(jx[i00], jx[i00 + 1], fx), lerp(jx[i00 + jw], jx[i00 + jw + 1], fx), fy);
      const oy = lerp(lerp(jy[i00], jy[i00 + 1], fx), lerp(jy[i00 + jw], jy[i00 + jw + 1], fx), fy);
      const own = tiles[(py >> 4) * w + (px >> 4)];
      let t = at(Math.floor((px + ox) / T), Math.floor((py + oy) / T));
      if (own === 14 || t === 14) t = own; // Flüsse bleiben schmal und klar
      terr[(py - MY0) * MW + (px - MX0)] = t;
    }
  }
  // 2) Farben
  const IW = RX1 - RX0, img = g.createImageData(IW, RY1 - RY0), D = img.data;
  const T_ = (x, y) => (x < MX0 || y < MY0 || x >= MX1 || y >= MY1) ? (x < 0 || y < 0 || x >= W2 || y >= H2 ? 0 : at(x >> 4, y >> 4)) : terr[(y - MY0) * MW + (x - MX0)];
  for (let py = RY0; py < RY1; py++) for (let px = RX0; px < RX1; px++) {
    const t = terr[(py - MY0) * MW + (px - MX0)], o = ((py - RY0) * IW + (px - RX0)) * 4, tx = tex[t], so = ((py & 31) * 32 + (px & 31)) * 4;
    let r = tx[so], gg = tx[so + 1], b = tx[so + 2];
    if (isWaterT(t)) {
      // Tiefe: näher an Land = heller; Schaum direkt an der Küste
      let near = 9;
      for (const d of [1, 2, 3, 5, 8]) { if (!isWaterT(T_(px + d, py)) || !isWaterT(T_(px - d, py)) || !isWaterT(T_(px, py + d)) || !isWaterT(T_(px, py - d))) { near = d; break; } }
      if (near <= 1 && hash2(px, py, 5) < 0.85) { r = 232; gg = 246; b = 255; }
      else if (near <= 3) { r = lerp(r, 120, 0.45); gg = lerp(gg, 214, 0.45); b = lerp(b, 240, 0.45); }
      else if (near <= 5) { r = lerp(r, 90, 0.22); gg = lerp(gg, 170, 0.22); b = lerp(b, 225, 0.22); }
      else if (elev && t === 0) { const k = clamp((0.3 - E(px, py)) * 2.5, 0, 0.35); r *= 1 - k; gg *= 1 - k; b *= 1 - k * 0.5; }
    } else {
      // Relief-Schatten (Licht von oben links) – macht die Welt fast 3D
      if (elev) {
        const sl = (E(px - 3, py - 3) - E(px + 3, py + 3)) * 9;
        const q = sl > 0.12 ? 0.1 : sl > 0.04 ? 0.05 : sl < -0.12 ? -0.14 : sl < -0.04 ? -0.07 : 0;
        r = clamp(r * (1 + q), 0, 255); gg = clamp(gg * (1 + q), 0, 255); b = clamp(b * (1 + q * 0.8), 0, 255);
      }
      // dunkle Uferkante, wo Land ins Wasser fällt
      if (isWaterT(T_(px, py + 1)) || isWaterT(T_(px, py + 2))) { if (t !== 2 && t !== 12 && t !== 8) { r *= 0.62; gg *= 0.55; b *= 0.5; } else if (isWaterT(T_(px, py + 1))) { r *= 0.85; gg *= 0.82; b *= 0.75; } }
      // feine Grenzlinie zwischen Landschaften
      else { const u = T_(px, py - 1), l = T_(px - 1, py); if ((u !== t && !isWaterT(u)) || (l !== t && !isWaterT(l))) { r *= 0.9; gg *= 0.9; b *= 0.9; } }
      // Klippen: Hügel/Berge mit Felswand nach unten
      if ((t === 5 || t === 6 || t === 7) && py % T > 8) {
        const below = T_(px, py + 4);
        if (below !== 5 && below !== 6 && below !== 7 && !isWaterT(below)) { const stripe = (px + (py >> 1)) % 4 === 0; r = stripe ? 96 : 128; gg = stripe ? 84 : 112; b = stripe ? 80 : 104; if (T_(px, py - 1) !== t || (py % T) === 9) { r = 160; gg = 150; b = 140; } }
      }
    }
    D[o] = r; D[o + 1] = gg; D[o + 2] = b; D[o + 3] = 255;
  }
  g.putImageData(img, RX0, RY0);
  // 3) Pflanzen, Felsen, Berge – nach Tiefe sortiert
  const objs = [];
  const add = (kind, x, y) => objs.push({ kind, x, y });
  const v3 = (map.ver || 1) >= 3;
  const TX0 = Math.max(0, (RX0 >> 4) - 3), TY0 = Math.max(0, (RY0 >> 4) - 3), TX1 = Math.min(w - 1, (RX1 >> 4) + 3), TY1 = Math.min(h - 1, (RY1 >> 4) + 5);
  const peaks = mountainPeaks(map, TX0, TY0, TX1, TY1);
  for (const pk of peaks) objs.push(pk);
  for (let y = TY0; y <= TY1; y++) for (let x = TX0; x <= TX1; x++) {
    const t = tiles[y * w + x], bx = x * T, by = y * T, R = new RNG((x * 73856093) ^ (y * 19349663) ^ 77), hv = hash2(x, y, 23);
    const nearW = isWaterT(at(x - 1, y)) || isWaterT(at(x + 1, y)) || isWaterT(at(x, y - 1)) || isWaterT(at(x, y + 1));
    const lone = isLoneTree(x, y, t);
    if (t === 4) { const n = 2 + (hv < 0.4 ? 1 : 0); for (let i = 0; i < n; i++) add(R.chance(0.75) ? 'oak' : 'oak2', bx + R.int(0, 15), by + R.int(4, 16)); if (R.chance(0.15)) add('mushroom', bx + R.int(2, 12), by + R.int(8, 15)); }
    else if (t === 11) { const n = 2 + (hv < 0.5 ? 1 : 0); for (let i = 0; i < n; i++) add(v3 && W && false ? 'pine' : (map.temp && map.temp[y * w + x] < 0.15 ? 'snowpine' : 'pine'), bx + R.int(0, 15), by + R.int(4, 16)); }
    else if (t === 10) { add('jungle', bx + R.int(2, 13), by + R.int(8, 16)); if (R.chance(0.6)) add(R.chance(0.5) ? 'palm' : 'bush', bx + R.int(0, 15), by + R.int(4, 16)); }
    else if (t === 13) { if (hv < 0.45) add('swamp', bx + R.int(2, 13), by + R.int(8, 16)); for (let i = 0; i < 2; i++) add('reed', bx + R.int(0, 14), by + R.int(4, 16)); if (R.chance(0.2)) add('deadtree', bx + R.int(2, 12), by + R.int(8, 16)); }
    else if (t === 6 || t === 7) { if (hv < 0.18) add(t === 7 ? 'snowrock' : 'rock', bx + R.int(2, 12), by + R.int(6, 15)); }
    else {
      if (lone) add(t === 9 ? 'acacia' : t === 8 ? 'cactus' : t === 12 ? 'snowpine' : t === 2 ? 'palm' : 'oak', bx + 8, by + 14);
      else if ((t === 3 || t === 2) && nearW && hv < 0.45) { add('reed', bx + R.int(0, 12), by + R.int(6, 15)); }
      else if (t === 3 || t === 15) {
        const tg = fbm(x / 4, y / 4, 401, 2);
        if (v3 && tg > 0.64) { for (let i = 0; i < 2 + (hv < 0.5 ? 1 : 0); i++) add('tallgrass', bx + R.int(1, 15), by + R.int(5, 16)); }
        else if (hv < 0.14) add('flowers', bx + R.int(2, 9), by + R.int(4, 14));
        else if (hv < 0.2) add(R.chance(0.3) ? 'berry' : 'bush', bx + R.int(2, 10), by + R.int(6, 15));
        else if (hv < 0.24) add('rock', bx + R.int(2, 10), by + R.int(6, 15));
        if (t === 15 && R.chance(0.7)) add('flowers', bx + R.int(2, 9), by + R.int(4, 14));
      }
      else if (t === 9 && hv < 0.2) add(R.chance(0.5) ? 'bush' : 'tallgrass', bx + R.int(0, 6), by + R.int(8, 15));
      else if (t === 8 && hv < 0.1) add('rock', bx + R.int(2, 10), by + R.int(6, 15));
      else if (t === 12 && hv < 0.12) add('snowrock', bx + R.int(2, 10), by + R.int(6, 15));
      else if (t === 5 && hv < 0.25) add(R.chance(0.6) ? 'rock' : 'bush', bx + R.int(2, 10), by + R.int(6, 15));
    }
  }
  objs.sort((a, b) => a.y - b.y);
  g.save(); if (rect) { g.beginPath(); g.rect(RX0, RY0, RX1 - RX0, RY1 - RY0); g.clip(); }
  for (const o of objs) {
    let s;
    if (o.kind === 'peak') s = bigMountainSprite(o.size, o.v, o.snow);
    else s = plantSprite(o.kind);
    if (!s) continue;
    const big = s.height > 12;
    if (big) { g.fillStyle = 'rgba(10,25,20,0.28)'; g.beginPath(); g.ellipse(o.x + 2, o.y - 1, s.width * 0.38, 2.6, 0, 0, Math.PI * 2); g.fill(); }
    g.drawImage(s, Math.round(o.x - s.width / 2), Math.round(o.y - s.height + 1));
  }
  g.restore();
  return c;
}

// =====================================================================
//  FIGUR ZEICHNEN (mit Waffe, Riesen, Fliegen, Boot)
// =====================================================================
function drawPerson(g, p) {
  const st = !isAdult(p) ? 0 : (isElder(p) ? 2 : 1);
  const fr = p.walking ? 1 + ((p.step >> 3) & 1) : 0;
  const spr = personSprite(p.app, fr, st);
  const scale = (p.power === 'giant' || p.power === 'titan') && st ? 1.45 : p.power === 'beastform' && st ? 1.2 : 1, sw = spr.width * scale, sh = spr.height * scale;
  const x = Math.round(p.x - sw / 2), yb = Math.round(p.y);
  let fly = 0;
  if ((p.power === 'flight' || p.power === 'wind' || p.power === 'gravity') && (p.walking || p.state === 'battle')) fly = 7 + Math.round(Math.sin((frameNo + p.id * 7) * 0.12) * 1.5);
  if (p.lev && p.lev > frameNo) { const left = p.lev - frameNo; fly = Math.max(fly, Math.round(Math.min(22, (240 - left) * 0.4, left * 0.4)) + Math.round(Math.sin(frameNo * 0.15) * 1.5)); } else if (p.lev) p.lev = 0;
  const onWater = !fly && isWaterT(tileAtPx(p.x, p.y - 2));
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.beginPath(); g.ellipse(p.x, yb, sw * 0.3, 2, 0, 0, Math.PI * 2); g.fill();
  const invis = (p.power === 'invis' || p.power === 'shadow') && ((Math.floor(W.day / 120) + p.id) % 3 === 0);
  if (invis) g.globalAlpha = 0.3;
  if (p.power && p.plevel >= 6 && cam.z >= 2 && (frameNo + p.id) % 30 < 15) { g.fillStyle = POWERS[p.power].c; g.globalAlpha = invis ? 0.15 : 0.6; g.fillRect(x - 1 + ((frameNo + p.id) % 5), yb - fly - sh + 4 + ((frameNo >> 2) + p.id) % 9, 1, 1); g.fillRect(x + sw - ((frameNo + p.id) % 4), yb - fly - 8 - ((frameNo >> 3) + p.id) % 7, 1, 1); g.globalAlpha = invis ? 0.3 : 1; }
  const top = yb - sh - fly;
  // Domäne: dunkle Kuppel um den Kämpfer
  if (p.power === 'domain' && p.state === 'battle' && st) { g.save(); g.globalAlpha = 0.22 + Math.sin(frameNo / 10) * 0.05; g.fillStyle = POWERS.domain.c; g.beginPath(); g.arc(p.x, yb - 8, 46, 0, Math.PI * 2); g.fill(); g.globalAlpha = 0.6; g.strokeStyle = '#e0aaff'; g.lineWidth = 1; g.stroke(); g.restore(); }
  // Geist-Gefährte schwebt hinter der Person (im Kampf, wenn ausgewählt oder ab und zu)
  if (p.spirit && st && (p.state === 'battle' || p.state === 'hunt' || p.atk > 0 || (UI.sel && UI.sel.id === p.id) || (frameNo + p.id * 13) % 600 < 90)) {
    const ss = personSprite({ skin: 2, hair: 0, style: 'irokese', shirt: p.spirit.c, pants: shade(p.spirit.c, -0.3), beard: false, era: 4 }, p.atk > 0 ? 1 + (frameNo >> 2) % 2 : 0, 1);
    const sx = p.flip ? x + sw * 0.35 : x - sw * 0.35, sy = top - 9 + Math.sin(frameNo / 14 + p.id) * 2;
    g.save(); g.globalAlpha = 0.55; if (p.flip) { g.translate(sx + ss.width * 1.25, sy); g.scale(-1, 1); g.drawImage(ss, 0, 0, ss.width * 1.25, ss.height * 1.25); } else g.drawImage(ss, sx, sy, ss.width * 1.25, ss.height * 1.25);
    if (p.atk > 0) { g.globalAlpha = 0.9; g.fillStyle = p.spirit.c; for (let k = 0; k < 6; k++) g.fillRect(p.x + (p.flip ? -1 : 1) * (8 + ((frameNo * 7 + k * 5) % 12)), top + 6 + ((k * 5 + frameNo) % 12), 3, 3); }
    g.restore();
  }
  if (p.flip) { g.save(); g.translate(x + sw, top); g.scale(-1, 1); g.drawImage(spr, 0, 0, sw, sh); g.restore(); }
  else g.drawImage(spr, x, top, sw, sh);
  // Waffe im Kampf (schwingt beim Angriff)
  if (st && (p.state === 'battle' || p.state === 'hunt' || p.atk > 0)) {
    const t = W.towns[p.town], wsp = weaponSprite(t ? Math.floor(t.tech) : 0);
    const swing = p.atk > 0 ? Math.sin((1 - p.atk / 18) * Math.PI) * 1.6 : 0.25;
    const hx = p.flip ? x + 3 * scale : x + sw - 3 * scale, hy = top + 15 * scale;
    g.save(); g.translate(hx, hy); g.rotate((p.flip ? -1 : 1) * swing); g.drawImage(wsp, -wsp.width / 2, -wsp.height + 2); g.restore();
  }
  if (p.atk > 0) p.atk--;
  g.globalAlpha = 1;
  if (onWater) { g.fillStyle = '#6b4423'; g.fillRect(x - 2, yb - 6, sw + 4, 4); g.fillStyle = '#9a6a3a'; g.fillRect(x - 1, yb - 6, sw + 2, 1); g.fillStyle = '#4a2e17'; g.fillRect(x, yb - 3, sw, 2); }
  let iy = top - 8;
  if (p.fav) { g.drawImage(icon('star'), Math.round(p.x - 4), iy); iy -= 7; }
  const t = W.towns[p.town]; if (t && t.leader === p.id && cam.z >= 2) { g.drawImage(icon('crown'), Math.round(p.x - 4), iy); iy -= 7; }
  if (p.mission && cam.z >= 1.5) g.drawImage(icon(p.mission.type === 'love' ? 'heart' : 'anger'), Math.round(p.x - 3), iy);
  if (p.say && p.say.until > frameNo && cam.z >= 1.5) drawBubble(g, p.x, top - 4, p.say.t);
  if (UI.sel && UI.sel.type === 'p' && UI.sel.id === p.id) {
    g.fillStyle = '#ffcc4d'; const bx = x - 2, by = top - 2, bw = sw + 4, bh = sh + 4;
    g.fillRect(bx, by, 3, 1); g.fillRect(bx, by, 1, 3); g.fillRect(bx + bw - 3, by, 3, 1); g.fillRect(bx + bw - 1, by, 1, 3);
    g.fillRect(bx, by + bh - 1, 3, 1); g.fillRect(bx, by + bh - 3, 1, 3); g.fillRect(bx + bw - 3, by + bh - 1, 3, 1); g.fillRect(bx + bw - 1, by + bh - 3, 1, 3);
  }
}
// Sprechblasen über den Köpfen (in Weltkoordinaten, kleine Pixelschrift)
// Sprechblasen werden gesammelt und danach in fester Bildschirmgröße gezeichnet
let BUBBLES = [];
function drawBubble(g, x, y, text) { BUBBLES.push([x, y, text]); }
function flushBubbles(g) {
  if (!BUBBLES.length) return;
  g.save(); g.font = 'bold 11px "Lucida Console",monospace'; g.textAlign = 'center';
  for (const [x, y, text00] of BUBBLES) { const text0 = tr(text00);
    const text = text0.length > 26 ? text0.slice(0, 25) + '…' : text0;
    const sx = Math.round((x - cam.x) * cam.z), sy = Math.round((y - cam.y) * cam.z) - 6;
    const tw = Math.ceil(g.measureText(text).width) + 10, bx = sx - (tw >> 1), by = sy - 18;
    g.fillStyle = '#1e1628'; g.fillRect(bx - 2, by - 2, tw + 4, 20); g.fillRect(sx - 3, by + 16, 6, 5);
    g.fillStyle = '#ffffff'; g.fillRect(bx, by, tw, 16); g.fillRect(sx - 1, by + 16, 2, 3);
    g.fillStyle = '#1e1628'; g.fillText(text, sx, by + 12);
  }
  g.restore(); BUBBLES = [];
}
// Effekte: Blut, gefallene Körper, Funken, Projektile
function drawFX(g, f) {
  if (drawClashFx(g, f)) return;
  const k = 1 - f.life / f.max;
  if (f.kind === 'icon') { const ic = icon(f.a); g.globalAlpha = Math.min(1, f.life / 20); g.drawImage(ic, Math.round(f.x - ic.width / 2), Math.round(f.y - k * 12)); g.globalAlpha = 1; }
  else if (f.kind === 'blood') { // Blutspritzer als Partikel
    if (!f.p) { f.p = []; for (let i = 0; i < 9; i++) f.p.push([0, 0, (Math.random() - 0.5) * 2.2, -Math.random() * 2.2]); }
    g.fillStyle = f.a || '#c4161c';
    for (const q of f.p) { q[0] += q[2]; q[1] += q[3]; q[3] += 0.18; if (q[1] < 8) g.fillRect(Math.round(f.x + q[0]), Math.round(f.y + q[1]), 1, 1); }
  }
  else if (f.kind === 'body') { // liegender Körper
    g.globalAlpha = Math.min(1, f.life / 60); g.fillStyle = '#7a0f14'; g.beginPath(); g.ellipse(f.x, f.y, 8, 2.5, 0, 0, Math.PI * 2); g.fill();
    g.save(); g.translate(f.x, f.y); g.rotate(-Math.PI / 2); const s = personSprite(f.a, 0, 1); g.drawImage(s, -s.width + 2, -s.height / 2 - 2); g.restore(); g.globalAlpha = 1;
  }
  else if (f.kind === 'slash') { g.strokeStyle = 'rgba(255,255,255,' + (1 - k) + ')'; g.lineWidth = 1; g.beginPath(); g.arc(f.x, f.y, 6 + k * 4, -1.2 + k, 0.4 + k); g.stroke(); }
  else if (f.kind === 'proj') {
    const px = lerp(f.x, f.x2, k), py = lerp(f.y, f.y2, k);
    g.fillStyle = f.c; g.strokeStyle = f.c;
    if (f.pw === 'bolt' || f.pw === 'storm') { g.lineWidth = 1; g.beginPath(); g.moveTo(f.x, f.y); for (let i = 1; i <= 5; i++) g.lineTo(lerp(f.x, f.x2, i / 5) + (Math.random() - 0.5) * 6, lerp(f.y, f.y2, i / 5) + (Math.random() - 0.5) * 6); g.stroke(); }
    else if (f.pw === 'laser') { g.lineWidth = 2; g.globalAlpha = 1 - k; g.beginPath(); g.moveTo(f.x, f.y); g.lineTo(f.x2, f.y2); g.stroke(); g.globalAlpha = 1; }
    else if (f.pw) { g.fillRect(px - 2, py - 2, 4, 4); g.globalAlpha = 0.5; g.fillRect(lerp(f.x, f.x2, k - 0.1) - 1, lerp(f.y, f.y2, k - 0.1) - 1, 3, 3); g.globalAlpha = 1; }
    else { g.fillStyle = '#ffffff'; g.fillRect(f.x2 - 3 + k * 6, f.y2 - 3 + k * 6, 2, 2); g.fillRect(f.x2 + 3 - k * 6, f.y2 - 3 + k * 6, 2, 2); }
  } else if (f.kind === 'flash') { g.globalAlpha = (f.life / f.max) * 0.45; g.fillStyle = f.a; g.beginPath(); g.arc(f.x, f.y, f.r * (0.4 + k * 0.6), 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; }
  else if (f.kind === 'bolt') { // göttlicher Blitz
    g.strokeStyle = '#fff6a0'; g.lineWidth = 2; g.globalAlpha = 1 - k; g.beginPath(); let yy = f.y - 200, xx = f.x; g.moveTo(xx, yy); while (yy < f.y) { yy += 18; xx = f.x + (Math.random() - 0.5) * 16; g.lineTo(xx, Math.min(yy, f.y)); } g.stroke(); g.globalAlpha = 1;
  }
}
// Regionsnamen (nur weit herausgezoomt)
function drawRegionLabels(g) {
  if (!W.map.regions || cam.z > 1.6) return;
  g.save(); g.textAlign = 'center'; g.font = 'italic bold 13px Georgia,serif';
  for (const r of W.map.regions) {
    if (!r || r.size < 60) continue;
    const px = (r.x * T + 8 - cam.x) * cam.z, py = (r.y * T + 8 - cam.y) * cam.z;
    if (px < -100 || px > VIEW.width + 100 || py < -20 || py > VIEW.height + 20) continue;
    const rn = trRegion(r.name); g.fillStyle = 'rgba(20,12,30,0.55)'; g.fillText(rn, px + 1, py + 1); g.fillStyle = 'rgba(255,248,225,0.92)'; g.fillText(rn, px, py);
  }
  g.restore();
}
