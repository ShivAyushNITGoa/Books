import { loadVO, renderScore } from "./audio";
import { voSchedule } from "./voices";

export interface Stems {
  vo: AudioBuffer;
  score: AudioBuffer;
}

let stemsPromise: Promise<Stems> | null = null;

/** Decode the narration and synthesise the score/SFX exactly once per page. */
export function prepareAudio(onStage: (s: string) => void): Promise<Stems> {
  if (!stemsPromise) {
    stemsPromise = (async () => {
      onStage("Decoding voice-over (repo vo.wav, 0–90 s)…");
      const voP = loadVO();
      onStage("Synthesising score & sound design…");
      const scoreP = renderScore();
      const [vo, score] = await Promise.all([voP, scoreP]);
      onStage("Sound ready");
      return { vo, score };
    })();
    stemsPromise.catch(() => {
      stemsPromise = null;
    });
  }
  return stemsPromise;
}

/**
 * Preview playback: narration and score/sound-design on separate buses so the
 * balance can be changed live. The AudioContext is only created/resumed from a
 * user gesture (browser autoplay policy).
 */
export class PreviewAudio {
  ctx: AudioContext | null = null;
  master: GainNode | null = null;
  voice: GainNode | null = null;
  sound: GainNode | null = null;
  private sources: AudioBufferSourceNode[] = [];
  private startT = 0;
  private startCtx = 0;
  active = false;
  volume = 0.95;
  voiceLevel = 1.0;
  soundLevel = 0.6;
  muted = false;

  async ensureCtx() {
    if (!this.ctx) {
      const AC: typeof AudioContext = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC({ sampleRate: 44100 });
      this.master = this.ctx.createGain();
      this.voice = this.ctx.createGain();
      this.sound = this.ctx.createGain();
      this.voice.connect(this.master);
      this.sound.connect(this.master);
      this.master.connect(this.ctx.destination);
      this.applyLevels();
    }
    if (this.ctx.state !== "running") await this.ctx.resume();
    return this.ctx;
  }

  applyLevels() {
    if (!this.ctx || !this.master || !this.voice || !this.sound) return;
    const t = this.ctx.currentTime;
    this.master.gain.setTargetAtTime(this.muted ? 0 : this.volume, t, 0.02);
    this.voice.gain.setTargetAtTime(this.voiceLevel, t, 0.02);
    this.sound.gain.setTargetAtTime(this.soundLevel, t, 0.02);
  }

  start(stems: Stems, from: number) {
    if (!this.ctx || !this.voice || !this.sound) return;
    this.stop();
    // the score runs on the film clock; the voice is laid out by the hold
    // schedule so its recorded speed is never altered
    const sScore = this.ctx.createBufferSource();
    sScore.buffer = stems.score;
    sScore.connect(this.sound);
    sScore.start(0, Math.max(0, Math.min(from, stems.score.duration - 0.02)));
    this.sources.push(sScore);
    for (const seg of voSchedule()) {
      const filmEnd = seg.f0 + (seg.vb - seg.va);
      if (filmEnd <= from) continue;
      const skip = Math.max(0, from - seg.f0);
      const when = this.ctx.currentTime + Math.max(0, seg.f0 - from);
      const offset = seg.va + skip;
      const dur = seg.vb - offset;
      if (dur <= 0.01) continue;
      const s = this.ctx.createBufferSource();
      s.buffer = stems.vo;
      s.connect(this.voice);
      s.start(when, offset, dur);
      this.sources.push(s);
    }
    this.startT = from;
    this.startCtx = this.ctx.currentTime;
    this.active = true;
  }

  /** film time in seconds while playing */
  time() {
    return this.active && this.ctx ? this.startT + (this.ctx.currentTime - this.startCtx) : this.startT;
  }

  stop() {
    if (this.active) this.startT = this.time();
    this.sources.forEach((s) => {
      try {
        s.stop();
      } catch {
        /* already stopped */
      }
      s.disconnect();
    });
    this.sources = [];
    this.active = false;
  }
}
