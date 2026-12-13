// From Beads to AI to Cyrus the Great — shot engine (adapted). Every shot comes from storyboard.json
// (world + camera token); rigs are parametric around each world's hero anchor.
// Burned captions follow the winglets design; chapter titles ride the overlay.
import { THREE, V3, run, clamp, lerp, smooth, ease, W, H, FPS, canvas } from 'engine/core.js';
import { makeStage } from 'engine/stage.js';
import WORDS from './audio/vo.words.json' with { type: 'json' };
import SB from './storyboard.json' with { type: 'json' };
import CH from './chapters.json' with { type: 'json' };
import { WORLD_META, withLook } from './sets.js';

const F = (fr) => fr / FPS;
// indoor ceiling clamps so cranes never punch through the roof
const CEIL = { T: 3.6, P: 9, M: 5.4, L: 5.0, B: 7.0, E: 4.6, G: 9, S: 9, X: 4.6, A: 6.4, C: 11, D: 9, O: 9, J: 8, I: 10, Y: 7, W: 7, V: 9 };

// ------------------------------------------------------- stages on demand
const need = new Set(SB.map((s) => s.storyObjects[0]));
const stages = {}, sets = {};
for (const k of [...need].sort()) {
  const meta = WORLD_META[k];
  const st = makeStage({ mood: withLook(meta.mood, meta.where), fov: meta.fov });
  sets[k] = meta.build(st.scene);
  stages[k] = st;
  meta.bounds = { halfW: meta.halfW, zMin: meta.zMin };
}

// ------------------------------------------------------------ camera rigs
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const dirV = (a, r) => [Math.sin(a) * r, 0, Math.cos(a) * r];

