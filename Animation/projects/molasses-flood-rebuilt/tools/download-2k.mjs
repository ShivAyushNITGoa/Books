#!/usr/bin/env node
/**
 * Download page for the 2K narrated master, meant to be opened inside
 * Arena's authenticated Live Preview (workspace URLs 403 elsewhere).
 *
 * Flow: "Prepare download" streams the file into the page with a real byte
 * progress bar. Saving offers three strategies because preview iframes may
 * restrict scripted downloads: a direct attachment link, the prepared in-
 * memory blob, and a top-frame navigation to the attachment URL (the
 * server always answers with Content-Disposition: attachment).
 */
import http from 'node:http';
import {createReadStream, statSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const file = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '../delivery/molasses-flood-rebuilt-narrated-2k.mp4');
const size = statSync(file).size;
const port = Number(process.env.PORT || 3444);
const name = 'molasses-flood-rebuilt-narrated-2k.mp4';

const HTML = `<!doctype html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Download finished 2K video</title>
<style>
  body{margin:0;min-height:100vh;display:grid;place-items:center;background:#101a2e;color:#e8eefc;
       font:16px/1.55 system-ui,-apple-system,sans-serif}
  main{width:min(92vw,560px);background:#16233d;border:1px solid #2b3d63;border-radius:14px;padding:28px 30px}
  h1{margin:0 0 14px;font-size:30px;letter-spacing:-.02em}
  .project{color:#9fb4dd;font-size:15px;margin:0}
  .spec{color:#cfdcff;font-size:17px;margin:6px 0 14px;font-variant-numeric:tabular-nums}
  .note{color:#8fa3c9;font-size:13px;margin:0 0 18px}
  .btn{display:inline-block;border:0;border-radius:10px;padding:12px 20px;font:600 15px system-ui;
       cursor:pointer;background:#7ee0b8;color:#0c1830;text-decoration:none;margin:6px 6px 0 0}
  .btn:disabled,.btn.off{opacity:.45;cursor:default;pointer-events:none}
  .btn.secondary{background:#2b3d63;color:#dce7ff}
  .btn.tertiary{background:#3d5178;color:#dce7ff}
  .bar{height:10px;background:#0b1324;border-radius:99px;overflow:hidden;margin:16px 0 8px;display:none}
  .bar i{display:block;height:100%;width:0;background:#4ea1ff;transition:width .15s linear}
  #status{min-height:1.4em;color:#9fd7ff;font-size:14px;font-variant-numeric:tabular-nums}
  #ready{display:none;margin-top:14px;color:#7ee0b8;font-weight:600}
  #fallbacks{display:none;margin-top:10px;padding:12px 14px;background:#0e1730;border:1px dashed #3d5178;border-radius:10px}
  #fallbacks p{margin:0 0 6px;color:#ffd9a0;font-size:13px;font-weight:600}
  #fallbacks .hint{color:#8fa3c9;font-weight:400}
</style>
<main>
  <h1>Your finished 2K video</h1>
  <p class="project">Molasses Flood — rebuilt (narrated master)</p>
  <p class="spec">1440 × 2560 &middot; 3:05 &middot; ${(size / 1048576).toFixed(1)} MB</p>
  <p class="note">Use this page inside Arena's Live Preview panel.
     Public workspace URLs require authentication and will not work when
     copied into a separate tab.</p>
  <button id="go" class="btn">Prepare download</button>
  <a class="btn tertiary" href="/watch" style="background:#3d5178;color:#dce7ff;text-decoration:none">Open “Watch &amp; save” page</a>
  <div class="bar" id="bar"><i id="fill"></i></div>
  <div id="status"></div>
  <div id="ready">
    Ready. Click &ldquo;Save MP4 to your device&rdquo; below.
    <div><a id="save" class="btn" href="/video" download="${name}">Save MP4 to your device</a></div>
    <div id="fallbacks">
      <p>Nothing started?</p>
      <p class="hint">Preview iframes often block scripted downloads. Try, in order:</p>
      <button id="savePicker" class="btn secondary">Save with system file picker…</button>
      <button id="saveBlob" class="btn secondary">Save the prepared copy</button>
      <a class="btn tertiary" href="/watch">Right-click save on Watch page</a>
      <p class="hint" style="margin-top:8px">On the Watch page: right-click the
         video → “Save video as…”. That menu is browser UI, not page script.
         Opening /video in a new tab will NOT work — Arena only serves
         previews inside this panel.</p>
    </div>
  </div>
</main>
<script>
const TOTAL=${size}, FILE=${JSON.stringify(name)};
let blob=null;
const go=document.getElementById('go'),bar=document.getElementById('bar'),
      fill=document.getElementById('fill'),status=document.getElementById('status'),
      ready=document.getElementById('ready'),save=document.getElementById('save'),
      fallbacks=document.getElementById('fallbacks'),
      saveBlob=document.getElementById('saveBlob'),saveTop=document.getElementById('saveTop'),
      saveTab=document.getElementById('saveTab');

function anchorDownload(href){
  const a=document.createElement('a');
  a.href=href;a.download=FILE;
  document.body.appendChild(a);
  a.click();
  setTimeout(()=>a.remove(),60000);
}
function tell(msg){status.textContent=msg;fallbacks.style.display='block';}

save.addEventListener('click',()=>{
  setTimeout(()=>tell('If the save did not start, use a backup below.'),1200);
});
saveBlob.addEventListener('click',()=>{
  if(!blob){tell('Prepare the download first.');return;}
  anchorDownload(URL.createObjectURL(blob));
  tell('Sent the prepared copy to your downloads.');
});
savePicker.addEventListener('click',async()=>{
  if(!blob){tell('Prepare the download first, then use the file picker.');return;}
  try{
    const handle=await window.showSaveFilePicker({
      suggestedName:FILE,
      types:[{description:'MP4 video',accept:{'video/mp4':['.mp4']}}],
    });
    const writable=await handle.createWritable();
    await writable.write(blob);
    await writable.close();
    tell('Saved through the system file picker.');
  }catch(e){
    tell('File picker blocked here: '+e.message+' — use the Watch page right-click instead.');
  }
});

go.onclick=async()=>{
  go.disabled=true;go.textContent='Preparing…';ready.style.display='none';
  fallbacks.style.display='none';
  bar.style.display='block';fill.style.width='0';
  try{
    const res=await fetch('/video',{cache:'no-store'});
    if(!res.ok||!res.body)throw new Error('HTTP '+res.status);
    const total=Number(res.headers.get('content-length'))||TOTAL;
    const reader=res.body.getReader(),chunks=[];let loaded=0;
    for(;;){
      const {done,value}=await reader.read();
      if(done)break;
      chunks.push(value);loaded+=value.length;
      const pct=Math.min(100,loaded/total*100);
      fill.style.width=pct.toFixed(1)+'%';
      status.textContent=(loaded/1048576).toFixed(1)+' / '+(total/1048576).toFixed(1)+' MB';
    }
    blob=new Blob(chunks,{type:'video/mp4'});
    fill.style.width='100%';
    status.textContent='Transferred '+(loaded/1048576).toFixed(1)+' MB';
    ready.style.display='block';
    go.textContent='Prepare again';
    go.disabled=false;
  }catch(e){tell('Transfer failed: '+e.message);go.disabled=false;go.textContent='Retry prepare';}
};
</script>`;

