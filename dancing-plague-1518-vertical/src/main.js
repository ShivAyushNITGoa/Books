// Master 2.5D Director & Live Preview Controller — Dancing Plague of 1518
import { W, H, clamp, smooth } from "./utils.js";
import {
  renderScene1, renderScene2, renderScene3, renderScene4, renderScene5,
  renderScene6, renderScene7, renderScene8, renderScene9,
} from "./scenes.js";
import { SCENE_META, getSceneIndex, drawHUD } from "./hud.js";

const RENDERERS = [
  renderScene1, renderScene2, renderScene3, renderScene4, renderScene5,
  renderScene6, renderScene7, renderScene8, renderScene9,
];

const params = new URLSearchParams(location.search);
const IS_2K = params.get("res") === "2k";
const OUT_W = IS_2K ? 1440 : W;
const OUT_H = IS_2K ? 2560 : H;
const SCALE_X = OUT_W / W;
const SCALE_Y = OUT_H / H;

const canvas = document.getElementById("stage");
canvas.width = OUT_W;
canvas.height = OUT_H;
const ctx = canvas.getContext("2d", { alpha: false });

const offA = document.createElement("canvas");
offA.width = OUT_W; offA.height = OUT_H;
const ctxA = offA.getContext("2d", { alpha: false });

const offB = document.createElement("canvas");
offB.width = OUT_W; offB.height = OUT_H;
const ctxB = offB.getContext("2d", { alpha: false });

const audio = document.getElementById("audio");
const playBtn = document.getElementById("playBtn");
const scrub = document.getElementById("scrub");
const timeLabel = document.getElementById("timeLabel");
const sceneBtnsEl = document.getElementById("sceneBtns");

let timeline = null;
let words = [];
let logoImg = null;
let curT = 0;
let playing = false;
let lastPerf = 0;
let activeSceneIdx = 0;

function fmt(s) {
  const m = Math.floor(s / 60);
  const sec = (s % 60).toFixed(1).padStart(4, "0");
  return `${m}:${sec}`;
}

function renderSceneTo(targetCtx, idx, t) {
  const sec = timeline.sections[idx];
  const localT = Math.max(0, t - sec.t0);
  targetCtx.save();
  targetCtx.setTransform(SCALE_X, 0, 0, SCALE_Y, 0, 0);
  RENDERERS[idx](targetCtx, t, localT, logoImg);
  targetCtx.restore();
}

function renderAt(t) {
  if (!timeline) return;
  const dur = timeline.duration;
  curT = clamp(t, 0, dur);
  const idx = getSceneIndex(curT, timeline);
  activeSceneIdx = idx;

  const XFADE = 0.25;
  const sec = timeline.sections[idx];
  const timeInto = curT - sec.t0;

  if (idx > 0 && timeInto >= -0.12 && timeInto < XFADE) {
    const blend = smooth((timeInto + 0.12) / (XFADE + 0.12));
    renderSceneTo(ctxA, idx - 1, curT);
    renderSceneTo(ctxB, idx, curT);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.drawImage(offA, 0, 0);
    ctx.globalAlpha = blend;
    ctx.drawImage(offB, 0, 0);
    ctx.globalAlpha = 1;
  } else {
    renderSceneTo(ctx, idx, curT);
  }

  ctx.save();
  ctx.setTransform(SCALE_X, 0, 0, SCALE_Y, 0, 0);
  drawHUD(ctx, curT, timeline, words, logoImg);
  ctx.restore();

  if (scrub) scrub.value = String(curT);
  if (timeLabel) timeLabel.textContent = `${fmt(curT)} / ${fmt(dur)}`;
  if (sceneBtnsEl) {
    [...sceneBtnsEl.children].forEach((b, i) => b.classList.toggle("active", i === idx));
  }
}

function tick(now) {
  if (playing) {
    if (audio && !audio.paused && Number.isFinite(audio.currentTime)) {
      curT = audio.currentTime;
    } else {
      const dt = lastPerf ? (now - lastPerf) / 1000 : 1 / 60;
      curT += dt;
    }
    if (curT >= timeline.duration) {
      curT = timeline.duration;
      playing = false;
      if (audio) audio.pause();
      if (playBtn) playBtn.textContent = "▶ Play";
    }
    renderAt(curT);
  }
  lastPerf = now;
  requestAnimationFrame(tick);
}

async function init() {
  const statusEl = document.getElementById("status");
  try {
    const [tlRes, wRes] = await Promise.all([
      fetch("./vo/timeline.json"),
      fetch("./vo/words.json"),
    ]);
    if (!tlRes.ok || !wRes.ok) throw new Error(`Failed to load timeline (${tlRes.status}/${wRes.status})`);
    timeline = await tlRes.json();
    words = await wRes.json();

    logoImg = new Image();
    logoImg.src = "./assets/animationjsx-logo.png";
    await new Promise((res) => { logoImg.onload = res; logoImg.onerror = res; });

    if (scrub) {
      scrub.max = String(timeline.duration);
      scrub.step = "0.033";
      scrub.addEventListener("input", () => {
        const nt = parseFloat(scrub.value);
        if (audio) audio.currentTime = nt;
        renderAt(nt);
      });
    }

    if (playBtn) {
      playBtn.addEventListener("click", async () => {
        if (playing) {
          playing = false;
          if (audio) audio.pause();
          playBtn.textContent = "▶ Play";
        } else {
          if (curT >= timeline.duration - 0.1) curT = 0;
          if (audio) {
            audio.currentTime = curT;
            try { await audio.play(); } catch (_) {}
          }
          playing = true;
          lastPerf = performance.now();
          playBtn.textContent = "⏸ Pause";
        }
      });
    }

    if (sceneBtnsEl) {
      SCENE_META.forEach((m, i) => {
        const b = document.createElement("button");
        b.textContent = `${i + 1}. ${m.title}`;
        b.addEventListener("click", () => {
          const st = timeline.sections[i].t0 + 0.05;
          if (audio) audio.currentTime = st;
          renderAt(st);
        });
        sceneBtnsEl.appendChild(b);
      });
    }

    window.__dp1518 = {
      ready: true,
      duration: timeline.duration,
      width: OUT_W,
      height: OUT_H,
      renderAt: (t) => {
        playing = false;
        renderAt(t);
        return { t: curT, scene: activeSceneIdx };
      },
    };

    renderAt(0.45);
    if (statusEl) statusEl.classList.add("hidden");
    requestAnimationFrame(tick);
  } catch (err) {
    if (statusEl) statusEl.textContent = "Preview load error: " + (err && err.message ? err.message : String(err));
    console.error(err);
  }
}

init();