// rig(token, u, seed, hero, ceil) -> { pos:[x,y,z], look:[x,y,z] }
function rig(tok, u, seed, h, ceil, t, dur, bounds) {
  const r1 = hash(seed), r2 = hash(seed + 17.3), r3 = hash(seed + 41.9);
  const d = (6.2 + (r1 - 0.5) * 2.0) * (bounds.halfW < 4.2 ? 0.62 : 1);  // tight rooms pull in
  const hy = h.y;
  const yCap = (y) => Math.min(y, ceil);
  // absolute-time sway: a constant handheld floor so no stretch of a shot ever holds still
  const bAmp = tok === 'macro-push' ? 0.55 : 1;
  // x/z form a circle: horizontal sway speed is constant, so no 1 s window can dip
  const bob = [Math.cos(t * 3.0 + r2 * 6.28) * 0.11 * bAmp, Math.sin(t * 3.8 + r3 * 6.28) * 0.16 * bAmp,
               Math.sin(t * 3.0 + r2 * 6.28) * 0.11 * bAmp];
  let pos, look = [h.x, hy + 0.35, h.z];
  switch (tok) {
    case 'dolly-in': {
      const arcRoom = bounds.halfW >= 9 ? 0.34 : bounds.halfW >= 4.5 ? 0.14 : 0;
      const a = (r1 - 0.5) * 0.9 + (u - 0.5) * arcRoom;
      const dd = lerp(d + 3.0, Math.max(d - 3.4, 2.2), u);  // linear, never closer than 2.2 m
      const v = dirV(a, dd);
      pos = [h.x + v[0], yCap(hy + 1.9 - u * 0.7), h.z + v[2]];
      look = [h.x + Math.sin(u * Math.PI) * 1.6 * (r1 > 0.5 ? 1 : -1), hy + 0.35, h.z];
      break;
    }
    case 'push-in': {
      const arcRoom = bounds.halfW >= 9 ? 0.24 : bounds.halfW >= 4.5 ? 0.10 : 0;
      const a = (r1 - 0.5) * 0.35 + (u - 0.5) * arcRoom;
      const dd = lerp(d + 2.0, Math.max(d - 3.0, 2.0), u);
      const v = dirV(a, dd);
      pos = [h.x + v[0], yCap(hy + 1.35 + u * 0.3), h.z + v[2]];
      look = [h.x + Math.sin(u * Math.PI) * 1.4 * (r1 > 0.5 ? 1 : -1), hy + 0.35, h.z];
      break;
    }
    case 'orbit': {
      const a0 = (r1 - 0.5) * 0.6;
      const sweep = (r2 > 0.5 ? 1 : -1) * Math.min(lerp(2.6, 3.6, r3), 3.4, dur * 0.62);
      const a = a0 + sweep * (u - 0.5);
      const xr = Math.min(d, bounds.halfW - 0.5);
      pos = [h.x + Math.sin(a) * xr, yCap(hy + 1.5 + (r2 - 0.5) * 1.2 + u * 0.6), h.z + Math.cos(a) * d];
      break;
    }
    case 'orbit-high': {
      const a0 = (r1 - 0.5) * 0.5;
      const a = a0 + (r2 > 0.5 ? 1 : -1) * 2.0 * (u - 0.5);
      const dh = d + 1.8;
      const xr = Math.min(dh, bounds.halfW - 0.5);
      pos = [h.x + Math.sin(a) * xr, yCap(hy + 3.1), h.z + Math.cos(a) * dh];
      look = [h.x, hy + 0.1, h.z];
      break;
    }
    case 'crane-down': {
      const cArc = (bounds.halfW >= 4.5 ? 0.55 : 0) * (r2 > 0.5 ? 1 : -1);
      const a = (r1 - 0.5) * 0.8;
      const v = dirV(a, d + 1.6);
      pos = [h.x + v[0] + (u - 0.5) * cArc, yCap(lerp(Math.min(hy + 4.6, ceil - 0.15), hy + 1.3, u)), h.z + v[2]];
      look = [h.x + (u - 0.5) * 3.4, hy + 0.35, h.z];
      break;
    }
    case 'crane-rise': {
      const cArc = (bounds.halfW >= 4.5 ? 0.55 : 0) * (r2 > 0.5 ? 1 : -1);
      const a = (r1 - 0.5) * 0.8;
      const v = dirV(a, d + 1.4);
      pos = [h.x + v[0] + (u - 0.5) * cArc, yCap(lerp(hy + 1.2, Math.min(hy + 4.6, ceil - 0.15), u)), h.z + v[2]];
      look = [h.x + (u - 0.5) * 3.4, hy + 0.35, h.z];
      break;
    }
    case 'crane-over': {
      const a = (r1 - 0.5) * 0.5;
      const v = dirV(a, lerp(d + 3.0, d - 3.0, u));
      pos = [h.x + v[0], yCap(lerp(hy + 1.8, hy + 4.6, u)), h.z + v[2]];
      look = [h.x, hy + lerp(0.8, -0.1, u), h.z];
      break;
    }
    case 'track-x': {
      const s1 = r1 > 0.5 ? 1 : -1;
      const x0 = s1 * Math.min(lerp(5.0, 6.4, r2), bounds.halfW - 0.6);
      const x = lerp(x0, -x0, u);
      pos = [h.x + x, yCap(hy + 1.55 + (r3 - 0.5) * 0.7), h.z + d];
      look = [h.x + x * 0.55, hy + 0.35, h.z];
      break;
    }
    case 'pan-x': {
      const sgn = r1 > 0.5 ? 1 : -1;
      const ps = Math.min(1, (bounds.halfW - 0.6) / 4.6);
      const amp = Math.min(2.4, d * 0.30);
      pos = [h.x - lerp(-1.2, 1.2, u) * sgn * ps, yCap(hy + 1.5), h.z + d - 1.0];
      look = [h.x + lerp(-amp, amp, u) * sgn, hy + 0.35, h.z];
      break;
    }
    case 'pan-y': {
      const ps = Math.min(1, (bounds.halfW - 0.6) / 4.6);
      const drift = lerp(-3.0, 3.0, u) * (r1 > 0.5 ? 1 : -1) * ps;
      pos = [h.x + ((r2 - 0.5) * 3.2 + drift) * ps, yCap(hy + 1.2 + u * 1.5), h.z + d - 1.4];
      look = [h.x, hy + lerp(-0.2, 1.9, u) * Math.min(1, d / 6.5), h.z];
      break;
    }
    case 'tilt-up': {
      pos = [h.x + (r1 - 0.5) * 2.4 + lerp(-1.5, 1.5, u), yCap(hy + 1.1 + u * 1.3), h.z + d - 0.8];
      look = [h.x, hy + lerp(-0.3, 2.4, u) * Math.min(1, d / 6.5), h.z];
      break;
    }
    case 'macro-push': {
      const a = (r1 - 0.5) * 0.5;
      const dd = lerp(d * 0.62, d * 0.34, u);
      const v = dirV(a, dd);
      pos = [h.x + v[0], yCap(hy + 0.85 - u * 0.35), h.z + v[2]];
      look = [h.x, hy, h.z];
      break;
    }
    case 'dive-in': {
      const a = (r1 - 0.5) * 0.7;
      const v0 = dirV(a, d + 4.2), v1 = dirV(a, Math.max(d - 3.2, 2.2));
      pos = [h.x + lerp(v0[0], v1[0], u), yCap(lerp(hy + 5.6, hy + 1.2, u)), h.z + lerp(v0[2], v1[2], u)];
      look = [h.x + Math.sin(u * Math.PI) * 1.6 * (r1 > 0.5 ? 1 : -1), hy + 0.35, h.z];
      break;
    }
    case 'fly-through': {
      const s1 = r1 > 0.5 ? 1 : -1;
      const xa = Math.min(lerp(5.6, 7.0, r2), bounds.halfW - 0.6);
      const x = lerp(-s1 * xa, s1 * xa, u);
      pos = [h.x + x, yCap(hy + 1.5 + Math.sin(u * Math.PI) * 0.9), h.z + lerp(d + 2.4, Math.max(d - 2.4, 2.2), u)];
      look = [h.x + x * 0.55, hy + 0.4, h.z];
      break;
    }
    default: {
      const v = dirV(0, d);
      pos = [h.x + v[0], hy + 1.6, h.z + v[2]];
    }
  }
  // radial breath: a gentle dolly oscillation along the view so zoom never dies
  const bxL = look[0] - pos[0], bzL = look[2] - pos[2];
  const lenB = Math.hypot(bxL, bzL) || 1;
  const br = 0.42 + 0.10 * Math.sin(t * 1.3 + r3 * 6.28);
  pos[0] += (bxL / lenB) * br; pos[2] += (bzL / lenB) * br;
  // every shot also trucks sideways a little, so the picture always translates
  const dxL = look[0] - pos[0], dzL = look[2] - pos[2];
  const lenL = Math.hypot(dxL, dzL) || 1;
  const travelMax = bounds.halfW < 9 ? Math.min(9, 1.7 * bounds.halfW) : 9;
  const noLat = tok === 'crane-down' || tok === 'crane-rise' || tok === 'orbit' || tok === 'orbit-high';
  const travel = noLat ? 0 : Math.min(0.78 * dur, travelMax) * (tok === 'macro-push' ? 0.6 : 1);
  const lat = (u - 0.5) * travel;
  pos[0] += (-dzL / lenL) * lat;
  pos[2] += (dxL / lenL) * lat;
  pos[0] += bob[0]; pos[1] += bob[1]; pos[2] += bob[2];
  return { pos, look };
}
const TYPE = (tok) => (tok === 'push-in' || tok === 'macro-push' ? 'device'
  : tok === 'track-x' || tok === 'fly-through' || tok === 'pan-y' || tok === 'pan-x' || tok === 'tilt-up' ? 'tracking' : 'wide');
