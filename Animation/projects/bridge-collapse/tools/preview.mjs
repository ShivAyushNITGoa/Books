#!/usr/bin/env node
// Preview server for the finished film. Serves delivery/ with HTTP range support
// so the browser video element can seek and scrub instead of re-downloading.
import {createServer} from 'node:http';
import {createReadStream, statSync, existsSync, readdirSync} from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const DIR = path.join(ROOT, 'delivery');
const PORT = Number(process.env.PORT || 3455);

const MIME = {
  '.mp4':'video/mp4', '.png':'image/png', '.jpg':'image/jpeg', '.ico':'image/x-icon',
  '.html':'text/html; charset=utf-8', '.json':'application/json', '.txt':'text/plain; charset=utf-8',
  '.srt':'text/plain; charset=utf-8', '.vtt':'text/vtt; charset=utf-8', '.wav':'audio/wav', '.mp3':'audio/mpeg',
};

const FILM = process.env.FILM
  || (existsSync(path.join(DIR,'bridge-collapse-2k.mp4')) ? 'bridge-collapse-2k.mp4'
                                                          : 'bridge-collapse-720p.mp4');

const PAGE = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>How do bridges avoid collapsing — preview</title>
<style>
  :root{--amber:#f8a72b;--navy:#16233f;--ink:#e9eef6}
  *{box-sizing:border-box}
  html,body{margin:0;height:100%}
  body{background:#0d1117;color:var(--ink);font:15px/1.5 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;
       display:flex;flex-direction:column}
  header{display:flex;align-items:center;gap:14px;padding:16px 22px;border-bottom:1px solid #1e2733}
  header img{width:40px;height:40px;border-radius:50%;flex:0 0 auto}
  h1{font-size:15px;margin:0;font-weight:600;letter-spacing:.01em}
  .sub{font-size:12.5px;color:#8b98a9;margin:0}
  main{flex:1;display:grid;place-items:center;padding:22px}
  .player{width:100%;max-width:1180px}
  video{width:100%;max-height:calc(100vh - 230px);background:#000;border-radius:10px;display:block}
  .meta{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
  .chip{background:#161d27;border:1px solid #232c3a;border-radius:999px;padding:5px 12px;font-size:12.5px;color:#b7c3d2}
  .chip b{color:var(--amber);font-weight:600}
  footer{padding:10px 22px 18px;font-size:12px;color:#6f7c8d}
  code{background:#161d27;padding:1px 5px;border-radius:4px;color:#a9b6c6}
</style></head>
<body>
<header>
  <img src="/logo-circle.png" alt="Animation Jsx">
  <div>
    <h1>How do bridges avoid collapsing under thousands of cars?</h1>
    <p class="sub">Mr. Syn — 2D + 2.5D explainer</p>
  </div>
</header>
<main><div class="player">
  <video id="v" controls playsinline preload="metadata" src="/${FILM}"></video>
  <div class="meta">
    <span class="chip"><b>11:35</b> runtime</span>
    <span class="chip"><b>1280×720</b> 24 fps</span>
    <span class="chip"><b>−14.0 LUFS</b> / −0.8 dBTP</span>
    <span class="chip"><b>172</b> shots · 14.8 cuts/min</span>
    <span class="chip"><b>34</b> scenes</span>
  </div>
  <div class="meta">
    <a class="chip" href="/${FILM}" download style="text-decoration:none">Download MP4</a>
    <a class="chip" href="/captions.vtt" style="text-decoration:none">Captions (WebVTT)</a>
  </div>
</div></main>
<footer>Burn-in captions are baked into the picture. Because a soft subtitle track is also produced,
you can publish a clean version from <code>delivery/</code> without a re-render.</footer>
<script>
  // remember the playback position across reloads, and show keyboard hints once
  const v = document.getElementById('v');
  const KEY = 'bridge-preview-t';
  v.addEventListener('loadedmetadata', () => {
    const t = parseFloat(localStorage.getItem(KEY) || '0');
    if (t > 2 && t < v.duration - 4) v.currentTime = t;
  });
  v.addEventListener('timeupdate', () => {
    if (v.currentTime % 4 < 0.3) localStorage.setItem(KEY, String(v.currentTime));
  });
</script>
</body></html>`;

const server = createServer((req, res) => {
  const url = decodeURIComponent((req.url || '/').split('?')[0]);
  if (url === '/' || url === '/index.html') {
    res.writeHead(200, {'content-type':MIME['.html'], 'cache-control':'no-store'});
    return res.end(PAGE);
  }
  const safe = path.normalize(url).replace(/^(\.\.[/\\])+/, '');
  const file = path.join(DIR, safe);
  if (!file.startsWith(DIR) || !existsSync(file) || !statSync(file).isFile()) {
    res.writeHead(404, {'content-type':'text/plain'});
    return res.end('not found: ' + url + '\navailable: ' + readdirSync(DIR).join(', '));
  }
  const size = statSync(file).size;
  const type = MIME[path.extname(file).toLowerCase()] || 'application/octet-stream';
  const range = req.headers.range;
  if (range) {
    // byte ranges are what let the video element seek without refetching
    const m = /bytes=(\d*)-(\d*)/.exec(range);
    let start = m && m[1] ? parseInt(m[1], 10) : 0;
    let end = m && m[2] ? parseInt(m[2], 10) : size - 1;
    if (isNaN(start)) start = 0;
    if (isNaN(end) || end >= size) end = size - 1;
    if (start > end) { res.writeHead(416, {'content-range':`bytes */${size}`}); return res.end(); }
    res.writeHead(206, {
      'content-type':type, 'accept-ranges':'bytes',
      'content-range':`bytes ${start}-${end}/${size}`,
      'content-length':end-start+1, 'cache-control':'no-store',
    });
    return createReadStream(file, {start, end}).pipe(res);
  }
  res.writeHead(200, {
    'content-type':type, 'content-length':size, 'accept-ranges':'bytes', 'cache-control':'no-store',
  });
  createReadStream(file).pipe(res);
});

server.listen(PORT, '0.0.0.0', () => {
  const s = statSync(path.join(DIR, FILM));
  console.log(`preview: http://0.0.0.0:${PORT}/`);
  console.log(`film:    /${FILM}  (${(s.size/1e6).toFixed(1)} MB, range requests enabled)`);
});
