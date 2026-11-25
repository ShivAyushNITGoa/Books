import http from 'node:http';
import path from 'node:path';
import {realpath,stat} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {fileURLToPath} from 'node:url';
export const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json','.woff2':'font/woff2','.ttf':'font/ttf','.wav':'audio/wav','.mp3':'audio/mpeg','.flac':'audio/flac','.ogg':'audio/ogg','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.mp4':'video/mp4','.webm':'video/webm','.srt':'text/plain'};
export function safeRequest(raw){
 let s;try{s=decodeURIComponent(raw.split('?')[0]);}catch{throw Error('Malformed URI');}
 if(!s.startsWith('/')||s.includes('\\')||s.includes('\0')||s.split('/').some(p=>p==='..'||p.startsWith('.')))throw Error('Private or traversing path');
 return s;
}
export async function resolveInside(base,name){
 const root=await realpath(base),p=await realpath(path.resolve(root,name));
 if(p!==root&&!p.startsWith(root+path.sep))throw Error('Outside allowed mount');
 return p;
}
export async function serve(project,{port=0,host='127.0.0.1'}={}){
 project=await realpath(project);
 const mounts=[['/_assets/',path.join(ROOT,'assets')],['/_engine/',path.join(ROOT,'studio/engine')],['/engine/',path.join(ROOT,'engine')],['/node_modules/three/',path.join(ROOT,'node_modules/three')],['/node_modules/@fontsource/poppins/',path.join(ROOT,'node_modules/@fontsource/poppins')]];
 const server=http.createServer(async(req,res)=>{
  try{
   if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return;}
   let name=safeRequest(req.url);if(name==='/')name='/index.html';
   const mount=mounts.find(([prefix])=>name.startsWith(prefix));
   if(name.startsWith('/node_modules/')&&!mount)throw Error('Dependency not exposed');
   const file=await resolveInside(mount?mount[1]:project,mount?name.slice(mount[0].length):name.slice(1));
   const info=await stat(file);if(!info.isFile())throw Error('Not a regular file');
   const headers={'Content-Type':MIME[path.extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff','Cache-Control':'no-store','Accept-Ranges':'bytes'};
   let start=0,end=info.size-1,code=200;
   if(req.headers.range){
    const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
    if(!m||(!m[1]&&!m[2])||(!m[1]&&Number(m[2])===0)){res.writeHead(416,{'Content-Range':`bytes */${info.size}`});res.end();return;}
    if(!m[1])start=Math.max(0,info.size-Number(m[2]));else{start=Number(m[1]);if(m[2])end=Math.min(end,Number(m[2]));}
    if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>end||start>=info.size){res.writeHead(416,{'Content-Range':`bytes */${info.size}`});res.end();return;}
    code=206;headers['Content-Range']=`bytes ${start}-${end}/${info.size}`;
   }
   headers['Content-Length']=Math.max(0,end-start+1);res.writeHead(code,headers);
   if(req.method==='HEAD'||info.size===0){res.end();return;}
   const stream=createReadStream(file,{start,end});stream.on('error',()=>res.destroy());stream.pipe(res);
  }catch{if(!res.headersSent)res.writeHead(404);res.end('Not found');}
 });
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,host,resolve);});
 return {port:server.address().port,close:()=>new Promise((resolve,reject)=>{server.closeAllConnections();server.close(e=>e?reject(e):resolve());})};
}