// Per-world camera voice. pitch: look-height bias (D/H rise into a low-angle
// look, E looks down onto the bench). thirds: lateral composition bias so the
// hero sits off-centre. drop: camera-height character. All values stay inside
// the framing gates at every shot distance.
const WORLD_CAM = {
  T: { pitch: -0.08, thirds: 0.10, drop: 0 },
  P: { pitch: -0.10, thirds: 0.30, drop: 0 },
  M: { pitch: 0.05, thirds: -0.20, drop: 0 },
  L: { pitch: -0.05, thirds: 0.25, drop: 0 },
  B: { pitch: 0.10, thirds: -0.25, drop: -0.10 },
  E: { pitch: 0.00, thirds: 0.20, drop: 0 },
  G: { pitch: -0.12, thirds: -0.30, drop: 0 },
  S: { pitch: 0.08, thirds: 0.30, drop: -0.08 },
  X: { pitch: -0.15, thirds: -0.10, drop: 0.10 },
  A: { pitch: -0.05, thirds: 0.12, drop: 0 },
  C: { pitch: 0.04, thirds: -0.12, drop: -0.05 },
  D: { pitch: -0.07, thirds: 0.12, drop: 0 },
  O: { pitch: 0.05, thirds: -0.12, drop: 0 },
  J: { pitch: -0.08, thirds: 0.1, drop: -0.05 },
  I: { pitch: 0.03, thirds: -0.14, drop: 0 },
  Y: { pitch: -0.06, thirds: 0.18, drop: 0 },
  W: { pitch: -0.04, thirds: 0.15, drop: 0 },
  V: { pitch: 0.12, thirds: -0.15, drop: 0 },
};

