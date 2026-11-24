// Technical opening-repair gate. Does not certify artistic/reference fidelity.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { launch } from "./check_production.mjs";
import { REPO } from "./server.mjs";
const out = path.join(REPO, "output/railroad-remake/production-check");
fs.mkdirSync(out, { recursive: true });
const browser = await launch(),
  report = {
    scope:
      "Opening repair only (0–1.83 s); full draft rejected; no visual approval",
    checks: [],
    samples: [],
  },
  errors = [];
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
  });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://127.0.0.1:3002/reconstruction?opening=1");
  await page.waitForFunction(
    () => window.reconstructionReady || window.reconstructionError,
    null,
    { timeout: 90000 },
  );
  assert.equal(
    await page.evaluate(() => window.reconstructionError),
    undefined,
  );
  assert.equal(await page.locator("#view").inputValue(), "new");
  assert.equal(await page.locator("#beats button:enabled").count(), 1);
  assert.equal(await page.locator("#beats button:disabled").count(), 31);
  assert.equal(await page.locator("#seek").getAttribute("max"), "1.83");
  const desktopRatio = await page
    .locator("#picture")
    .evaluate((e) => e.clientWidth / e.clientHeight);
  assert.ok(Math.abs(desktopRatio - 9 / 16) < 0.002);
  report.checks.push(
    "Desktop picture preserves 9:16 instead of stretching the render",
  );
  report.checks.push(
    "Root preview clearly limits repair to 0–1.83s; other 31 beats disabled; no full-movie download",
  );
  for (let frame = 0; frame < 55; frame++) {
    const result = await page.evaluate((t) => {
      const m = window.renderReconstruction(t);
      let finite = true,
        hasVideoTexture = false;
      window.railroad.scene.traverse((o) => {
        if (!o.matrixWorld.elements.every(Number.isFinite)) finite = false;
        const materials = Array.isArray(o.material) ? o.material : [o.material];
        for (const a of materials)
          if (a?.map?.isVideoTexture) hasVideoTexture = true;
      });
      const head = window.railroad.opening.head
        .getWorldPosition(window.railroad.camera.position.clone())
        .project(window.railroad.camera);
      return {
        metric: structuredClone(m),
        finite,
        hasVideoTexture,
        head: { x: head.x, y: head.y },
      };
    }, frame / 30);
    assert.equal(result.metric.beat, "saw");
    assert.ok(Math.abs(result.metric.time - frame / 30) < 1e-8);
    assert.equal(result.finite, true);
    assert.equal(result.hasVideoTexture, false);
    const c = result.metric.contactConstraints;
    for (let hand = 0; hand < 2; hand++)
      assert.ok(
        Math.hypot(...c.grips[hand].map((v, i) => v - c.hands[hand][i])) < 1e-8,
      );
    assert.ok(
      Math.hypot(...c.blade.map((v, i) => v - c.railContact[i])) < 0.001,
    );
    assert.ok(Math.abs(result.head.x) < 1 && Math.abs(result.head.y) < 1);
    report.samples.push(result.metric);
  }
  report.checks.push(
    "All 55 opening frames: finite geometry, head inside picture, no video texture, both hands on real grips, saw edge within 1mm of steel surface",
  );
  const clamped = await page.evaluate(
    () => window.renderReconstruction(60).time,
  );
  assert.ok(clamped < 1.83);
  report.checks.push(
    "Seeking beyond the enabled repair cannot display the rejected remainder",
  );
  await page.evaluate(() => window.renderReconstruction(0.6));
  await page.screenshot({ path: path.join(out, "delivery-desktop.png") });
  await page.evaluate(() => window.renderReconstruction(0.05));
  await page.click("#play");
  await page.waitForFunction(
    () => window.repairPlayback.currentTime > 0.2,
    null,
    { timeout: 15000 },
  );
  const current = await page.evaluate(() => {
    const t = window.repairPlayback.currentTime;
    window.repairPlayback.pause();
    return t;
  });
  assert.ok(current > 0.2 && current <= 1.83);
  await page.selectOption("#view", "source");
  assert.equal(
    await page.evaluate(() => document.getElementById("reference").muted),
    true,
  );
  await page.selectOption("#view", "new");
  assert.equal(
    await page.evaluate(() => document.getElementById("reference").paused),
    true,
  );
  report.checks.push(
    "Original-audio playback advances; comparison video is muted and stops when returning to repair",
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.renderReconstruction(0.6));
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
    true,
  );
  await page.screenshot({ path: path.join(out, "delivery-mobile.png") });
  const mobileRatio = await page
    .locator("#picture")
    .evaluate((e) => e.clientWidth / e.clientHeight);
  assert.ok(Math.abs(mobileRatio - 9 / 16) < 0.002);
  report.checks.push(
    "390px mobile viewport has no horizontal overflow and preserves 9:16",
  );
  const response = await page.request.get("http://127.0.0.1:3002/reference");
  assert.equal(response.status(), 200);
  assert.match(await response.text(), /Original-reference workbench/);
  assert.deepEqual(errors, []);
  report.checks.push(
    "Original reference remains separately accessible; no JavaScript page errors",
  );
  report.browserErrors = errors;
  report.status = "technical checks passed; visual match still unapproved";
  fs.writeFileSync(
    path.join(out, "delivery-check.json"),
    JSON.stringify(report, null, 2),
  );
  console.log(
    JSON.stringify(
      {
        status: report.status,
        checks: report.checks,
        samples: report.samples.length,
        browserErrors: errors,
      },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
}
