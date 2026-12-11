import * as THREE from "three";
import { Engine } from "./film/engine";
import { SHOTS, shotAt, Shot } from "./film/director";
import { drawOverlay } from "./film/overlay";
import { drawOverlay2 } from "./film/overlay2";
import { CHAPTERS } from "./film/timeline";
import { FILM } from "./film/util";
import { CHUNKS, renderChunk } from "./film/score";
import voUrl from "./assets/vo-full.mp3?url";

/**
 * Simple preview player — every layer of the film, switchable, still light.
 *
 * Layers: 3D visuals (resolution) · GFX overlays (captions / titles) ·
 * VFX post (bloom, DOF, grain, vignette, chroma) · audio stems
 * (VO / Music / SFX / Master). No React, no production UI.
 *
 * The film clock is the VO <audio> element (original speed, playbackRate = 1),
 * so picture can never drift from the words. Music/SFX are the film's own
 * procedural stems, rendered per 60 s chunk ONLY for stems that are switched
 * on, and only around the playhead. See PREVIEW.md.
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
const shotinfoEl = $("shotinfo");
const chapterEl = $<HTMLSelectElement>("chapter");
const statusEl = $("status");

const NOAUDIO = location.search.includes("noaudio");
const QUALITY: Record<string, [number, number]> = { "540p": [960, 540], "720p": [1280, 720], "1080p": [1920, 1080] };
const DUR = FILM.duration;
const fmt = (t: number) => `${Math.floor(t / 60)}:${Math.floor(t % 60).toString().padStart(2, "0")}`;

for (const c of CHAPTERS) {
  const o = document.createElement("option");
  o.value = String((c.gap ? c.gapStart : c.t0) + 0.05);
  o.textContent = `${c.id} · ${c.title}`;
  chapterEl.appendChild(o);
}

/* ---------------- visuals + GFX overlays ---------------- */
const engine = new Engine(gl, 960, 540);
const tmpV = new THREE.Vector3();
let captions = true;
let gfx = true;
let lastShot: Shot | undefined;
let lastPruneBucket = -1;

function paint(t: number) {
  const shot = engine.draw(t);
  lastShot = shot;
  const c = ov.getContext("2d")!;
  drawOverlay(c, t, ov.width, ov.height, {
    captions,
    gfx,
    project: (x, y, z) => {
      tmpV.set(x, y, z).project(engine.camera);
      if (tmpV.z > 1) return null;
      return [(tmpV.x * 0.5 + 0.5) * ov.width, (1 - (tmpV.y * 0.5 + 0.5)) * ov.height];
    },
  });
  if (gfx) drawOverlay2(c, t, ov.width, ov.height, shot, true);
  // keep memory bounded and hide world-build stalls, same strategy as the full player
  const nx = shotAt(Math.min(t + 12, DUR - 0.1)).world;
  if (!engine.isBuilt(nx)) setTimeout(() => engine.warm(nx), 0);
  const bucket = Math.floor(t / 3);
  if (bucket !== lastPruneBucket) { lastPruneBucket = bucket; engine.prune(t); }
  return shot;
}

/* ---------------- clock: the VO element (fallback: rAF, silent) ---------------- */
if (!NOAUDIO) vo.src = voUrl;
vo.defaultPlaybackRate = 1;
vo.playbackRate = 1; // never time-stretch the narration
vo.addEventListener("ratechange", () => { if (vo.playbackRate !== 1) vo.playbackRate = 1; });
let audioClock = false; // true once the VO element is actually playing
let fbT = 0; // fallback clock position (used only while the VO is blocked/absent)
let fbLast = 0;
let playing = false;
const now = () => (audioClock && !vo.paused ? vo.currentTime : fbT);

/* ---------------- audio stems: VO (element) + Music/SFX (lazy synth deck) ---------------- */
type StemName = "music" | "sfx";
interface Stem {
  name: StemName;
  on: boolean;
  vol: number;
  gain: GainNode | null;
  pending: Map<number, Promise<void>>;
  bufs: Map<number, AudioBuffer>;
  scheduled: Set<number>;
  srcs: Set<AudioBufferSourceNode>;
  setState: (s: string) => void;
}
const mkStem = (name: StemName, onEl: HTMLInputElement, volEl: HTMLInputElement, stateEl: HTMLElement): Stem => ({
  name,
  on: onEl.checked,
  vol: parseFloat(volEl.value),
  gain: null,
  pending: new Map(),
  bufs: new Map(),
  scheduled: new Set(),
  srcs: new Set(),
  setState: (s) => { stateEl.textContent = `${onEl.checked ? "on" : "off"} · ${s}`; },
});

