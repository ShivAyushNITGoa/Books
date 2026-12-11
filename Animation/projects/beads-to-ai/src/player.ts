/**
 * Lightweight preview player: picture + narration only.
 *
 * Deliberately dependency-free (no React): the UI is two canvases, one progress
 * bar and six buttons, and the render loop only touches the DOM when a value
 * actually changed. Audio is the master clock while it runs (so the picture
 * never drifts from the voice); the wall clock drives it otherwise.
 */
import * as THREE from "three";
import { Engine } from "./film/engine";
import { SHOTS, CHAPTERS, DURATION } from "./film/director";
import { drawOverlay } from "./film/overlay";
import { mountWorlds } from "./film/registry";
import { voSchedule } from "./film/voices";
import voUrl from "../audio/vo.mp3";

const QUALITY: [string, number][] = [
  ["540p", 960],
  ["720p", 1280],
  ["900p", 1600],
];
const qIndex = { i: 1 };

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

/* ------------------------------------------------------------------ */
/* narration only — one decoded stem, one gain, no score synthesis      */
/* ------------------------------------------------------------------ */
class Voice {
  ctx: AudioContext | null = null;
  buffer: AudioBuffer | null = null;
  gain: GainNode | null = null;
  private src: AudioBufferSourceNode[] = [];
  private t0 = 0; // film time at start
  private c0 = 0; // ctx time at start
  running = false;

  async load(onStage: (s: string) => void) {
    onStage("loading narration…");
    const AC: typeof AudioContext = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AC({ sampleRate: 44100 });
    this.gain = this.ctx.createGain();
    this.gain.gain.value = 1;
    this.gain.connect(this.ctx.destination);
    const ab = await (await fetch(voUrl)).arrayBuffer();
    // decode off the main context so nothing is resumed before the first gesture
    const off = new OfflineAudioContext(1, 1, 44100);
    this.buffer = await off.decodeAudioData(ab);
  }

  async unlock() {
    if (!this.ctx) return false;
    if (this.ctx.state !== "running") await this.ctx.resume();
    return this.ctx.state === "running";
  }

  /** schedule every narration segment at or after `from` (film seconds) */
  start(from: number) {
    this.stop();
    if (!this.ctx || !this.buffer) return;
    for (const seg of voSchedule()) {
      const end = seg.f0 + (seg.vb - seg.va);
      if (end <= from) continue;
      const skip = Math.max(0, from - seg.f0);
      const offset = seg.va + skip;
      const dur = seg.vb - offset;
      if (dur <= 0.01) continue;
      const s = this.ctx.createBufferSource();
      s.buffer = this.buffer;
      s.connect(this.gain!);
      s.start(this.ctx.currentTime + Math.max(0, seg.f0 - from), offset, dur);
      this.src.push(s);
    }
    this.t0 = from;
    this.c0 = this.ctx.currentTime;
    this.running = true;
  }

  time() {
    return this.ctx ? this.t0 + (this.ctx.currentTime - this.c0) : this.t0;
  }

  stop() {
    if (this.running) this.t0 = this.time();
    for (const s of this.src) {
      try {
        s.stop();
      } catch {
        /* already ended */
      }
      s.disconnect();
    }
    this.src = [];
    this.running = false;
  }
}

/* ------------------------------------------------------------------ */
const gl = $<HTMLCanvasElement>("gl");
const ov = $<HTMLCanvasElement>("ov");
const stage = $("stage");
const startEl = $("start");
const hud = $("hud");
const bar = $("bar");
const fill = $("fill");
const ticks = $("ticks");
const timeEl = $("time");
const whereEl = $("where");
const msEl = $("ms");
const playBtn = $<HTMLButtonElement>("play");
const capBtn = $<HTMLButtonElement>("cap");
const dofBtn = $<HTMLButtonElement>("dof");
const qualBtn = $<HTMLButtonElement>("qual");
const fsBtn = $<HTMLButtonElement>("fs");
const beginBtn = $<HTMLButtonElement>("begin");

const voice = new Voice();
const state = { t: 0, playing: false, captions: true, ready: false };
let engine: Engine;
let lastShot = { id: "", world: "" };

