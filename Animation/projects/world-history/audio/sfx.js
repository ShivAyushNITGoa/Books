/**
 * PROCEDURAL WEB AUDIO SFX ENGINE (audio/sfx.js)
 * Synthesizes cinema-grade foley & sound effects live in sync with audio/foley.json.
 */
export class ProceduralSFX {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.fired = new Set();
    this.cuesByScene = new Map();
    fetch('./audio/foley.json')
      .then(r => r.json())
      .then(d => (d.scenes || []).forEach(s => this.cuesByScene.set(s.scene, s.cues)))
      .catch(() => {});
  }

  ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }

  resetScene() {
    this.fired.clear();
  }

  update(sceneId, progress) {
    if (!this.enabled || !this.ctx) return;
    const cues = this.cuesByScene.get(sceneId);
    if (!cues) return;
    cues.forEach((cue, idx) => {
      const key = `${sceneId}:${idx}`;
      if (progress >= cue.at && !this.fired.has(key)) {
        this.fired.add(key);
        this.trigger(cue.kind, cue.gain ?? 0.2);
      }
    });
  }

  trigger(kind, gainVal = 0.2) {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const master = this.ctx.createGain();
    master.gain.setValueAtTime(gainVal, now);
    master.connect(this.ctx.destination);

    if (kind === 'bigbang_boom' || kind === 'asteroid_impact' || kind === 'supernova_burst') {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(kind === 'asteroid_impact' ? 140 : 110, now);
      osc.frequency.exponentialRampToValueAtTime(24, now + 1.6);
      master.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
      osc.connect(master);
      osc.start(now); osc.stop(now + 1.85);
    } else if (kind === 'whoosh' || kind === 'wind_swell' || kind === 'steam_chug' || kind === 'rocket_roar' || kind === 'ocean_bubbles') {
      const dur = kind === 'rocket_roar' ? 2.0 : 1.1;
      const buf = this.ctx.createBuffer(1, this.ctx.sampleRate * dur, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.6;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'bandpass';
      flt.frequency.setValueAtTime(kind === 'ocean_bubbles' ? 420 : 280, now);
      flt.frequency.exponentialRampToValueAtTime(kind === 'whoosh' ? 1400 : 620, now + dur * 0.5);
      flt.frequency.exponentialRampToValueAtTime(180, now + dur);
      master.gain.setValueAtTime(0.001, now);
      master.gain.linearRampToValueAtTime(gainVal, now + dur * 0.35);
      master.gain.exponentialRampToValueAtTime(0.001, now + dur);
      src.connect(flt); flt.connect(master);
      src.start(now); src.stop(now + dur);
    } else {
      // Harmonic chimes, radar ping, clockwork tick, fiber pulse, neural chime
      const freqs = {
        bronze_chime: 293.66, ambient_chime: 440, radar_ping: 987.77,
        clockwork_tick: 1200, fiber_pulse: 659.25, neural_chime: 523.25
      };
      const osc = this.ctx.createOscillator();
      osc.type = kind === 'clockwork_tick' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freqs[kind] || 440, now);
      const dur = kind === 'clockwork_tick' ? 0.14 : 1.1;
      master.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(master);
      osc.start(now); osc.stop(now + dur + 0.05);
    }
  }
}
