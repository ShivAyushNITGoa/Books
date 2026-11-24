import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import zlib from "node:zlib";
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import chromium from "@sparticuz/chromium";
import { chromium as playwright } from "playwright-core";
import { ROOT, REPO } from "./server.mjs";
export async function launch() {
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
  return playwright.launch({
    executablePath: await chromium.executablePath(),
    args: [...chromium.args, "--autoplay-policy=no-user-gesture-required"],
    headless: true,
  });
}
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const out = path.join(REPO, "output/railroad-remake/production-check");
  fs.mkdirSync(out, { recursive: true });
  const browser = await launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 1050 },
      deviceScaleFactor: 1,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("http://127.0.0.1:3002/reconstruction");
    await page.waitForFunction(
      () => window.reconstructionReady || window.reconstructionError,
      null,
      { timeout: 90000 },
    );
    assert.equal(
      await page.evaluate(() => window.reconstructionError),
      undefined,
    );
    const metrics = [];
    const plan = JSON.parse(
      fs.readFileSync(path.join(ROOT, "scene-plan.json")),
    );
    const samples = process.argv.includes("--all")
      ? Array.from({ length: 55 }, (_, i) => i / 30)
      : [0.06, 0.6, 1.2, 1.76];
    for (const [i, t] of samples.entries()) {
      metrics.push(
        await page.evaluate((t) => window.renderReconstruction(t), t),
      );
      assert.ok(Math.abs(metrics.at(-1).time - t) < 1e-8);
      assert.equal(metrics.at(-1).beat, "saw");
      const c = metrics.at(-1).contactConstraints;
      for (let k = 0; k < 2; k++)
        assert.ok(
          Math.hypot(...c.grips[k].map((v, j) => v - c.hands[k][j])) < 1e-8,
        );
      assert.ok(
        Math.hypot(...c.blade.map((v, j) => v - c.railContact[j])) < 0.001,
      );
      await page
        .locator("#picture")
        .screenshot({
          path: path.join(out, `shot-${String(i).padStart(2, "0")}.png`),
        });
      console.log(t, JSON.stringify(metrics.at(-1)));
    }
    await page.screenshot({ path: path.join(out, "viewer.png") });
    assert.deepEqual(errors, []);
    assert.equal(await page.locator("#beats button").count(), 32);
    assert.equal(
      await page.evaluate(() => window.railroad.timeline.windows.length),
      64,
    );
    fs.writeFileSync(
      path.join(out, "browser-check.json"),
      JSON.stringify(
        {
          errors,
          metrics,
          scope:
            "Opening repair technical/contact checks only; no full-sequence or fidelity approval",
        },
        null,
        2,
      ),
    );
  } finally {
    await browser.close();
  }
}
