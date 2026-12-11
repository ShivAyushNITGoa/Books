/**
 * Audio scheduling graph: VO, SFX and score.
 *
 * The old preview synthesised the score offline at load: an
 * `OfflineAudioContext(2, 1026·44100)` — ~90 M samples, ~360 MB, several
 * seconds of blocking main-thread work building ~5 000 nodes — before the
 * first frame. Almost all of it was rendered and then never heard, because a
 * preview mostly plays from wherever you scrub, not from zero.
 *
 * Here the score is wired **live into the AudioContext that plays the film**:
 * the same voices, the same cue tables, the same level automation, but the
 * graph is built from the playhead outward, ~40 s ahead, and re-aimed on seek.
 * Nothing is pre-rendered, so the only cost at load is decoding the narration.
 *
 * The offline export path still exists in `audio.ts` (renderScore / mixdown)
 * and must keep rendering the same design — see docs/DECISIONS.md D3.
 */
import { SHOTS } from "./director";
import { WORDS } from "./voices";
import { ERAS_BY_CHAPTER, FILM } from "./audio";

/** how far ahead of the playhead the score graph is built (seconds) */
const LEAD = 40;
/** rebuild when the playhead gets this close to the end of what was built */
const REBUILD_AT = 6;
/** never build more than this in one go (a 20 s chapter gap is a lot of ticks) */
const MAX_BUILD = 45;
const SR = 44100;

export type Bus = "music" | "sfx";

export interface MixStart {
  /** build cues for this window of FILM time… */
  from: number;
  to: number;
  /** …scheduled to start at this AudioContext time */
  when: number;
  /** schedule the score bed as well (skipped when the user mutes music) */
  score: boolean;
}

export interface Cue {
  /** film time */
  t: number;
  bus: Bus;
  /** "tone" needs the shared noise buffer, everything else is a buffer or osc */
  kind: "tone" | "burst" | "hit" | "click" | "clack" | "tick" | "thud" | "hum" | "net";
  /** pre-resolved arguments; computed once per cue, not per rebuild */
  a: number[];
}

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

/* ------------------------------------------------------------------ */
/* the cue sheet: every sound the film makes, resolved to plain numbers */
/* ------------------------------------------------------------------ */
/**
 * Deterministic on purpose (the old code used `Math.random()` in `burst` and
 * `click`, so the audition could not be reproduced). Noise variance comes from
 * the cue index instead.
 */