/* chapter ticks + one tinted strip per shot, painted once */
const SHOT_TINT: Record<string, string> = {
  modern: "#1b2733", silicon: "#20203d", corridor: "#2e1b34", agora: "#332a1a", workshop: "#33231a",
  study: "#2b1a1f", sea: "#12292e", mech: "#332a1a", industrial: "#26301b", lab: "#16302a", macro: "#142c34",
  home: "#2c2038", network: "#172a44", ai: "#142e22",
};
(function buildBar() {
  const parts: string[] = [];
  for (const s of SHOTS) {
    const l = (s.t0 / DURATION) * 100;
    const w = ((s.t1 - s.t0) / DURATION) * 100;
    parts.push(`<i style="left:${l.toFixed(3)}%;width:${w.toFixed(3)}%;background:${SHOT_TINT[s.world] ?? "#222"}"></i>`);
  }
  for (const c of CHAPTERS) parts.push(`<b style="left:${((c.t0 / DURATION) * 100).toFixed(3)}%" title="${c.n}. ${c.title}"></b>`);
  ticks.innerHTML = parts.join("");
})();

const tmpV = new THREE.Vector3();
const ovc = ov.getContext("2d")!;

function paint(t: number) {
  const shot = engine.draw(t);
  drawOverlay(ovc, t, ov.width, ov.height, {
    captions: state.captions,
    project: (x, y, z) => {
      tmpV.set(x, y, z).project(engine.camera);
      if (tmpV.z > 1) return null;
      return [(tmpV.x * 0.5 + 0.5) * ov.width, (1 - (tmpV.y * 0.5 + 0.5)) * ov.height];
    },
  });
  return shot;
}

const fmt = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
let shownTime = "";
let shownWhere = "";
let shownOn: boolean | null = null;
let shownMs = -1;
let shownPct = -1;

function syncUi(shotId: string, world: string, ms: number) {
  // the bar tracks every frame (dragging must feel exact), the label only on change
  const pct = Math.round((state.t / DURATION) * 2000) / 20; // 0.05 % steps
  if (pct !== shownPct) {
    fill.style.width = `${pct}%`;
    shownPct = pct;
  }
  const tt = `${fmt(state.t)} / ${fmt(DURATION)}`;
  if (tt !== shownTime) {
    timeEl.textContent = tt;
    bar.setAttribute("aria-valuenow", state.t.toFixed(1));
    shownTime = tt;
  }
  const w = shotId ? `${shotId} · ${world}` : "";
  if (w !== shownWhere) {
    whereEl.textContent = w;
    shownWhere = w;
  }
  const m = Math.round(ms);
  if (m !== shownMs) {
    msEl.textContent = `${m} ms`;
    shownMs = m;
  }
  if (state.playing !== shownOn) {
    playBtn.textContent = state.playing ? "❚❚" : "▶";
    stage.classList.toggle("playing", state.playing);
    shownOn = state.playing;
  }
}

function seek(t: number) {
  if (!state.ready) return;
  state.t = Math.max(0, Math.min(DURATION - 1e-3, t));
  const shot = paint(state.t);
  lastShot = shot;
  if (state.playing) voice.start(state.t);
  syncUi(shot.id, shot.world, engine.lastDrawMs);
}

async function play() {
  if (!state.ready) return;
  if (state.t >= DURATION - 0.05) state.t = 0;
  await voice.unlock();
  state.playing = true;
  voice.start(state.t);
  beginBtn.blur(); // otherwise Space keeps re-clicking the hidden start button
  startEl.classList.add("gone");
  hud.classList.add("on");
}

function pause() {
  // the audio clock can run a hair past the runtime; never show 17:07
  if (state.playing) state.t = Math.min(voice.time(), DURATION - 1e-3);
  state.playing = false;
  if (state.t >= DURATION - 0.05) paint(state.t); // land on the true last frame
  voice.stop();
  syncUi(lastShot.id, lastShot.world, engine.lastDrawMs);
}

const toggle = () => (state.playing ? pause() : void play());

/* ---------- clock: audio is authoritative while it runs ---------- */
const STEP = 1000 / 30; // the film is 30 fps — never paint faster than it moves
let prev = performance.now();
let lastPaint = -Infinity;
function frame(now: number) {
  const dt = Math.min((now - prev) / 1000, 0.25);
  prev = now;
  if (state.playing) {
    state.t = voice.running ? voice.time() : state.t + dt;
    if (state.t >= DURATION) {
      state.t = DURATION - 1e-3;
      pause();
    } else if (now - lastPaint >= STEP - 1.5) {
      lastPaint = now;
      const shot = paint(state.t);
      if (shot.id !== lastShot.id) lastShot = shot;
      syncUi(shot.id, shot.world, engine.lastDrawMs);
    } else {
      syncUi(lastShot.id, lastShot.world, engine.lastDrawMs);
    }
  }
  requestAnimationFrame(frame);
}

