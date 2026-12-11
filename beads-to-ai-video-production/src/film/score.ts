import { renderScore as renderIntro } from "./audio0";
import { SHOTS } from "./director";
import { CHAPTERS, DURATION, VO_END, chapterAt } from "./timeline";
import { rng } from "./util";

/**
 * Procedural score + sound design, rendered in 60-second chunks (the first 90 s are the hand-tuned intro mix).
 * Each era has its own palette: bronze percussion → clockwork → industrial → relays → synth → chiptune → network → orchestra.
 * The VO is never touched here: it plays at 1.0× from its own track and this score ducks underneath it.
 */
export const SR = 32000;
export const CHUNKS: { t0: number; t1: number }[] = [{ t0: 0, t1: 90 }];
for (let t = 90; t < DURATION; t += 60) CHUNKS.push({ t0: t, t1: Math.min(DURATION, t + 60) });
const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

interface Era { root: number; scale: number[]; bpm: number; style: string; prog: number[] }
const ERAS: Era[] = [
  { root: 50, scale: [0, 2, 3, 5, 7, 8, 10], bpm: 72, style: "bronze", prog: [0, 5, 3, 4] },
  { root: 50, scale: [0, 2, 3, 5, 7, 8, 10], bpm: 72, style: "bronze", prog: [0, 5, 3, 4] },
  { root: 55, scale: [0, 2, 4, 7, 9], bpm: 96, style: "clock", prog: [0, 3, 1, 4] },
  { root: 45, scale: [0, 3, 5, 7, 10], bpm: 104, style: "industrial", prog: [0, 0, 3, 2] },
  { root: 52, scale: [0, 2, 3, 5, 7, 8, 10], bpm: 84, style: "typewriter", prog: [0, 5, 2, 4] },
  { root: 48, scale: [0, 3, 5, 6, 7, 10], bpm: 100, style: "relay", prog: [0, 2, 4, 3] },
  { root: 57, scale: [0, 2, 4, 7, 9], bpm: 110, style: "synth", prog: [0, 3, 4, 1] },
  { root: 60, scale: [0, 2, 4, 5, 7, 9, 11], bpm: 120, style: "chip", prog: [0, 4, 5, 3] },
  { root: 53, scale: [0, 2, 4, 7, 9], bpm: 100, style: "net", prog: [0, 2, 3, 4] },
  { root: 50, scale: [0, 2, 3, 5, 7, 8, 10], bpm: 90, style: "orchestra", prog: [0, 3, 4, 5] },
  { root: 52, scale: [0, 2, 4, 7, 9], bpm: 80, style: "finale", prog: [0, 3, 4, 1] },
  { root: 52, scale: [0, 2, 4, 7, 9], bpm: 76, style: "finale", prog: [0, 3, 4, 1] },
];
const eraAt = (t: number) => {
  if (t > VO_END + 0.8) return ERAS[11];
  const id = chapterAt(t).id;
  return ERAS[Math.min(10, Math.max(0, parseInt(id.slice(1), 10)))];
};
const note = (e: Era, deg: number, oct = 0) => { const n = e.scale.length; const d = ((deg % n) + n) % n, o = Math.floor(deg / n); return e.root + e.scale[d] + 12 * (o + oct); };

