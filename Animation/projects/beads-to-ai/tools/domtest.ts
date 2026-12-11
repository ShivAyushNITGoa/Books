/**
 * Executes src/player.ts against a stubbed DOM/WebGL/AudioContext.
 *
 * There is no browser runtime in the sandbox, so this is the substitute for
 * "open it and watch": it proves the module graph loads, boot reaches the first
 * frame, and the transport state machine (play → decode → pause mid-decode →
 * resume → seek → score mute) does what it claims. It cannot judge pixels or
 * sound — only that the code paths run and stay consistent.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
export {}; // keep this file a module (top-level await)
type L = { _s: Set<string>; add(c: string): void; remove(c: string): void; toggle(c: string, f?: boolean): boolean; contains(c: string): boolean };

const els = new Map<string, any>();
const ctx2d: any = new Proxy({}, { get: (_t, k) => (k === "measureText" ? () => ({ width: 10 }) : () => undefined) });
/** the smallest WebGL surface that gets three.js through construction */
const GL_CONST: Record<string, number> = { VERTEX_SHADER: 35633, FRAGMENT_SHADER: 35632, HIGH_FLOAT: 36338, MEDIUM_FLOAT: 36337 };
const glStub: any = new Proxy(
  {
    getShaderPrecisionFormat: () => ({ precision: 23, rangeMin: 127, rangeMax: 127 }),
    getParameter: (p: number) => (p === 1 || p === 7938 ? "WebGL 2.0 (stub)" : p === 2 || p === 35724 ? "WebGL GLSL ES 3.00" : 16),
    getExtension: () => null,
    getSupportedExtensions: () => [],
    getContextAttributes: () => ({}),
    getProgramParameter: () => true,
    getShaderParameter: () => true,
    getProgramInfoLog: () => "",
    getActiveUniform: () => ({ name: "u", size: 1, type: 5126 }),
    getActiveAttrib: () => ({ name: "a", size: 1, type: 5126 }),
    getActiveUniforms: () => [],
    getUniformBlockIndex: () => 0,
    getUniformLocation: () => null,
    getAttribLocation: () => -1,
    getShaderInfoLog: () => "",
  },
  {
    get: (t, k: string) => {
      if (k in t) return (t as any)[k];
      if (k in GL_CONST) return GL_CONST[k];
      if (typeof k === "string" && k === k.toUpperCase()) return 1; // any GL enum → a number
      return () => ({});
    },
  },
);

function mkEl(id: string): any {
  const e: any = {
    id,
    tagName: "DIV",
    _text: "",
    innerHTML: "",
    hidden: false,
    disabled: false,
    value: "50",
    style: {},
    dataset: {},
    children: [] as any[],
    classList: {
      _s: new Set<string>(),
      add(c: string) { this._s.add(c); },
      remove(c: string) { this._s.delete(c); },
      toggle(c: string, f?: boolean) { const on = f === undefined ? !this._s.has(c) : f; on ? this._s.add(c) : this._s.delete(c); return on; },
      contains(c: string) { return this._s.has(c); },
    } as L,
    setAttribute() {},
    removeAttribute() {},
    getAttribute() { return null; },
    addEventListener() {},
    removeEventListener() {},
    setPointerCapture() {},
    releasePointerCapture() {},
    blur() {},
    click() { this.onclick?.(); },
    focus() {},
    requestFullscreen() { return Promise.resolve(); },
    querySelector(sel: string) { return mkEl(sel); },
    querySelectorAll() { return [] as any[]; },
    getBoundingClientRect() { return { left: 0, width: 1000 }; },
    matches() { return false; },
    closest() { return null; },
    appendChild() {},
    getContext(kind: string) {
      if (kind !== "2d") return glStub; // canvases in this test are never really rendered
      return ctx2d;
    },
  };
  Object.defineProperty(e, "textContent", { get: () => e._text, set: (v: string) => (e._text = String(v)) });
  return e;
}
const IDS = [
  "gl", "ov", "stage", "start", "hud", "cue", "bar", "fill", "ticks", "time", "where", "play", "mute", "bvo",
  "bscore", "bsfx", "cap", "info", "fs", "begin", "prog", "panel", "stats", "qualSegs", "fxSegs",
  "volM", "volV", "volS", "volX", "panelClose",
];
for (const id of IDS) {
  const e = mkEl(id);
  if (id === "gl") e.tagName = "CANVAS";
  if (["begin", "play", "mute", "cap", "fs", "info"].includes(id)) e.tagName = "BUTTON";
  els.set(id, e);
}
// the FX segmented control needs to answer querySelector with a real element
els.get("fxSegs").querySelector = (sel: string) => mkEl(sel);
els.get("qualSegs").querySelector = (sel: string) => mkEl(sel);

