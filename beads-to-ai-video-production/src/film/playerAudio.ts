import voUrl from "../assets/vo-full.mp3";
import { CHUNKS, renderChunk } from "./score";
import { DURATION } from "./timeline";

/**
 * Audio engine for the preview:
 *  - the voice-over is ONE continuous track (the original narration, never time-stretched, playbackRate = 1)
 *    streamed through an <audio> element; the film clock is driven by that element, so picture can never drift off the words;
 *  - the score + sound design are synthesised in 60-second chunks (first one before play, the rest just ahead of the playhead).
 */
export interface Stems {
  vo: { duration: number };
  score: { duration: number };
}

let voEl: HTMLAudioElement | null = null;
const chunkCache = new Map<number, Promise<AudioBuffer>>();
const getChunk = (i: number) => {
  if (!chunkCache.has(i)) chunkCache.set(i, renderChunk(i));
  return chunkCache.get(i)!;
};
let stemsPromise: Promise<Stems> | null = null;

export function prepareAudio(onStage: (s: string) => void): Promise<Stems> {
  if (!stemsPromise) {
    stemsPromise = (async () => {
      onStage("Loading voice-over (original speed, 18+ minute master)…");
      const blob = await (await fetch(voUrl)).blob();
      const el = new Audio();
      el.preload = "auto";
      el.src = URL.createObjectURL(blob);
      // the narration always plays at its original speed — lock the rate and
      // re-assert it if anything (browser UI, extensions, media keys) changes it
      el.defaultPlaybackRate = 1;
      el.playbackRate = 1;
      el.addEventListener("ratechange", () => { if (el.playbackRate !== 1) el.playbackRate = 1; });
      await new Promise<void>((res, rej) => {
        el.onloadedmetadata = () => res();
        el.onerror = () => rej(new Error("VO decode failed"));
      });
      voEl = el;
      onStage("Synthesising the opening score & sound design…");
      await getChunk(0);
      void getChunk(1);
      onStage("Sound ready");
      return { vo: { duration: el.duration }, score: { duration: DURATION } };
    })();
    stemsPromise.catch(() => { stemsPromise = null; });
  }
  return stemsPromise;
}

export class PreviewAudio {
  ctx: AudioContext | null = null;
  master: GainNode | null = null;
  voice: GainNode | null = null;
  sound: GainNode | null = null;
  private src: MediaElementAudioSourceNode | null = null;
  private sources: AudioBufferSourceNode[] = [];
  private scheduled = new Set<number>();
  private pump: number | null = null;
  private token = 0;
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
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.voice = this.ctx.createGain();
      this.sound = this.ctx.createGain();
      this.voice.connect(this.master);
      this.sound.connect(this.master);
      this.master.connect(this.ctx.destination);
      if (voEl && !this.src) {
        this.src = this.ctx.createMediaElementSource(voEl);
        this.src.connect(this.voice);
      }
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

  /** film time in seconds */
  time() {
    if (!this.active) return this.startT;
    if (voEl && !voEl.ended && voEl.readyState > 1) return voEl.currentTime;
    return this.ctx ? this.startT + (this.ctx.currentTime - this.startCtx) : this.startT;
  }

  private schedule(i: number, tok: number) {
    if (this.scheduled.has(i) || !this.ctx || !this.sound) return;
    this.scheduled.add(i);
    void getChunk(i).then((buf) => {
      if (tok !== this.token || !this.ctx || !this.sound) return;
      const c = CHUNKS[i], now = this.time(), when = this.ctx.currentTime + (c.t0 - now);
      const s = this.ctx.createBufferSource();
      s.buffer = buf;
      s.connect(this.sound);
      if (when >= this.ctx.currentTime) s.start(when);
      else s.start(this.ctx.currentTime, Math.min(buf.duration - 0.05, this.ctx.currentTime - when));
      this.sources.push(s);
    });
  }
  private tick(tok: number) {
    const now = this.time();
    CHUNKS.forEach((c, i) => { if (c.t1 > now && c.t0 < now + 8) this.schedule(i, tok); else if (c.t0 < now + 70 && c.t1 > now) void getChunk(i); });
    for (const k of chunkCache.keys()) if (CHUNKS[k] && CHUNKS[k].t1 < now - 130) chunkCache.delete(k);
  }

  start(_stems: Stems, from: number) {
    if (!this.ctx || !this.voice || !this.sound || !voEl) return;
    this.stop();
    const tok = ++this.token;
    voEl.currentTime = Math.max(0, Math.min(from, voEl.duration - 0.05));
    voEl.playbackRate = 1;
    void voEl.play();
    this.startT = from;
    this.startCtx = this.ctx.currentTime;
    this.active = true;
    this.tick(tok);
    this.pump = window.setInterval(() => this.tick(tok), 500);
  }

  stop() {
    if (this.active) this.startT = this.time();
    if (this.pump) window.clearInterval(this.pump);
    this.pump = null;
    this.token++;
    voEl?.pause();
    this.sources.forEach((s) => { try { s.stop(); } catch { /* already stopped */ } s.disconnect(); });
    this.sources = [];
    this.scheduled.clear();
    this.active = false;
  }
}
