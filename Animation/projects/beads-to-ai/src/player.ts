/**
 * Preview player: picture, narration, score and sound design.
 *
 * Design rules, from the earlier version's post-mortem:
 *  · no React — the DOM is written only when a value changes, and only at the
 *    film's own 30 fps, never faster than the picture moves;
 *  · the AudioContext is created on the first gesture, the narration is
 *    decoded on the first play, and the score is synthesised live (mix.ts)
 *    instead of being rendered offline before the first frame;
 *  · picture cost is user-controlled: three resolutions, a "lite" grade that
 *    drops halation and chromatic aberration, and DOF (which renders every
 *    scene a second time for its depth buffer);
 *  · audio is the master clock, so picture can never drift from the voice.
 */
import * as THREE from "three";
import { Engine } from "./film/engine";
import { SHOTS, CHAPTERS, DURATION } from "./film/director";
import { drawOverlay } from "./film/overlay";
import { lazyWorlds } from "./film/registry";
import { FilmAudio } from "./film/playerAudio";

const QUALITY: [string, number][] = [
  ["540p", 960],
  ["720p", 1280],
  ["900p", 1600],
];

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const gl = $<HTMLCanvasElement>("gl");
const ov = $<HTMLCanvasElement>("ov");
const stage = $("stage");
const startEl = $("start");
const hud = $("hud");
const cueEl = $("cue");
const statusEl = $("status");
const bar = $("bar");
const fill = $("fill");
const ticks = $("ticks");
const timeEl = $("time");
const whereEl = $("where");
const playBtn = $<HTMLButtonElement>("play");
const muteBtn = $<HTMLButtonElement>("mute");
const voBtn = $<HTMLButtonElement>("bvo");
const scoreBtn = $<HTMLButtonElement>("bscore");
const sfxBtn = $<HTMLButtonElement>("bsfx");
const capBtn = $<HTMLButtonElement>("cap");
const infoBtn = $<HTMLButtonElement>("info");
const fsBtn = $<HTMLButtonElement>("fs");
const beginBtn = $<HTMLButtonElement>("begin");
const progEl = $("prog");
const progFill = progEl.querySelector("i") as HTMLElement;
const panel = $("panel");
const statsEl = $("stats");
const qualSegs = $("qualSegs");
const fxSegs = $("fxSegs");
const volM = $<HTMLInputElement>("volM");
const volV = $<HTMLInputElement>("volV");
const volS = $<HTMLInputElement>("volS");
const volX = $<HTMLInputElement>("volX");

const audio = new FilmAudio();
const state = {
  t: 0,
  playing: false,
  captions: true,
  ready: false,
  q: 1,
  fx: { full: true, dof: true },
  audible: { score: true, sfx: true },
};
let engine: Engine;
type ShotRef = { id: string; world: string; t0: number; t1: number };
let lastShot: ShotRef = { id: "", world: "", t0: 0, t1: 0 };

/* ------------------------------------------------------------------ */
/* the bar: one tinted strip per shot, a tick per chapter, a glow per   */
/* music-only hold. Painted once, from the same data as the film.       */
/* ------------------------------------------------------------------ */
const TINT: Record<string, string> = {
  modern: "#1b2733", silicon: "#20203d", corridor: "#2e1b34", agora: "#332a1a", workshop: "#33231a",
  study: "#2b1a1f", sea: "#12292e", mech: "#332a1a", industrial: "#26301b", lab: "#16302a", macro: "#142c34",
  home: "#2c2038", network: "#172a44", ai: "#142e22",
};
(function buildBar() {
  const parts: string[] = [];
  for (const s of SHOTS) {
    const l = (s.t0 / DURATION) * 100;
    const w = ((s.t1 - s.t0) / DURATION) * 100;
    parts.push(`<i style="left:${l.toFixed(3)}%;width:${Math.max(w, 0.06).toFixed(3)}%;background:${TINT[s.world] ?? "#222"}"></i>`);
  }
  for (const c of CHAPTERS) parts.push(`<b style="left:${((c.t0 / DURATION) * 100).toFixed(3)}%" title="${c.n}. ${c.title}"></b>`);
  ticks.innerHTML = parts.join("");
})();

/* ------------------------------------------------------------------ */
const tmpV = new THREE.Vector3();
const ovc = ov.getContext("2d")!;