/* ---------- seek bar ---------- */
function barSeek(ev: PointerEvent) {
  const r = bar.getBoundingClientRect();
  seek(Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)) * DURATION);
}
let dragging = false;
let resumeAfter = false; // scrubbing a playing film drops it, then picks it back up
bar.addEventListener("pointerdown", (ev) => {
  dragging = true;
  resumeAfter = state.playing;
  bar.setPointerCapture(ev.pointerId);
  if (state.playing) pause();
  barSeek(ev);
});
bar.addEventListener("pointermove", (ev) => dragging && barSeek(ev));
bar.addEventListener("pointerup", (ev) => {
  dragging = false;
  bar.releasePointerCapture(ev.pointerId);
  if (resumeAfter) {
    resumeAfter = false;
    void play();
  }
});
bar.addEventListener("pointercancel", () => {
  dragging = false;
  resumeAfter = false;
});

/* ---------- controls ---------- */
playBtn.onclick = toggle;
capBtn.onclick = () => {
  if (!state.ready) return;
  state.captions = !state.captions;
  capBtn.classList.toggle("on", state.captions);
  paint(state.t);
};
dofBtn.onclick = () => {
  if (!state.ready) return;
  engine.enabledDof = !engine.enabledDof;
  dofBtn.classList.toggle("on", engine.enabledDof);
  paint(state.t);
};
qualBtn.onclick = () => {
  if (!state.ready) return;
  qIndex.i = (qIndex.i + 1) % QUALITY.length;
  const [name, w] = QUALITY[qIndex.i];
  const h = Math.round((w * 9) / 16);
  engine.setSize(w, h);
  ov.width = w;
  ov.height = h;
  qualBtn.textContent = name;
  paint(state.t);
};
fsBtn.onclick = () => void (document.fullscreenElement ? document.exitFullscreen() : stage.requestFullscreen?.());
stage.addEventListener("click", (ev) => {
  // the start card owns its own click; HUD buttons must not bubble into a toggle
  const el = ev.target as HTMLElement;
  if (!state.ready || el.closest("#hud") || el.closest("#start")) return;
  toggle();
});
document.addEventListener("keydown", (ev) => {
  if (!state.ready) return;
  // a focused button already handles Space natively — don't toggle twice
  if (ev.code === "Space" && (ev.target as HTMLElement)?.tagName === "BUTTON") return;
  if (ev.code === "Space") {
    ev.preventDefault();
    toggle();
  } else if (ev.key === "ArrowRight") seek(state.t + (ev.shiftKey ? 5 : 0.5));
  else if (ev.key === "ArrowLeft") seek(state.t - (ev.shiftKey ? 5 : 0.5));
  else if (ev.key === "f") fsBtn.click();
  else if (ev.key === "c") capBtn.click();
  else if (ev.key === "d") dofBtn.click();
});

/* ---------- tab away → pause instead of racing the wall clock ---------- */
document.addEventListener("visibilitychange", () => {
  if (document.hidden && state.playing) pause();
});

/* ---------- boot ---------- */
async function boot() {
  const setStage = (s: string) => (beginBtn.querySelector(".sub")!.textContent = s);
  const [name, w] = QUALITY[qIndex.i];
  const h = Math.round((w * 9) / 16);
  engine = new Engine(gl, w, h);
  ov.width = w;
  ov.height = h;
  qualBtn.textContent = name;

  // let the loader paint once before the synchronous world construction
  await new Promise((r) => requestAnimationFrame(() => r(null)));
  mountWorlds(engine);
  (window as unknown as { animations: unknown }).animations = {
    duration: DURATION,
    chapters: CHAPTERS,
    shots: SHOTS.map((s) => ({ id: s.id, t0: s.t0, t1: s.t1, world: s.world, type: s.type })),
    seek,
    draw: (t: number) => {
      const s = paint(t);
      return { id: s.id, t0: s.t0, t1: s.t1, world: s.world };
    },
    engine,
  };

  lastShot = paint(0);
  state.ready = true;
  requestAnimationFrame(frame);
  beginBtn.disabled = false;
  beginBtn.onclick = () => void play();
  setStage("press play · voice-over only");

  try {
    await voice.load(setStage);
    setStage("press play · voice-over only");
    // someone may have pressed play while the stem was still decoding
    if (state.playing) voice.start(state.t);
    (window as unknown as { __vo: number }).__vo = voice.buffer?.duration ?? 0;
  } catch (err) {
    console.error(err);
    setStage("narration failed — picture only (see console)");
  }
}

void boot();
