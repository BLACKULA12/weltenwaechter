"use strict";
/* =====================================================================
   WORLD WATCHER – Weltgenerator: Kontinente, Klimazonen, Biome, Flüsse, Regionen
   ===================================================================== */

// Kacheltypen (0–7 wie in alten Spielständen, 8+ neu):
// 0 Tiefsee, 1 Wasser, 2 Strand, 3 Wiese, 4 Laubwald, 5 Hügel, 6 Berg, 7 Schneegipfel,
// 8 Wüste, 9 Savanne, 10 Dschungel, 11 Nadelwald, 12 Tundra, 13 Sumpf, 14 Fluss, 15 Blumenwiese
// Berge und Flüsse sind begehbar (Pässe und Furten), aber langsam
const WALK = [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1];
const TERRAIN_SPEED = [1, 1, 0.9, 1, 0.8, 0.75, 0.45, 0.3, 0.85, 1, 0.65, 0.8, 0.8, 0.55, 0.5, 1];
const BUILD = [0, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 0, 1];
const FARM = [0, 0, 0.35, 1, 0.75, 0.6, 0.05, 0, 0.12, 0.7, 0.8, 0.45, 0.2, 0.4, 0, 1.05];
const TILE_NAMES = ['Tiefsee', 'Meer', 'Strand', 'Wiese', 'Wald', 'Hügel', 'Gebirge', 'Gipfel', 'Wüste', 'Savanne', 'Dschungel', 'Nadelwald', 'Tundra', 'Sumpf', 'Fluss', 'Blumenwiese'];
const MINI_COL = ['#1b3f78', '#2f78c4', '#ecd9a0', '#6cbc4c', '#2f7a33', '#93ad58', '#8c8794', '#f1f5fa', '#e8c77a', '#c3b25a', '#1f6b3a', '#2d5e4a', '#d8e4ea', '#556b3a', '#3d8fd6', '#7cc659'];
const MAPSIZES = { klein: [72, 48], mittel: [100, 68], gross: [132, 90], riesig: [200, 134] }; // alte Spielstände (mapV 1)
const MAPSIZES2 = { klein: [90, 60], mittel: [124, 84], gross: [160, 108], riesig: [200, 134] };
function isWaterT(t) { return t <= 1 || t === 14; }