let drawFailures = 0;
const blankShot: ShotRef = { id: "", world: "", t0: 0, t1: 0 };
function paint(t: number) {
  let shot;
  try {
    shot = engine.draw(t);
  } catch (err) {
    drawFailures++;
    if (drawFailures === 1) {
      console.error(`preview: could not draw ${lastShot.id || "the first shot"}`, err);
      cueEl.textContent = "frame error";
      cueEl.classList.add("on");
    }
    return lastShot.id ? lastShot : blankShot;
  }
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
let shown = { time: "", where: "", on: null as boolean | null, pct: -1, playing: null as boolean | null, cue: null as string | null, status: null as string | null };

function syncUi(shotId: string, world: string) {
  const pct = Math.round((state.t / DURATION) * 2000) / 20;
  if (pct !== shown.pct) {
    fill.style.width = `${pct}%`;
    shown.pct = pct;
  }
  const tt = fmt(state.t);
  if (tt !== shown.time) {
    timeEl.innerHTML = `${tt} <em>/ ${fmt(DURATION)}</em>`;
    bar.setAttribute("aria-valuenow", state.t.toFixed(1));
    shown.time = tt;
  }
  const w = shotId ? `${shotId} · ${world}` : "";
  if (w !== shown.where) {
    whereEl.textContent = w;
    shown.where = w;
  }
  if (state.playing !== shown.on) {
    playBtn.textContent = state.playing ? "❚❚" : "▶";
    stage.classList.toggle("playing", state.playing);
    shown.on = state.playing;
  }
  // the narration stops for the inter-chapter holds: say so, once
  const cue = state.playing && audio.running ? (audio.narrationQuiet() ? "music only" : "") : "";
  if (cue !== shown.cue) {
    cueEl.textContent = cue;
    cueEl.classList.toggle("on", !!cue);
    shown.cue = cue;
  }
  if (!panel.hidden) syncStats();
  const status = audioStatus();
  if (status !== shown.status) {
    statusEl.textContent = status;
    statusEl.classList.toggle("on", !!status);
    shown.status = status;
  }
}

/** one line that explains why there may be no sound right now */
function audioStatus() {
  if (!state.playing) return "";
  if (audio.loadFailed) return "narration unavailable — picture only";
  if (!audio.vo) return `narration loading ${Math.round(audio.loadProgress * 100)}%`;
  if (audio.ctx && audio.ctx.state !== "running") return "sound blocked — tap to enable";
  if (audio.muted) return "muted";
  // no line at the playhead: the film opens with 10 s of picture and score, and
  // every chapter boundary has a music-only hold
  const st = audio.status();
  if (st.nextVoiceIn !== null && st.nextVoiceIn > 0.4 && audio.running) {
    return `music only — voice in ${Math.ceil(st.nextVoiceIn)} s`;
  }
  if (audio.running && st.voicesScheduled === 0) return "no narration at this point";
  return "";
}

/* ------------------------------------------------------------------ */
let pending = false; // a play press that is still waiting on the narration decode

function seek(t: number) {
  if (!state.ready) return;
  state.t = Math.max(0, Math.min(DURATION - 1e-3, t));
  lastShot = paint(state.t);
  if (state.playing) audio.start(state.t, { score: state.audible.score });
  syncUi(lastShot.id, lastShot.world);
}

async function ensureAudio() {
  // the context must be resumed inside the gesture EVERY time, even when the
  // narration was prefetched at boot — otherwise start() has nothing to play into
  if (audio.vo) {
    try {
      return await audio.unlock();
    } catch {
      return false;
    }
  }
  progEl.hidden = false;
  (beginBtn.querySelector(".meta") as HTMLElement | null)?.setAttribute("hidden", "");
  const watchdog = setInterval(() => {
    progFill.style.width = `${Math.round(audio.loadProgress * 100)}%`;
  }, 120);
  try {
    if (!(await audio.unlock())) return false;
    await audio.loadVo();
    return true;
  } catch (err) {
    console.error(err);
    return false;
  } finally {
    clearInterval(watchdog);
    progEl.hidden = true;
    progFill.style.width = "0%";
  }
}

async function play() {
  if (!state.ready || pending) return;
  if (state.t >= DURATION - 0.05) state.t = 0;
  startEl.classList.add("gone");
  hud.classList.add("on");
  pending = true;
  // the picture clock never waits for the narration: it starts now, and the
  // audio joins at whatever frame the decode lands on
  state.playing = true;
  prev = performance.now(); // don't count the time the click itself took
  syncUi(lastShot.id, lastShot.world);
  try {
    const ok = await ensureAudio();
    if (!state.playing) {
      // paused mid-start: the clock ran without audio, so make sure the frame on
      // screen matches the time we stopped at
      lastShot = paint(state.t);
      syncUi(lastShot.id, lastShot.world);
      return;
    }
    if (ok) {
      // the wall clock ran during the download; join the narration on the frame
      // the viewer is actually looking at
      audio.start(state.t, { score: state.audible.score });
      state.t = audio.time();
    } else {
      console.warn("preview: picture only — audio unavailable");
    }
  } finally {
    pending = false;
    (beginBtn.querySelector(".meta") as HTMLElement | null)?.removeAttribute("hidden");
  }
}

function pause() {
  if (state.playing && audio.running) state.t = Math.min(audio.time(), DURATION - 1e-3);
  const wasPlaying = state.playing;
  state.playing = false;
  pending = false;
  audio.stop();
  // always repaint the paused frame: the clock may have moved since the last
  // paint (during the load, or by the audio clock between frames)
  if (wasPlaying || state.t >= DURATION - 0.05) {
    state.t = Math.max(0, Math.min(DURATION - 1e-3, state.t));
    lastShot = paint(state.t);
  }
  syncUi(lastShot.id, lastShot.world);
}

const toggle = () => (state.playing ? pause() : void play());

/* ---------- clock: audio is authoritative while it runs ---------- */
const STEP = 1000 / 30;
let prev = performance.now();
let lastPaint = -Infinity;
function frame(now: number) {
  const dt = Math.min((now - prev) / 1000, 0.25);
  prev = now;
  if (state.playing) {
    if (audio.running) {
      state.t = audio.time();
      audio.pump(state.t);
    } else {
      // picture-only, or the narration is still arriving: keep moving, and let
      // play() re-sync the audio to whatever frame is on screen when it lands
      state.t += dt;
    }
    if (state.t >= DURATION) {
      state.t = DURATION - 1e-3;
      pause();
    } else if (now - lastPaint >= STEP - 1.5) {
      lastPaint = now;
      const shot = paint(state.t);
      if (shot.id !== lastShot.id) lastShot = shot;
      syncUi(shot.id, shot.world);
    } else {
      syncUi(lastShot.id, lastShot.world);
    }
  }
  requestAnimationFrame(frame);
}

/* ---------- seek bar ---------- */
let dragging = false;
let resumeAfter = false;
const barSeek = (ev: PointerEvent) => {
  const r = bar.getBoundingClientRect();
  seek(Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)) * DURATION);
};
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
bar.addEventListener("keydown", (ev) => {
  if (ev.key === "ArrowRight") seek(state.t + 5);
  else if (ev.key === "ArrowLeft") seek(state.t - 5);
  else if (ev.key === "Home") seek(0);
  else if (ev.key === "End") seek(DURATION);
});

