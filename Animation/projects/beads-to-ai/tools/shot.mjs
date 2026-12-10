/**
 * Frame capture for the audit.
 *
 *   node tools/shot.mjs --times 1,12.5,64 --w 1280 --h 720 --out audit/
 *
 * Loads the real preview page in headless Chromium, PAUSES the playhead, seeks
 * with window.animations.draw(t) and reads both canvases back. Never reads a
 * running film: that is how you "fix" frames that were never wrong.
 */
// puppeteer lives in a sidecar install (tools/README) so the film app stays dependency-light
const { default: puppeteer } = await import(process.env.PUPPETEER_PATH || "puppeteer");
import fs from "fs";
import path from "path";
import { spawn } from "child_process";

const argv = process.argv.slice(2);
const arg = (k, d) => {
  const i = argv.indexOf(`--${k}`);
  return i >= 0 ? argv[i + 1] : d;
};
const times = arg("times", "1").split(",").map(Number);
const W = parseInt(arg("w", "1280"), 10);
const H = parseInt(arg("h", "720"), 10);
const out = arg("out", "audit");
const url = arg("url", "http://127.0.0.1:5173/");
const scale = parseFloat(arg("scale", "1"));
const sheet = arg("sheet", ""); // optional contact-sheet filename

const CHROME = process.env.CHROME_PATH || "/tmp/chromium";
const LIBS = process.env.CHROME_LIBS || "";

fs.mkdirSync(out, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: [
    "--no-sandbox",
    "--disable-setuid-sandbox",
    "--disable-dev-shm-usage",
    "--use-gl=egl",
    "--enable-unsafe-swiftshader",
    "--hide-scrollbars",
    "--mute-audio",
    `--window-size=${W},${H}`,
  ],
  env: { ...process.env, ...(LIBS ? { LD_LIBRARY_PATH: LIBS } : {}) },
  protocolTimeout: 600000,
});

const page = await browser.newPage();
await page.setViewport({ width: W, height: H, deviceScaleFactor: scale });
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
page.on("console", (m) => {
  const t = m.text();
  if (/error|Error|failed|Failed/.test(t)) console.log("  [console]", t.slice(0, 400));
});
page.on("pageerror", (e) => console.log("  [pageerror]", String(e).slice(0, 600)));
page.on("crash", () => console.log("  [crash] page crashed"));
await page.goto(url, { waitUntil: "load", timeout: 180000 });
try {
  await page.waitForFunction("!!window.animations", { timeout: parseInt(arg("boot", "240000"), 10) });
} catch (e) {
  console.log("BOOT FAILED — capturing state");
  const info = await page.evaluate(() => ({ ready: !!window.animations, body: document.body.innerText.slice(0, 400) })).catch(() => ({}));
  console.log(JSON.stringify(info));
  await page.screenshot({ path: path.join(out, "boot_fail.png") }).catch(() => {});
  console.log(errors.slice(0, 12).join("\n"));
  await browser.close();
  process.exit(1);
}

// pause the film for deterministic capture
await page.evaluate(() => {
  const a = window.animations;
  if (a && a.pause) a.pause();
});

const info = await page.evaluate(() => window.animations.config);
console.log("film", JSON.stringify(info));

for (const t of times) {
  const t0 = Date.now();
  const dataUrl = await page.evaluate(
    async (time, w, h) => {
      const a = window.animations;
      a.setSize(w, h);
      a.draw(time);
      // let a couple of rAF ticks settle so the overlay canvas is composited
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const g = document.querySelector("canvas.gl");
      const o = document.querySelector("canvas.ov");
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const x = c.getContext("2d");
      x.drawImage(g, 0, 0, w, h);
      x.drawImage(o, 0, 0, w, h);
      return c.toDataURL("image/png");
    },
    t,
    W,
    H,
  );
  const file = path.join(out, `t_${String(t.toFixed(2)).padStart(7, "0")}.png`);
  fs.writeFileSync(file, Buffer.from(dataUrl.split(",")[1], "base64"));
  console.log(`t=${t.toFixed(2)} -> ${file} (${Date.now() - t0} ms)`);
}

console.log("errors:", errors.length ? errors.slice(0, 20) : "none");
if (errors.length) fs.writeFileSync(path.join(out, "errors.txt"), errors.join("\n"));

if (sheet) {
  const files = fs
    .readdirSync(out)
    .filter((f) => f.endsWith(".png") && f.startsWith("t_"))
    .sort();
  const cols = Math.ceil(Math.sqrt(files.length));
  const rows = Math.ceil(files.length / cols);
  const tileW = Math.floor(1920 / cols);
  const tileH = Math.floor((tileW * H) / W);
  const args = ["-y", "-hide_banner", "-loglevel", "error"];
  for (const f of files) args.push("-i", path.join(out, f));
  const filt = files
    .map((_, i) => `[${i}:v]scale=${tileW}:${tileH},drawtext=text='${files[i].replace("t_", "").replace(".png", "")}':x=6:y=6:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.5[v${i}]`)
    .join(";");
  const layout = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c2) => `${c2 * tileW}_${r * tileH}`).join("|"),
  ).join("|");
  const chain = `${filt};${files.map((_, i) => `[v${i}]`).join("")}xstack=inputs=${files.length}:layout=${layout}:fill=black[out]`;
  args.push("-filter_complex", chain, "-map", "[out]", path.join(out, sheet));
  await new Promise((res, rej) => {
    const p = spawn(process.env.FFMPEG || "ffmpeg", args, { stdio: "inherit" });
    p.on("exit", (c) => (c === 0 ? res() : rej(new Error("ffmpeg " + c))));
  });
  console.log("sheet:", path.join(out, sheet));
}

await browser.close();
