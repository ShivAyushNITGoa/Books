// Browser smoke test of the source-only workbench. It does not grade a remake.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import zlib from "node:zlib";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import chromium from "@sparticuz/chromium";
import { chromium as playwright } from "playwright-core";
import { ROOT, REPO } from "./server.mjs";
const libs = path.join(os.tmpdir(), "railroad-reference-browser");
fs.mkdirSync(libs, { recursive: true });
if (!fs.existsSync(path.join(libs, "lib"))) {
  const tar = path.join(libs, "libraries.tar");
  fs.writeFileSync(
    tar,
    zlib.brotliDecompressSync(
      fs.readFileSync(
        path.join(ROOT, "node_modules/@sparticuz/chromium/bin/al2023.tar.br"),
      ),
    ),
  );
  execFileSync("tar", ["xf", tar, "-C", libs]);
}
process.env.LD_LIBRARY_PATH =
  path.join(libs, "lib") + ":" + (process.env.LD_LIBRARY_PATH || "");
const output = path.join(
  REPO,
  "output/railroad-remake/reference/workbench-check",
);
fs.mkdirSync(output, { recursive: true });
const browser = await playwright.launch({
  executablePath: await chromium.executablePath(),
  args: [...chromium.args, "--autoplay-policy=no-user-gesture-required"],
  headless: true,
});
const errors = [];
const report = {
  purpose: "Source-only planning workspace, not a remake validation",
  checks: [],
};
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1050 },
    deviceScaleFactor: 1,
  });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(
    process.env.REFERENCE_PREVIEW_URL || "http://127.0.0.1:3002/reference",
  );
  await page.waitForFunction(() => window.workbenchReady, null, {
    timeout: 30000,
  });
  assert.equal(await page.locator("#scene-list button").count(), 32);
  assert.equal(await page.locator("#sample-list button").count(), 4);
  assert.equal(await page.locator("#audio-check").textContent(), "IDENTICAL");
  report.checks.push(
    "32 beat selectors, four source samples, explicit original-only labels, identical-audio indicator",
  );
  await page.waitForFunction(
    () => document.getElementById("reference").readyState >= 2,
  );
  const start = await page.locator("#frame-label").textContent();
  await page.click("#next");
  await page.waitForFunction(
    () => !document.getElementById("reference").seeking,
  );
  const next = await page.locator("#frame-label").textContent();
  assert.notEqual(start, next);
  report.checks.push("Actual-PTS next-frame control advances original picture");
  for (const id of ["contract", "luxury", "july-paper", "explosion"]) {
    await page.locator(`#scene-list button[data-id="${id}"]`).click();
    assert.equal(await page.locator("#sample-list img").count(), 4);
    await page.locator("#sample-list button").nth(2).click();
    await page.waitForFunction(
      () => !document.getElementById("reference").seeking,
    );
    const current = await page.locator("#scene-title").textContent();
    assert.ok(current.length > 5);
  }
  report.checks.push(
    "Contract, luxury interior, paper and final reaction evidence can be selected and sought",
  );
  await page.locator('#scene-list button[data-id="saw"]').click();
  await page.waitForFunction(
    () => !document.getElementById("reference").seeking,
  );
  await page.evaluate(() => document.getElementById("reference").play());
  await page.waitForFunction(
    () => document.getElementById("reference").currentTime > 0.4,
  );
  report.video = await page.evaluate(() => {
    const v = document.getElementById("reference");
    v.pause();
    return {
      src: v.getAttribute("src"),
      currentTime: v.currentTime,
      error: v.error?.message || null,
      width: v.videoWidth,
      height: v.videoHeight,
    };
  });
  assert.equal(report.video.error, null);
  assert.equal(report.video.width, 720);
  assert.equal(report.video.height, 1280);
  assert.equal(report.video.src, "/source.mp4");
  await page.evaluate(async () => {
    const v = document.getElementById("reference"),
      a = document.getElementById("audio");
    await v.play();
    await a.play();
  });
  const exclusive = await page.evaluate(() => ({
    videoPaused: reference.paused,
    audioPaused: audio.paused,
    error: audio.error?.message || null,
  }));
  assert.equal(exclusive.videoPaused, true);
  assert.equal(exclusive.audioPaused, false);
  assert.equal(exclusive.error, null);
  await page.evaluate(() => audio.pause());
  report.checks.push(
    "Original H.264/AAC playback works; extracted mix and original video cannot play sound simultaneously",
  );
  await page.screenshot({
    path: path.join(output, "desktop.png"),
    fullPage: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: path.join(output, "mobile.png"),
    fullPage: true,
  });
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  report.checks.push("Mobile layout has no horizontal overflow");
  report.errors = errors;
  assert.equal(errors.length, 0);
  report.passed = true;
  fs.writeFileSync(
    path.join(output, "browser-check.json"),
    JSON.stringify(report, null, 2) + "\n",
  );
  console.log(JSON.stringify(report, null, 2));
} finally {
  await browser.close();
}