/* ---------- controls ---------- */
playBtn.onclick = toggle;
capBtn.onclick = () => {
  if (!state.ready) return;
  state.captions = !state.captions;
  capBtn.classList.toggle("on", state.captions);
  capBtn.classList.toggle("off", !state.captions);
  paint(state.t);
};
const setMute = (m: boolean) => {
  audio.muted = m;
  audio.applyLevels();
  muteBtn.classList.toggle("off", m);
  muteBtn.textContent = m ? "✕" : "♪";
};
muteBtn.onclick = () => setMute(!audio.muted);
const busToggle = (btn: HTMLButtonElement, bus: "vo" | "score" | "sfx") => {
  const on = btn.classList.contains("off");
  btn.classList.toggle("off", !on);
  btn.classList.toggle("on", on);
  audio.setBus(bus, on);
  if (bus === "score") {
    state.audible.score = on;
    if (state.playing) audio.start(state.t, { score: on }); // rebuild without the bed
  }
  if (bus === "sfx") state.audible.sfx = on;
};
voBtn.onclick = () => busToggle(voBtn, "vo");
scoreBtn.onclick = () => busToggle(scoreBtn, "score");
sfxBtn.onclick = () => busToggle(sfxBtn, "sfx");

const applyQuality = (i: number) => {
  state.q = i;
  const w = QUALITY[i][1];
  const h = Math.round((w * 9) / 16);
  engine.setSize(w, h);
  ov.width = w;
  ov.height = h;
  for (const b of qualSegs.children) b.classList.toggle("on", (b as HTMLElement).dataset.q === String(i));
  paint(state.t);
};
const applyFx = () => {
  engine.detail = state.fx.full ? "full" : "lite";
  engine.enabledDof = state.fx.dof;
  paint(state.t);
};
qualSegs.onclick = (ev) => {
  const b = (ev.target as HTMLElement).closest("[data-q]") as HTMLElement | null;
  if (b && state.ready) applyQuality(Number(b.dataset.q));
};
fxSegs.onclick = (ev) => {
  const b = (ev.target as HTMLElement).closest("[data-fx]") as HTMLElement | null;
  if (!b || !state.ready) return;
  const fx = b.dataset.fx as "full" | "lite" | "dof";
  if (fx === "dof") state.fx.dof = !state.fx.dof;
  else state.fx.full = fx === "full";
  b.classList.toggle("on", fx === "dof" ? state.fx.dof : state.fx.full);
  if (fx === "full") (fxSegs.querySelector('[data-fx="lite"]') as HTMLElement).classList.toggle("on", !state.fx.full);
  if (fx === "lite") (fxSegs.querySelector('[data-fx="full"]') as HTMLElement).classList.toggle("on", state.fx.full);
  applyFx();
};

