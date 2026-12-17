import http from "http";
import fs from "fs";
import path from "path";

const PORT = Number(process.env.PORT || 4210);
const DEFAULT_PAGE = process.env.DEFAULT_PAGE || "src/prologue-preview.html";
const ROOT = path.resolve("rise-of-dr-doom");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js":   "application/javascript; charset=utf-8",
  ".mjs":  "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png":  "image/png",
  ".jpg":  "image/jpeg",
  ".mp3":  "audio/mpeg",
  ".m4a":  "audio/mp4",
  ".mp4":  "video/mp4",
  ".css":  "text/css; charset=utf-8"
};

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
  if (urlPath === "/__build_version") {
    const srcDir = path.join(ROOT, "src");
    let maxMtime = 0;
    try {
      for (const f of fs.readdirSync(srcDir)) {
        const st = fs.statSync(path.join(srcDir, f));
        if (st.mtimeMs > maxMtime) maxMtime = st.mtimeMs;
      }
    } catch {}
    res.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0"
    });
    res.end(JSON.stringify({ version: Math.floor(maxMtime) }));
    return;
  }

  const rel = urlPath === "/" ? DEFAULT_PAGE : urlPath.replace(/^\/+/, "");
  const filePath = path.join(ROOT, rel);

  if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not found");
    return;
  }

  const stat = fs.statSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME[ext] || "application/octet-stream";

  // Support HTTP Byte-Range for smooth audio/video scrubbing!
  const range = req.headers.range;
  if (range) {
    const [startStr, endStr] = range.replace(/bytes=/, "").split("-");
    const start = parseInt(startStr, 10);
    const end = endStr ? parseInt(endStr, 10) : stat.size - 1;
    res.writeHead(206, {
      "Content-Range": `bytes ${start}-${end}/${stat.size}`,
      "Accept-Ranges": "bytes",
      "Content-Length": end - start + 1,
      "Content-Type": mime,
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
      "Pragma": "no-cache",
      "Expires": "0"
    });
    fs.createReadStream(filePath, { start, end }).pipe(res);
    return;
  }

  res.writeHead(200, {
    "Content-Length": stat.size,
    "Accept-Ranges": "bytes",
    "Content-Type": mime,
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
    "Pragma": "no-cache",
    "Expires": "0"
  });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Rise of Dr. Doom Prologue Preview listening on http://0.0.0.0:${PORT}/`);
});
