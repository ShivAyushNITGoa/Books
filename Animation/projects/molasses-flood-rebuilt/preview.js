// Molasses Flood — Preview Studio (live pre-render preview).
//
// preview.html loads film.js first (it owns the film surface, audio and the
// #play/#seek/#cc bindings), then this module adds the studio around it:
// frame stepping, beat navigation, telemetry HUD, a scrub timeline, the
// pre-render audit gates, still/contact-sheet capture, the render command
// planner and an A/B against the delivered MP4.
//
// The picture engine is not duplicated or patched: transport goes through
// film.js's own handlers (#play click, #seek input dispatch), so the preview
// runs exactly the code that render.mjs captures.
//
// Pure helpers are exported for unit tests and are safe to import in Node
// (no top-level DOM access; init() only runs in a browser).

import { DURATION, FPS, cameraSpeed } from './direction/camera.js';
import { narrativePhase } from './world/geography.js';

/* ------------------------------------------------------------------ */
/* Pure helpers (unit-tested in tests/preview.test.mjs)               */
/* ------------------------------------------------------------------ */

/** Snap a time onto the 24 fps frame grid, clamped to the film. */
export function quantizeFrame(t, fps = FPS) {
  if (!Number.isFinite(t)) t = 0;
  const frames = Math.round(t * fps);
  return Math.min(DURATION, Math.max(0, frames / fps));
}

/** HH:MM:SS:FF timecode at the project frame rate. */
export function formatTimecode(t, fps = FPS) {
  const frames = Math.max(0, Math.round(t * fps));
  const ff = frames % fps;
  const totalSec = Math.floor(frames / fps);
  const ss = totalSec % 60;
  const mm = Math.floor(totalSec / 60) % 60;
  const hh = Math.floor(totalSec / 3600);
  const p = (n) => String(n).padStart(2, '0');
  return `${p(hh)}:${p(mm)}:${p(ss)}:${p(ff)}`;
}

/** Human clock for the #clock slot (matches film.js's style). */
export function formatClock(t) {
  const s = Math.max(0, t);
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = (s % 60).toFixed(2).padStart(5, '0');
  return `${mm}:${ss}`;
}

/**
 * Review-frame sample time — byte-for-byte the formula render.mjs --review
 * uses, so the contact sheet shows exactly the frames the review pass takes.
 */
export function sampleReviewTime(b) {
  return Math.min(b.end - 0.06, b.start + Math.min(2, (b.end - b.start) * 0.7));
}

/**
 * Group contiguous frames whose speed exceeds `threshold` into runs.
 * `speeds` is indexed by frame number.
 * @returns {Array<{from:number,to:number,peak:number,count:number}>}
 */
export function groupFastRegions(speeds, fps = FPS, threshold = 9) {
  const runs = [];
  let cur = null;
  for (let f = 0; f < speeds.length; f++) {
    const v = speeds[f];
    if (v > threshold) {
      if (!cur) {
        cur = { from: f / fps, to: f / fps, peak: v, count: 1 };
        runs.push(cur);
      } else {
        cur.to = f / fps;
        cur.count += 1;
        if (v > cur.peak) cur.peak = v;
      }
    } else {
      cur = null;
    }
  }
  return runs;
}

/** Count frames above a speed threshold. */
export function countOver(speeds, threshold) {
  let n = 0;
  for (let i = 0; i < speeds.length; i++) if (speeds[i] > threshold) n++;
  return n;
}

/**
 * Build the exact render.mjs command for the chosen slice — the same string
 * the studio shows is what you paste in a shell (validated like render.mjs).
 * mode: 'range' | 'still' | 'review'
 * @throws {Error} on invalid options
 */