const WATCH = `<!doctype html>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Watch &amp; save 2K video</title>
<style>
  body{margin:0;min-height:100vh;display:grid;place-items:center;background:#101a2e;color:#e8eefc;
       font:16px/1.55 system-ui,-apple-system,sans-serif}
  main{width:min(94vw,640px);background:#16233d;border:1px solid #2b3d63;border-radius:14px;padding:24px 26px}
  h1{margin:0 0 8px;font-size:24px}
  video{width:100%;max-height:60vh;background:#000;border-radius:8px;margin:12px 0}
  .tip{background:#0e1730;border:1px dashed #3d5178;border-radius:10px;padding:12px 14px;color:#ffd9a0;font-size:14px}
  .tip b{color:#7ee0b8}
  a.btn{display:inline-block;background:#2b3d63;color:#dce7ff;text-decoration:none;
        border-radius:10px;padding:10px 16px;font:600 14px system-ui;margin:10px 6px 0 0}
</style>
<main>
  <h1>Watch &amp; save</h1>
  <p style="color:#9fb4dd;margin:0">Molasses Flood rebuilt — 1440 × 2560 · 3:05</p>
  <video controls preload="metadata" src="/video"></video>
  <div class="tip">To save: <b>right-click the video</b> (or long-press on
    touch) and choose <b>“Save video as…”</b> — the browser's own save
    dialog bypasses page-script download restrictions. If there is no
    context menu, use “Save link as…” on a button below, or play and
    press <b>Ctrl/Cmd+S</b> on some browsers.</div>
  <a class="btn" href="/video" download="${name}">Direct save link</a>
  <a class="btn" href="/">Back</a>
</main>`;

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://local');
  if (url.pathname === '/') {
    res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache'});
    res.end(HTML);
  } else if (url.pathname === '/watch') {
    res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache'});
    res.end(WATCH);
  } else if (url.pathname === '/video') {
    const base = {
      'Content-Type': 'video/mp4',
      'Content-Disposition': `attachment; filename="${name}"`,
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'no-store',
    };
    const range = req.headers.range && /^bytes=\d*-\d*$/.exec(req.headers.range);
    if (range) {
      const [a, b] = req.headers.range.slice(6).split('-');
      const start = a ? Number(a) : 0;
      const end = b ? Math.min(Number(b), size - 1) : size - 1;
      if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= size) {
        res.writeHead(416, {'Content-Range': `bytes */${size}`});
        res.end();
        return;
      }
      res.writeHead(206, {...base,
        'Content-Length': String(end - start + 1),
        'Content-Range': `bytes ${start}-${end}/${size}`,
      });
      if (req.method === 'HEAD') { res.end(); return; }
      createReadStream(file, {start, end}).pipe(res);
      return;
    }
    res.writeHead(200, {...base, 'Content-Length': String(size)});
    if (req.method === 'HEAD') { res.end(); return; }
    createReadStream(file).pipe(res);
  } else {
    res.writeHead(404); res.end();
  }
});
server.listen(port, '0.0.0.0', () => {
  console.log(`Download page: http://0.0.0.0:${port}/ — ${name} (${size} bytes)`);
});