export function buildCueSheet(): Cue[] {
  const cues: Cue[] = [];
  const dur = FILM.duration;
  const chapters = ERAS_BY_CHAPTER;

  /* ---------- 1. score beds, one per chapter ---------- */
  chapters.forEach(({ ch, era }, c) => {
    const t0 = Math.max(0, ch.t0 - 0.3);
    const t1 = Math.min(dur, ch.t1 + 0.3);
    const bedVol = 0.05 * era.bed;
    for (const [k, iv] of era.scale.slice(0, 3).entries()) {
      cues.push({ t: t0, bus: "music", kind: "tone", a: [0, mtof(era.root - 12 + iv + (k === 2 ? 7 : 0)), t1 - t0 - 0.6, bedVol, 1.2, 1.6, (k - 1) * 0.4] });
      cues.push({ t: t0, bus: "music", kind: "tone", a: [1, mtof(era.root + iv), t1 - t0 - 0.8, bedVol * 0.35 * (0.4 + era.bright), 1.4, 1.8, (k - 1) * -0.35] });
    }
    // slow arpeggio, faster and denser in later eras
    const beat = c >= 9 ? 0.42 : c >= 6 ? 0.55 : c >= 3 ? 0.72 : 0.95;
    let k = 0;
    for (let t = t0 + 0.5; t < t1 - 0.5; t += beat) {
      const d = era.scale[(k * 3 + Math.floor(k / 5)) % era.scale.length];
      const oct = k % 7 === 6 ? 12 : 0;
      const ttl = t1 - t;
      if (ttl < 0.4) break;
      if (c >= 3) cues.push({ t, bus: "music", kind: "tone", a: [2, mtof(era.root + 12 + d + oct), 0.05, 0.05 * era.bed * Math.min(1, ttl / 0.6), 0.004, 0.9, Math.sin(k * 0.7) * 0.5] });
      else if (k % 2 === 0) cues.push({ t, bus: "music", kind: "tone", a: [2, mtof(era.root + d), 0.05, 0.045 * era.bed, 0.004, 0.9, Math.sin(k * 0.5) * 0.4] });
      k++;
    }
    // chapter transition swell + impact
    if (c > 0) {
      cues.push({ t: ch.t0 - 0.24, bus: "music", kind: "burst", a: [0.16, 240, 5200, 0.6, 0.42, 0] });
      cues.push({ t: ch.t0, bus: "music", kind: "hit", a: [0.5, 110, 38, 0.9] });
    }
    // percussion character
    const percStep = era.perc === "wood" ? 1.05 : era.perc === "iron" ? 0.62 : era.perc === "relay" ? 0.33 : 0.48;
    for (let t = t0; t < t1; t += percStep) {
      if (era.perc === "wood") cues.push({ t, bus: "sfx", kind: "tick", a: [0.045, Math.sin(t * 0.9) * 0.6] });
      else if (era.perc === "iron") cues.push({ t, bus: "sfx", kind: "clack", a: [0.05, Math.sin(t * 1.3) * 0.7] });
      else if (era.perc === "relay") cues.push({ t, bus: "sfx", kind: "click", a: [0.03, 1800, Math.sin(t * 2.1) * 0.8] });
      else cues.push({ t, bus: "sfx", kind: "tick", a: [0.025, Math.sin(t * 0.4) * 0.9] });
    }
  });

  /* ---------- 2. cues from the shot list ---------- */
  SHOTS.forEach((s) => {
    if (s.whipIn) cues.push({ t: s.t0 - 0.06, bus: "sfx", kind: "burst", a: [0.28, 500, 5000, 0.3, 0.34, 0.12] });
    if (s.flashIn) cues.push({ t: s.t0, bus: "sfx", kind: "burst", a: [0.2, 3000, 600, 0.9, 0.28, 0] });
    if (/reveal|Reveal|Establishing|Crane/.test(s.type)) cues.push({ t: s.t0 + 0.05, bus: "music", kind: "thud", a: [0.3] });
  });

  /* ---------- 3. Foley cued on words ---------- */
  const onWord = (re: RegExp, fn: (t: number, i: number) => void) => {
    let i = 0;
    for (const w of WORDS) if (re.test(w.w)) fn(w.s, i++);
  };
  onWord(/bead|abacus|counting|add|subtract|calculate|number/i, (t, i) => {
    cues.push({ t, bus: "sfx", kind: "tick", a: [0.1, Math.sin(i) * 0.6] });
    if (i % 3 === 0) cues.push({ t: t + 0.01, bus: "sfx", kind: "clack", a: [0.05, Math.sin(i * 2) * 0.5] });
  });
  onWord(/gear|mechanism|bronze|turn|wheel/i, (t, i) => {
    cues.push({ t, bus: "sfx", kind: "tick", a: [0.09, Math.sin(i * 1.7) * 0.7] });
    cues.push({ t: t + 0.03, bus: "sfx", kind: "clack", a: [0.05, Math.sin(i) * 0.5] });
  });
  onWord(/card|punched|loom|thread|woven|pattern/i, (t, i) => {
    cues.push({ t, bus: "sfx", kind: "burst", a: [0.12, 2200, 700, 2.2, 0.09, Math.sin(i) * 0.6] });
    cues.push({ t: t + 0.02, bus: "sfx", kind: "clack", a: [0.04, Math.sin(i * 3) * 0.4] });
  });
  onWord(/relay|electric|electronic|vacuum|tube|circuit/i, (t, i) => {
    cues.push({ t, bus: "sfx", kind: "click", a: [0.07, 2400 + (i % 4) * 300, Math.sin(i) * 0.8] });
    if (i % 5 === 0) cues.push({ t, bus: "sfx", kind: "hum", a: [0.9, 0.25, 55 + (i % 3) * 6] });
  });
  onWord(/network|internet|web|connect|data|signal/i, (t, i) => {
    cues.push({ t, bus: "sfx", kind: "net", a: [900 + (i % 5) * 160, Math.sin(i) * 0.8, i % 4 === 0 ? 1 : 0] });
  });
  onWord(/intelligence|neural|learn|training|model|transformer|chatgpt/i, (t, i) => {
    cues.push({ t, bus: "sfx", kind: "tone", a: [3, mtof(76 + (i % 7)), 0.12, 0.028, 0.01, 0.5, Math.sin(i * 0.9) * 0.8] });
  });

  cues.sort((a, b) => a.t - b.t);
  return cues;
}