function genMap(cfg) {
  const ver = cfg.mapV || 1, v2 = ver >= 2;
  const [w, h] = (v2 ? MAPSIZES2 : MAPSIZES)[cfg.size] || MAPSIZES.mittel;
  const s = hashStr(cfg.seed), tiles = new Uint8Array(w * h), elev = new Float32Array(w * h), moist = new Float32Array(w * h), temp = new Float32Array(w * h);
  const bias = (cfg.land - 50) / 200, sc = v2 ? w / 100 : 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const nx = x / w - 0.5, ny = y / h - 0.5, d = Math.sqrt(nx * nx + ny * ny) * 2;
    let e;
    if (ver >= 4) {
      // Weltformen: kein großer Berg mehr in der Mitte, Gebirge nur als schmale Ketten mit Lücken
      const shape = cfg.shape || 'kontinente', edge = Math.max(Math.abs(nx), Math.abs(ny)) * 2, fall = Math.pow(Math.max(0, edge - 0.62), 2) * 2.2;
      const detail = fbm(x / (14 * sc), y / (14 * sc), s, 5), cont = fbm(x / (30 * sc), y / (30 * sc), s + 3, 3);
      if (shape === 'pangaea') e = detail * 0.45 + 0.4 - d * d * 0.3 - fall * 0.6;
      else if (shape === 'inseln') e = fbm(x / (8 * sc), y / (8 * sc), s + 5, 4) * 0.85 + detail * 0.25 - 0.13 - fall;
      else if (shape === 'zwei') { const dl = Math.hypot(nx + 0.24, ny * 1.15), dr = Math.hypot(nx - 0.24, ny * 1.15); e = detail * 0.5 + 0.46 - Math.pow(Math.min(dl, dr) * 2.1, 2) * 0.55 - fall; }
      else if (shape === 'ring') { const rr = Math.abs(d - 0.62); e = detail * 0.5 + 0.5 - Math.pow(rr * 3.2, 2) * 0.5 - fall; }
      else if (shape === 'flach') e = detail * 0.4 + cont * 0.3 + 0.17 - fall;
      else e = detail * 0.55 + cont * 0.5 - 0.06 - fall; // kontinente
      e += bias;
      if (e > 0.6) e = 0.6 + (e - 0.6) * 0.35; // Hochebenen werden Hügel – echte Berge entstehen nur in schmalen Ketten
      const ridge = 1 - Math.abs(fbm(x / (18 * sc) + 99, y / (18 * sc) + 99, s + 11, 3) * 2 - 1);
      const gaps = fbm(x / (7 * sc) + 41, y / (7 * sc) + 41, s + 13, 2); // Pässe durch die Ketten
      if (shape !== 'flach' && e > 0.48 && gaps > 0.45) e += Math.pow(ridge, 10) * (shape === 'inseln' ? 0.18 : 0.26);
      e = Math.min(e, 0.95);
    } else if (ver >= 3) {
      // Mehrere Kontinente statt einer runden Insel: grobes Rauschen + Kanten fallen ab
      const edge = Math.max(Math.abs(nx), Math.abs(ny)) * 2, cont = fbm(x / (34 * sc), y / (34 * sc), s + 3, 3);
      e = fbm(x / (15 * sc), y / (15 * sc), s, 5) * 0.62 + cont * 0.55 - 0.1 - Math.pow(Math.max(0, edge - 0.55), 2) * 1.9 + bias;
      // Gebirgsketten als „Grate“
      const ridge = 1 - Math.abs(fbm(x / (22 * sc) + 99, y / (22 * sc) + 99, s + 11, 4) * 2 - 1);
      if (e > 0.42) e += Math.pow(ridge, 6) * 0.38;
    } else e = fbm(x / (15 * sc), y / (15 * sc), s, 5) + 0.12 - d * d * 0.62 + bias;
    const m = fbm(x / (9 * sc) + 50, y / (9 * sc) + 50, s + 7, 4);
    elev[y * w + x] = e; moist[y * w + x] = m;
    let t;
    if (ver >= 3) {
      const lat = y / h; // Norden kalt, Süden heiß
      const tp = clamp(1.15 - lat * 0.25 - Math.abs(lat - 0.62) * 1.25 + (fbm(x / (26 * sc) + 7, y / (26 * sc) + 7, s + 17, 3) - 0.5) * 0.75 - Math.max(0, e - 0.55) * 1.4, 0, 1);
      const mo = clamp(fbm(x / (18 * sc) + 50, y / (18 * sc) + 50, s + 7, 4) * 1.25 - 0.12, 0, 1);
      temp[y * w + x] = tp; moist[y * w + x] = mo;
      if (e < 0.33) t = 0; else if (e < 0.41) t = 1; else if (e < 0.435) t = tp < 0.2 ? 12 : 2;
      else if (ver >= 4 ? (e >= 0.85 || (e >= 0.8 && tp < 0.2)) : (e >= 0.78 || (e >= 0.7 && tp < 0.25))) t = 7; else if (e >= (ver >= 4 ? 0.75 : 0.68)) t = 6;
      else if (tp < 0.2) t = mo > 0.5 ? 11 : 12;
      else if (tp < 0.4) t = mo > 0.52 ? 11 : (e > 0.6 ? 5 : 3);
      else if (tp < 0.7) t = mo > 0.66 && e < 0.5 ? 13 : mo > 0.56 ? 4 : e > 0.6 ? 5 : (fbm(x / 6, y / 6, s + 23, 2) > 0.6 ? 15 : 3);
      else t = mo < 0.3 ? 8 : mo < 0.5 ? 9 : 10;
    } else {
      if (e < 0.29) t = 0; else if (e < 0.37) t = 1; else if (e < 0.40) t = 2;
      else if (e < 0.60) t = m > 0.56 ? 4 : 3; else if (e < 0.67) t = 5; else if (e < 0.76) t = 6; else t = 7;
    }
    tiles[y * w + x] = t;
  }
  // Flüsse
  if (v2) {
    const R = new RNG(s ^ 0x5eed), n = Math.round(w * h / (ver >= 3 ? 900 : 1400));
    for (let k = 0; k < n * 6 && k < 400; k++) {
      let x = R.int(2, w - 3), y = R.int(2, h - 3);
      if (elev[y * w + x] < 0.6 || (ver < 3 && tiles[y * w + x] < 5) || (ver >= 3 && tiles[y * w + x] !== 5 && tiles[y * w + x] !== 6)) continue;
      const path = [];
      for (let step = 0; step < 300; step++) {
        path.push(y * w + x);
        let best = null, be = elev[y * w + x];
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx < 1 || yy < 1 || xx >= w - 1 || yy >= h - 1) continue; const ee = elev[yy * w + xx] + R.next() * 0.012; if (ee < be) { be = ee; best = [xx, yy]; } }
        if (!best) { if (ver >= 3 && path.length > 6) for (const i of path.slice(3)) if (!isWaterT(tiles[i])) tiles[i] = 14; break; }
        [x, y] = best;
        if (tiles[y * w + x] <= 1 || tiles[y * w + x] === 14) { for (const i of path.slice(3)) if (tiles[i] > 1) tiles[i] = ver >= 3 ? 14 : 1; break; }
      }
    }
  }
  const map = { w, h, tiles, v2, ver, elev, moist, temp };
  if (ver >= 3) map.regions = findRegions(map, s);
  return map;
}

