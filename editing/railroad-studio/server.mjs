import http from "node:http";
import { mediaPath, ensureDeliveryBundle } from "./delivery.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
export const ROOT = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(ROOT, "../..");
const OUT = path.join(REPO, "output/railroad-remake");
const direct = {
  "/": "render-player.html",
  "/render-player.js": "render-player.js",
  "/render-player.css": "render-player.css",
  "/RENDER_REVIEW.md": "RENDER_REVIEW.md",
  "/publication.json": "publication.json",
  "/render-review": "review.html",
  "/reference": "index.html",
  "/workbench.js": "workbench.js",
  "/style.css": "style.css",
  "/scene-plan.json": "scene-plan.json",
  "/source-audit.json": "source-audit.json",
  "/PLAN.md": "PLAN.md",
  "/README.md": "README.md",
  "/RESET.json": "RESET.json",
};
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/plain; charset=utf-8",
  ".jpg": "image/jpeg",
  ".mp4": "video/mp4",
  ".m4a": "audio/mp4",
};
export function byteRange(header, size) {
  if (!header) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match || (!match[1] && !match[2])) throw new Error("Invalid range");
  let start, end;
  if (!match[1]) {
    const suffix = Number(match[2]);
    if (!suffix) throw new Error("Empty suffix");
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(match[1]);
    end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  }
  if (
    !Number.isSafeInteger(start) ||
    !Number.isSafeInteger(end) ||
    start < 0 ||
    start >= size ||
    end < start
  )
    throw new Error("Unsatisfiable range");
  return { start, end };
}
export function fileFor(url) {
  if (direct[url]) return path.join(ROOT, direct[url]);
  if (url === "/reconstruction" || url === "/reconstruction/")
    return path.join(ROOT, "production/index.html");
  if (/^\/production\/[a-z-]+\.(js|html)$/.test(url))
    return path.join(ROOT, url.slice(1));
  if (/^\/vendor\/three\.(module|core)\.js$/.test(url))
    return path.join(ROOT, "node_modules/three/build", path.basename(url));
  if (url === "/word-timings.json")
    return path.join(ROOT, "production/word-timings.json");
  if (url === "/reconstruction.mp4")
    return mediaPath("railroad-reconstruction.mp4");
  if (url === "/render-verification.json")
    return mediaPath("railroad-reconstruction.verification.json");
  if (url === "/render-review.json")
    return path.join(OUT, "render-review/comparison.json");
  if (url === "/render-poster.jpg")
    return path.join(OUT, "render-review/poster.jpg");
  if (/^\/render-review\/review-0[1-8]\.jpg$/.test(url))
    return path.join(OUT, url.slice(1));
  if (url === "/source.mp4")
    return path.join(REPO, "Why Perfect Railroads Don't Work.mp4");
  if (url === "/original-audio.m4a")
    return path.join(OUT, "audio/railroad-original.m4a");
  if (url === "/source-frames.json")
    return path.join(OUT, "reference/exhaustive/source-frames.json");
  if (url === "/inspection-60hz.json")
    return path.join(OUT, "reference/exhaustive/inspection-60hz.json");
  if (/^\/frames\/\d{4}\.jpg$/.test(url))
    return path.join(OUT, "reference/exhaustive", url.slice(1));
  if (/^\/analysis\/[a-z0-9-]+\.jpg$/.test(url))
    return path.join(OUT, "reference", url.slice(1));
  if (/^\/sequence\/\d{2}\.jpg$/.test(url))
    return path.join(OUT, "reference/exhaustive", `sequence-${url.slice(10)}`);
  return null;
}
export function serve(port = 3002) {
  ensureDeliveryBundle();
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      if (!["GET", "HEAD"].includes(req.method)) {
        res.writeHead(405, { Allow: "GET, HEAD" }).end();
        return;
      }
      let pathname;
      try {
        pathname = decodeURIComponent(
          new URL(req.url, "http://reference").pathname,
        );
      } catch {
        res.writeHead(400).end();
        return;
      }
      const file = fileFor(pathname);
      if (!file) {
        res.writeHead(404).end("Not found");
        return;
      }
      let stat;
      try {
        stat = fs.statSync(file);
        if (!stat.isFile()) throw Error();
      } catch {
        res.writeHead(404).end("Reference artifact not prepared");
        return;
      }
      const headers = {
        "Content-Type": mime[path.extname(file)] || "application/octet-stream",
        "Accept-Ranges": "bytes",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "X-Workspace-Mode":
          "reconstruction-draft-and-separate-original-reference",
      };
      let range;
      try {
        range = byteRange(req.headers.range, stat.size);
      } catch {
        res
          .writeHead(416, {
            ...headers,
            "Content-Range": `bytes */${stat.size}`,
          })
          .end();
        return;
      }
      res.writeHead(range ? 206 : 200, {
        ...headers,
        "Content-Length": range ? range.end - range.start + 1 : stat.size,
        ...(range
          ? {
              "Content-Range": `bytes ${range.start}-${range.end}/${stat.size}`,
            }
          : {}),
      });
      if (req.method === "HEAD") {
        res.end();
        return;
      }
      const stream = fs.createReadStream(file, range || {});
      stream.on("error", () => res.destroy());
      res.on("close", () => stream.destroy());
      stream.pipe(res);
    });
    server.once("error", reject);
    server.listen(port, "0.0.0.0", () => resolve(server));
  });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const server = await serve(Number(process.env.PORT || 3002));
  console.log(
    `Full rendered-movie preview on ${server.address().port}; editor /reconstruction; original /reference.`,
  );
}
