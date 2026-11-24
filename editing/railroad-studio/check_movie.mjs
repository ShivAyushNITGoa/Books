// Validate the actual complete MP4 in the root preview, not the live scene editor.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { launch } from "./check_production.mjs";
import { REPO } from "./server.mjs";
const out = path.join(REPO, "output/railroad-remake/render-review");
fs.mkdirSync(out, { recursive: true });
const browser = await launch(),
  errors = [],
  report = {
    scope:
      "Actual full rendered MP4 playback and delivery; not artistic fidelity",
    checks: [],
    windows: [],
  };
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1050 },
    deviceScaleFactor: 1,
  });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://127.0.0.1:3002/");
  await page.waitForFunction(
    () => window.renderPlayerReady && window.renderPlayer.movieReady,
    null,
    { timeout: 60000 },
  );
  await page.waitForFunction(
    () => document.getElementById("movie").readyState >= 2,
  );
  assert.equal(await page.locator("canvas").count(), 0);
  assert.equal(await page.locator("video").count(), 1);
  assert.equal(await page.locator("audio").count(), 0);
  assert.equal(await page.locator("#windows button").count(), 64);
  assert.equal(
    await page.locator("#movie").getAttribute("src"),
    "/reconstruction.mp4",
  );
  const media = await page.evaluate(() => {
    const v = document.getElementById("movie");
    return {
      width: v.videoWidth,
      height: v.videoHeight,
      duration: v.duration,
      error: v.error?.message || null,
    };
  });
  assert.equal(media.width, 540);
  assert.equal(media.height, 960);
  assert.ok(Math.abs(media.duration - 65.258186) < 0.034);
  assert.equal(media.error, null);
  report.media = media;
  report.checks.push(
    "Root is the complete 540×960 rendered MP4, not original footage, a 1.83s clip, or a WebGL loop",
  );
  const windows = await page.evaluate(() => window.renderPlayer.windows);
  for (const w of windows) {
    await page.evaluate(
      (t) => {
        document.getElementById("movie").currentTime = t;
      },
      (w.start + w.end) / 2,
    );
    await page.waitForFunction(
      (t) => {
        const v = document.getElementById("movie");
        return !v.seeking && Math.abs(v.currentTime - t) < 0.06;
      },
      (w.start + w.end) / 2,
    );
    report.windows.push({
      id: w.id,
      time: await page.locator("#movie").evaluate((v) => v.currentTime),
    });
  }
  report.checks.push(
    "All 64 rendered review windows can be sought, including the final reaction",
  );
  await page.evaluate(() => {
    const v = document.getElementById("movie");
    v.currentTime = 0.1;
  });
  await page.waitForFunction(() => !document.getElementById("movie").seeking);
  await page.locator("#movie").evaluate((v) => v.play());
  await page.waitForFunction(
    () => document.getElementById("movie").currentTime > 0.6,
  );
  await page.locator("#movie").evaluate((v) => v.pause());
  report.checks.push(
    "Actual H.264/AAC movie playback advances without media errors",
  );
  await page.selectOption("#mode", "original");
  await page.waitForFunction(() => {
    const v = document.getElementById("movie");
    return v.getAttribute("src") === "/source.mp4" && v.readyState >= 2;
  });
  assert.match(
    await page.locator("#badge").textContent(),
    /ORIGINAL REFERENCE/,
  );
  await page.selectOption("#mode", "new");
  await page.waitForFunction(() => {
    const v = document.getElementById("movie");
    return v.getAttribute("src") === "/reconstruction.mp4" && v.readyState >= 2;
  });
  report.checks.push(
    "Original/new comparison uses one mutually exclusive player with explicit labeling and no doubled audio",
  );
  await page.locator("#movie").evaluate((v) => {
    v.currentTime = 0.6;
  });
  await page.waitForFunction(() => !document.getElementById("movie").seeking);
  let ratio = await page
    .locator("#movie")
    .evaluate((v) => v.clientWidth / v.clientHeight);
  assert.ok(Math.abs(ratio - 9 / 16) < 0.002);
  await page.screenshot({ path: path.join(out, "movie-desktop.png") });
  await page.setViewportSize({ width: 390, height: 844 });
  ratio = await page
    .locator("#movie")
    .evaluate((v) => v.clientWidth / v.clientHeight);
  assert.ok(Math.abs(ratio - 9 / 16) < 0.002);
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
    true,
  );
  await page.screenshot({ path: path.join(out, "movie-mobile.png") });
  report.checks.push(
    "Desktop/mobile preserve native 9:16 and mobile has no horizontal overflow",
  );
  const bytes = await page.request.get(
    "http://127.0.0.1:3002/reconstruction.mp4",
    { headers: { Range: "bytes=0-127" } },
  );
  assert.equal(bytes.status(), 206);
  assert.equal((await bytes.body()).length, 128);
  assert.equal(await page.locator("#download").isVisible(), true);
  report.checks.push(
    "Published MP4 supports byte-range seeking and its download link is available",
  );
  assert.deepEqual(errors, []);
  report.errors = errors;
  report.status = "passed";
  fs.writeFileSync(
    path.join(out, "movie-browser-check.json"),
    JSON.stringify(report, null, 2),
  );
  console.log(
    JSON.stringify(
      {
        status: report.status,
        checks: report.checks,
        windows: report.windows.length,
        media: report.media,
        errors,
      },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
}
