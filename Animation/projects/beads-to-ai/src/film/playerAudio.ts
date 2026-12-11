/**
 * Preview audio: narration, score and SFX on three buses, with live levels.
 *
 * Everything here is lazy. The AudioContext is created on the first gesture,
 * the narration is fetched and decoded only when the user first presses play,
 * and the score is never pre-rendered — `ScoreGraph` (mix.ts) builds its nodes
 * from the playhead outward while the film runs.
 */
import { ScoreGraph } from "./mix";
import { voSchedule } from "./voices";
import voUrl from "../../audio/vo.mp3";

const SR = 44100;

export interface Levels {
  master: number;
  vo: number;
  score: number;
  sfx: number;
}

export const DEFAULT_LEVELS: Levels = { master: 0.95, vo: 1, score: 0.5, sfx: 0.7 };

export class FilmAudio {
  ctx: AudioContext | null = null;
  master!: GainNode;
  busVo!: GainNode;
  busScore!: GainNode;
  busSfx!: GainNode;
  graph: ScoreGraph | null = null;

  vo: AudioBuffer | null = null;
  /** 0..1 decode progress driven by fetch stream progress */
  loadProgress = 0;
  loading: Promise<void> | null = null;
  /** true when the narration could not be fetched/decoded (picture keeps going) */
  loadFailed = false;

  levels: Levels = { ...DEFAULT_LEVELS };
  muted = false;

  private voSources: { node: AudioBufferSourceNode; at: number; offset: number; dur: number }[] = [];
  private anchorFilm = 0;
  private anchorCtx = 0;
  running = false;

  /* ---------------- diagnostics ---------------- */
  /**
   * What the narration bus is actually doing right now. A silent VO has three
   * plausible causes that look identical from outside — the context is not
   * running, the buffer never decoded, or the clock has not reached the first
   * segment yet — so the player reports which one it is instead of guessing.
   */
  status(): { state: string; decoded: boolean; fail: boolean; film: number; nextVoiceIn: number | null; voicesScheduled: number } {
    const film = this.time();
    const c = this.ctx?.currentTime ?? 0;
    let next: number | null = null;
    for (const v of this.voSources) if (v.at >= c) next = next === null ? v.at - c : Math.min(next, v.at - c);
    return {
      state: this.ctx?.state ?? "none",
      decoded: !!this.vo,
      fail: this.loadFailed,
      film,
      nextVoiceIn: next,
      voicesScheduled: this.voSources.filter((v) => v.at + v.dur >= c).length,
    };
  }

  /* ---------------- context + buses ---------------- */
  async unlock(): Promise<boolean> {
    if (!this.ctx) {
      const AC: typeof AudioContext =
        window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AC({ sampleRate: SR, latencyHint: "playback" });
      this.master = this.ctx.createGain();
      this.busVo = this.ctx.createGain();
      this.busScore = this.ctx.createGain();
      this.busSfx = this.ctx.createGain();
      // narration sits on top: a gentle compressor keeps the loud syllables
      // from clipping once music and Foley are under them
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -12;
      comp.ratio.value = 3;
      comp.attack.value = 0.006;
      comp.release.value = 0.22;
      this.busVo.connect(this.master);
      this.busScore.connect(this.master);
      this.busSfx.connect(this.master);
      this.master.connect(comp).connect(this.ctx.destination);
      this.applyLevels();
    }
    if (this.ctx.state !== "running") await this.ctx.resume();
    return this.ctx.state === "running";
  }

