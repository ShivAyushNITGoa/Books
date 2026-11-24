// Self-contained GitHub delivery fallback: the release upload endpoint was unavailable.
// Only the explicitly requested final review bundle enters Git; render caches stay ignored.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { unzipSync } from "fflate";
const ROOT = path.dirname(fileURLToPath(import.meta.url));
export const DELIVERY = path.join(ROOT, "delivery");
const OUT = path.resolve(ROOT, "../../output/railroad-remake");
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
export function mediaPath(name, { outputRoot = OUT } = {}) {
  const generated = path.join(outputRoot, name);
  return fs.existsSync(generated) ? generated : path.join(DELIVERY, name);
}
export function ensureDeliveryBundle({ outputRoot = OUT } = {}) {
  const movie = path.join(DELIVERY, "railroad-reconstruction.mp4");
  if (!fs.existsSync(movie)) return false;
  const publication = JSON.parse(
    fs.readFileSync(path.join(ROOT, "publication.json")),
  );
  if (sha(fs.readFileSync(movie)) !== publication.movieSHA256)
    throw Error("Bundled movie SHA-256 differs from publication manifest");
  const archive = fs.readFileSync(
    path.join(DELIVERY, "railroad-review-sheets.zip"),
  );
  if (sha(archive) !== publication.reviewArchiveSHA256)
    throw Error("Bundled comparison ZIP hash mismatch");
  const evidence = path.join(outputRoot, "render-review");
  if (!fs.existsSync(path.join(evidence, "comparison.json"))) {
    fs.mkdirSync(evidence, { recursive: true });
    const files = unzipSync(archive, {
      filter: (e) =>
        /^(review-0[1-8]\.jpg|poster\.jpg|comparison\.json)$/.test(e.name) &&
        e.originalSize < 8 * 1024 * 1024,
    });
    for (const [name, bytes] of Object.entries(files))
      fs.writeFileSync(path.join(evidence, name), bytes);
  }
  return true;
}
