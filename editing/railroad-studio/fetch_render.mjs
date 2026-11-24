// Download the published review asset without adding generated video to Git history.
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { ROOT, REPO } from "./server.mjs";
import { unzipSync } from "fflate";
const publication = JSON.parse(
  fs.readFileSync(path.join(ROOT, "publication.json")),
);
if (!publication.releaseURL || !publication.movieSHA256)
  throw Error("No verified movie publication is recorded yet.");
const out = path.join(REPO, "output/railroad-remake");
fs.mkdirSync(out, { recursive: true });
execFileSync(
  "gh",
  [
    "release",
    "download",
    publication.releaseTag,
    "--repo",
    publication.repository,
    "--pattern",
    "railroad-reconstruction.mp4",
    "--pattern",
    "railroad-reconstruction.verification.json",
    "--pattern",
    "railroad-review-sheets.zip",
    "--dir",
    out,
    "--clobber",
  ],
  { stdio: "inherit" },
);
const movie = path.join(out, "railroad-reconstruction.mp4");
const sha = createHash("sha256").update(fs.readFileSync(movie)).digest("hex");
if (sha !== publication.movieSHA256)
  throw Error("Downloaded movie SHA-256 differs from publication manifest");
const evidence = path.join(out, "render-review");
fs.mkdirSync(evidence, { recursive: true });
const files = unzipSync(fs.readFileSync(path.join(out, "railroad-review-sheets.zip")), {
  filter: entry => /^(review-0[1-8]\.jpg|poster\.jpg|comparison\.json)$/.test(entry.name) && entry.originalSize < 8 * 1024 * 1024,
});
for (const [name, bytes] of Object.entries(files)) fs.writeFileSync(path.join(evidence, name), bytes);
console.log("Verified full review movie:", movie);
console.log("Comparison evidence extracted:", evidence);