class StemDeck {
  ctx: AudioContext | null = null;
  master: GainNode | null = null;
  masterVol = 1;
  muted = false;
  stems: Record<StemName, Stem>;
  private timer: ReturnType<typeof setInterval> | null = null;
  private rendering = 0;

  constructor(stems: Record<StemName, Stem>) { this.stems = stems; }

  /** create/resume the context on a user gesture; false when unavailable (or ?noaudio) */
  ensure(): boolean {
    if (NOAUDIO) return false;
    if (!this.ctx) {
      const AC: typeof AudioContext | undefined = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.connect(this.ctx.destination);
      for (const st of Object.values(this.stems)) {
        st.gain = this.ctx.createGain();
        st.gain.gain.value = st.vol;
        st.gain.connect(this.master);
      }
      this.applyMaster();
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
    return true;
  }

  applyMaster() {
    if (this.ctx && this.master) this.master.gain.setTargetAtTime(this.muted ? 0 : this.masterVol, this.ctx.currentTime, 0.02);
  }

  private stopSrcs(st: Stem) {
    for (const s of st.srcs) { try { s.onended = null; s.stop(); } catch { /* already stopped */ } }
    st.srcs.clear();
    st.scheduled.clear();
  }
  stopAll() { for (const st of Object.values(this.stems)) this.stopSrcs(st); }

  /** (re)start scheduling from the current film-clock position */
  kick() {
    if (!this.ctx) return;
    this.stopAll();
    this.tick();
    if (this.timer) clearInterval(this.timer);
    this.timer = setInterval(() => this.tick(), 400);
  }

  /** pause: freeze the context clock so scheduled stems hold their place */
  hold() {
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    if (this.ctx?.state === "running") void this.ctx.suspend();
  }

  setOn(st: Stem, on: boolean) {
    st.on = on;
    if (!on) { this.stopSrcs(st); st.setState("muted"); }
    else {
      st.setState("idle");
      if (playing) { if (this.ensure()) this.tick(); }
      else this.prewarm();
    }
  }

  setVol(st: Stem, v: number) {
    st.vol = v;
    if (this.ctx && st.gain) st.gain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.02);
  }

  private tick() {
    if (!this.ctx || !playing) return;
    const tNow = now();
    for (const st of Object.values(this.stems)) {
      for (const i of [...st.bufs.keys()]) if (CHUNKS[i].t1 < tNow - 2) { st.bufs.delete(i); st.pending.delete(i); st.scheduled.delete(i); }
      if (!st.on) continue;
      CHUNKS.forEach((c, i) => {
        if (c.t1 <= tNow - 0.1 || c.t0 > tNow + 80) return;
        if (st.bufs.has(i)) this.schedule(st, i, tNow);
      });
    }
    this.pump(tNow + 80);
  }

  /**
   * Serialised stem renderer: one offline render at a time across all stems,
   * earliest chunk first. peak CPU/RAM stays low (two concurrent 60-90 s
   * stereo renders plus WebGL can saturate small machines). Used by the
   * playback tick (80 s lookahead) and by prewarm() (current chunk only),
   * so it also runs before the AudioContext exists.
   */
  private pump(upto: number) {
    if (this.rendering > 0) return;
    const tNow = now();
    const cand: { st: Stem; i: number; t0: number }[] = [];
    for (const st of Object.values(this.stems)) {
      if (!st.on) continue;
      CHUNKS.forEach((c, i) => {
        if (c.t1 <= tNow - 0.1 || c.t0 > upto) return;
        if (!st.bufs.has(i) && !st.pending.has(i)) cand.push({ st, i, t0: c.t0 });
      });
    }
    if (cand.length === 0) return;
    cand.sort((a, b) => a.t0 - b.t0);
    const { st, i } = cand[0];
    this.rendering++;
    st.setState("synthesising…");
    const pr: Promise<void> = renderChunk(i, st.name).then((b) => {
      st.bufs.set(i, b);
      if (playing && st.on) this.schedule(st, i, now());
      else if (st.on) st.setState("ready");
    });
    void pr.catch((err) => { st.setState(`synth failed: ${String(err instanceof Error ? err.message : err).slice(0, 48)}`); });
    void pr.finally(() => {
      st.pending.delete(i);
      this.rendering--;
      if (playing) this.tick();
      else this.pump(now() + 1);
    });
    st.pending.set(i, pr);
  }