  applyLevels() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const r = 0.03;
    const set = (g: GainNode, v: number) => g.gain.setTargetAtTime(this.muted ? 0 : v, t, r);
    set(this.master, this.levels.master);
    set(this.busVo, this.levels.vo);
    set(this.busScore, this.levels.score);
    set(this.busSfx, this.levels.sfx);
  }

  /** mute individual buses without losing the level (for the SFX/VO/score toggles) */
  setBus(bus: "vo" | "score" | "sfx", on: boolean) {
    this.levels[bus] = on ? DEFAULT_LEVELS[bus] : 0;
    this.applyLevels();
  }

  /* ---------------- narration ---------------- */
  /** fetch + decode the narration once; progress is observable while it runs */
  loadVo(): Promise<void> {
    if (!this.loading) {
      this.loading = (async () => {
        const ctl = new AbortController();
        const watchdog = setTimeout(() => ctl.abort(), 45000);
        let res: Response;
        try {
          res = await fetch(voUrl, { signal: ctl.signal });
        } finally {
          clearTimeout(watchdog);
        }
        const total = Number(res.headers.get("content-length")) || 0;
        const reader = res.body?.getReader();
        let ab: ArrayBuffer;
        if (reader && total) {
          const chunks: Uint8Array[] = [];
          let got = 0;
          for (;;) {
            const { done, value } = await reader.read();
            if (done) break;
            chunks.push(value);
            got += value.length;
            this.loadProgress = Math.min(0.98, got / total);
          }
          const all = new Uint8Array(got);
          let o = 0;
          for (const c of chunks) {
            all.set(c, o);
            o += c.length;
          }
          ab = all.buffer;
        } else {
          ab = await res.arrayBuffer();
        }
        // decode off a throwaway context so a decode never touches the playing timeline
        const off = new OfflineAudioContext(1, 1, SR);
        this.vo = await off.decodeAudioData(ab);
        this.loadProgress = 1;
      })();
      this.loading.catch(() => {
        // a failed decode must not wedge every later play press
        this.loading = null;
        this.loadFailed = true;
        this.loadProgress = 0;
      });
    }
    return this.loading;
  }

  /**
   * Fetch and decode the narration without needing a gesture (only playback
   * does). Called at boot so the first Play press does not wait on 20 MB.
   */
  prefetch(): Promise<void> {
    return this.loadVo();
  }

  get voDuration() {
    return this.vo?.duration ?? 0;
  }

  /** decoded narration size in MB (0 until it has arrived) */
  get voBytes() {
    const buf = this.vo;
    if (!buf) return 0;
    // AudioBuffer has no byte accessor; channels × length × 4 is exact for f32
    return (buf.numberOfChannels * buf.length * 4) / 1048576;
  }

  /* ---------------- transport ---------------- */
  /**
   * Start (or re-aim) playback at film time `from`.
   * `opts.score` false leaves the music bus silent for this run (the HUD's
   * score toggle), saving the largest slice of the live graph.
   */
  start(from: number, opts: { score: boolean }) {
    if (!this.ctx || !this.vo) return;
    this.stop();
    const now = this.ctx.currentTime + 0.03;
    this.anchorFilm = from;
    this.anchorCtx = now;

    // narration: one buffer, scheduled per recorded segment, speed untouched
    for (const seg of voSchedule()) {
      const filmEnd = seg.f0 + (seg.vb - seg.va);
      if (filmEnd <= from) continue;
      const skip = Math.max(0, from - seg.f0);
      const offset = seg.va + skip;
      const dur = seg.vb - offset;
      if (dur <= 0.01) continue;
      const s = this.ctx.createBufferSource();
      s.buffer = this.vo;
      s.connect(this.busVo);
      const at = now + Math.max(0, seg.f0 - from);
      s.start(at, offset, dur);
      this.voSources.push({ node: s, at, offset, dur });
    }

    if (opts.score) {
      try {
        if (!this.graph) this.graph = new ScoreGraph(this.ctx, this.busScore, this.busSfx);
        this.graph.start({ from, to: from, when: now, score: true });
      } catch (err) {
        // a broken score must never take the narration or the picture with it
        console.error("score graph failed — continuing with narration only", err);
        this.graph = null;
      }
    }
    this.running = true;
  }

  /** called once per frame while playing: keeps the score LEAD seconds ahead */
  pump(filmTime: number) {
    if (!this.running || !this.graph) return;
    try {
      this.graph.pump(filmTime);
    } catch (err) {
      console.error("score graph stopped — narration continues", err);
      this.graph = null;
    }
  }

  time() {
    if (!this.running || !this.ctx) return this.anchorFilm;
    // start() anchors playback a frame in the future, so the clock can read a
    // few ms negative before the first buffer is heard: clamp it at the anchor
    return this.anchorFilm + Math.max(0, this.ctx.currentTime - this.anchorCtx);
  }

  stop() {
    if (this.running) this.anchorFilm = this.time();
    for (const v of this.voSources) {
      try {
        v.node.stop();
      } catch {
        /* ended */
      }
      v.node.disconnect();
    }
    this.voSources = [];
    this.graph?.stop();
    this.running = false;
  }

  /**
   * True while the playhead sits in one of the deliberate inter-chapter holds
   * (no narration for a few seconds) — the HUD badges it "music only".
   */
  narrationQuiet() {
    if (!this.running) return false;
    const t = this.time() - 0.25;
    return !voSchedule().some((s) => t >= s.f0 && t <= s.f0 + (s.vb - s.va));
  }

  /** how many live score/Foley nodes are scheduled — shown in the HUD */
  get scoreNodes() {
    return this.graph?.liveCount ?? 0;
  }
}