// ------------------------------------------------------- burned captions
// 4-5 word chunks, sentence-aware; the chunk containing t is shown with the
// spoken word highlighted (winglets design, re-derived for 2560x1440).
function chunkWords(words) {
  const out = [];
  let i = 0;
  while (i < words.length) {
    let n = Math.min(5, words.length - i);
    for (let j = 4; j <= n; j++) {
      if (/[.!?]["']?$/.test(words[i + j - 1].w)) { n = j; break; }
    }
    if (words.length - i - n > 0 && words.length - i - n < 3) n = words.length - i;
    if (n < 1) n = 1;
    out.push(words.slice(i, i + n));
    i += n;
  }
  return out;
}
const CHUNKS = chunkWords(WORDS);
const CAP_Y = Math.round(H * 0.71);            // 66-76% band on the 1440 grid

function drawCaptions(ctx, t) {
  let ci = -1;
  for (let i = 0; i < CHUNKS.length; i++) {
    const next = CHUNKS[i + 1];
    const end = next ? next[0].s : Infinity;
    if (t >= CHUNKS[i][0].s && t < end) { ci = i; break; }
  }
  if (ci < 0) return;
  const chunk = CHUNKS[ci];
  const text = chunk.map((w) => w.w).join(' ');
  const pop = clamp((t - chunk[0].s) / 0.12);
  ctx.save();
  ctx.scale(ctx.canvas.width / W, ctx.canvas.height / H);
  let fs = 76;
  ctx.font = `800 ${fs}px Cap, sans-serif`;
  while (ctx.measureText(text).width > W * 0.84 && fs > 44) { fs -= 4; ctx.font = `800 ${fs}px Cap, sans-serif`; }
  const scale = pop >= 1 ? 1 : lerp(1.14, 1, smooth(pop));
  ctx.translate(W / 2, CAP_Y);
  ctx.scale(scale, scale);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const widths = chunk.map((w) => ctx.measureText(w.w + ' ').width);
  const total = widths.reduce((a, b) => a + b, 0) - widths[widths.length - 1];
  let x = -total / 2;
  const active = chunk.findIndex((w) => t >= w.s && t < w.e);
  chunk.forEach((w, i) => {
    const cx = x + widths[i] / 2;
    ctx.font = `800 ${fs}px Cap, sans-serif`;
    ctx.strokeStyle = '#000'; ctx.lineWidth = fs * 0.17;
    ctx.strokeText(w.w, cx, 0);
    ctx.fillStyle = i === active ? '#ffd34e' : '#ffffff';
    ctx.fillText(w.w, cx, 0);
    x += widths[i];
  });
  ctx.restore();
}

// ---------------------------------------------------------- chapter cards
const CH_DUR = 3.6, CH_IN = 0.5, CH_OUT = 0.7;
function drawChapters(ctx, t) {
  // main title over the pre-title opening (only when the first chapter is late)
  if (CH.length && CH[0].frame > 200 && t < 4.8) {
    const a = t < CH_IN ? t / CH_IN : (t > 4.1 ? clamp((4.8 - t) / 0.7) : 1);
    ctx.save();
    ctx.scale(ctx.canvas.width / W, ctx.canvas.height / H);
    ctx.globalAlpha = a;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const fs = Math.round(H * 0.062);
    ctx.font = `800 ${fs}px Cap, sans-serif`;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#000'; ctx.lineWidth = fs * 0.16;
    ctx.strokeText('CYRUS THE GREAT', W / 2, H * 0.40);
    ctx.fillStyle = '#ffd34e';
    ctx.fillText('CYRUS THE GREAT', W / 2, H * 0.40);
    ctx.fillStyle = '#fff'; ctx.fillRect(W / 2 - 90, H * 0.40 + fs * 0.85, 180, 6);
    ctx.restore();
  }
  for (const c of CH) {
    const t0 = c.frame / FPS;
    if (t < t0 || t >= t0 + CH_DUR) continue;
    const a = t < t0 + CH_IN ? (t - t0) / CH_IN : (t > t0 + CH_DUR - CH_OUT ? clamp((t0 + CH_DUR - t) / CH_OUT) : 1);
    ctx.save();
    ctx.scale(ctx.canvas.width / W, ctx.canvas.height / H);
    ctx.globalAlpha = a;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const fs = Math.round(H * 0.05);
    ctx.font = `800 ${fs}px Cap, sans-serif`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = '8px';
    ctx.lineJoin = 'round';
    const y = H * 0.30;
    ctx.strokeStyle = '#000'; ctx.lineWidth = fs * 0.16;
    ctx.strokeText(c.title, W / 2, y);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(c.title, W / 2, y);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    ctx.fillStyle = '#ffd34e';
    ctx.fillRect(W / 2 - 70, y + fs * 0.8, 140, 5);
    ctx.restore();
  }
}

// ------------------------------------------------------------------ shots
const shots = SB.map((s, i) => {
  const tag = s.storyObjects[0];
  const wKey = tag;
  const meta = WORLD_META[wKey];
  const set = sets[wKey], st = stages[wKey];
  const start = F(s.startFrame), end = F(s.endFrame);
  const tok = s.camera || 'dolly-in';
  const seed = i * 7.3 + 1;
  const prev = i > 0 ? SB[i - 1].storyObjects[0] : null;
  const worldCut = prev !== null && prev !== tag;
  return {
    start, end, stage: st, type: TYPE(tok),
    in: worldCut ? { type: 'dissolve', frames: 8 } : undefined,
    marks: { focus: { get: () => set.at.hero.clone(), size: 4.2 } },
    update(t, lt) {
      const dur = end - start || 1;
      const u = clamp(lt / dur);
      set.anim(t);
      const r = rig(tok, u, seed, set.at.hero, CEIL[wKey], t, dur, meta.bounds);
      const wc = WORLD_CAM[wKey];
      if (wc) {
        r.pos[1] = clamp(r.pos[1] + wc.drop, 0.35, CEIL[wKey] - 0.15);
        r.look[0] += wc.thirds;
        const dLook = Math.hypot(r.look[0] - r.pos[0], r.look[2] - r.pos[2]) || 1;
        r.look[1] += wc.pitch * Math.min(1, dLook / 6.5);
      }
      const b = meta.bounds;
      r.pos[0] = clamp(r.pos[0], -b.halfW, b.halfW);
      r.pos[2] = Math.max(r.pos[2], b.zMin);
      r.pos[1] = Math.max(r.pos[1], 0.35);
      st.camera.position.set(r.pos[0], r.pos[1], r.pos[2]);
      st.camera.lookAt(r.look[0], r.look[1], r.look[2]);
      st.follow(0, 0, 0);
      st.frame();
    },
  };
});

run({
  shots,
  captions: [],                      // burned captions drawn by the overlay
  overlay: (ctx, t) => { drawCaptions(ctx, t); drawChapters(ctx, t); },
  music: { on: false },
});

// debug handle for QA probes
window.__beads = { stages, sets, shots, CH };
