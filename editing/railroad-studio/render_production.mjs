// Deterministic offline review render. Never uses original picture frames.
// Output is a reconstruction draft; passing export checks is not fidelity approval.
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { launch } from "./check_production.mjs";
import { REPO } from "./server.mjs";
const width = Number(process.env.RENDER_WIDTH || 540),
  fps = 30,
  duration = 65.258186;
const frameLimit = Number(
  process.env.RENDER_FRAMES || Math.ceil(duration * fps),
);
const out = path.join(REPO, "output/railroad-remake");
fs.mkdirSync(out, { recursive: true });
const output =
  frameLimit < 1958
    ? path.join(out, "render-benchmark.mp4")
    : path.join(out, "railroad-reconstruction.mp4");
const temp = output.replace(".mp4", ".partial.mp4");
const ffmpeg =
  process.env.FFMPEG_PATH ||
  (fs.existsSync(path.join(REPO, ".cache/bin/ffmpeg"))
    ? path.join(REPO, ".cache/bin/ffmpeg")
    : "ffmpeg");
const browser = await launch();
let encoder,
  errors = [],
  log = "";
try {
  const page = await browser.newPage({
    viewport: { width, height: Math.round((width * 16) / 9) },
    deviceScaleFactor: 1,
  });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://127.0.0.1:3002/reconstruction?export=1");
  await page.waitForFunction(
    () => window.reconstructionReady || window.reconstructionError,
    null,
    { timeout: 90000 },
  );
  const error = await page.evaluate(() => window.reconstructionError);
  if (error) throw Error(error);
  const scope = await page.evaluate(
    () => window.railroad.reviewEnd || 65.258186,
  );
  if (frameLimit / fps > scope + 1 / fps)
    throw Error(
      `Full export blocked: only the ${scope}-second opening repair is enabled and it has not been visually approved.`,
    );
  await page.evaluate((w) => {
    window.renderReconstruction(0, w);
    window.exportCanvas = document.createElement("canvas");
    window.exportCanvas.width = w;
    window.exportCanvas.height = Math.round((w * 16) / 9);
    window.exportFrame = (t) => {
      window.renderReconstruction(t);
      const c = window.exportCanvas,
        g = c.getContext("2d");
      g.drawImage(document.getElementById("canvas"), 0, 0);
      const text = document.getElementById("caption").textContent;
      if (text) {
        g.font = `bold ${w * 0.064}px Arial`;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.lineJoin = "round";
        g.lineWidth = w * 0.013;
        g.strokeStyle = "#111";
        g.strokeText(text, w / 2, c.height * 0.714);
        g.fillStyle = "#fff";
        g.fillText(text, w / 2, c.height * 0.714);
      }
      return c.toDataURL("image/jpeg", 0.96).split(",")[1];
    };
  }, width);
  encoder = spawn(
    ffmpeg,
    [
      "-hide_banner",
      "-loglevel",
      "warning",
      "-y",
      "-f",
      "image2pipe",
      "-vcodec",
      "mjpeg",
      "-framerate",
      String(fps),
      "-i",
      "pipe:0",
      "-i",
      path.join(out, "audio/railroad-original.m4a"),
      "-map",
      "0:v:0",
      "-map",
      "1:a:0",
      "-c:v",
      "libx264",
      "-preset",
      "fast",
      "-crf",
      "18",
      "-pix_fmt",
      "yuv420p",
      "-c:a",
      "copy",
      "-t",
      String(Math.min(frameLimit / fps, duration)),
      "-movflags",
      "+faststart",
      temp,
    ],
    { stdio: ["pipe", "ignore", "pipe"] },
  );
  encoder.stderr.on("data", (d) => {
    log += d;
  });
  encoder.stdin.on("error", (e) => errors.push("Encoder pipe: " + e.message));
  const start = Date.now();
  for (let i = 0; i < frameLimit; i++) {
    if (errors.length) throw Error(errors.join("\n"));
    const jpeg = await page.evaluate((t) => window.exportFrame(t), i / fps);
    if (!encoder.stdin.write(Buffer.from(jpeg, "base64")))
      await once(encoder.stdin, "drain");
    if (i % 60 === 0 || i === frameLimit - 1)
      console.log(
        `Frame ${i + 1}/${frameLimit} · ${((Date.now() - start) / 1000).toFixed(1)} s elapsed · ${width}p`,
      );
  }
  encoder.stdin.end();
  const [code] = await once(encoder, "close");
  if (code !== 0) throw Error(`FFmpeg ${code}: ${log}`);
  fs.renameSync(temp, output);
  fs.writeFileSync(
    output.replace(".mp4", ".render.json"),
    JSON.stringify(
      {
        kind: "new reconstruction draft, not source footage",
        width,
        height: Math.round((width * 16) / 9),
        fps,
        frames: frameLimit,
        duration: Math.min(frameLimit / fps, duration),
        audio: "original AAC stream copied without re-encoding",
        renderSeconds: (Date.now() - start) / 1000,
        browserErrors: errors,
        encoderLog: log,
      },
      null,
      2,
    ),
  );
  console.log(`Saved ${output}`);
} finally {
  if (encoder && encoder.exitCode === null) encoder.kill("SIGTERM");
  await browser.close();
}
