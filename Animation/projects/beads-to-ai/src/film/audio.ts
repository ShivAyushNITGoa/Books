/**
 * Procedural score + sound design, and the narration stem.
 *
 * Three buses (VO / music / sfx) are synthesised offline so the export contains
 * exactly what was auditioned. Everything is cue-driven from the shot list and
 * the word timings: mechanical ticks land on gear words, card clacks on punched
 * cards, hum on electronics, whooshes on whip cuts.
 */
import voUrl from "../../audio/vo.mp3";
import { SHOTS } from "./director";
import { WORDS } from "./voices";
import { FILM, rng, clamp, sstep } from "./util";
import VOURL from "../../audio/vo.mp3";
void VOURL;

const SR = 44100;
const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

/** the 12 chapter palettes; index = chapter number */
export interface Era {
  /** tonic of the era's tonal centre (midi) */
  root: number;
  /** scale degrees in semitones */
  scale: number[];
  /** percussion character */
  perc: "wood" | "iron" | "relay" | "synth";
  /** bed level 0..1 */
  bed: number;
  /** brightness of the pad 0..1 */
  bright: number;
}

export const ERAS: Era[] = [
  { root: 50, scale: [0, 2, 3, 7, 9], perc: "synth", bed: 0.45, bright: 0.35 }, // 0 cold open
  { root: 45, scale: [0, 1, 5, 7, 8], perc: "wood", bed: 0.4, bright: 0.25 }, // 1 bronze / antiquity
  { root: 43, scale: [0, 2, 5, 7, 10], perc: "wood", bed: 0.5, bright: 0.35 }, // 2 market / abacus
  { root: 48, scale: [0, 2, 4, 7, 9], perc: "iron", bed: 0.45, bright: 0.4 }, // 3 mechanical
  { root: 41, scale: [0, 3, 5, 7, 10], perc: "iron", bed: 0.55, bright: 0.45 }, // 4 industrial
  { root: 44, scale: [0, 2, 3, 6, 7], perc: "relay", bed: 0.5, bright: 0.5 }, // 5 tabulation
  { root: 40, scale: [0, 2, 3, 5, 7], perc: "relay", bed: 0.6, bright: 0.55 }, // 6 electronic
  { root: 46, scale: [0, 3, 7, 10, 12], perc: "synth", bed: 0.55, bright: 0.7 }, // 7 chips
  { root: 48, scale: [0, 2, 4, 7, 11], perc: "synth", bed: 0.5, bright: 0.6 }, // 8 home
  { root: 50, scale: [0, 2, 5, 7, 9], perc: "synth", bed: 0.55, bright: 0.75 }, // 9 network
  { root: 52, scale: [0, 2, 3, 7, 10], perc: "synth", bed: 0.6, bright: 0.8 }, // 10 AI
  { root: 50, scale: [0, 2, 4, 7, 9], perc: "synth", bed: 0.65, bright: 0.6 }, // 11 coda
];

/** chapter boundaries (seconds, from the narration's pauses) — filled by director */
import { CHAPTERS } from "./director";
export { FILM };
/** the era palette per chapter, resolved once (shared by export and preview) */
export const ERAS_BY_CHAPTER = CHAPTERS.map((ch, i) => ({ ch, era: ERAS[Math.min(i, ERAS.length - 1)] }));

export function chapterAt(t: number): number {
  for (let i = CHAPTERS.length - 1; i >= 0; i--) if (t >= CHAPTERS[i].t0) return i;
  return 0;
}

function noiseBuffer(ctx: BaseAudioContext, secs: number, seed = 1) {
  const b = ctx.createBuffer(1, Math.floor(secs * SR), SR);
  const d = b.getChannelData(0);
  const r = rng(seed);
  for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1;
  return b;
}