  /** pre-render the chunk under the playhead so Play starts with the full mix, like the original player */
  prewarm() {
    if (NOAUDIO) return;
    this.pump(now() + 1);
  }

  private schedule(st: Stem, i: number, tNow: number) {
    if (!this.ctx || !st.gain || st.scheduled.has(i)) return;
    const buf = st.bufs.get(i);
    if (!buf) return;
    const c = CHUNKS[i];
    if (c.t1 <= tNow - 0.1) return;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.connect(st.gain);
    const when = this.ctx.currentTime + (c.t0 - tNow);
    if (when >= this.ctx.currentTime + 0.01) src.start(when);
    else src.start(this.ctx.currentTime, Math.min(buf.duration - 0.05, Math.max(0, tNow - c.t0)));
    st.scheduled.add(i);
    st.srcs.add(src);
    src.onended = () => { st.srcs.delete(src); };
    st.setState("playing");
  }
}

const music = mkStem("music", $<HTMLInputElement>("muOn"), $<HTMLInputElement>("muVol"), $("muState"));
const sfx = mkStem("sfx", $<HTMLInputElement>("sfxOn"), $<HTMLInputElement>("sfxVol"), $("sfxState"));
const deck = new StemDeck({ music, sfx });

/* VO + master levels (VO stays a plain media element — the bulletproof clock) */
const voOnEl = $<HTMLInputElement>("voOn");
const voVolEl = $<HTMLInputElement>("voVol");
const masterVolEl = $<HTMLInputElement>("masterVol");
const muteBtn = $<HTMLButtonElement>("mute");
function applyLevels() {
  vo.muted = deck.muted || !voOnEl.checked;
  vo.volume = Math.max(0, Math.min(1, parseFloat(voVolEl.value) * parseFloat(masterVolEl.value)));
  deck.masterVol = parseFloat(masterVolEl.value);
  deck.applyMaster();
  muteBtn.textContent = deck.muted ? "🔇" : "🔊";
}
voOnEl.addEventListener("change", applyLevels);
voVolEl.addEventListener("input", applyLevels);
masterVolEl.addEventListener("input", applyLevels);
muteBtn.addEventListener("click", () => { deck.muted = !deck.muted; applyLevels(); });
$<HTMLInputElement>("muOn").addEventListener("change", (e) => deck.setOn(music, (e.target as HTMLInputElement).checked));
$<HTMLInputElement>("sfxOn").addEventListener("change", (e) => deck.setOn(sfx, (e.target as HTMLInputElement).checked));
$<HTMLInputElement>("muVol").addEventListener("input", (e) => deck.setVol(music, parseFloat((e.target as HTMLInputElement).value)));
$<HTMLInputElement>("sfxVol").addEventListener("input", (e) => deck.setVol(sfx, parseFloat((e.target as HTMLInputElement).value)));

/* ---------------- transport ---------------- */
function setPlayingUI() {
  playBtn.textContent = playing ? "⏸ Pause" : "▶ Play";
  bigplay.style.display = playing ? "none" : "grid";
  bigLabel.textContent = fbT > 0.1 || vo.currentTime > 0.1 ? "Resume preview" : "Play preview";
}

async function play() {
  if (now() >= DUR - 0.05) seek(0);
  playing = true;
  fbLast = performance.now();
  setPlayingUI();
  if ((music.on || sfx.on) && deck.ensure()) deck.kick();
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
  deck.hold();
  setPlayingUI();
}

function seek(t: number) {
  const v = Math.max(0, Math.min(DUR - 0.01, t));
  fbT = v;
  if (!NOAUDIO && vo.readyState >= 1) vo.currentTime = v;
  else if (!NOAUDIO) vo.addEventListener("loadedmetadata", () => { vo.currentTime = v; }, { once: true });
  paint(v);
  syncUI(v);
  if (playing && deck.ctx) deck.kick();
  else deck.prewarm();
}

vo.addEventListener("playing", () => { audioClock = true; statusEl.textContent = "Playing · VO at 1.0× (original speed)"; });
vo.addEventListener("pause", () => { if (playing && vo.currentTime < DUR - 0.05) { playing = false; fbT = vo.currentTime; deck.hold(); setPlayingUI(); } });
vo.addEventListener("ended", () => pause());

/* ---------------- frame loop: draws only while playing ---------------- */
let lastUi = 0;
let shownShot = "";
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
  if (lastShot && lastShot.id !== shownShot) {
    shownShot = lastShot.id;
    shotinfoEl.textContent = `${lastShot.id} · ${lastShot.world} · ${lastShot.type}`;
  }
}