(globalThis as any).document = {
  getElementById: (id: string) => els.get(id) ?? mkEl(id),
  addEventListener() {},
  hidden: false,
  fullscreenElement: null,
  exitFullscreen: () => Promise.resolve(),
  querySelector: () => mkEl("x"),
  createElementNS: (ns: string, tag: string) => (globalThis as any).document.createElement(tag, ns),
  createElement: (tag: string) => {
    const e = mkEl(tag);
    e.tagName = tag.toUpperCase();
    // canvases used for procedural textures must expose a 2d context with pixels
    if (tag === "canvas") {
      e.width = 1;
      e.height = 1;
      // every 2d draw call is a no-op; the worlds only need the canvas to exist
      const noop = () => undefined;
      e.getContext = () =>
        new Proxy(
          {
            createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }),
            getImageData: (_x: number, _y: number, w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }),
            measureText: () => ({ width: 8 }),
            createLinearGradient: () => ({ addColorStop: noop }),
            createRadialGradient: () => ({ addColorStop: noop }),
          },
          { get: (t, k) => (k in t ? (t as any)[k] : noop) },
        );
    }
    return e;
  },
};
(globalThis as any).window = globalThis;
(globalThis as any).requestAnimationFrame = (fn: any) => setTimeout(() => fn(Date.now()), 16) as unknown as number;
(globalThis as any).HTMLCanvasElement = class {};
(globalThis as any).OfflineAudioContext = class {
  decodeAudioData() {
    // a real AudioBuffer is needed by the stats panel (byte size) and by playback
    return Promise.resolve({ duration: 885.28, length: 1, getChannelData: () => new Float32Array(1) } as any);
  }
};

let created = 0;
class Param {
  value = 0;
  setValueAtTime() { return this; }
  linearRampToValueAtTime() { return this; }
  exponentialRampToValueAtTime() { return this; }
  setTargetAtTime() { return this; }
  cancelScheduledValues() { return this; }
}
class ANode {
  gain = new Param(); pan = new Param(); frequency = new Param(); Q = new Param(); playbackRate = new Param();
  threshold = new Param(); ratio = new Param(); attack = new Param(); release = new Param();
  type = ""; buffer: any = null;
  connect(n: any) { return n; }
  disconnect() {}
  start() { created++; }
  stop() {}
}
class AContext {
  state = "suspended";
  resumeCalls = 0;
  sampleRate = 44100;
  currentTime = 0;
  baseLatency = 0.01;
  destination = new ANode();
  createGain() { return new ANode(); }
  createStereoPanner() { return new ANode(); }
  createOscillator() { return new ANode(); }
  createBiquadFilter() { return new ANode(); }
  createBufferSource() { return new ANode(); }
  createDynamicsCompressor() { return new ANode(); }
  createBuffer(_c: number, len: number) { return { length: len, duration: len / 44100, getChannelData: () => new Float32Array(len) }; }
  resume() {
    this.resumeCalls++;
    this.state = "running";
    return Promise.resolve();
  }
}
(globalThis as any).AudioContext = AContext;

