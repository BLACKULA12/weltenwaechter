"use strict";
/* =====================================================================
   WORLD WATCHER – Hintergrundmusik (wird live erzeugt, keine Dateien nötig)
   Ruhige Melodien im Frieden, dunkle Trommeln im Krieg; Klang ändert sich mit dem Zeitalter.
   ===================================================================== */
const MUSIC = {
  ctx: null, master: null, on: localStorage.getItem('ww_music') !== 'off', vol: +(localStorage.getItem('ww_vol') || 0.5),
  nextT: 0, step: 0, bar: 0, phrase: [], mood: 'peace', timer: null, era: 0,
  start() {
    if (!this.on) return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { } // iPhone: auch bei Lautlos-Schalter hörbar
      this.ctx = new AC(); this.master = this.ctx.createGain(); this.master.gain.value = this.vol * 0.45;
      const delay = this.ctx.createDelay(); delay.delayTime.value = 0.33; const fb = this.ctx.createGain(); fb.gain.value = 0.28; const wet = this.ctx.createGain(); wet.gain.value = 0.3;
      this.master.connect(this.ctx.destination); this.master.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    if (!this.timer) { this.nextT = this.ctx.currentTime + 0.1; this.timer = setInterval(() => this.schedule(), 60); }
  },
  stop() { clearInterval(this.timer); this.timer = null; if (this.ctx) this.ctx.suspend(); },
  toggle() { this.on = !this.on; localStorage.setItem('ww_music', this.on ? 'on' : 'off'); if (this.on) this.start(); else this.stop(); return this.on; },
  setVol(v) { this.vol = v; localStorage.setItem('ww_vol', v); if (this.master) this.master.gain.value = v * 0.45; },
  note(freq, t, dur, type, gain, attack = 0.01) {
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    if (type === 'sawtooth' || type === 'square') { const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = this.mood === 'war' ? 1400 : 2200; o.connect(f); f.connect(g); } else o.connect(g);
    g.connect(this.master); o.start(t); o.stop(t + dur + 0.05);
  },
  drum(t, kind, gain) {
    const len = kind === 'kick' ? 0.25 : 0.06, buf = this.ctx.createBuffer(1, this.ctx.sampleRate * len, this.ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) { const k = i / d.length; d[i] = kind === 'kick' ? Math.sin(i / this.ctx.sampleRate * Math.PI * 2 * (110 - 70 * k)) * (1 - k) : (Math.random() * 2 - 1) * Math.pow(1 - k, 3); }
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = buf; g.gain.value = gain; s.connect(g); g.connect(this.master); s.start(t);
  },
  newPhrase() { // 8-Takt-Motiv, das wiederholt und leicht verändert wird
    const len = 16, ph = []; let n = Math.floor(Math.random() * 5);
    for (let i = 0; i < len; i++) { if (Math.random() < 0.28) { ph.push(null); continue; } n = clamp(n + Math.floor(Math.random() * 5) - 2, 0, 9); ph.push(n); }
    this.phrase = ph;
  },
  schedule() {
    if (!this.ctx) return;
    // Stimmung aus dem Spiel
    if (typeof W !== 'undefined' && W) { const fight = CLASH.on || W.battles.length > 0; this.mood = fight ? 'fight' : W.wars.size > 0 ? 'war' : 'peace'; const live = W.towns.filter(t => !t.dead); this.era = live.length ? Math.floor(Math.max(...live.map(t => t.tech))) : 0; }
    const fight = this.mood === 'fight', war = fight || this.mood === 'war', bpm = fight ? 150 : war ? 112 : 78, stepDur = 60 / bpm / 2;
    const scale = war ? [0, 2, 3, 5, 7, 8, 10, 12, 14, 15] : [0, 2, 4, 7, 9, 12, 14, 16, 19, 21]; // Moll / Pentatonik
    const root = war ? 110 : 130.81, chords = war ? [0, 8, 3, 10] : [0, 7, 9, 5];
    const lead = this.era <= 0 ? 'sine' : this.era <= 2 ? 'triangle' : this.era <= 4 ? 'square' : 'sawtooth';
    while (this.nextT < this.ctx.currentTime + 0.25) {
      const t = this.nextT, s = this.step % 16;
      if (s === 0) { if (this.bar % 4 === 0) this.newPhrase(); this.bar++; }
      const ch = chords[Math.floor(this.bar / 1) % 4], f0 = root * Math.pow(2, ch / 12);
      if (s % 8 === 0) { this.note(f0 / 2, t, stepDur * 7, 'triangle', 0.5); this.note(f0 * 1.5, t, stepDur * 7, 'sine', 0.08, 0.3); this.note(f0 * Math.pow(2, (war ? 3 : 4) / 12), t, stepDur * 7, 'sine', 0.07, 0.3); }
      if (fight) { if (s % 4 === 0 || s === 10) this.drum(t, 'kick', 1); if (s % 8 === 4) this.drum(t, 'hat', 0.55); else this.drum(t, 'hat', 0.12); this.note(f0 / 2 * (s % 4 === 3 ? 1.5 : 1), t, stepDur * 0.9, 'sawtooth', 0.16); }
      else if (war) { if (s % 4 === 0) this.drum(t, 'kick', 0.9); if (s % 4 === 2) this.drum(t, 'hat', 0.18); if (s === 14) this.drum(t, 'kick', 0.6); }
      else if (s % 8 === 4) this.drum(t, 'hat', 0.06);
      const n = this.phrase[s];
      if (n != null && (this.bar % 8 < 6 || s < 8)) this.note(root * 2 * Math.pow(2, scale[n] / 12), t, stepDur * (war ? 1.2 : 1.8), lead, lead === 'sine' ? 0.22 : lead === 'triangle' ? 0.2 : 0.07);
      this.nextT += stepDur; this.step++;
    }
  }
};
// Browser erlauben Ton erst nach einer Berührung
['pointerdown', 'touchend', 'click', 'keydown'].forEach(ev => window.addEventListener(ev, () => MUSIC.start(), { once: false, passive: true }));