/* ------------------------------------------------------------------ */
/* the score bed's duck-automation, resolved to a sorted event list    */
/* ------------------------------------------------------------------ */
/**
 * The old code wrote `setTargetAtTime` calls interleaved with the VO phrase
 * loop and the chapter swells — later calls silently won (Web Audio event
 * ordering), so the real envelope was "swell wins at cuts, duck everywhere
 * else". Reproducing that verbatim live needs a single ordered event list.
 */
export function buildDuckEvents(dur: number, chapters: { t0: number }[]): { t: number; v: number; tau: number }[] {
  const ev: { t: number; v: number; tau: number }[] = [];
  const phraseEnd = (i: number) => {
    let j = i;
    while (j < WORDS.length - 1 && WORDS[j + 1].s - WORDS[j].e < 0.34) j++;
    return WORDS[j].e;
  };
  ev.push({ t: 0, v: 0.62, tau: 0.05 });
  for (let i = 0; i < WORDS.length; i++) {
    const w = WORDS[i];
    if (i > 0 && w.s - WORDS[i - 1].e < 0.34) continue;
    ev.push({ t: Math.max(0, w.s - 0.09), v: 0.42, tau: 0.06 });
    ev.push({ t: phraseEnd(i) + 0.18, v: 0.66, tau: 0.28 });
  }
  for (const ch of chapters) {
    ev.push({ t: Math.max(0, ch.t0 - 0.6), v: 0.9, tau: 0.5 });
    ev.push({ t: ch.t0 + 0.9, v: 0.42, tau: 0.6 });
  }
  ev.push({ t: Math.max(0, dur - 4), v: 0.95, tau: 1.2 });
  // stable: same time → later-inserted wins, matching Web Audio's own ordering
  return ev
    .map((e, i) => ({ ...e, i }))
    .sort((a, b) => a.t - b.t || a.i - b.i)
    .map(({ i: _i, ...e }) => e);
}

/* ------------------------------------------------------------------ */
/* the live graph                                                      */
/* ------------------------------------------------------------------ */
export class ScoreGraph {
  ctx: AudioContext;
  music: GainNode;
  sfx: GainNode;
  private noise: AudioBuffer;
  private cues: Cue[];
  private duck: { t: number; v: number; tau: number }[];
  private live: { kill: () => void; ends: number }[] = [];
  /** nodes that have already finished; dropped on the next pump */
  private sweepAt = 0;
  private builtTo = 0;
  private anchor = 0; // film time the current build started at
  private t0 = 0; // AudioContext time of `anchor`
  private playing = false;
  private wantScore: boolean;

  constructor(ctx: AudioContext, musicDest: AudioNode, sfxDest: AudioNode) {
    this.ctx = ctx;
    this.music = ctx.createGain();
    this.sfx = ctx.createGain();
    this.music.gain.value = 0.62;
    this.sfx.gain.value = 0.75;
    this.music.connect(musicDest);
    this.sfx.connect(sfxDest);
    this.noise = this.makeNoise(3, 7);
    this.cues = buildCueSheet();
    this.duck = buildDuckEvents(FILM.duration, ERAS_BY_CHAPTER.map((e) => e.ch));
    this.wantScore = true;
  }

  private makeNoise(secs: number, seed: number) {
    const b = this.ctx.createBuffer(1, Math.floor(secs * SR), SR);
    const d = b.getChannelData(0);
    let s = seed >>> 0;
    for (let i = 0; i < d.length; i++) {
      s |= 0;
      s = (s + 0x6d2b79f5) | 0;
      let x = Math.imul(s ^ (s >>> 15), 1 | s);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      d[i] = (((x ^ (x >>> 14)) >>> 0) / 4294967296) * 2 - 1;
    }
    return b;
  }