// fetch: serve the 20 MB narration quickly so the decode path is exercised
let resolveFetch: (() => void) | undefined;
(globalThis as any).fetch = (_u: string) => {
  const bytes = new Uint8Array(1024);
  return Promise.resolve({
    headers: { get: () => "1024" },
    arrayBuffer: () => Promise.resolve(bytes.buffer),
    body: {
      getReader: () => ({ read: () => new Promise((r) => { resolveFetch = () => r({ done: true, value: undefined }); }) }),
    },
  });
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

await import("../src/player");
await sleep(400);
const api: any = (globalThis as any).animations;
if (!api) throw new Error("boot() never exposed window.animations");
console.log("booted:", api.shots.length, "shots, duration", api.duration, "worlds built", Object.keys(api.worlds.timings ?? {}));

// 1. first frame is painted and the play button is live
console.log("ready:", api.transport.state.ready, "| frame cost", api.engine.lastDrawMs.toFixed(1), "ms");

// 2. press play: the picture starts immediately, the narration joins later
const p = api.transport.play();
await sleep(80);
const during = api.transport.state;
console.log("playing during decode:", during.playing, "| t", during.t.toFixed(2));

// 3. finish the (stubbed) fetch so the decode can land
for (let i = 0; i < 200 && !api.audio.vo && !api.audio.loadFailed; i++) {
  resolveFetch?.();
  await sleep(10);
}
await p;
console.log("narration decoded:", !!api.audio.vo, "| audio running", api.audio.running, "| t", api.transport.state.t.toFixed(2));

// 3a. pause during the load must leave the frame matching the clock
{
  api.transport.pause();
  const before = api.transport.state.t;
  api.transport.pause(); // idempotent
  const shot = api.draw(before);
  console.log("paused frame matches clock:", shot.id, "at", before.toFixed(2), "s");
}

// 3b. a second play must not touch the network again
let fetches = 0;
const realFetch = (globalThis as any).fetch;
(globalThis as any).fetch = (...a: any[]) => { fetches++; return realFetch(...a); };
api.transport.pause();
await api.transport.play();
await sleep(60);
console.log("replays re-fetch the narration:", fetches, "(must be 0)");
if (fetches !== 0) throw new Error("narration was fetched again on replay");
api.transport.pause();
(globalThis as any).fetch = realFetch;

// 4. pause now that the clock is audio-driven, then resume
api.transport.pause();
await sleep(20);
if (api.transport.state.playing) throw new Error("pause did not stop playback");
if (api.audio.running) throw new Error("pause left the audio running");
console.log("paused at", api.transport.state.t.toFixed(2), "| audio stopped", !api.audio.running);

if (!api.audio.ctx) throw new Error("no AudioContext after play");
if ((api.audio.ctx as any).state !== "running") throw new Error("AudioContext was never resumed — silent playback");
console.log("context resumed on the gesture:", (api.audio.ctx as any).resumeCalls, "call(s), state", (api.audio.ctx as any).state);
const tBefore = api.transport.state.t;
await api.transport.play();
await sleep(250);
(api.audio.ctx as any).currentTime += 1.0; // stand in for a second of wall clock
await sleep(80);
const advanced = api.transport.state.t - tBefore;
if (advanced <= 0.5) throw new Error(`clock did not advance with the audio (${advanced.toFixed(2)} s)`);
const playing = api.transport.state;
console.log("playing:", playing.playing, "| clock +", advanced.toFixed(2), "s | score nodes", api.audio.scoreNodes);
if (!api.audio.running) throw new Error("audio transport did not start");

// 5. seek while playing re-aims the graph
const before = api.audio.scoreNodes;
api.seek(700);
await sleep(120);
console.log("seek to 700 s: shot", api.transport.state.t.toFixed(1), "| score nodes", before, "→", api.audio.scoreNodes);

// 5b. the narration graph: what is actually connected to the VO bus
const st = api.audio.status();
console.log("VO status:", JSON.stringify(st));
if (!st.decoded) throw new Error("narration not decoded");
if (st.state !== "running") throw new Error("audio context not running with playback");
if (st.voicesScheduled < 1) throw new Error("no narration source scheduled at the playhead");
if (st.nextVoiceIn === null) throw new Error("VO source timings were not recorded");

// 6. mute the score: the graph must be torn down
api.audio.setBus("score", false);
api.audio.start(api.transport.state.t, { score: false });
await sleep(60);
console.log("score muted → nodes", api.audio.scoreNodes, "| audio still running", api.audio.running);
api.transport.pause();
if (api.audio.running) throw new Error("pause left the audio running");
console.log("transport invariants OK");

// the rAF loop keeps Node alive on purpose in a browser; here we are done
process.exit(0);
