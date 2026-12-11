import * as THREE from "three";
import { Engine } from "./film/engine";
import { shotAt } from "./film/director";
import { drawOverlay } from "./film/overlay";
import { drawOverlay2 } from "./film/overlay2";
import { CHAPTERS } from "./film/timeline";
import { FILM } from "./film/util";
import voUrl from "./assets/vo-full.mp3?url";

/**
 * Simple preview player — visuals + voice-over only.
 *
 * No React, no AudioContext, no score/SFX synthesis, no production UI.
 * The film clock is the <audio> element itself (VO at original speed,
 * playbackRate = 1), so picture can never drift from the words.
 * See PREVIEW.md for the full analysis.
 */

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const gl = $<HTMLCanvasElement>("gl");
const ov = $<HTMLCanvasElement>("ov");
const vo = $<HTMLAudioElement>("vo");
const stage = $("stage");
const bigplay = $<HTMLButtonElement>("bigplay");
const bigLabel = $("biglabel");
const playBtn = $<HTMLButtonElement>("play");
const seekEl = $<HTMLInputElement>("seek");
const timeEl = $("time");
const chapterEl = $<HTMLSelectElement>("chapter");
const captionsEl = $<HTMLInputElement>("captions");
const qualityEl = $<HTMLSelectElement>("quality");
const fxEl = $<HTMLSelectElement>("fx");
const volEl = $<HTMLInputElement>("vol");
const muteBtn = $<HTMLButtonElement>("mute");
const statusEl = $("status");

const NOAUDIO = location.search.includes("noaudio");
const QUALITY: Record<string, [number, number]> = { "540p": [960, 540], "720p": [1280, 720], "1080p": [1920, 1080] };
const DUR = FILM.duration;
const fmt = (t: number) => `${Math.floor(t / 60)}:${(Math.floor(t % 60)).toString().padStart(2, "0")}`;

for (const c of CHAPTERS) {
  const o = document.createElement("option");
  o.value = String((c.gap ? c.gapStart : c.t0) + 0.05);
  o.textContent = `${c.id} · ${c.title}`;
  chapterEl.appendChild(o);
}

const engine = new Engine(gl, 960, 540);
const tmpV = new THREE.Vector3();
let captions = true;
let lastPruneBucket = -1;

function paint(t: number) {
  const shot = engine.draw(t);
  const c = ov.getContext("2d")!;
  drawOverlay(c, t, ov.width, ov.height, {
    captions,
    project: (x, y, z) => {
      tmpV.set(x, y, z).project(engine.camera);
      if (tmpV.z > 1) return null;
      return [(tmpV.x * 0.5 + 0.5) * ov.width, (1 - (tmpV.y * 0.5 + 0.5)) * ov.height];
    },
  });
  drawOverlay2(c, t, ov.width, ov.height, shot, true);
  // keep memory bounded and hide world-build stalls, same strategy as the full player
  const nx = shotAt(Math.min(t + 12, DUR - 0.1)).world;
  if (!engine.isBuilt(nx)) setTimeout(() => engine.warm(nx), 0);
  const bucket = Math.floor(t / 3);
  if (bucket !== lastPruneBucket) { lastPruneBucket = bucket; engine.prune(t); }
  return shot;
}

/* ---------------- clock: the VO element (fallback: rAF, silent) ---------------- */
if (!NOAUDIO) vo.src = voUrl;
vo.playbackRate = 1; // never time-stretch the narration
let audioClock = false; // true once the VO element is actually playing
let fbT = 0; // fallback clock position (used only while the VO is blocked/absent)
let fbLast = 0;
let playing = false;

const now = () => (audioClock && !vo.paused ? vo.currentTime : fbT);

function setPlayingUI() {
  playBtn.textContent = playing ? "⏸ Pause" : "▶ Play";
  bigplay.style.display = playing ? "none" : "grid";
  bigLabel.textContent = fbT > 0.1 || vo.currentTime > 0.1 ? "Resume preview" : "Play preview — visuals + voice-over";
}

async function play() {
  if (now() >= DUR - 0.05) seek(0);
  playing = true;
  fbLast = performance.now();
  setPlayingUI();
  if (!NOAUDIO) {
    try {
      await vo.play();
    } catch {
      statusEl.textContent = "Voice-over blocked by the browser — picture is playing silently, click Play again.";
    }
  }
}

function pause() {
  playing = false;
  fbT = now();
  vo.pause();
  setPlayingUI();
}