export function buildRenderCommand({
  mode = 'range',
  start = 0,
  end = DURATION,
  width = 720,
  aa = 'on',
  captions = 'on',
  out = 'output/molasses-flood-rebuilt/molasses-picture.mp4',
  still = null,
} = {}) {
  const w = Number(width);
  if (!Number.isInteger(w) || w % 18 !== 0 || w < 180 || w > 2160) {
    throw new Error(`width ${width} must be an integer 180–2160 divisible by 18`);
  }
  if (aa !== 'on' && aa !== 'off') throw new Error(`aa must be on/off, got ${aa}`);
  if (captions !== 'on' && captions !== 'off') throw new Error(`captions must be on/off, got ${captions}`);

  const base = 'node Animation/projects/molasses-flood-rebuilt/tools/render.mjs';
  const opts = [`--width ${w}`, `--aa ${aa}`, `--captions ${captions}`];
  // One frame of slack absorbs toFixed(3) rounding of DURATION (222.667);
  // render.mjs rejects any end strictly greater than narration.duration.
  const frame = 1 / FPS;

  if (mode === 'still') {
    let t = still === null ? Number(start) : Number(still);
    if (!Number.isFinite(t) || t < 0 || t > DURATION + frame) {
      throw new Error(`still time ${still} out of range 0–${DURATION.toFixed(3)}`);
    }
    t = quantizeFrame(Math.min(t, DURATION)); // land on an exact frame boundary
    return `${base} --still ${t} ${opts.join(' ')} --out output/molasses-flood-rebuilt/still.png`;
  }

  if (typeof out !== 'string' || !out.startsWith('output/') || out.includes('..')) {
    throw new Error(`out must be a relative path under output/, got ${out}`);
  }
  if (mode === 'review') {
    return `${base} --review output/molasses-flood-rebuilt/review ${opts.join(' ')} --out ${out}`;
  }
  if (mode !== 'range') throw new Error(`unknown mode ${mode}`);

  const s = Number(start);
  const e = Number(end);
  if (!Number.isFinite(s) || !Number.isFinite(e)) throw new Error('start/end must be numbers');
  if (e > DURATION + frame) throw new Error(`end ${e} exceeds film duration ${DURATION.toFixed(3)}s`);
  const sc = Math.max(0, s);
  const ec = Math.min(e, DURATION);
  if (ec <= sc) throw new Error(`end (${e}) must be greater than start (${s})`);

  const timing = [];
  if (sc > 0) timing.push(`--start ${sc}`);
  if (ec < DURATION) timing.push(`--end ${ec}`);
  return [base, ...timing, ...opts, `--out ${out}`].join(' ');
}

/* ------------------------------------------------------------------ */
/* Browser wiring                                                       */
/* ------------------------------------------------------------------ */

if (typeof document !== 'undefined') init();