  /** number of scheduled cues currently in the graph (for the HUD) */
  get liveCount() {
    return this.live.length;
  }

  start(o: MixStart) {
    this.stop();
    this.live = [];
    this.wantScore = o.score;
    this.anchor = o.from;
    this.t0 = o.when;
    this.builtTo = o.from;
    this.playing = true;
    this.pump(o.from + LEAD);
  }

  /**
   * Build at most `ms` worth of work of the pending window; returns true while
   * there is still more to build. Called once per frame with a small budget so
   * a seek across a dense chapter never stalls a frame.
   */
  pump(playhead: number, ms = 3.5) {
    // when the music bus is muted the graph is pointless: skip the build entirely
    if (!this.playing || !this.wantScore) return;
    // release finished nodes (their sources' stop() was scheduled at build time)
    const now = this.ctx.currentTime;
    if (this.live.length > 64 && now > this.sweepAt) {
      // finished sources stopped themselves at build time; just drop the handles
      this.live = this.live.filter((l) => l.ends > now);
      this.sweepAt = now + 0.5;
    }
    if (playhead + REBUILD_AT < this.builtTo) return;
    const to = Math.min(FILM.duration, Math.max(this.builtTo, playhead) + LEAD);
    if (to <= this.builtTo) return false;
    const t0 = performance.now();
    while (this.builtTo < to) {
      this.build(this.builtTo, Math.min(to, this.builtTo + MAX_BUILD));
      if (performance.now() - t0 >= ms) break;
    }
    return this.builtTo < to;
  }

  /** the score bed's duck envelope, scheduled only where the window needs it */
  private scheduleDuck(from: number, when: number) {
    if (!this.wantScore) return;
    const g = this.music.gain;
    g.cancelScheduledValues(when);
    // establish the value at the window start (the last event before it)
    let held = 0.62;
    for (const e of this.duck) if (e.t <= from) held = e.v;
    g.setValueAtTime(held, when);
    const until = when + LEAD + 2;
    const horizon = from + LEAD + 2;
    for (const e of this.duck) {
      if (e.t <= from || e.t > horizon) continue;
      const at = Math.max(when, when + (e.t - from));
      if (at >= until) break;
      g.setTargetAtTime(e.v, at, e.tau);
    }
  }

  private build(from: number, to: number) {
    const ctx = this.ctx;
    const span = Math.min(to - from, MAX_BUILD);
    const end = from + span;
    this.scheduleDuck(from, this.t0 + (from - this.anchor));
    let n = 0;
    for (const c of this.cues) {
      if (c.t < from) continue;
      if (c.t >= end) break;
      const when = this.t0 + (c.t - this.anchor);
      // cues whose tail would have started already are clipped, not dropped
      const late = when < ctx.currentTime + 0.02;
      this.emit(c, late ? ctx.currentTime + 0.02 : when, ctx.currentTime + 0.02 - when);
      n++;
      if (n > 2400) break; // one pump stays under a frame's worth of work
    }
    this.builtTo = end;
  }

  /** a node killed before its start time needs stop(0) to be legal — Web Audio
   *  allows it, but Chrome logs a warning if the node never started, so route
   *  every kill through one helper that treats both cases as "silence it". */
  private panner(pan: number) {
    const p = this.ctx.createStereoPanner();
    p.pan.value = pan;
    return p;
  }