function seek(t: number) {
  const v = Math.max(0, Math.min(DUR - 0.01, t));
  fbT = v;
  if (!NOAUDIO && vo.readyState >= 1) vo.currentTime = v;
  else if (!NOAUDIO) vo.addEventListener("loadedmetadata", () => { vo.currentTime = v; }, { once: true });
  paint(v);
  syncUI(v);
}

vo.addEventListener("playing", () => { audioClock = true; statusEl.textContent = "Playing · VO at 1.0× (original speed)"; });
vo.addEventListener("pause", () => { if (playing && vo.currentTime < DUR - 0.05) { playing = false; fbT = vo.currentTime; setPlayingUI(); } });
vo.addEventListener("ended", () => pause());

/* ---------------- frame loop: draws only while playing ---------------- */
let lastUi = 0;
function loop() {
  requestAnimationFrame(loop);
  if (!playing) return;
  let t: number;
  if (audioClock && !vo.paused) {
    t = vo.currentTime;
    fbT = t;
  } else {
    const n = performance.now();
    t = fbT + (n - fbLast) / 1000;
    fbLast = n;
    fbT = t;
  }
  if (t >= DUR - 0.02) { seek(DUR - 0.02); pause(); return; }
  paint(t);
  const n = performance.now();
  if (n - lastUi > 120) { lastUi = n; syncUI(t); }
}
function syncUI(t: number) {
  timeEl.textContent = `${fmt(t)} / ${fmt(DUR)}`;
  if (document.activeElement !== seekEl) seekEl.value = String(t);
}

/* ---------------- controls ---------------- */
playBtn.addEventListener("click", () => (playing ? pause() : void play()));
bigplay.addEventListener("click", () => void play());
$("restart").addEventListener("click", () => seek(0));
stage.addEventListener("click", (e) => { if (e.target === gl || e.target === ov) void (playing ? pause() : play()); });
seekEl.addEventListener("input", () => seek(parseFloat(seekEl.value)));
chapterEl.addEventListener("change", () => seek(parseFloat(chapterEl.value)));
captionsEl.addEventListener("change", () => { captions = captionsEl.checked; paint(now()); });
qualityEl.addEventListener("change", () => {
  const [w, h] = QUALITY[qualityEl.value];
  engine.setSize(w, h);
  ov.width = w; ov.height = h;
  paint(now());
});
fxEl.addEventListener("change", () => { engine.fxLight = fxEl.value === "light"; paint(now()); });
volEl.addEventListener("input", () => { vo.volume = parseFloat(volEl.value); vo.muted = false; muteBtn.textContent = "🔊"; });
muteBtn.addEventListener("click", () => { vo.muted = !vo.muted; muteBtn.textContent = vo.muted ? "🔇" : "🔊"; });
$("fs").addEventListener("click", () => { const w = $("wrap"); if (document.fullscreenElement) void document.exitFullscreen(); else void w.requestFullscreen?.(); });

window.addEventListener("keydown", (e) => {
  const tag = (e.target as HTMLElement)?.tagName;
  if (e.code === "Space") { e.preventDefault(); void (playing ? pause() : play()); }
  if (tag === "INPUT" || tag === "SELECT") return;
  if (e.code === "ArrowRight") seek(now() + (e.shiftKey ? 5 : 1 / 30));
  if (e.code === "ArrowLeft") seek(now() - (e.shiftKey ? 5 : 1 / 30));
  if (e.code === "KeyM") muteBtn.click();
  if (e.code === "KeyF") $("fs").click();
});

/* QA / automation hook — same shape as the full player */
(window as unknown as { animations: unknown }).animations = {
  config: { width: FILM.width, height: FILM.height, fps: FILM.fps, duration: FILM.duration, frames: FILM.duration * FILM.fps, renderArmed: FILM.renderArmed, simple: true },
  draw: (t: number) => { paint(t); return t; },
  engine,
  audio: () => ({ active: audioClock, playing, t: now(), hasVO: !NOAUDIO, voSeconds: Number.isFinite(vo.duration) ? vo.duration : 0, readyState: vo.readyState }),
  render: () => { throw new Error("2K render is locked until the director approves it."); },
};

/* ---------------- boot: first frame immediately, VO streams in ---------------- */
paint(0);
syncUI(0);
setPlayingUI();
statusEl.textContent = NOAUDIO ? "Silent QA mode (?noaudio)" : "Loading voice-over…";
requestAnimationFrame(loop);
if (!NOAUDIO) {
  vo.addEventListener("loadedmetadata", () => { statusEl.textContent = `Voice-over ready · ${fmt(vo.duration)} · click Play`; }, { once: true });
  vo.addEventListener("error", () => { statusEl.textContent = "Voice-over failed to load — picture still plays (silent fallback)."; }, { once: true });
}