// ----- Regionen: zusammenhängende Gebiete bekommen Namen („Wüste von Karak“, „Nebelwald“, …) -----
const REGION_FAM = { 4: 'wald', 15: 'wiese', 3: 'wiese', 5: 'huegel', 6: 'berg', 7: 'berg', 8: 'wueste', 9: 'savanne', 10: 'dschungel', 11: 'taiga', 12: 'eis', 13: 'sumpf' };
const REGION_FMT = {
  wald: ['{A}wald', 'Wald von {B}', 'Der Dunkle {A}hain'], wiese: ['Ebene von {B}', '{A}feld', 'Die {C} Auen'], huegel: ['{A}hügel', 'Hügel von {B}'],
  berg: ['{A}gebirge', 'Die {C} Gipfel', '{A}berge'], wueste: ['Wüste {B}', 'Die {C} Dünen', 'Sandmeer von {B}'], savanne: ['Savanne von {B}', '{A}steppe'],
  dschungel: ['Dschungel von {B}', 'Der Grüne Schlund', '{A}dickicht'], taiga: ['{A}tannen', 'Nordwald {B}'], eis: ['Eiswüste {B}', 'Das {C} Eis', 'Frostland {B}'],
  sumpf: ['Sumpf von {B}', 'Das {C} Moor', '{A}moor']
};
const REG_A = ['Nebel', 'Schatten', 'Gold', 'Silber', 'Wolfs', 'Raben', 'Drachen', 'Sturm', 'Dorn', 'Eichen', 'Kristall', 'Ur', 'Mond', 'Sonnen', 'Asch', 'Glut', 'Frost', 'Blut'];
const REG_B = ['Karak', 'Ithil', 'Varn', 'Oruun', 'Melis', 'Tharos', 'Kesh', 'Azur', 'Vael', 'Nordan', 'Sarim', 'Elor', 'Brakk', 'Ysra', 'Lumen', 'Dravon'];
const REG_C = ['Ewigen', 'Flüsternden', 'Roten', 'Verlorenen', 'Weißen', 'Stillen', 'Wilden', 'Alten', 'Goldenen', 'Schwarzen'];
function findRegions(map, seed) {
  const { w, h, tiles } = map, R = new RNG(seed ^ 0xbeef), seen = new Int32Array(w * h).fill(-1), regions = [];
  for (let i = 0; i < w * h; i++) {
    const fam = REGION_FAM[tiles[i]]; if (!fam || seen[i] >= 0) continue;
    const stack = [i], cells = []; seen[i] = -2;
    while (stack.length) {
      const c = stack.pop(); cells.push(c); const x = c % w, y = (c / w) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; const j = yy * w + xx; if (seen[j] !== -1 || REGION_FAM[tiles[j]] !== fam) continue; seen[j] = -2; stack.push(j); }
    }
    const id = regions.length;
    for (const c of cells) seen[c] = id;
    if (cells.length < 35) { regions.push(null); continue; }
    let sx = 0, sy = 0; for (const c of cells) { sx += c % w; sy += (c / w) | 0; }
    let cx = sx / cells.length, cy = sy / cells.length;
    // Beschriftung auf ein Feld legen, das wirklich zur Region gehört
    let best = cells[0], bd = 1e9; for (const c of cells) { const d = Math.hypot(c % w - cx, ((c / w) | 0) - cy); if (d < bd) { bd = d; best = c; } }
    const name = R.pick(REGION_FMT[fam]).replace('{A}', R.pick(REG_A)).replace('{B}', R.pick(REG_B)).replace('{C}', R.pick(REG_C));
    regions.push({ id, name, fam, x: best % w, y: (best / w) | 0, size: cells.length });
  }
  map.regionOf = seen;
  return regions;
}
function regionAt(tx, ty) {
  if (!W || !W.map.regions || !W.map.regionOf) return null;
  const id = W.map.regionOf[ty * W.map.w + tx]; return id >= 0 ? W.map.regions[id] : null;
}

function renderMini(map) {
  const c = cnv(map.w, map.h), g = c.getContext('2d'), img = g.createImageData(map.w, map.h);
  for (let i = 0; i < map.tiles.length; i++) {
    const col = MINI_COL[map.tiles[i]] || '#000000', sh = map.elev ? clamp(1 + (map.elev[i] - 0.5) * 0.5, 0.75, 1.25) : 1;
    img.data[i * 4] = clamp(parseInt(col.slice(1, 3), 16) * sh, 0, 255); img.data[i * 4 + 1] = clamp(parseInt(col.slice(3, 5), 16) * sh, 0, 255); img.data[i * 4 + 2] = clamp(parseInt(col.slice(5, 7), 16) * sh, 0, 255); img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return c;
}
