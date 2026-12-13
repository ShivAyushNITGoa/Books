// Procedural Web Audio SFX for "Why Are Honeycombs Made of Perfect Hexagons?"
// Balanced volumes so VO stays crystal clear.

export class HoneycombSFX {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.buzzNode = null;
    this.buzzGain = null;
    this.fired = new Set();
  }

  _ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  resetPart() {
    this.fired.clear();
  }

  once(key, fn) {
    if (!this.enabled || this.fired.has(key)) return;
    this.fired.add(key);
    fn();
  }

  // Quick cartoon pop (Hook)
  pop(vol = 0.24) {
    const ctx = this._ensure();
    if (!ctx || !this.enabled) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280, t);
    osc.frequency.exponentialRampToValueAtTime(920, t + 0.075);
    osc.frequency.exponentialRampToValueAtTime(180, t + 0.13);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  // Graduation cap drop thump + playful sparkle
  capDrop(vol = 0.22) {
    const ctx = this._ensure();
    if (!ctx || !this.enabled) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, t);
    osc.frequency.exponentialRampToValueAtTime(85, t + 0.12);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.16);

    // Sparkle chime
    [880, 1174].forEach((freq, i) => {
      const o2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      o2.type = 'sine';
      o2.frequency.setValueAtTime(freq, t + 0.06 + i * 0.05);
      g2.gain.setValueAtTime(0.001, t + 0.06 + i * 0.05);
      g2.gain.linearRampToValueAtTime(vol * 0.45, t + 0.08 + i * 0.05);
      g2.gain.exponentialRampToValueAtTime(0.001, t + 0.28 + i * 0.05);
      o2.connect(g2).connect(ctx.destination);
      o2.start(t + 0.06 + i * 0.05);
      o2.stop(t + 0.3 + i * 0.05);
    });
  }

  // Satisfying snap/click as hexagons fit together
  click(pitch = 680, vol = 0.18) {
    const ctx = this._ensure();
    if (!ctx || !this.enabled) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch, t);
    osc.frequency.exponentialRampToValueAtTime(pitch * 1.45, t + 0.035);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
    osc.connect(g).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.085);
  }

  // Soft bee wing buzzing bed
  setBuzz(active, vol = 0.032) {
    if (!this.enabled || !active) {
      if (this.buzzGain && this.ctx) {
        this.buzzGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.08);
      }
      return;
    }
    const ctx = this._ensure();
    if (!ctx) return;
    if (!this.buzzNode) {
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.value = 185;
      lfo.type = 'sine';
      lfo.frequency.value = 26;
      lfoGain.gain.value = 14;
      lfo.connect(lfoGain).connect(osc.frequency);

      filter.type = 'bandpass';
      filter.frequency.value = 420;
      filter.Q.value = 2.4;

      gain.gain.value = 0.0001;
      osc.connect(filter).connect(gain).connect(ctx.destination);
      osc.start();
      lfo.start();
      this.buzzNode = osc;
      this.buzzGain = gain;
    }
    this.buzzGain.gain.setTargetAtTime(vol, ctx.currentTime, 0.12);
  }

  // Dramatic warm reveal swell during circular -> hexagonal wax transformation
  waxReveal(vol = 0.20) {
    const ctx = this._ensure();
    if (!ctx || !this.enabled) return;
    const t = ctx.currentTime;
    const freqs = [261.6, 329.6, 392.0, 523.25];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f * 0.92, t);
      osc.frequency.exponentialRampToValueAtTime(f, t + 0.55);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(vol / freqs.length, t + 0.45);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.5);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.55);
    });
  }

  // Upbeat wax-saving meter chime
  meterChime(vol = 0.16) {
    const ctx = this._ensure();
    if (!ctx || !this.enabled) return;
    const t = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t + i * 0.065);
      g.gain.setValueAtTime(0.001, t + i * 0.065);
      g.gain.linearRampToValueAtTime(vol * 0.7, t + i * 0.065 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.065 + 0.25);
      osc.connect(g).connect(ctx.destination);
      osc.start(t + i * 0.065);
      osc.stop(t + i * 0.065 + 0.28);
    });
  }

  // Clean bright Mr. Syn branded outro sting
  outroSting(vol = 0.20) {
    const ctx = this._ensure();
    if (!ctx || !this.enabled) return;
    const t = ctx.currentTime;
    [440, 554.37, 659.25, 880].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t + i * 0.04);
      g.gain.setValueAtTime(0.001, t + i * 0.04);
      g.gain.linearRampToValueAtTime(vol * 0.45, t + i * 0.04 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.04 + 0.9);
      osc.connect(g).connect(ctx.destination);
      osc.start(t + i * 0.04);
      osc.stop(t + i * 0.04 + 0.95);
    });
  }
}