function init() {
  const $ = (id) => document.getElementById(id);
  const film = $('film');
  const vo = $('vo');
  const seek = $('seek');
  const play = $('play');
  const ready = () => window.renderSafe === true;
  let booted = false;

  /* ---------- URL params (?width&aa&captions&t) ---------- */
  const params = new URLSearchParams(location.search);
  const setWidth = $('setWidth');
  const setAA = $('setAA');
  const setCap = $('setCap');
  if (params.get('width')) setWidth.value = params.get('width');
  if (params.get('aa')) setAA.value = params.get('aa');
  if (params.get('captions')) setCap.value = params.get('captions');
  const deepT = params.has('t') ? Number(params.get('t')) : null;

  function reloadWithSettings() {
    const p = new URLSearchParams();
    p.set('width', setWidth.value);
    p.set('aa', setAA.value);
    p.set('captions', setCap.value);
    if (ready() && window.frameInfo) p.set('t', window.frameInfo.t.toFixed(3));
    location.search = p.toString();
  }
  setWidth.onchange = reloadWithSettings;
  setAA.onchange = reloadWithSettings;
  setCap.onchange = reloadWithSettings;

  /* ---------- tabs ---------- */
  const tabButtons = document.querySelectorAll('.tabs button');
  tabButtons.forEach((btn) => {
    btn.onclick = () => {
      tabButtons.forEach((b) => b.classList.toggle('on', b === btn));
      document.querySelectorAll('main .panel').forEach((p) => {
        p.classList.toggle('on', p.id === 'tab-' + btn.dataset.tab);
      });
    };
  });

  /* ---------- flash message ---------- */
  const flashEl = $('flash');
  let flashTimer = 0;
  function flash(msg) {
    flashEl.textContent = msg;
    flashEl.classList.add('show');
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => flashEl.classList.remove('show'), 1800);
  }

  /* ---------- transport: frame + beat stepping ---------- */
  // All seeks go through film.js's own #seek.oninput handler so render,
  // clock, seek bar and audio.currentTime stay in lockstep with the film.
  function seekTo(t) {
    if (!ready()) return;
    const q = quantizeFrame(t);
    const t0 = performance.now();
    seek.value = String(q);
    seek.dispatchEvent(new Event('input'));
    seekCostMs = performance.now() - t0;
  }
  function currentT() {
    if (window.frameInfo) return window.frameInfo.t;
    return Number(seek.value) || 0;
  }
  function pauseForScrub() {
    if (!vo.paused) play.click(); // film.js's handler owns play/pause state
  }
  function stepFrames(n) {
    if (!ready()) return;
    pauseForScrub();
    seekTo(currentT() + n / FPS);
  }

  $('stepPrev').onclick = () => stepFrames(-1);
  $('stepNext').onclick = () => stepFrames(1);

  let shots = []; // beats from film.js's getShots()
  function beatIndexAt(t) {
    for (let i = 0; i < shots.length; i++) {
      if (t >= shots[i].start && t < shots[i].end) return i;
    }
    return shots.length - 1;
  }
  $('beatPrev').onclick = () => {
    if (!ready() || !shots.length) return;
    const t = currentT();
    const i = beatIndexAt(t);
    pauseForScrub();
    // more than 0.3 s into the beat → restart it, otherwise previous beat
    if (t - shots[i].start > 0.3) seekTo(shots[i].start);
    else seekTo(shots[Math.max(0, i - 1)].start);
  };
  $('beatNext').onclick = () => {
    if (!ready() || !shots.length) return;
    const i = beatIndexAt(currentT());
    pauseForScrub();
    seekTo(i + 1 < shots.length ? shots[i + 1].start : DURATION);
  };

  /* ---------- rate ---------- */
  const rate = $('rate');
  // film.js's tick reads audio.currentTime each frame, so a rate change takes
  // effect on the next rAF with no re-render or seek.
  rate.onchange = () => {
    vo.playbackRate = Number(rate.value);
  };

  /* ---------- loop region ---------- */
  const loop = { on: false, in: 0, out: 0 };
  const sLoop = $('sLoop');
  function setLoop(a, b) {
    loop.in = Math.min(a, b);
    loop.out = Math.max(a, b);
    loop.on = loop.out - loop.in > 1 / FPS;
    sLoop.textContent = loop.on ? `loop ${formatClock(loop.in)}→${formatClock(loop.out)}` : 'loop off';
    drawTimeline();
  }
  $('loopBeat').onclick = () => {
    if (!ready() || !shots.length) return;
    const b = shots[beatIndexAt(currentT())];
    setLoop(b.start, b.end);
    flash(`Looping ${b.id}`);
  };

  /* ---------- keyboard ---------- */
  document.addEventListener('keydown', (e) => {
    const tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'select' || tag === 'textarea') return;
    // Let a focused button handle space natively (avoids double activation).
    if (e.key === ' ' && tag === 'button') return;
    if (e.key === ' ') {
      e.preventDefault();
      play.click();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepFrames(e.shiftKey ? FPS : 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepFrames(e.shiftKey ? -FPS : -1);
    } else if (e.key === ',') {
      $('beatPrev').click();
    } else if (e.key === '.') {
      $('beatNext').click();
    } else if (e.key === 'i') {
      if (ready()) {
        const t = currentT();
        setLoop(t, loop.on ? Math.max(loop.out, t + 1) : t + 1);
      }
    } else if (e.key === 'o') {
      if (ready()) {
        const t = currentT();
        setLoop(loop.on ? loop.in : Math.max(0, t - 1), t);
      }
    } else if (e.key === 'x') {
      setLoop(0, 0);
    } else if (e.key === 's') {
      $('grabStill').click();
    } else if (e.key === 'c') {
      $('cc').click();
    }
  });

  /* ---------- data fetched once the film is up ---------- */
  let narration = null;
  let ampSegments = [];
  let speeds = new Float32Array(0); // cameraSpeed per frame

  async function loadSideData() {
    const [narrRes, ampRes] = await Promise.all([
      fetch('narration.json').then((r) => r.json()),
      fetch('../molasses-flood/audio/amplitude.json').then((r) => r.json()),
    ]);
    narration = narrRes;
    // amplitude.json is a bare array of {start, step, rms} segments
    ampSegments = Array.isArray(ampRes) ? ampRes : (ampRes.segments || []);

    const frames = Math.round(DURATION * FPS);
    speeds = new Float32Array(frames);
    for (let f = 0; f < frames; f++) speeds[f] = cameraSpeed(f / FPS);
    updateFastTable();
    buildStaticTimeline();
  }

  /* ---------- beat table ---------- */
  function buildBeatTable() {
    const tbody = $('beatRows');
    tbody.innerHTML = '';
    shots.forEach((b) => {
      const tr = document.createElement('tr');
      const id = document.createElement('td');
      id.className = 'id';
      id.textContent = b.id;
      const label = document.createElement('td');
      label.className = 'lbl';
      label.textContent = b.label;
      const start = document.createElement('td');
      start.className = 'num';
      start.textContent = b.start.toFixed(2);
      const end = document.createElement('td');
      end.className = 'num';
      end.textContent = b.end.toFixed(2);
      tr.append(id, label, start, end);
      tr.title = `Seek to ${b.id} (${b.start.toFixed(2)}s)`;
      tr.onclick = () => {
        pauseForScrub();
        seekTo(b.start);
      };
      tbody.appendChild(tr);
    });
  }
  $('cmdBeat').onclick = () => {
    if (!ready() || !shots.length) return;
    const b = shots[beatIndexAt(currentT())];
    $('rStart').value = b.start.toFixed(3);
    $('rEnd').value = b.end.toFixed(3);
    document.querySelector('.tabs button[data-tab="render"]').click();
    flash(`${b.id} loaded into the render planner`);
  };

  /* ---------- telemetry HUD ---------- */
  let lastHudT = -1;
  let seekCostMs = 0;
  let fpsEst = 0;
  let lastPlayT = 0;
  let lastPlayStamp = 0;

  function updateHud() {
    const fi = window.frameInfo;
    if (!fi) return;
    if (fi.t !== lastHudT) {
      // effective playback fps from frameInfo transitions
      const now = performance.now();
      if (lastPlayStamp && fi.t > lastPlayT) {
        const inst = 1000 / Math.max(1, now - lastPlayStamp);
        fpsEst = fpsEst ? fpsEst * 0.9 + inst * 0.1 : inst;
      }
      lastPlayT = fi.t;
      lastPlayStamp = now;
      lastHudT = fi.t;

      const beat = shots[beatIndexAt(fi.t)];
      $('tBeat').textContent = beat ? `${beat.id} · ${beat.label}` : '—';
      $('tAction').textContent = fi.action || '—';
      $('tPhase').textContent = narrativePhase(fi.t);
      $('tCam').textContent = `${fi.camera[0].toFixed(1)}, ${fi.camera[1].toFixed(1)}, ${fi.camera[2].toFixed(1)}`;
      const sp = fi.cameraSpeed;
      $('tSpeed').textContent = `${sp.toFixed(2)} u/s`;
      $('tSpeedBar').style.width = `${Math.min(100, (sp / 16) * 100)}%`;
      $('tSpeedBar').classList.toggle('hot', sp > 7);
      $('tDraw').textContent = String(fi.drawCalls);
      $('tTris').textContent = String(fi.triangles);
      $('tActors').textContent = String(fi.actors.length);

      const fl = fi.flood || {};
      $('tFlood').textContent =
        `front z=${Number(fl.front).toFixed(1)}` +
        (fl.wet ? ` · wet${fl.retainedDepth !== undefined ? ` · depth ${fl.retainedDepth.toFixed(2)}` : ''}` : ' · pre-flood');
      const rw = fi.railway || {};
      $('tRail').textContent = `train z=${Number(rw.trainFront).toFixed(1)} · damage ${(Number(rw.damage) * 100).toFixed(0)}%`;
      $('tCost').textContent = `seek ${seekCostMs.toFixed(1)} ms · play ~${fpsEst ? fpsEst.toFixed(0) : '—'} fps`;
      $('sDraw').textContent = String(fi.drawCalls);
      $('sTris').textContent = fi.triangles.toLocaleString('en-US');
      $('tc').textContent = `${formatTimecode(fi.t)} · f${Math.round(fi.t * FPS)}/5344`;

      // beat row highlight
      const rows = $('beatRows').children;
      const idx = shots.findIndex((b) => b.id === fi.chapter);
      for (let i = 0; i < rows.length; i++) rows[i].classList.toggle('cur', i === idx);
    }
  }

  /* ---------- timeline ---------- */
  const tl = $('tl');
  const tltip = $('tltip');
  const tlctx = tl.getContext('2d');
  const staticCv = document.createElement('canvas');
  let staticCtx = staticCv.getContext('2d');
  let hoverX = null;

  function sizeTimeline() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(320, tl.clientWidth);
    const h = 92;
    tl.width = Math.round(w * dpr);
    tl.height = Math.round(h * dpr);
    staticCv.width = tl.width;
    staticCv.height = tl.height;
    tlctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    staticCtx = staticCv.getContext('2d');
    staticCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  // Canvas defaults to a 300×150 backing store, so size explicitly up front
  // and again whenever the layout changes.
  sizeTimeline();
  new ResizeObserver(() => {
    sizeTimeline();
    if (narration || speeds.length) buildStaticTimeline();
    drawTimeline();
  }).observe($('tlwrap'));

  const BEAT_HUES = ['#4f6d5c', '#5d5a78', '#7a5b45', '#45607a', '#6d4f66', '#54703f'];

  function buildStaticTimeline() {
    const w = tl.clientWidth;
    const h = 92;
    const c = staticCtx;
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#0e1614';
    c.fillRect(0, 0, w, h);

    // beat blocks
    shots.forEach((b, i) => {
      const x1 = (b.start / DURATION) * w;
      const x2 = (b.end / DURATION) * w;
      c.fillStyle = BEAT_HUES[i % BEAT_HUES.length];
      c.fillRect(x1, 2, Math.max(1, x2 - x1 - 1), 20);
      if (x2 - x1 > 46) {
        c.fillStyle = 'rgba(232,238,232,.9)';
        c.font = '9px system-ui, sans-serif';
        c.fillText(b.id, x1 + 3, 16);
      }
    });

    // caption spans
    if (narration && narration.captions) {
      c.fillStyle = 'rgba(232,238,232,.55)';
      narration.captions.forEach((cap) => {
        const x1 = (cap.start / DURATION) * w;
        const x2 = (cap.end / DURATION) * w;
        c.fillRect(x1, 26, Math.max(1, x2 - x1), 8);
      });
    }

    // waveform
    const waveTop = 38;
    const waveH = 20;
    if (ampSegments.length) {
      let maxRms = 0;
      ampSegments.forEach((s) => s.rms.forEach((v) => { if (v > maxRms) maxRms = v; }));
      c.fillStyle = 'rgba(210,175,110,.8)';
      ampSegments.forEach((s) => {
        s.rms.forEach((v, i) => {
          const t = s.start + i * s.step;
          const x = (t / DURATION) * w;
          const bh = maxRms ? (v / maxRms) * waveH : 0;
          c.fillRect(x, waveTop + (waveH - bh), 1, Math.max(1, bh));
        });
      });
    }

    // camera-speed sparkline
    const spTop = 62;
    const spH = 24;
    if (speeds.length) {
      const maxSp = 16;
      c.strokeStyle = '#7fb8a0';
      c.lineWidth = 1;
      c.beginPath();
      for (let f = 0; f < speeds.length; f++) {
        const x = ((f / FPS) / DURATION) * w;
        const y = spTop + spH - Math.min(1, speeds[f] / maxSp) * spH;
        if (f === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.stroke();
      // >7 u/s overlay in warning colour
      c.strokeStyle = '#e07a6a';
      c.beginPath();
      let pen = false;
      for (let f = 0; f < speeds.length; f++) {
        const x = ((f / FPS) / DURATION) * w;
        const hot = speeds[f] > 7;
        const y = spTop + spH - Math.min(1, speeds[f] / maxSp) * spH;
        if (hot && !pen) { c.moveTo(x, y); pen = true; }
        else if (hot) c.lineTo(x, y);
        else pen = false;
      }
      c.stroke();
      c.fillStyle = '#7f948c';
      c.font = '9px system-ui, sans-serif';
      c.fillText('camera u/s', 4, spTop + 9);
    }

    // section guides every ~30 s
    c.strokeStyle = 'rgba(255,255,255,.08)';
    for (let t = 30; t < DURATION; t += 30) {
      const x = (t / DURATION) * w;
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, h);
      c.stroke();
    }
  }

  function drawTimeline() {
    const w = tl.clientWidth;
    const h = 92;
    tlctx.clearRect(0, 0, w, h);
    tlctx.drawImage(staticCv, 0, 0, staticCv.width, staticCv.height, 0, 0, w, h);

    // loop region
    if (loop.on) {
      const x1 = (loop.in / DURATION) * w;
      const x2 = (loop.out / DURATION) * w;
      tlctx.fillStyle = 'rgba(245,196,115,.18)';
      tlctx.fillRect(x1, 0, x2 - x1, h);
      tlctx.strokeStyle = 'rgba(245,196,115,.8)';
      tlctx.strokeRect(x1 + 0.5, 0.5, x2 - x1 - 1, h - 1);
    }

    // playhead
    const t = currentT();
    const x = (t / DURATION) * w;
    tlctx.strokeStyle = '#f5c473';
    tlctx.lineWidth = 1.5;
    tlctx.beginPath();
    tlctx.moveTo(x, 0);
    tlctx.lineTo(x, h);
    tlctx.stroke();
    tlctx.fillStyle = '#f5c473';
    tlctx.beginPath();
    tlctx.moveTo(x - 4, 0);
    tlctx.lineTo(x + 4, 0);
    tlctx.lineTo(x, 6);
    tlctx.closePath();
    tlctx.fill();

    // hover line
    if (hoverX !== null) {
      tlctx.strokeStyle = 'rgba(232,238,232,.5)';
      tlctx.lineWidth = 1;
      tlctx.beginPath();
      tlctx.moveTo(hoverX, 0);
      tlctx.lineTo(hoverX, h);
      tlctx.stroke();
    }
  }

  function timelineTFromEvent(e) {
    const rect = tl.getBoundingClientRect();
    const x = Math.min(rect.width, Math.max(0, e.clientX - rect.left));
    return (x / rect.width) * DURATION;
  }

  let scrubbing = false;
  tl.addEventListener('pointerdown', (e) => {
    if (!ready()) return;
    scrubbing = true;
    tl.setPointerCapture(e.pointerId);
    pauseForScrub();
    seekTo(timelineTFromEvent(e));
  });
  tl.addEventListener('pointermove', (e) => {
    const rect = tl.getBoundingClientRect();
    hoverX = e.clientX - rect.left;
    const t = timelineTFromEvent(e);
    const b = shots[beatIndexAt(t)];
    const sp = speeds.length ? speeds[Math.min(speeds.length - 1, Math.round(t * FPS))] : 0;
    let cap = '';
    if (narration && narration.captions) {
      const hit = narration.captions.find((c) => t >= c.start && t < c.end);
      if (hit) cap = ` · "${hit.text.slice(0, 30)}…"`;
    }
    tltip.textContent = `${formatClock(t)} · ${b ? b.id : '—'} · ${sp.toFixed(1)} u/s${cap}`;
    tltip.style.left = `${Math.min(rect.width - 210, Math.max(0, hoverX + 10))}px`;
    tltip.style.display = 'block';
    if (scrubbing) seekTo(t);
    drawTimeline();
  });
  tl.addEventListener('pointerup', () => { scrubbing = false; });
  tl.addEventListener('pointerleave', () => {
    hoverX = null;
    tltip.textContent = '';
    tltip.style.display = 'none';
    drawTimeline();
  });

  /* ---------- audit tab ---------- */
  $('runAudit').onclick = () => {
    if (!ready()) return;
    const a = window.auditCamera();
    const pass = a.issues.length === 0 && a.settledBounds.length === 0;
    const lines = [
      `cameraAudit: ${pass ? 'PASS' : 'FAIL'} — ${pass ? 'no frozen or unsafe camera frames' : a.issues.length + ' issue(s)'}`,
      `frames ${a.frames} · continuous ${a.continuous}`,
      `min ${a.minSpeed.toFixed(3)} u/s · max ${a.maxSpeed.toFixed(2)} u/s · maxStep ${a.maxStep.toFixed(3)} · ratio ${a.speedRatio.toFixed(1)}`,
      `issues: ${JSON.stringify(a.issues)}`,
      `settledBounds: ${JSON.stringify(a.settledBounds)}`,
    ];
    if (speeds.length) {
      const over7 = countOver(speeds, 7);
      const runs = groupFastRegions(speeds, FPS, 9);
      lines.push(`speed: ${over7}/${speeds.length} frames > 7 u/s · ${runs.length} runs > 9 u/s`);
    }
    $('auditOut').textContent = lines.join('\n');
  };
  $('runInspect').onclick = () => {
    if (!ready()) return;
    const w = window.inspectWorld();
    const fi = window.frameInfo;
    const lines = [
      `inspectWorld @ t=${fi.t.toFixed(2)}s — ${w.issues.length === 0 && w.matrixIssues.length === 0 ? 'clean' : 'ISSUES'}`,
      `actors: ${w.actors.length} · placeVisibilitySwitches: ${w.placeVisibilitySwitches}`,
      `frameInfo: ${JSON.stringify({ flood: fi.flood, railway: fi.railway })}`,
    ];
    if (w.issues.length) lines.push(`issues: ${JSON.stringify(w.issues).slice(0, 600)}`);
    if (w.matrixIssues.length) lines.push(`matrixIssues: ${JSON.stringify(w.matrixIssues).slice(0, 600)}`);
    const prev = $('auditOut').textContent;
    $('auditOut').textContent = (prev ? prev + '\n\n' : '') + lines.join('\n');
  };

  function updateFastTable() {
    const tbody = $('fastRows');
    tbody.innerHTML = '';
    if (!speeds.length) return;
    const runs = groupFastRegions(speeds, FPS, 9);
    runs.forEach((r) => {
      const tr = document.createElement('tr');
      const from = document.createElement('td');
      from.className = 'num';
      from.textContent = r.from.toFixed(2);
      const to = document.createElement('td');
      to.className = 'num';
      to.textContent = r.to.toFixed(2);
      const peak = document.createElement('td');
      peak.className = 'num';
      peak.textContent = r.peak.toFixed(1);
      const frames = document.createElement('td');
      frames.className = 'num';
      frames.textContent = String(r.count);
      const go = document.createElement('td');
      const btn = document.createElement('button');
      btn.textContent = 'go';
      btn.onclick = () => { pauseForScrub(); seekTo(r.from); };
      go.appendChild(btn);
      tr.append(from, to, peak, frames, go);
      tbody.appendChild(tr);
    });
    const over7 = countOver(speeds, 7);
    const peakAll = Math.max(...speeds);
    $('fastSummary').textContent =
      `${over7}/${speeds.length} frames > 7 u/s · ${runs.length} runs > 9 u/s · peak ${peakAll.toFixed(2)} u/s @ ${((speeds.indexOf(peakAll)) / FPS).toFixed(2)}s`;
  }

  /* ---------- capture tab ---------- */
  $('grabStill').onclick = () => {
    if (!ready()) return;
    const t = currentT();
    const url = film.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `molasses-still-t${t.toFixed(2)}-f${Math.round(t * FPS)}.png`;
    a.click();
    flash(`Still saved @ ${formatClock(t)}`);
  };

  $('grabSheet').onclick = async () => {
    if (!ready() || !shots.length) return;
    const btn = $('grabSheet');
    btn.disabled = true;
    pauseForScrub();
    const origT = currentT();
    try {
      const samples = shots.map((b) => ({ b, t: sampleReviewTime(b) }));
      const cols = 6;
      const cellW = 150;
      const cellH = Math.round((cellW * 16) / 9);
      const pad = 6;
      const labelH = 15;
      const rows = Math.ceil(samples.length / cols);
      const cv = document.createElement('canvas');
      cv.width = pad + cols * (cellW + pad);
      cv.height = pad + rows * (cellH + labelH + pad);
      const c = cv.getContext('2d');
      c.fillStyle = '#0e1614';
      c.fillRect(0, 0, cv.width, cv.height);
      c.font = '10px system-ui, sans-serif';

      for (let i = 0; i < samples.length; i++) {
        const { b, t } = samples[i];
        window.setT(t); // render exactly the frame render --review would take
        const x = pad + (i % cols) * (cellW + pad);
        const y = pad + Math.floor(i / cols) * (cellH + labelH + pad);
        c.drawImage(film, x, y, cellW, cellH);
        c.fillStyle = '#d2af6e';
        c.fillText(`${b.id}  ${t.toFixed(2)}s`, x + 1, y + cellH + 11);
        $('capStatus').textContent = `frame ${i + 1}/${samples.length} · ${b.id}`;
        await new Promise((r) => setTimeout(r, 0)); // keep the UI alive
      }
      window.setT(origT);
      const url = cv.toDataURL('image/png');
      const sheet = $('sheet');
      sheet.src = url;
      sheet.style.display = 'block';
      const dl = $('dlSheet');
      // <button> ignores href/download — build a real anchor on click.
      dl.onclick = () => {
        const a = document.createElement('a');
        a.href = url;
        a.download = 'molasses-flood-beat-sheet.png';
        a.click();
      };
      dl.style.display = 'inline-block';
      $('capStatus').textContent = `${samples.length} frames · same sample times as render --review`;
      flash('Contact sheet ready');
    } catch (err) {
      $('capStatus').textContent = `error: ${err.message}`;
    } finally {
      btn.disabled = false;
    }
  };

  /* ---------- render planner ---------- */
  function plannerOptions() {
    return {
      start: Number($('rStart').value),
      end: Number($('rEnd').value),
      width: Number($('rWidth').value),
      aa: $('rAA').value,
      captions: $('rCap').value,
      out: $('rOut').value.trim(),
    };
  }
  function showCommand(mode) {
    const out = $('cmdOut');
    try {
      const cmd = buildRenderCommand({ ...plannerOptions(), mode, still: Number($('rStart').value) });
      out.textContent = cmd;
      out.classList.remove('bad');
      out.classList.add('ok');
    } catch (err) {
      out.textContent = `# ${err.message}`;
      out.classList.remove('ok');
      out.classList.add('bad');
    }
  }
  $('genRange').onclick = () => showCommand('range');
  $('genStill').onclick = () => showCommand('still');
  $('genReview').onclick = () => showCommand('review');
  $('useLoop').onclick = () => {
    if (!loop.on) { flash('Set a loop first (select a beat, or press i/o)'); return; }
    $('rStart').value = loop.in.toFixed(3);
    $('rEnd').value = loop.out.toFixed(3);
    showCommand('range');
  };
  $('useBeat').onclick = () => {
    if (!ready() || !shots.length) return;
    const b = shots[beatIndexAt(currentT())];
    $('rStart').value = b.start.toFixed(3);
    $('rEnd').value = b.end.toFixed(3);
    showCommand('range');
  };
  $('useAll').onclick = () => {
    $('rStart').value = '0';
    $('rEnd').value = DURATION.toFixed(3);
    showCommand('range');
  };
  $('copyCmd').onclick = async () => {
    try {
      await navigator.clipboard.writeText($('cmdOut').textContent);
      flash('Command copied');
    } catch {
      flash('Clipboard unavailable — select and copy manually');
    }
  };
  $('cmdPipeline').textContent = [
    '# full pipeline (from repo root, needs Animation/node_modules + Playwright + ffmpeg)',
    'node --test Animation/projects/molasses-flood-rebuilt/tests/*.test.mjs',
    'node --test Animation/tests/*.test.mjs',
    'node Animation/tools/verify-lock.mjs --strict-originals --base 56c4e7e98603309e453fc675241c1b9012113e84',
    'node Animation/projects/molasses-flood-rebuilt/tools/browser-check.mjs',
    'node Animation/projects/molasses-flood-rebuilt/tools/source-manifest.mjs',
    'python3 Animation/projects/molasses-flood-rebuilt/tools/mix_audio.py',
    'node Animation/projects/molasses-flood-rebuilt/tools/render.mjs --out output/molasses-flood-rebuilt/molasses-picture.mp4',
    'python3 Animation/projects/molasses-flood-rebuilt/tools/finalize.py',
  ].join('\n');

  /* ---------- A/B vs the delivered MP4 ---------- */
  const ref = $('ref');
  const refOn = $('refOn');
  const refAudio = $('refAudio');
  refOn.onchange = () => {
    $('screen').classList.toggle('ab', refOn.checked);
    if (refOn.checked) {
      // Lazy-load the 75.8 MB reference only when the user asks for it.
      if (!ref.getAttribute('src')) ref.src = 'delivery/molasses-flood-rebuilt-narrated-720p.mp4';
      ref.load();
      flash('Reference loaded — muted, synced to the preview');
    } else {
      ref.pause();
      refAudio.checked = false;
      vo.muted = false;
      ref.muted = true;
      $('tSync').textContent = '—';
    }
  };
  refAudio.onchange = () => {
    if (refAudio.checked && !refOn.checked) {
      refOn.checked = true;
      refOn.onchange(); // need the media loaded before unmuting it
    }
    vo.muted = refAudio.checked;
    ref.muted = !refAudio.checked;
    if (refAudio.checked) flash('Reference audio on — preview voiceover muted');
  };

  /* ---------- status pump ---------- */
  const pump = () => {
    requestAnimationFrame(pump);
    if (!booted) return;
    updateHud();

    // playback loop enforcement
    if (loop.on && !vo.paused && vo.currentTime >= loop.out - 1e-3) {
      vo.currentTime = loop.in;
    }

    // A/B sync
    if (refOn.checked && ref.readyState >= 1) {
      const target = vo.currentTime;
      if (Math.abs(ref.currentTime - target) > 0.15) ref.currentTime = target;
      if (vo.paused !== ref.paused) {
        if (vo.paused) ref.pause();
        else ref.play().catch(() => {});
      }
      ref.playbackRate = vo.playbackRate;
      $('tSync').textContent = `${((ref.currentTime - vo.currentTime) * 1000).toFixed(0)} ms`;
    }

    drawTimeline();
  };
  requestAnimationFrame(pump);

  /* ---------- boot: wait for film.js ---------- */
  const sRender = $('sRender');
  const chip = $('chip');
  let lastModuleError = '';
  window.addEventListener('error', (e) => { lastModuleError = e.message || lastModuleError; });
  window.addEventListener('unhandledrejection', (e) => {
    lastModuleError = (e.reason && e.reason.message) || lastModuleError;
  });

  const t0 = performance.now();
  const poll = setInterval(async () => {
    if (window.renderError) {
      clearInterval(poll);
      chip.textContent = 'RENDER ERROR';
      chip.className = 'chip err';
      sRender.textContent = `error: ${window.renderError}`;
      return;
    }
    if (!window.renderSafe) {
      if (performance.now() - t0 > 120000) {
        clearInterval(poll);
        chip.textContent = 'BOOT TIMEOUT';
        chip.className = 'chip err';
        sRender.textContent = `render never became safe (${lastModuleError || 'no module error'})`;
      }
      return;
    }
    clearInterval(poll);

    try {
      // film.js finished boot: transport handlers are bound, frame 0 is drawn
      booted = true;
      shots = window.getShots();
      buildBeatTable();
      await loadSideData();

      // audio contract check
      const checkAudio = () => {
        const expect = narration.duration;
        const got = vo.duration;
        if (Number.isFinite(got) && got > 0) {
          const ok = Math.abs(got - expect) < 0.1;
          $('chipAudio').textContent = `voiceover ${got.toFixed(1)}s ${ok ? '✓' : `≠ ${expect.toFixed(1)}s`}`;
          $('chipAudio').className = `chip ${ok ? '' : 'err'}`;
          $('sAudio').textContent = `${got.toFixed(2)}s / expected ${expect.toFixed(2)}s`;
        }
      };
      if (vo.readyState >= 1) checkAudio();
      else vo.addEventListener('loadedmetadata', checkAudio, { once: true });

      // status
      chip.textContent = 'READY';
      chip.className = 'chip';
      const W = film.width;
      const H = film.height;
      $('sRender').textContent = `safe · 5344 frames · ${W}×${H} viewport`;
      $('sCanvas').textContent = `${W}×${H}`;
      $('sLoop').textContent = 'loop off';

      // deep link
      if (deepT !== null && Number.isFinite(deepT)) seekTo(deepT);
      drawTimeline();
      flash('Preview ready — space plays, ←/→ steps frames');
    } catch (err) {
      chip.textContent = 'INIT ERROR';
      chip.className = 'chip err';
      sRender.textContent = `init failed: ${err.message}`;
      console.error(err);
    }
  }, 100);
}