export async function renderScore(): Promise<AudioBuffer> {
  const dur = FILM.duration;
  const ctx = new OfflineAudioContext(2, Math.ceil(dur * SR), SR);
  const master = ctx.createGain();
  master.gain.value = 0.86;
  master.connect(ctx.destination);
  const music = ctx.createGain();
  music.connect(master);
  const sfx = ctx.createGain();
  sfx.gain.value = 0.75;
  sfx.connect(master);

  const noise = noiseBuffer(ctx, 3, 7);

  /* ---------- primitives ---------- */
  const tone = (
    type: OscillatorType,
    f: number,
    t0: number,
    len: number,
    vol: number,
    dest: AudioNode,
    a = 0.02,
    rel = 0.3,
    pan = 0,
    detune = 0,
  ) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = f;
    if (detune) o.detune.value = detune;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + len + rel);
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    o.connect(g).connect(p).connect(dest);
    o.start(t0);
    o.stop(t0 + len + rel + 0.05);
  };
  const pluck = (f: number, t0: number, vol: number, pan = 0) => {
    tone("triangle", f, t0, 0.05, vol, music, 0.004, 0.9, pan);
    tone("sine", f * 2, t0, 0.03, vol * 0.4, music, 0.004, 0.5, pan);
  };
  const burst = (t0: number, vol: number, f0: number, f1: number, q: number, len: number, type: BiquadFilterType, dest: AudioNode, pan = 0) => {
    const n = ctx.createBufferSource();
    n.buffer = noise;
    n.playbackRate.value = 1 + Math.random() * 0.1;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(f0, t0);
    f.frequency.exponentialRampToValueAtTime(Math.max(60, f1), t0 + len);
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.06, len * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
    const p = ctx.createStereoPanner();
    p.pan.value = pan;
    n.connect(f).connect(g).connect(p).connect(dest);
    n.start(t0, Math.random());
    n.stop(t0 + len + 0.05);
  };
  const hit = (t0: number, vol: number, f0 = 120, f1 = 45, len = 0.35) => {
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(f0, t0);
    o.frequency.exponentialRampToValueAtTime(f1, t0 + len);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
    o.connect(g).connect(music);
    o.start(t0);
    o.stop(t0 + len + 0.05);
    burst(t0, vol * 0.3, 900, 200, 0.7, len * 0.6, "bandpass", music);
  };
  const click = (t0: number, vol: number, f = 2200, pan = 0, dest: AudioNode = sfx) => {
    burst(t0, vol, f, f * 0.4, 6, 0.035, "bandpass", dest, pan);
    tone("square", f * 0.5, t0, 0.006, vol * 0.25, dest, 0.001, 0.03, pan);
  };
  const clack = (t0: number, vol: number, pan = 0) => {
    burst(t0, vol, 1400, 260, 3.5, 0.05, "bandpass", sfx, pan);
    tone("triangle", 190, t0, 0.02, vol * 0.5, sfx, 0.002, 0.08, pan);
  };
  const tick = (t0: number, vol: number, pan = 0) => {
    burst(t0, vol * 0.8, 3400, 1200, 8, 0.02, "bandpass", sfx, pan);
  };
  const thud = (t0: number, vol: number) => {
    tone("sine", 78, t0, 0.12, vol, music, 0.004, 0.25);
    burst(t0, vol * 0.4, 300, 90, 1.2, 0.16, "lowpass", music);
  };
  const hum = (t0: number, len: number, vol: number, f = 50) => {
    tone("sawtooth", f, t0, len, vol * 0.16, sfx, 0.4, 0.8, -0.2);
    tone("sawtooth", f * 2.01, t0, len, vol * 0.1, sfx, 0.4, 0.8, 0.25);
    tone("sine", f * 3, t0, len, vol * 0.06, sfx, 0.5, 0.9, 0);
  };

  /* ---------- 1. score beds, one per chapter ---------- */
  for (let c = 0; c < CHAPTERS.length; c++) {
    const ch = CHAPTERS[c];
    const era = ERAS[Math.min(c, ERAS.length - 1)];
    const t0 = Math.max(0, ch.t0 - 0.3);
    const t1 = Math.min(dur, ch.t1 + 0.3);
    // drone bed
    const bedVol = 0.05 * era.bed;
    for (const [k, iv] of era.scale.slice(0, 3).entries()) {
      tone("sine", mtof(era.root - 12 + iv + (k === 2 ? 7 : 0)), t0, t1 - t0 - 0.6, bedVol, music, 1.2, 1.6, (k - 1) * 0.4);
      tone("triangle", mtof(era.root + iv), t0, t1 - t0 - 0.8, bedVol * 0.35 * (0.4 + era.bright), music, 1.4, 1.8, (k - 1) * -0.35);
    }
    // slow arpeggio, faster and denser in later eras
    const beat = c >= 9 ? 0.42 : c >= 6 ? 0.55 : c >= 3 ? 0.72 : 0.95;
    const deg = era.scale;
    let k = 0;
    for (let t = t0 + 0.5; t < t1 - 0.5; t += beat) {
      const d = deg[(k * 3 + Math.floor(k / 5)) % deg.length];
      const oct = k % 7 === 6 ? 12 : 0;
      const ttl = t1 - t;
      if (ttl < 0.4) break;
      if (c >= 3) pluck(mtof(era.root + 12 + d + oct), t, 0.05 * era.bed * Math.min(1, ttl / 0.6), Math.sin(k * 0.7) * 0.5);
      else if (k % 2 === 0) pluck(mtof(era.root + d), t, 0.045 * era.bed, Math.sin(k * 0.5) * 0.4);
      k++;
    }
    // chapter transition swell + impact
    if (c > 0) {
      burst(ch.t0 - 0.24, 0.16, 240, 5200, 0.6, 0.42, "bandpass", music, 0);
      hit(ch.t0, 0.5, 110, 38, 0.9);
    }
    // percussion character
    if (era.perc === "wood") for (let t = t0; t < t1; t += 1.05) tick(t, 0.045, Math.sin(t * 0.9) * 0.6);
    if (era.perc === "iron") for (let t = t0; t < t1; t += 0.62) clack(t, 0.05, Math.sin(t * 1.3) * 0.7);
    if (era.perc === "relay") for (let t = t0; t < t1; t += 0.33) click(t, 0.03, 1800 + Math.random() * 1200, Math.sin(t * 2.1) * 0.8);
    if (era.perc === "synth") for (let t = t0; t < t1; t += 0.48) tick(t, 0.025, Math.sin(t * 0.4) * 0.9);
  }

  /* ---------- 2. cues from the shot list ---------- */
  SHOTS.forEach((s) => {
    // whip / whoosh on fast cuts, quiet thuds on hard landings
    if (s.whipIn) burst(s.t0 - 0.06, 0.28, 500, 5000, 0.3, 0.34, "bandpass", sfx, 0.12);
    if (s.flashIn) burst(s.t0, 0.2, 3000, 600, 0.9, 0.28, "bandpass", sfx, 0);
    if (/reveal|Reveal|Establishing|Crane/.test(s.type)) thud(s.t0 + 0.05, 0.3);
  });

  /* ---------- 3. Foley cued on words ---------- */
  const onWord = (re: RegExp, fn: (t: number, i: number) => void) => {
    let i = 0;
    for (const w of WORDS) if (re.test(w.w)) fn(w.s, i++);
  };
  // beads / abacus
  onWord(/bead|abacus|counting|add|subtract|calculate|number/i, (t, i) => {
    tick(t, 0.1, Math.sin(i) * 0.6);
    if (i % 3 === 0) clack(t + 0.01, 0.05, Math.sin(i * 2) * 0.5);
  });
  // gears
  onWord(/gear|mechanism|bronze|turn|wheel/i, (t, i) => {
    tick(t, 0.09, Math.sin(i * 1.7) * 0.7);
    clack(t + 0.03, 0.05, Math.sin(i) * 0.5);
  });
  // punched cards / loom
  onWord(/card|punched|loom|thread|woven|pattern/i, (t, i) => {
    burst(t, 0.12, 2200, 700, 2.2, 0.09, "bandpass", sfx, Math.sin(i) * 0.6);
    clack(t + 0.02, 0.04, Math.sin(i * 3) * 0.4);
  });
  // relays / electronics
  onWord(/relay|electric|electronic|vacuum|tube|circuit/i, (t, i) => {
    click(t, 0.07, 2400 + (i % 4) * 300, Math.sin(i) * 0.8);
    if (i % 5 === 0) hum(t, 0.9, 0.25, 55 + (i % 3) * 6);
  });
  // network
  onWord(/network|internet|web|connect|data|signal/i, (t, i) => {
    tone("sine", 900 + (i % 5) * 160, t, 0.05, 0.035, sfx, 0.004, 0.25, Math.sin(i) * 0.8);
    if (i % 4 === 0) burst(t, 0.06, 800, 6000, 1.2, 0.2, "bandpass", sfx, Math.sin(i) * 0.7);
  });
  // AI
  onWord(/intelligence|neural|learn|training|model|transformer|chatgpt/i, (t, i) => {
    tone("sine", mtof(76 + (i % 7)), t, 0.12, 0.028, sfx, 0.01, 0.5, Math.sin(i * 0.9) * 0.8);
  });

  /* ---------- 4. music ducking under speech ---------- */
  // duck 90 ms before each phrase, release 0.45 s after it ends
  const phraseEnd = (i: number) => {
    let j = i;
    while (j < WORDS.length - 1 && WORDS[j + 1].s - WORDS[j].e < 0.34) j++;
    return WORDS[j].e;
  };
  music.gain.setValueAtTime(0.62, 0);
  for (let i = 0; i < WORDS.length; i++) {
    const w = WORDS[i];
    if (i > 0 && w.s - WORDS[i - 1].e < 0.34) continue;
    music.gain.setTargetAtTime(0.42, Math.max(0, w.s - 0.09), 0.06);
    music.gain.setTargetAtTime(0.66, phraseEnd(i) + 0.18, 0.28);
  }
  // swells in the deliberate gaps
  for (const ch of CHAPTERS) {
    music.gain.setTargetAtTime(0.9, Math.max(0, ch.t0 - 0.6), 0.5);
    music.gain.setTargetAtTime(0.42, ch.t0 + 0.9, 0.6);
  }
  music.gain.setTargetAtTime(0.95, Math.max(0, dur - 4), 1.2);

  return ctx.startRendering();
}

