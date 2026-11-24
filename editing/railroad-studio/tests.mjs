import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { serve, byteRange, fileFor, ROOT, REPO } from "./server.mjs";
const plan = JSON.parse(fs.readFileSync(path.join(ROOT, "scene-plan.json")));
const audit = JSON.parse(fs.readFileSync(path.join(ROOT, "source-audit.json")));
test("clean plan covers original duration in 32 observed beats and 64 review windows", () => {
  assert.equal(plan.scenes.length, 32);
  assert.equal(plan.scenes[0].start, 0);
  assert.equal(plan.scenes.at(-1).end, audit.sourceDuration);
  const windows = plan.scenes.flatMap((s) => s.reviewWindows);
  assert.equal(windows.length, 64);
  assert.equal(new Set(windows.map((w) => w.id)).size, 64);
  windows.forEach((w, i) => {
    assert.ok(w.end > w.start);
    if (i) assert.ok(Math.abs(w.start - windows[i - 1].end) < 1e-7);
    assert.match(w.meaning, /not a mandatory hard cut/);
  });
  plan.scenes.forEach((s, i) => {
    if (i) assert.equal(s.start, plan.scenes[i - 1].end);
    assert.equal(s.productionStatus, "not started");
    assert.equal(s.fidelityStatus, "unreviewed");
    assert.ok(s.transitionIn);
  });
});
test("all 128 source samples have real PTS, frame indices and substantive source observations", () => {
  for (const s of plan.scenes) {
    assert.equal(s.samples.length, 4);
    for (const key of [
      "observedAction",
      "cameraAndComposition",
      "characterPerformance",
      "requiredDetails",
    ])
      assert.ok(s[key].length > 30, `${s.id}: ${key}`);
    for (const sample of s.samples) {
      assert.ok(sample.sourceIndex >= 0 && sample.sourceIndex < 1955);
      assert.ok(sample.actualPTS <= sample.requestedTime + 1e-6);
      assert.ok(sample.requestedTime - sample.actualPTS < 0.034);
      assert.equal(
        sample.frameUrl,
        `/frames/${String(sample.sourceIndex).padStart(4, "0")}.jpg`,
      );
    }
  }
});
test("fresh audit transparently distinguishes source pictures from 60 Hz holds and preserves AAC", () => {
  assert.equal(audit.decodedPictures, 1955);
  assert.ok([0, 1955].includes(audit.preservedPixelHashesReverified));
  assert.equal(audit.inspectionSamples, 3916);
  assert.equal(audit.heldSamples, 1961);
  assert.equal(audit.distinctSourcePictures, 1955);
  assert.equal(audit.sequentialSheets, 17);
  assert.equal(audit.audioPayloadIdentical, true);
  assert.deepEqual(audit.originalMixedAudio, audit.extractedMixedAudio);
  assert.equal(audit.originalMixedAudio.packets, 2809);
  assert.equal(
    createHash("sha256")
      .update(fs.readFileSync(path.join(REPO, audit.source)))
      .digest("hex"),
    audit.sourceSHA256,
  );
});
test("original sample files exist after preparation", (t) => {
  const frames = fileFor("/frames/0000.jpg");
  if (!fs.existsSync(frames)) {
    t.skip("Run analyze_source.py to prepare ignored source evidence");
    return;
  }
  for (const s of plan.scenes) {
    for (const sample of s.samples)
      assert.ok(fs.existsSync(fileFor(sample.frameUrl)));
    assert.ok(fs.existsSync(fileFor(s.contactSheetUrl)));
  }
});
test("rejected railroad animation source and revision outputs are gone", () => {
  for (const name of [
    "video.js",
    "world.js",
    "head3d.js",
    "continuous-world.js",
    "storyboard.json",
    "render.mjs",
    "analysis",
  ])
    assert.equal(fs.existsSync(path.join(ROOT, name)), false, name);
  for (const name of [
    "review",
    "continuous-review",
    "character-direction-v3",
    "character-direction-v4",
    "crew-final",
    "picture.mp4.partial.mp4",
    "test.mp4",
  ])
    assert.equal(
      fs.existsSync(path.join(REPO, "output/railroad-remake", name)),
      false,
      name,
    );
});
test("media range parsing supports bounded, open and suffix requests and rejects invalid ranges", () => {
  assert.deepEqual(byteRange("bytes=3-8", 10), { start: 3, end: 8 });
  assert.deepEqual(byteRange("bytes=8-", 10), { start: 8, end: 9 });
  assert.deepEqual(byteRange("bytes=-3", 10), { start: 7, end: 9 });
  assert.deepEqual(byteRange("bytes=0-100", 10), { start: 0, end: 9 });
  for (const range of [
    "bytes=12-",
    "bytes=7-2",
    "bytes=-0",
    "bytes=",
    "bytes=0-1,4-5",
  ])
    assert.throws(() => byteRange(range, 10));
});
test("reference workbench serves source, plan and exact ranges, not old remakes or arbitrary files", async () => {
  const server = await serve(0),
    base = `http://127.0.0.1:${server.address().port}`;
  try {
    const page = await fetch(base + "/reference");
    assert.equal(page.status, 200);
    assert.equal(
      page.headers.get("X-Workspace-Mode"),
      "reconstruction-draft-and-separate-original-reference",
    );
    assert.match(await page.text(), /Original-reference workbench/);
    const production = await fetch(base + "/");
    assert.match(
      await production.text(),
      /Full rendered reconstruction review movie/,
    );
    assert.equal((await fetch(base + "/production/app.js")).status, 200);
    assert.equal((await fetch(base + "/vendor/three.module.js")).status, 200);
    const r = await fetch(base + "/source.mp4", {
      headers: { Range: "bytes=0-63" },
    });
    assert.equal(r.status, 206);
    assert.equal((await r.arrayBuffer()).byteLength, 64);
    const head = await fetch(base + "/source.mp4", { method: "HEAD" });
    assert.equal(head.status, 200);
    assert.equal((await head.arrayBuffer()).byteLength, 0);
    assert.equal(head.headers.get("Cache-Control"), "no-store");
    assert.equal(
      (
        await fetch(base + "/source.mp4", {
          headers: { Range: "bytes=999999999-" },
        })
      ).status,
      416,
    );
    const data = await fetch(base + "/scene-plan.json");
    assert.equal((await data.json()).scenes.length, 32);
    for (const url of [
      "/video.js",
      "/media/railroad-reimagined.mp4",
      "/../.git/config",
      "/frames/%2e%2e%2f.git/config",
      "/frames/0000.jpg/../server.mjs",
      "/analysis/../../.git/config",
    ])
      assert.equal((await fetch(base + url)).status, 404, url);
    assert.equal((await fetch(base + "/", { method: "POST" })).status, 405);
  } finally {
    server.close();
  }
});

test("tracked delivery is hash-verified and restores a clean-output checkout without downloads", async () => {
  const { ensureDeliveryBundle, mediaPath, DELIVERY } = await import(
    "./delivery.mjs"
  );
  const os = await import("node:os");
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "railroad-clean-output-"));
  try {
    assert.equal(ensureDeliveryBundle({ outputRoot: temp }), true);
    assert.equal(
      mediaPath("railroad-reconstruction.mp4", { outputRoot: temp }),
      path.join(DELIVERY, "railroad-reconstruction.mp4"),
    );
    const files = fs.readdirSync(path.join(temp, "render-review"));
    assert.equal(
      files.filter((name) => /^review-0[1-8]\.jpg$/.test(name)).length,
      8,
    );
    assert.ok(files.includes("poster.jpg"));
    const evidence = JSON.parse(
      fs.readFileSync(path.join(temp, "render-review/comparison.json")),
    );
    assert.equal(evidence.reviewWindows.length, 64);
    assert.equal(evidence.visualApproval, false);
    assert.equal(Object.keys(evidence.notes).length, 32);
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
});
