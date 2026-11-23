#!/usr/bin/env node
/**
 * Download page for the 2K narrated master, meant to be opened inside
 * Arena's authenticated Live Preview (workspace URLs 403 elsewhere).
 *
 * Flow mirrors the reference UI: "Prepare download" streams the file into
 * the page with a real byte progress bar, then "Save MP4 to your device"
 * hands the in-memory blob to the browser's save dialog.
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
  button{display:inline-block;border:0;border-radius:10px;padding:12px 20px;font:600 15px system-ui;
         cursor:pointer;background:#7ee0b8;color:#0c1830}
  button:disabled{opacity:.45;cursor:default}
  button.secondary{background:#2b3d63;color:#dce7ff;margin-top:8px}
  .bar{height:10px;background:#0b1324;border-radius:99px;overflow:hidden;margin:16px 0 8px;display:none}
  .bar i{display:block;height:100%;width:0;background:#4ea1ff;transition:width .15s linear}
  #status{min-height:1.4em;color:#9fd7ff;font-size:14px;font-variant-numeric:tabular-nums}
  #ready{display:none;margin-top:14px;color:#7ee0b8;font-weight:600}
  code{color:#ffd9a0}
</style>
<main>
  <h1>Your finished 2K video</h1>
  <p class="project">Molasses Flood — rebuilt (narrated master)</p>
  <p class="spec">1440 × 2560 &middot; 3:05 &middot; ${(size / 1048576).toFixed(1)} MB</p>
  <p class="note">Use this page inside Arena's Live Preview panel.
     Public workspace URLs require authentication and will not work when
     copied into a separate tab.</p>
  <button id="go">Prepare download</button>
  <div class="bar" id="bar"><i id="fill"></i></div>
  <div id="status"></div>
  <div id="ready">Ready. Click &ldquo;Save MP4 to your device&rdquo; below.
    <br><button class="secondary" id="save">Save MP4 to your device</button>
    <br><button class="secondary" id="again">Prepare again</button>
  </div>
</main>
<script>
const TOTAL=${size}, FILE=${JSON.stringify(name)};
let blob=null;
const go=document.getElementById('go'),bar=document.getElementById('bar'),
      fill=document.getElementById('fill'),status=document.getElementById('status'),
      ready=document.getElementById('ready'),save=document.getElementById('save'),
      again=document.getElementById('again');
function reset(){blob=null;bar.style.display='none';fill.style.width='0';
  status.textContent='';ready.style.display='none';go.disabled=false;go.textContent='Prepare download';}
go.onclick=async()=>{
  go.disabled=true;go.textContent='Preparing…';ready.style.display='none';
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
  }catch(e){status.textContent='Transfer failed: '+e.message;go.disabled=false;go.textContent='Retry prepare';}
};
save.onclick=()=>{
  if(!blob)return;
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download=FILE;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),60000);
};
again.onclick=reset;
</script>`;

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://local');
  if (url.pathname === '/') {
    res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache'});
    res.end(HTML);
  } else if (url.pathname === '/video') {
    res.writeHead(200, {
      'Content-Type': 'video/mp4',
      'Content-Length': String(size),
      'Content-Disposition': `attachment; filename="${name}"`,
      'Cache-Control': 'no-store',
    });
    if (req.method === 'HEAD') { res.end(); return; }
    createReadStream(file).pipe(res);
  } else {
    res.writeHead(404); res.end();
  }
});
server.listen(port, '0.0.0.0', () => {
  console.log(`Download page: http://0.0.0.0:${port}/ — ${name} (${size} bytes)`);
});
