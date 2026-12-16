import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const puppeteer = require("/tmp/w/node_modules/puppeteer-core");

const ROOT = "/home/user/Books/dancing-plague-1518-vertical";
const FF = "/home/user/.local/lib/python3.11/site-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v9.0.2";
const AUDIO = path.join(ROOT, "render/master-audio.m4a");
const OUT_MP4 = path.join(ROOT, "render/dancing-plague-1518-animationjsx-2k-9x16.mp4");
const TMP_DIR = "/tmp/w/dp1518_2k_chunks";
const FPS = 30;
const W = 1440;
const H = 2560;

fs.rmSync(TMP_DIR, { recursive: true, force: true });
fs.mkdirSync(TMP_DIR, { recursive: true });

const timeline = JSON.parse(fs.readFileSync(path.join(ROOT, "vo/timeline.json"), "utf8"));
const TOTAL_FRAMES = Math.ceil(timeline.duration * FPS);
const MID = Math.floor(TOTAL_FRAMES / 2);

const RANGES = [
  { id: 0, start: 0, end: MID, out: path.join(TMP_DIR, "chunk_0.mp4") },
  { id: 1, start: MID, end: TOTAL_FRAMES, out: path.join(TMP_DIR, "chunk_1.mp4") },
];

const tStart = Date.now();
console.log("=== THE DANCING PLAGUE OF 1518 — NATIVE 2K RENDER ===");
console.log(`Resolution: ${W}x${H} @ ${FPS}fps | Total frames: ${TOTAL_FRAMES} (${timeline.duration.toFixed(2)}s) | 2 parallel Chromium workers`);

async function runWorker(browser, range) {
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });

  await page.goto("http://127.0.0.1:4206/?res=2k", { waitUntil: "networkidle0" });
  await page.waitForFunction(() => window.__dp1518 && window.__dp1518.ready);
  await page.evaluate(() => (document.fonts ? document.fonts.ready : Promise.resolve()));

  const ff = spawn(FF, [
    "-y", "-hide_banner", "-loglevel", "error",
    "-f", "image2pipe", "-vcodec", "mjpeg", "-framerate", String(FPS), "-i", "pipe:0",
    "-c:v", "libx264", "-preset", "veryfast", "-crf", "17", "-pix_fmt", "yuv420p",
    "-r", String(FPS),
    range.out,
  ], { stdio: ["pipe", "ignore", "pipe"] });

  let ffErr = "";
  ff.stderr.on("data", (d) => { ffErr += d.toString(); });

  const total = range.end - range.start;
  for (let f = range.start; f < range.end; f++) {
    const t = Math.min(timeline.duration, f / FPS);
    const b64 = await page.evaluate((ts) => {
      window.__dp1518.renderAt(ts);
      const dataUrl = document.getElementById("stage").toDataURL("image/jpeg", 0.94);
      return dataUrl.slice(dataUrl.indexOf(",") + 1);
    }, t);
    const buf = Buffer.from(b64, "base64");
    if (!ff.stdin.write(buf)) {
      await new Promise((r) => ff.stdin.once("drain", r));
    }
    const done = f - range.start + 1;
    if (done % 150 === 0 || done === total) {
      const elapsed = ((Date.now() - tStart) / 1000).toFixed(1);
      const pct = ((done / total) * 100).toFixed(1);
      console.log(`[Worker ${range.id}] ${done}/${total} (${pct}%) | elapsed ${elapsed}s | errs=${errs.length}`);
    }
  }

  ff.stdin.end();
  await new Promise((resolve, reject) => {
    ff.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg worker ${range.id} exited ${code}: ${ffErr}`))));
  });
  await page.close();
  if (errs.length) throw new Error(`Worker ${range.id} browser errors: ${errs.join("; ")}`);
}

const browser = await puppeteer.launch({
  executablePath: "/tmp/chromium",
  headless: "new",
  args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
});

try {
  await Promise.all(RANGES.map((r) => runWorker(browser, r)));
} finally {
  await browser.close();
}

const concatList = path.join(TMP_DIR, "concat.txt");
fs.writeFileSync(concatList, RANGES.map((r) => `file '${r.out}'`).join("\n") + "\n");

console.log("Concatenating 2K chunks & muxing mastered medieval-to-comedy soundtrack...");
execFileSync(FF, [
  "-y", "-hide_banner", "-loglevel", "error",
  "-f", "concat", "-safe", "0", "-i", concatList,
  "-i", AUDIO,
  "-c:v", "copy", "-c:a", "copy",
  "-movflags", "+faststart",
  "-shortest",
  OUT_MP4,
]);

const sizeMB = (fs.statSync(OUT_MP4).size / 1024 / 1024).toFixed(2);
const totalSec = ((Date.now() - tStart) / 1000).toFixed(1);
console.log(`=== RENDER COMPLETE! ${OUT_MP4} (${sizeMB} MB) in ${totalSec}s ===`);