const showPanel = (on: boolean) => {
  panel.hidden = !on;
  infoBtn.classList.toggle("on", on);
  stage.classList.toggle("panel", on);
  if (on) syncStats();
};
infoBtn.onclick = () => showPanel(panel.hidden);
$("panelClose").onclick = () => showPanel(false);

const wire = (el: HTMLInputElement, set: (v: number) => void) =>
  el.addEventListener("input", () => {
    set(Number(el.value) / 100);
    audio.applyLevels();
  });
wire(volM, (v) => (audio.levels.master = v));
wire(volV, (v) => (audio.levels.vo = v));
wire(volS, (v) => (audio.levels.score = v));
wire(volX, (v) => (audio.levels.sfx = v));

/* ---------- details panel ---------- */
let statsTick = 0;
function syncStats() {
  if (performance.now() - statsTick < 250) return;
  statsTick = performance.now();
  const p = engine.profile;
  const res = QUALITY[state.q];
  const rows: [string, string, boolean?][] = [
    ["shot", `${lastShot.id} · ${lastShot.world}`, true],
    ["chapter", chapterName(state.t), true],
    ["frame", `${Math.round(p.total)} ms`, true],
    ["world", `${Math.round(p.world)} ms`],
    ["builds", buildNote()],
    ["depth", state.fx.dof ? `${Math.round(p.depth)} ms` : "off"],
    ["composite", `${Math.round(p.composite)} ms`],
    ["raster", `${res[1]} × ${Math.round((res[1] * 9) / 16)}`],
    ["grade", state.fx.full ? "full" : "lite"],
    ["voice", voiceDiag()],
    ["VO clock", `${audio.status().film.toFixed(2)} s`],
    ["score nodes", audio.running ? String(audio.scoreNodes) : "idle"],
    ["audio clock", audio.ctx ? `${(audio.ctx.currentTime - audio.ctx.baseLatency).toFixed(1)} s` : "—"],
    ["buffer", audio.voBytes ? `${audio.voBytes.toFixed(1)} MB` : "—"],
  ];
  statsEl.innerHTML = rows.map(([k, v, wide]) => `<span class="${wide ? "wide" : ""}">${k}</span><b class="${wide ? "wide" : ""}">${v}</b>`).join("");
}
/** decoded? running? how many narration sources are in the graph? */
function voiceDiag() {
  const st = audio.status();
  if (st.fail) return "failed";
  if (!st.decoded) return `loading ${Math.round(audio.loadProgress * 100)}%`;
  if (!audio.running) return "idle";
  if (st.state !== "running") return `ctx ${st.state}`;
  return `on · ${st.voicesScheduled} src`;
}