export async function renderChunk(i: number, stem?: "music" | "sfx"): Promise<AudioBuffer> {
  if (i === 0) return renderIntro(stem);
  const { t0: c0, t1: c1 } = CHUNKS[i];
  const len = c1 - c0 + 1.5;
  const ctx = new OfflineAudioContext(2, Math.ceil(len * SR), SR);
  const master = ctx.createGain(); master.gain.value = 0.85; master.connect(ctx.destination);
  const music = ctx.createGain(); music.connect(master);
  const sfx = ctx.createGain(); sfx.gain.value = 0.7; sfx.connect(master);
  // ---- ducking: low under narration, swell in the silent title sequences and the outro
  const R = (t: number) => Math.max(0, t - c0);
  const SPEECH = 0.22, FREE = 1.0;
  const gaps = CHAPTERS.filter((c) => c.gap).map((c) => [c.gapStart, c.t0] as [number, number]);
  gaps.push([VO_END + 0.8, DURATION + 2]);
  let g0 = SPEECH;
  for (const [a, z] of gaps) if (c0 >= a && c0 < z) g0 = FREE;
  music.gain.setValueAtTime(g0, 0);
  for (const [a, z] of gaps) {
    if (a >= c0 - 2 && a < c1 + 1) { music.gain.setValueAtTime(SPEECH, Math.max(0, R(a) - 0.01)); music.gain.linearRampToValueAtTime(FREE, R(a) + 1.2); }
    if (z >= c0 - 2 && z < c1 + 1 && z < DURATION) { music.gain.setValueAtTime(FREE, Math.max(0, R(z) - 1.0)); music.gain.linearRampToValueAtTime(SPEECH, R(z) + 1.0); }
  }
  const nb = ctx.createBuffer(1, SR * 2, SR); { const d = nb.getChannelData(0), r = rng(9); for (let k = 0; k < d.length; k++) d[k] = r() * 2 - 1; }
  const tone = (type: OscillatorType, f: number, t: number, dur: number, vol: number, dest: AudioNode, a = 0.01, rel = 0.3, pan = 0, lp = 0) => {
    if (t < -1 || t > len) return;
    t = Math.max(0, t);
    const o = ctx.createOscillator(); o.type = type; o.frequency.value = f;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + rel);
    const p = ctx.createStereoPanner(); p.pan.value = pan;
    let n: AudioNode = g; o.connect(g);
    if (lp) { const f2 = ctx.createBiquadFilter(); f2.type = "lowpass"; f2.frequency.value = lp; g.connect(f2); n = f2; }
    n.connect(p).connect(dest); o.start(t); o.stop(t + dur + rel + 0.05);
  };
  const burst = (t: number, dur: number, f: number, q: number, vol: number, type: BiquadFilterType = "bandpass", dest: AudioNode = sfx, a = 0.005) => {
    if (t < -1 || t > len) return;
    t = Math.max(0, t);
    const s = ctx.createBufferSource(); s.buffer = nb; s.loop = true;
    const f1 = ctx.createBiquadFilter(); f1.type = type; f1.frequency.value = f; f1.Q.value = q;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f1).connect(g).connect(dest); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  };
  const kick = (t: number, vol = 0.5, f0 = 130, f1 = 42, d = 0.3) => {
    t = Math.max(0, t);
    const o = ctx.createOscillator(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d);
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g).connect(music); o.start(t); o.stop(t + d + 0.05);
  };
  const click = (t: number, vol = 0.1, f = 2600) => burst(t, 0.03, f, 4, vol, "bandpass", sfx, 0.001);
  const pad = (notes: number[], t: number, dur: number, vol: number, lp = 1400, type: OscillatorType = "sawtooth") => notes.forEach((n, k) => { tone(type, mtof(n) * (1 + (k % 2 ? 0.002 : -0.002)), t, dur, vol, music, Math.min(2.2, dur * 0.4), 1.8, (k - 1) * 0.35, lp); });
  const r = rng(i * 17 + 3);
  // ---- music, bar by bar
  for (let t = Math.floor(c0 / 2) * 2; t < c1 + 1; t += 2) {
    const e = eraAt(t), beat = 60 / e.bpm, bar = beat * 4, bn = Math.floor(t / bar);
    void bn;
  }
  let t = c0;
  const seenBars = new Set<number>();
  while (t < c1 + 1) {
    const e = eraAt(t), beat = 60 / e.bpm, bar = beat * 4, barIdx = Math.floor(t / bar);
    const chordDeg = e.prog[barIdx % e.prog.length], bt0 = barIdx * bar;
    const root = note(e, chordDeg, -1), tri = [note(e, chordDeg, 0), note(e, chordDeg + 2, 0), note(e, chordDeg + 4, 0)];
    // seenBars + the progress guard below: (barIdx+1)*bar can round back to t at
    // some bpm/bar grids (e.g. bpm 104 from t=270), which would re-schedule the
    // same bar forever. Deduped bars keep the rendered music identical.
    if (bt0 >= c0 - bar && bt0 < c1 + 1 && !seenBars.has(bt0)) {
      seenBars.add(bt0);
      const ts = bt0 - c0;
      const style = e.style;
      if (style === "orchestra" || style === "finale" || style === "typewriter" || style === "bronze") pad([root + 12, ...tri], ts, bar * 0.95, style === "orchestra" || style === "finale" ? 0.022 : 0.014, 900);
      else pad([root + 12, ...tri.slice(0, 2)], ts, bar * 0.95, 0.012, 1100, "triangle");
      tone("sine", mtof(root - 12), ts, bar * 0.9, 0.09, music, 0.1, 0.6);
      for (let s = 0; s < 8; s++) {
        const ta = ts + s * (beat / 2), d2 = chordDeg + [0, 2, 4, 2, 5, 4, 2, 1][s];
        const pitch = mtof(note(e, d2, 1));
        if (style === "clock") { tone("triangle", pitch, ta, 0.05, 0.05, music, 0.003, 0.4, ((s % 4) - 1.5) * 0.3); click(ta, 0.05, 3600); }
        else if (style === "industrial") { if (s % 2 === 0) kick(ta, 0.55); else { burst(ta, 0.12, 1100, 2, 0.35, "bandpass", music); tone("square", 180, ta, 0.05, 0.05, music, 0.002, 0.2, 0, 700); } tone("sawtooth", mtof(root - 12), ta, beat * 0.4, 0.05, music, 0.01, 0.1, 0, 300); }
        else if (style === "typewriter") { if (r() > 0.55) click(ta + r() * 0.1, 0.12, 2000 + r() * 2000); if (s % 4 === 0) tone("triangle", pitch / 2, ta, 0.2, 0.04, music, 0.004, 1.2); }
        else if (style === "relay") { if (r() > 0.5) burst(ta, 0.02, 4500, 1, 0.12, "highpass"); if (s % 2 === 0) tone("sine", pitch, ta, 0.08, 0.05, music, 0.005, 0.5, (r() - 0.5) * 1.4); if (s === 0) kick(ta, 0.3, 90, 40); }
        else if (style === "synth") { tone("square", pitch, ta, 0.12, 0.028, music, 0.004, 0.2, ((s % 3) - 1) * 0.4, 1800); if (s % 4 === 0) kick(ta, 0.45); }
        else if (style === "chip") { tone("square", pitch * 2, ta, 0.06, 0.03, music, 0.002, 0.08, ((s % 3) - 1) * 0.4, 5000); tone("square", pitch / 2, ta, 0.1, 0.035, music, 0.002, 0.1); if (s % 4 === 0) kick(ta, 0.4); if (s % 2 === 1) burst(ta, 0.04, 8000, 1, 0.07, "highpass", music); }
        else if (style === "net") { if (r() > 0.45) tone("sine", pitch * 2, ta, 0.06, 0.05, music, 0.003, 0.7, (r() - 0.5) * 1.6); if (s % 4 === 0) tone("sine", mtof(root - 12), ta, 0.2, 0.12, music, 0.005, 0.5); }
        else if (style === "orchestra") { if (s % 4 === 0) tone("triangle", pitch, ta, 0.2, 0.05, music, 0.01, 1.0, (r() - 0.5)); if (s === 0 && barIdx % 2 === 0) kick(ta, 0.55, 80, 38, 0.8); }
        else if (style === "finale") { tone("triangle", pitch, ta, 0.1, 0.05, music, 0.004, 0.9, ((s % 4) - 1.5) * 0.35); if (s % 4 === 0) tone("sine", pitch / 2, ta, 0.4, 0.06, music, 0.01, 1.4); if (s === 0 && barIdx % 4 === 0) kick(ta, 0.6, 90, 38, 1.0); }
        else { if (s % 4 === 0) kick(ta, 0.4, 100, 40, 0.4); if (s % 4 === 2) burst(ta, 0.05, 3000, 3, 0.1, "bandpass", music); if (s % 2 === 0) tone("triangle", pitch, ta, 0.05, 0.04, music, 0.004, 0.8, ((s % 4) - 1.5) * 0.3); }
      }
    }
    t = Math.max(t + 1e-4, (barIdx + 1) * bar);
  }
  // ---- sound design from the shot list
  SHOTS.forEach((s, k) => {
    if (s.t1 < c0 || s.t0 > c1 + 1) return;
    const a = Math.max(s.t0, c0), z = Math.min(s.t1, c1 + 1), prev = SHOTS[k - 1];
    if (s.whipIn || (prev && prev.world !== s.world)) burst(s.t0 - c0 - 0.07, 0.3, 700, 0.8, 0.3, "bandpass", sfx, 0.12);
    const w = s.world;
    for (let tt = a; tt < z; ) {
      const rel = tt - c0;
      if (w === "mech" || w === "workshop") { click(rel, 0.05, 2800 + r() * 1200); tt += 0.18 + r() * 0.12; }
      else if (w === "loom") { tt = Math.ceil(tt / 0.4167) * 0.4167; burst(tt - c0, 0.09, 420, 1.2, 0.22); tone("sine", 70, tt - c0, 0.08, 0.15, sfx, 0.002, 0.12); click(tt - c0 + 0.2, 0.08, 3200); tt += 0.4167; }
      else if (w === "census") { tt = Math.ceil(tt / 1.7) * 1.7; burst(tt - c0 + 0.7, 0.1, 380, 1.5, 0.3); tone("sine", 2400, tt - c0 + 0.75, 0.05, 0.05, sfx, 0.001, 0.9); tt += 1.7; }
      else if (w === "labs") { for (let q = 0; q < 3; q++) click(rel + r() * 0.5, 0.06 + r() * 0.05, 3000 + r() * 3000); tone("sine", 120, rel, 0.5, 0.012, sfx, 0.1, 0.1); tone("sine", 240, rel, 0.5, 0.006, sfx, 0.1, 0.1); tt += 0.5; }
      else if (w === "semi" || w === "ai") { tone("sine", 3000 + r() * 2000, rel, 0.04, 0.03, sfx, 0.002, 0.8, r() - 0.5); tt += 0.7 + r() * 0.6; }
      else if (w === "pc") { for (let q = 0; q < 2; q++) click(rel + q * 0.07, 0.09, 1800 + r() * 800); if (r() > 0.85) tone("square", 1000, rel, 0.12, 0.03, sfx, 0.002, 0.05, 0, 3000); tt += 0.35 + r() * 0.3; }
      else if (w === "net") { tone("sine", 900 + r() * 2200, rel, 0.03, 0.04, sfx, 0.002, 0.4, r() - 0.5); tt += 0.3 + r() * 0.4; }
      else if (w === "deep") { tone("sine", 600 + r() * 500, rel, 0.02, 0.03, sfx, 0.004, 0.2, r() - 0.5); tt += 0.8; }
      else if (w === "recap") { tt += 3; }
      else { tt += 2; }
    }
  });
  // ---- chapter-arrival punctuation (Carrington: arrivals are punctuated, not swelled) + the final swell
  CHAPTERS.forEach((c) => {
    if (c.id === "C0" || c.t0 < c0 - 1 || c.t0 > c1) return;
    const a = c.t0 - c0;
    kick(a, 0.55, 80, 28, 1.1); burst(a, 2.2, 600, 0.5, 0.2, "lowpass", sfx, 0.2); tone("sine", mtof(81), a + 0.05, 0.1, 0.07, sfx, 0.002, 2.2);
  });
  if (VO_END + 1 >= c0 && VO_END + 1 < c1) { const a = VO_END + 1 - c0; kick(a, 0.9, 70, 28, 1.6); pad([40, 52, 59, 64, 71], a, 14, 0.03, 1800); }
  if (c1 >= DURATION) { const a = DURATION - 9 - c0; pad([40, 52, 56, 59, 64, 68], a, 9, 0.04, 2400); kick(DURATION - 4 - c0, 0.7, 60, 28, 2.0); }
  // stem preview: silence the other bus (its ducking/level automation is untouched)
  if (stem === "music") sfx.disconnect();
  else if (stem === "sfx") music.disconnect();
  return ctx.startRendering();
}