/* ---------------- layer controls ---------------- */
playBtn.addEventListener("click", () => (playing ? pause() : void play()));
bigplay.addEventListener("click", () => void play());
$("restart").addEventListener("click", () => seek(0));
stage.addEventListener("click", (e) => { if (e.target === gl || e.target === ov) void (playing ? pause() : play()); });
seekEl.addEventListener("input", () => seek(parseFloat(seekEl.value)));
chapterEl.addEventListener("change", () => seek(parseFloat(chapterEl.value)));
$<HTMLInputElement>("captions").addEventListener("change", (e) => { captions = (e.target as HTMLInputElement).checked; paint(now()); });
$<HTMLInputElement>("gfx").addEventListener("change", (e) => { gfx = (e.target as HTMLInputElement).checked; paint(now()); });
const qualityEl = $<HTMLSelectElement>("quality");
/** render size for "Auto": match the on-screen canvas size (x devicePixelRatio),
 *  capped at 1080p so it stays light — fixed sizes below that upscale and blur */
function displaySize(): [number, number] {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w = Math.round(gl.clientWidth * dpr);
  if (w > 1920) w = 1920;
  if (w < 640) w = 640;
  w -= w % 2;
  return [w, Math.round((w * 9) / 16 / 2) * 2];
}
function applyQuality() {
  const [w, h] = qualityEl.value === "auto" ? displaySize() : QUALITY[qualityEl.value];
  if (w === engine.w && h === engine.h) return;
  engine.setSize(w, h);
  ov.width = w; ov.height = h;
  paint(now());
}
qualityEl.addEventListener("change", applyQuality);
let rzTimer: ReturnType<typeof setTimeout> | null = null;
new ResizeObserver(() => {
  if (qualityEl.value !== "auto") return;
  if (rzTimer) clearTimeout(rzTimer);
  rzTimer = setTimeout(applyQuality, 120);
}).observe(stage);
type FxKey = keyof typeof engine.fx;
const fxBoxes: [string, FxKey][] = [["vBloom", "bloom"], ["vDof", "dof"], ["vGrain", "grain"], ["vVig", "vig"], ["vChroma", "chroma"]];
const setFx = (key: FxKey, v: boolean) => {
  engine.fx[key] = v;
  const pair = fxBoxes.find(([, k]) => k === key);
  if (pair) $<HTMLInputElement>(pair[0]).checked = v;
};
for (const [id, key] of fxBoxes) $<HTMLInputElement>(id).addEventListener("change", (e) => { engine.fx[key] = (e.target as HTMLInputElement).checked; paint(now()); });
$("fxCinema").addEventListener("click", () => { (Object.keys(engine.fx) as FxKey[]).forEach((k) => setFx(k, true)); paint(now()); });
$("fxLight").addEventListener("click", () => { setFx("bloom", false); setFx("dof", false); setFx("grain", false); paint(now()); });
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
  shots: SHOTS,
  engine,
  audio: () => ({
    active: audioClock,
    playing,
    t: now(),
    hasVO: !NOAUDIO,
    voSeconds: Number.isFinite(vo.duration) ? vo.duration : 0,
    readyState: vo.readyState,
    ctx: deck.ctx?.state ?? "none",
    stems: {
      music: { on: music.on, vol: music.vol, cached: music.bufs.size, scheduled: [...music.scheduled] },
      sfx: { on: sfx.on, vol: sfx.vol, cached: sfx.bufs.size, scheduled: [...sfx.scheduled] },
    },
  }),
  render: () => { throw new Error("2K render is locked until the director approves it."); },
};

/* ---------------- boot: first frame immediately, VO streams in ---------------- */
paint(0);
applyQuality(); // size the framebuffers to the actual display size (Auto)
syncUI(0);
setPlayingUI();
applyLevels();
if (NOAUDIO) { music.setState("QA mode"); sfx.setState("QA mode"); }
statusEl.textContent = NOAUDIO ? "Silent QA mode (?noaudio)" : "Loading voice-over…";
// background pre-roll: synthesise the opening music/SFX stems (like the
// original player does before Play) so playback starts with the full mix
if (!NOAUDIO) setTimeout(() => deck.prewarm(), 700);
requestAnimationFrame(loop);
if (!NOAUDIO) {
  vo.addEventListener("loadedmetadata", () => { statusEl.textContent = `Voice-over ready · ${fmt(vo.duration)} · click Play`; }, { once: true });
  vo.addEventListener("error", () => { statusEl.textContent = "Voice-over failed to load — picture still plays (silent fallback)."; }, { once: true });
}
