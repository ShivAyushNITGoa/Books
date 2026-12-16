import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const ROOT = "/home/user/Books/dancing-plague-1518-vertical";
const PORT = parseInt(process.env.PORT || "4206", 10);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ttf": "font/ttf",
  ".m4a": "audio/mp4",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
};

function stripEsm(code) {
  return code
    // Strip multi-line and single-line import statements
    .replace(/^\s*import\s+[\s\S]*?from\s+["'][^"']+["'];?\s*$/gm, "")
    // Strip export keyword before declarations
    .replace(/^\s*export\s+(?=(?:const|let|var|function|async\s+function|class)\b)/gm, "");
}

function buildInlineHtml() {
  const utilsJs = stripEsm(fs.readFileSync(path.join(ROOT, "src/utils.js"), "utf8"));
  const charsJs = stripEsm(fs.readFileSync(path.join(ROOT, "src/characters.js"), "utf8"));
  const scenesJs = stripEsm(fs.readFileSync(path.join(ROOT, "src/scenes.js"), "utf8"));
  const hudJs = stripEsm(fs.readFileSync(path.join(ROOT, "src/hud.js"), "utf8"));
  const timelineJson = fs.readFileSync(path.join(ROOT, "vo/timeline.json"), "utf8");
  const wordsJson = fs.readFileSync(path.join(ROOT, "vo/words.json"), "utf8");
  const logoB64 = fs.readFileSync(path.join(ROOT, "assets/animationjsx-logo.png")).toString("base64");

  const bootstrapJs = `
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
const statusEl = document.getElementById("status");

const timeline = ${timelineJson};
const words = ${wordsJson};
const logoImg = new Image();
logoImg.src = "data:image/png;base64,${logoB64}";

let curT = 0.45;
let playing = false;
let lastPerf = 0;
let activeSceneIdx = 0;

function fmt(s) {
  const m = Math.floor(s / 60);
  const sec = (s % 60).toFixed(1).padStart(4, "0");
  return m + ":" + sec;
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
  if (timeLabel) timeLabel.textContent = fmt(curT) + " / " + fmt(dur);
  if (sceneBtnsEl) {
    Array.from(sceneBtnsEl.children).forEach((b, i) => b.classList.toggle("active", i === idx));
  }
}

function tick(now) {
  if (playing) {
    if (audio && !audio.paused && Number.isFinite(audio.currentTime) && audio.readyState >= 2) {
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

if (scrub) {
  scrub.max = String(timeline.duration);
  scrub.step = "0.033";
  scrub.addEventListener("input", () => {
    const nt = parseFloat(scrub.value);
    if (audio && audio.readyState >= 1) audio.currentTime = nt;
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
        try { audio.currentTime = curT; } catch (_) {}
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
    b.textContent = (i + 1) + ". " + m.title;
    b.addEventListener("click", () => {
      const st = timeline.sections[i].t0 + 0.05;
      if (audio && audio.readyState >= 1) {
        try { audio.currentTime = st; } catch (_) {}
      }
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

logoImg.onload = () => renderAt(curT);
renderAt(curT);
if (statusEl) statusEl.classList.add("hidden");
requestAnimationFrame(tick);
`;

  const bundle = `(function() {\n"use strict";\ntry {\n${utilsJs}\n${charsJs}\n${scenesJs}\n${hudJs}\n${bootstrapJs}\n} catch (e) {\n  var s = document.getElementById("status");\n  if (s) { s.classList.remove("hidden"); s.textContent = "Render error: " + (e && e.message ? e.message : String(e)); }\n  console.error(e);\n}\n})();`;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>The Dancing Plague of 1518 — 2.5D Live Preview • AnimationJsx</title>
  <style>
    @font-face {
      font-family: "Inter";
      src: url("/assets/Inter.ttf") format("truetype");
      font-weight: 100 900;
      font-display: swap;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%; height: 100%;
      background: radial-gradient(circle at 50% 20%, #26181A 0%, #0B080D 100%);
      color: #F6EAD2;
      font-family: Inter, system-ui, -apple-system, sans-serif;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      gap: 10px; padding: 10px; overflow: hidden;
    }
    .stage-wrap {
      position: relative;
      height: min(calc(100vh - 140px), calc(94vw * 16 / 9));
      width: min(94vw, calc((100vh - 140px) * 9 / 16));
      min-height: 320px; min-width: 180px;
      border-radius: 22px; overflow: hidden; background: #0B080D;
      box-shadow: 0 28px 80px rgba(0, 0, 0, 0.8), 0 0 0 2px rgba(255, 209, 102, 0.34);
    }
    canvas#stage { width: 100%; height: 100%; display: block; }
    #status {
      position: absolute; inset: 0;
      display: flex; align-items: center; justify-content: center;
      background: rgba(11, 8, 13, 0.85); color: #FFD166;
      font-weight: 800; font-size: 14px; text-align: center; padding: 20px;
      pointer-events: none;
    }
    #status.hidden { display: none; }
    .controls {
      width: min(760px, 96vw);
      background: rgba(18, 13, 16, 0.92);
      border: 1px solid rgba(255, 209, 102, 0.28);
      border-radius: 16px; padding: 10px 14px;
      display: flex; flex-direction: column; gap: 8px; flex-shrink: 0;
    }
    .row { display: flex; align-items: center; gap: 12px; }
    button#playBtn {
      background: #FFD166; color: #16100C; border: none; border-radius: 10px;
      padding: 7px 16px; font-weight: 900; font-size: 13px; cursor: pointer; min-width: 88px;
    }
    input#scrub { flex: 1; accent-color: #FFD166; cursor: pointer; }
    #timeLabel {
      font-size: 12.5px; font-weight: 800; color: #FFD166;
      font-variant-numeric: tabular-nums; min-width: 98px; text-align: right;
    }
    .scenes { display: flex; flex-wrap: wrap; gap: 5px; justify-content: center; }
    .scenes button {
      background: rgba(255, 248, 232, 0.08); color: #E8D8BE;
      border: 1px solid rgba(255, 209, 102, 0.22); border-radius: 8px;
      padding: 4px 8px; font-size: 11px; font-weight: 800; cursor: pointer;
    }
    .scenes button.active { background: #B82222; border-color: #FFD166; color: #FFF8EA; }
  </style>
</head>
<body>
  <div class="stage-wrap">
    <canvas id="stage" width="720" height="1280"></canvas>
    <div id="status">Loading 42-shot 2.5D preview...</div>
  </div>
  <div class="controls">
    <div class="row">
      <button id="playBtn">▶ Play</button>
      <input id="scrub" type="range" min="0" max="94.2" step="0.033" value="0.45" />
      <span id="timeLabel">0:00.5 / 1:34.2</span>
    </div>
    <div id="sceneBtns" class="scenes"></div>
  </div>
  <audio id="audio" preload="auto" src="/render/master-audio.m4a"></audio>
  <script>${bundle}</script>
</body>
</html>`;
}

const server = http.createServer((req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Range, Content-Type");
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");

  if (req.method === "OPTIONS") {
    res.writeHead(204); res.end(); return;
  }

  let urlPath = "/";
  try {
    urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
  } catch (_) {
    res.writeHead(400); res.end("Bad request"); return;
  }

  if (urlPath === "/" || urlPath === "/index.html") {
    try {
      const html = Buffer.from(buildInlineHtml(), "utf8");
      res.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
        "Content-Length": html.length,
      });
      if (req.method === "HEAD") { res.end(); return; }
      res.end(html);
    } catch (err) {
      console.error("HTML build error:", err);
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Server error: " + err.message);
    }
    return;
  }

  const rel = urlPath.replace(/^\/+/, "");
  const full = path.resolve(ROOT, rel);
  if (!full.startsWith(ROOT) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found: " + urlPath);
    return;
  }

  const stat = fs.statSync(full);
  const ext = path.extname(full).toLowerCase();
  const ctype = MIME[ext] || "application/octet-stream";
  const range = req.headers.range;

  if (range && range.startsWith("bytes=")) {
    const [sStr, eStr] = range.replace(/^bytes=/, "").split("-");
    const start = sStr ? parseInt(sStr, 10) : 0;
    const end = eStr ? Math.min(parseInt(eStr, 10), stat.size - 1) : stat.size - 1;
    if (Number.isNaN(start) || Number.isNaN(end) || start < 0 || start >= stat.size || end < start) {
      res.writeHead(416, { "Content-Range": `bytes */${stat.size}` });
      res.end(); return;
    }
    res.writeHead(206, {
      "Content-Range": `bytes ${start}-${end}/${stat.size}`,
      "Accept-Ranges": "bytes",
      "Content-Length": end - start + 1,
      "Content-Type": ctype,
    });
    if (req.method === "HEAD") { res.end(); return; }
    const stream = fs.createReadStream(full, { start, end });
    res.on("close", () => stream.destroy());
    stream.on("error", () => { if (!res.headersSent) res.writeHead(500); res.end(); });
    stream.pipe(res);
  } else {
    res.writeHead(200, {
      "Content-Length": stat.size,
      "Accept-Ranges": "bytes",
      "Content-Type": ctype,
    });
    if (req.method === "HEAD") { res.end(); return; }
    const stream = fs.createReadStream(full);
    res.on("close", () => stream.destroy());
    stream.on("error", () => { if (!res.headersSent) res.writeHead(500); res.end(); });
    stream.pipe(res);
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Dancing Plague 1518 2.5D Live Preview listening on http://0.0.0.0:${PORT}/`);
});