export async function loadVO(): Promise<AudioBuffer> {
  const ab = await (await fetch(voUrl)).arrayBuffer();
  const ctx = new OfflineAudioContext(1, 1, SR);
  return ctx.decodeAudioData(ab);
}

/** stereo mix (VO + score) used by preview playback and by the gated export */
export async function mixdown(vo: AudioBuffer, score: AudioBuffer): Promise<AudioBuffer> {
  const dur = Math.max(FILM.duration, vo.duration);
  const ctx = new OfflineAudioContext(2, Math.ceil(dur * SR), SR);
  const a = ctx.createBufferSource();
  a.buffer = score;
  const ag = ctx.createGain();
  ag.gain.value = 0.72;
  a.connect(ag).connect(ctx.destination);
  a.start(0);
  const v = ctx.createBufferSource();
  v.buffer = vo;
  const vg = ctx.createGain();
  vg.gain.value = 1.0;
  v.connect(vg).connect(ctx.destination);
  v.start(0);
  return ctx.startRendering();
}

/** approximate speech energy over time; used by worlds that react to the voice */
export function speechEnergy(t: number) {
  let v = 0;
  for (const w of WORDS) {
    if (w.s - 0.2 > t) break;
    if (w.e + 0.05 < t) continue;
    v = 1;
  }
  return v;
}
export const utilClamp = clamp;
export const utilSstep = sstep;
