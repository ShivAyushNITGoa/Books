import {clamp} from './gfx.js';

const ROOTS = [55.0, 65.41, 73.42, 82.41, 92.5, 110.0, 82.41, 92.5];

export class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.vo = null;
    this.music = null;
    this.sfx = null;
    this.musicVoices = [];
    this.chapter = -1;
    this.duck = 0.22;
    this.levels = {master: 1, vo: 1, music: 1, sfx: 1};
    this.ready = false;
  }

  ensure() {
    if (this.ready) {
      if (this.ctx?.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.9;
    this.master.connect(this.ctx.destination);
    this.vo = this.ctx.createGain();
    this.vo.gain.value = 1;
    this.vo.connect(this.master);
    this.music = this.ctx.createGain();
    this.music.gain.value = 0.0;
    this.music.connect(this.master);
    this.sfx = this.ctx.createGain();
    this.sfx.gain.value = 0.55;
    this.sfx.connect(this.master);
    this.ready = true;
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  setLevels({master = 1, vo = 1, music = 1, sfx = 1} = {}) {
    this.levels = {master, vo, music, sfx};
    if (!this.ready) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(master, t, 0.05);
    this.vo.gain.setTargetAtTime(vo, t, 0.05);
    this.sfx.gain.setTargetAtTime(sfx, t, 0.05);
    this.applyMusicGain(0.25);
  }

  // Music level is stored separately from ducking: moving the Music slider
  // must never un-duck the pad under narration.
  setDuck(level) {
    this.duck = clamp(level, 0, 1);
    this.applyMusicGain(0.35);
  }

  applyMusicGain(tau = 0.3) {
    if (!this.ready) return;
    const base = this.levels?.music ?? 0;
    const target = this.chapter >= 0 ? base * (0.16 + this.duck * 0.34) : 0;
    this.music.gain.setTargetAtTime(target, this.ctx.currentTime, tau);
  }

  chapter(index) {
    if (!this.ready) return;
    if (index === this.chapter) return;
    this.chapter = index;
    const root = ROOTS[index % ROOTS.length];
    const now = this.ctx.currentTime;
    // fade old voices out
    for (const v of this.musicVoices) {
      try { v.gain.gain.setTargetAtTime(0.0, now, 0.12); } catch {}
    }
    this.musicVoices = [];
    const intervals = [0, 3.9, 7.0];
    for (let i = 0; i < 3; i++) {
      const osc = this.ctx.createOscillator();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.value = root * (i === 0 ? 1 : i === 1 ? 1.5 : 2.0);
      osc.detune.value = (i - 1) * 5;
      const gain = this.ctx.createGain();
      gain.gain.value = 0.0;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420 + i * 120;
      osc.connect(filter).connect(gain).connect(this.music);
      osc.start();
      gain.gain.setTargetAtTime(0.035 + i * 0.012, now + 0.2, 0.8);
      this.musicVoices.push({osc, gain});
    }
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.value = 0.07;
    lfoGain.gain.value = 0.012;
    lfo.connect(lfoGain).connect(this.music.gain);
    lfo.start();
    this.musicVoices.push({osc: lfo, gain: lfoGain});
    this.applyMusicGain(0.8);
  }

  whoosh(direction = 1) {
    if (!this.ready) return;
    const ctx = this.ctx;
    const dur = 0.7;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.1;
    filter.frequency.setValueAtTime(350, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(2400 * direction, ctx.currentTime + dur * 0.8);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    src.connect(filter).connect(gain).connect(this.sfx);
    src.start();
  }

  impact() {
    if (!this.ready) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(120, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(38, ctx.currentTime + 0.35);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.28, ctx.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.5);
    osc.connect(gain).connect(this.sfx);
    osc.start();
  }

  tick() {
    if (!this.ready) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.value = 1400;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.035, ctx.currentTime + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.045);
    osc.connect(gain).connect(this.sfx);
    osc.start();
    osc.stop(ctx.currentTime + 0.05);
  }
}
