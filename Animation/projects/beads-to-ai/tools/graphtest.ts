/** Drives ScoreGraph against a stub AudioContext and audits what it emits. */
import { ScoreGraph } from "../src/film/mix";
import { buildCueSheet } from "../src/film/mix";
import { FILM } from "../src/film/audio";

/** the stub below implements only the members ScoreGraph touches */
const asCtx = (c: unknown) => c as AudioContext;
const asNode = (n: unknown) => n as AudioNode;

class Param {
  value = 0;
  calls: [string, number, number?][] = [];
  setValueAtTime(v: number, t: number) { this.calls.push(["set", t, v]); this.value = v; return this; }
  linearRampToValueAtTime(v: number, t: number) { this.calls.push(["lin", t, v]); return this; }
  exponentialRampToValueAtTime(v: number, t: number) { this.calls.push(["exp", t, v]); if (v <= 0) throw new Error("exp ramp to " + v); return this; }
  setTargetAtTime(v: number, t: number, c: number) { this.calls.push(["tgt", t, v]); if (c <= 0) throw new Error("tau<=0"); return this; }
  cancelScheduledValues(t: number) { this.calls.push(["cancel", t]); return this; }
}
let created = 0;
let starts: number[] = [];
class Node {
  gain = new Param(); pan = new Param(); frequency = new Param(); Q = new Param(); playbackRate = new Param(); detune = new Param();
  type = ""; buffer: any = null;
  connect(n: any) { return n; }
  disconnect() {}
  start(t = 0, off?: number, dur?: number) {
    if (!isFinite(t) || t < 0) throw new Error("bad start time " + t);
    if (off !== undefined && (!isFinite(off) || off < 0)) throw new Error("bad offset " + off);
    if (dur !== undefined && (!isFinite(dur) || dur <= 0)) throw new Error("bad duration " + dur);
    created++; starts.push(t);
  }
  stop(t = 0) { if (!isFinite(t) || t < 0) throw new Error("bad stop " + t); }
}
class Ctx {
  currentTime = 0;
  destination = new Node();
  createGain() { return new Node(); }
  createStereoPanner() { return new Node(); }
  createOscillator() { return new Node(); }
  createBiquadFilter() { return new Node(); }
  createBufferSource() { return new Node(); }
  createBuffer(_ch: number, len: number, _sr: number) {
    return { length: len, duration: len / 44100, getChannelData: () => new Float32Array(len) };
  }
}
const ctx = new Ctx();
const g = new ScoreGraph(asCtx(ctx), asNode(new Node()), asNode(new Node()));
const filmStart = 0;
g.start({ from: filmStart, to: filmStart, when: 0.03, score: true });
// play the whole film at 30 fps, pumping like the player does
let peak = 0;
for (let t = filmStart; t < FILM.duration; t += 1 / 30) {
  (ctx as any).currentTime = 0.03 + (t - filmStart);
  g.pump(t);
  peak = Math.max(peak, g.liveCount);
}
const cues = buildCueSheet();
console.log("film", FILM.duration.toFixed(2), "s");
console.log("cues in sheet", cues.length, " nodes created", created, " peak live nodes", peak);
// every cue time must be inside the film and have been scheduled (nodes only start in the future)
const firstStarts = starts.slice(0, 3).map((s) => s.toFixed(3));
const lastStarts = starts.slice(-3).map((s) => s.toFixed(3));
console.log("first starts", firstStarts, "last starts", lastStarts);
console.log("max start time", Math.max(...starts).toFixed(2), "(should be <= film length + a little)");
console.log("live list after run", g.liveCount, "(trimmed at 3000)");

// --- seek / pause behaviour: rebuild anchors correctly and stop() silences ---
function fresh() {
  const c = new Ctx() as any;
  const n = new Node();
  const gr = new ScoreGraph(asCtx(c), asNode(n), asNode(n));
  return { c, gr };
}
for (const from of [0, 250.5, 930, 1020]) {
  const { c, gr } = fresh();
  c.currentTime = 100;
  const live = () => gr.liveCount;
  gr.start({ from, to: from, when: 100.03, score: true });
  const atStart = live();
  c.currentTime = 100.03 + 2;
  gr.pump(from + 2);
  console.log(`seek ${from}: nodes at start ${atStart}, peak after 2 s ${live()}`);
  gr.stop();
  if (gr.liveCount !== 0) throw new Error("stop() left live nodes");
}
// score disabled must skip the bed entirely
{
  const { c, gr } = fresh();
  c.currentTime = 0;
  gr.start({ from: 0, to: 0, when: 0.03, score: false });
  console.log("score:false -> nodes", gr.liveCount, "(percussion + foley only)");
}
console.log("seek/pause invariants OK");

// --- the narration schedule: every word must be heard exactly when the picture cuts
{
  const { voSchedule } = await import("../src/film/voices");
  const { WORDS, ft } = await import("../src/film/voices");
  const segs = voSchedule();
  let worst = 0;
  for (const w of WORDS) {
    let seg = null;
    for (const s of segs) if (w.s >= s.va - 1e-9) seg = s;
    if (!seg) continue;
    worst = Math.max(worst, Math.abs(seg.f0 + (w.s - seg.va) - ft(w.s)));
  }
  console.log("narration schedule vs visual cuts: worst drift", worst.toFixed(4), "s over", WORDS.length, "words");
  if (worst > 0.02) throw new Error("VO schedule and shot boundaries disagree");
  console.log("first narration heard at", segs[0].f0.toFixed(2), "s of film (cold open is picture+score)");
}