/** the slowest world build so far — the one hitch on a cut you may have felt */
function buildNote() {
  const tim = (window as unknown as { animations?: { worlds?: { timings: Record<string, number> } } }).animations?.worlds?.timings ?? {};
  const rows = Object.entries(tim).sort((a, b) => b[1] - a[1]);
  return rows.length ? `${rows[0][0]} ${Math.round(rows[0][1])} ms` : "none yet";
}

const chapterName = (t: number) => {
  let c = CHAPTERS[0];
  for (const ch of CHAPTERS) if (t >= ch.t0) c = ch;
  return `${c.n}. ${c.title}`;
};

/* ---------- keyboard ---------- */
document.addEventListener("keydown", (ev) => {
  if (!state.ready) return;
  const el = ev.target as HTMLElement | null;
  if (el && (el.tagName === "INPUT" || el.tagName === "SELECT")) return;
  if (ev.key === "Escape") return showPanel(false);
  if (el?.tagName === "BUTTON" && ev.code === "Space") return; // the button is doing it
  if (ev.code === "Space") {
    ev.preventDefault();
    toggle();
  } else if (ev.key === "ArrowRight") seek(state.t + (ev.shiftKey ? 5 : 0.5));
  else if (ev.key === "ArrowLeft") seek(state.t - (ev.shiftKey ? 5 : 0.5));
  else if (ev.key === "f") fsBtn.click();
  else if (ev.key === "c") capBtn.click();
  else if (ev.key === "m") muteBtn.click();
  else if (ev.key === "d") {
    state.fx.dof = !state.fx.dof;
    (fxSegs.querySelector('[data-fx="dof"]') as HTMLElement).classList.toggle("on", state.fx.dof);
    applyFx();
  } else if (ev.key === "i") showPanel(panel.hidden);
});
stage.addEventListener("click", (ev) => {
  const el = ev.target as HTMLElement;
  if (!state.ready || el.closest("#hud") || el.closest("#start") || el.closest("#panel")) return;
  toggle();
});
fsBtn.onclick = () => void (document.fullscreenElement ? document.exitFullscreen() : stage.requestFullscreen?.());

document.addEventListener("visibilitychange", () => {
  if (document.hidden && state.playing) pause();
});

/* ---------- boot ---------- */
async function boot() {
  beginBtn.disabled = true;
  const w = QUALITY[state.q][1];
  const h = Math.round((w * 9) / 16);
  engine = new Engine(gl, w, h);
  ov.width = w;
  ov.height = h;

  await new Promise((r) => requestAnimationFrame(() => r(null))); // let the card paint first
  // only the worlds the cold open actually visits are built before frame zero;
  // the rest arrive the moment a cut needs them (and stay resident)
  const worlds = lazyWorlds(engine);
  for (const n of ["modern", "silicon", "network", "ai", "sea"]) if (worlds.has(n)) worlds.get(n);

  const api = {
    duration: DURATION,
    chapters: CHAPTERS,
    shots: SHOTS.map((s) => ({ id: s.id, t0: s.t0, t1: s.t1, world: s.world, type: s.type })),
    seek,
    draw: (t: number) => {
      const s = paint(t);
      return { id: s.id, t0: s.t0, t1: s.t1, world: s.world };
    },
    audio,
    engine,
    worlds,
    /** deterministic transport for tooling: play/pause are async-safe */
    transport: { play, pause, toggle, get state() { return { ...state }; } },
  };
  (window as unknown as { animations: typeof api }).animations = api;

  lastShot = paint(0);
  state.ready = true;
  requestAnimationFrame(frame);
  beginBtn.disabled = false;
  beginBtn.onclick = () => void play();

  Object.defineProperty(window, "__vo", { get: () => audio.voDuration, configurable: true });

  // fetch the narration now, in the background: decoding needs no gesture, only
  // playback does, so a press of Play finds the stem ready instead of waiting
  void audio
    .prefetch()
    .then(() => beginBtn.querySelector(".meta")?.setAttribute("data-ready", "1"))
    .catch(() => undefined);
}

void boot().catch((err) => {
  // without this the page sits on a disabled Play button and says nothing
  console.error("preview: boot failed", err);
  beginBtn.disabled = false;
  beginBtn.classList.add("failed");
  (beginBtn.querySelector(".sub") as HTMLElement | null)!.textContent = "could not start";
  (beginBtn.querySelector(".meta") as HTMLElement | null)!.textContent =
    err instanceof Error ? err.message : "see the console";
  beginBtn.onclick = () => location.reload();
});