  private tone(
    type: OscillatorType,
    f: number,
    at: number,
    len: number,
    vol: number,
    dest: AudioNode,
    a = 0.02,
    rel = 0.3,
    pan = 0,
  ) {
    const o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.value = f;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + a);
    g.gain.exponentialRampToValueAtTime(0.0001, at + len + rel);
    const p = this.panner(pan);
    o.connect(g).connect(p).connect(dest);
    o.start(at);
    o.stop(at + len + rel + 0.05);
    this.live.push({
      ends: at + len + rel + 0.05,
      kill: () => {
        try {
          o.stop();
        } catch {
          /* never started or already stopped */
        }
        o.disconnect();
        g.disconnect();
        p.disconnect();
      },
    });
  }

  private burst(at: number, vol: number, f0: number, f1: number, q: number, len: number, type: BiquadFilterType, dest: AudioNode, pan = 0, seed = 0) {
    const n = this.ctx.createBufferSource();
    n.buffer = this.noise;
    n.playbackRate.value = 1 + (Math.abs(Math.sin(seed * 12.9898)) * 0.1);
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(f0, at);
    f.frequency.exponentialRampToValueAtTime(Math.max(60, f1), at + len);
    f.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + Math.min(0.06, len * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    const p = this.panner(pan);
    n.connect(f).connect(g).connect(p).connect(dest);
    n.start(at, Math.abs(Math.sin(seed * 78.233)) * 2.4);
    n.stop(at + len + 0.05);
    this.live.push({
      ends: at + len + 0.05,
      kill: () => {
        try {
          n.stop();
        } catch {
          /* already stopped */
        }
        n.disconnect();
        f.disconnect();
        g.disconnect();
        p.disconnect();
      },
    });
  }

  private emit(c: Cue, at: number, lateBy: number) {
    const M = this.music;
    const S = this.sfx;
    const a = c.a;
    switch (c.kind) {
      case "tone": {
        const types: OscillatorType[] = ["sine", "triangle", "square"];
        this.tone(types[a[0]] ?? "sine", a[1], at, a[2], a[3], M, a[4], a[5], a[6]);
        break;
      }
      case "burst":
        this.burst(at, a[0], a[1], a[2], a[3], a[4], "bandpass", S, a[5], c.t);
        break;
      case "hit":
        this.burst(at, a[0] * 0.3, 900, 200, 0.7, a[3] * 0.6, "bandpass", M, 0, c.t);
        this.tone("sine", a[1], at, a[3], a[0], M, 0.02, 0.3);
        break;
      case "click":
        this.burst(at, a[0], a[1], a[1] * 0.4, 6, 0.035, "bandpass", S, a[2], c.t);
        this.tone("square", a[1] * 0.5, at, 0.006, a[0] * 0.25, S, 0.001, 0.03, a[2]);
        break;
      case "clack":
        this.burst(at, a[0], 1400, 260, 3.5, 0.05, "bandpass", S, a[1], c.t);
        this.tone("triangle", 190, at, 0.02, a[0] * 0.5, S, 0.002, 0.08, a[1]);
        break;
      case "tick":
        this.burst(at, a[0] * 0.8, 3400, 1200, 8, 0.02, "bandpass", S, a[1], c.t);
        break;
      case "thud":
        this.tone("sine", 78, at, 0.12, a[0], M, 0.004, 0.25);
        this.burst(at, a[0] * 0.4, 300, 90, 1.2, 0.16, "lowpass", M, 0, c.t);
        break;
      case "hum": {
        const f = a[2];
        this.tone("sawtooth", f, at, a[0], a[1] * 0.16, S, 0.4, 0.8, -0.2);
        this.tone("sawtooth", f * 2.01, at, a[0], a[1] * 0.1, S, 0.4, 0.8, 0.25);
        this.tone("sine", f * 3, at, a[0], a[1] * 0.06, S, 0.5, 0.9, 0);
        break;
      }
      case "net":
        this.tone("sine", a[0], at, 0.05, 0.035, S, 0.004, 0.25, a[1]);
        if (a[2]) this.burst(at, 0.06, 800, 6000, 1.2, 0.2, "bandpass", S, a[1] * 0.9, c.t);
        break;
    }
    void lateBy;
  }

  stop() {
    this.playing = false;
    // anything still scheduled — including cues queued for later in the window —
    // must be silenced, or a paused film would keep breathing
    for (const l of this.live) l.kill();
    this.live = [];
    // leave the bus gains where they are; the next start re-establishes them
    try {
      this.music.gain.cancelScheduledValues(this.ctx.currentTime);
      this.sfx.gain.cancelScheduledValues(this.ctx.currentTime);
      this.music.gain.setValueAtTime(this.music.gain.value, this.ctx.currentTime);
      this.sfx.gain.setValueAtTime(this.sfx.gain.value, this.ctx.currentTime);
    } catch {
      /* context closed */
    }
  }
}
