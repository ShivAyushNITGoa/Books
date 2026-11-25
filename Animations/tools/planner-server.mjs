// Local planning workbench. No project writes, shell execution, rendering or approval routes.
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {ROOT,safeRequest} from './server.mjs';
import {QUESTIONS,planWorkflow,validateAnswers} from './workflow-planner.mjs';
import {capabilities} from './capabilities.mjs';
import {resolveIntent} from './intent.mjs';
const MAX_BODY=256*1024;
const FILES={'/':['index.html','text/html; charset=utf-8'],'/app.js':['app.js','text/javascript; charset=utf-8'],'/model.js':['model.js','text/javascript; charset=utf-8'],'/style.css':['style.css','text/css; charset=utf-8']};
const HEADERS={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'"};
function json(res,code,value,head=false){const data=JSON.stringify(value);res.writeHead(code,{...HEADERS,'Content-Type':'application/json; charset=utf-8','Content-Length':Buffer.byteLength(data)});res.end(head?undefined:data);}
async function body(req){
 if(!/^application\/json(?:\s*;.*)?$/i.test(req.headers['content-type']||''))throw Object.assign(Error('Use application/json'),{status:415});
 if(Number(req.headers['content-length'])>MAX_BODY)throw Object.assign(Error('Request exceeds 256 KiB'),{status:413});
 return new Promise((resolve,reject)=>{
  const chunks=[];let size=0,failed=false;
  const fail=error=>{if(!failed){failed=true;reject(error);}};
  req.on('data',chunk=>{size+=chunk.length;if(size>MAX_BODY)fail(Object.assign(Error('Request exceeds 256 KiB'),{status:413}));else if(!failed)chunks.push(chunk);});
  req.on('error',fail);req.on('aborted',()=>fail(Error('Request aborted')));
  req.on('end',()=>{if(failed)return;try{resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));}catch{fail(Error('Invalid JSON'));}});
 });
}
function sameOrigin(req){
 try{const origin=new URL(req.headers.origin);return ['http:','https:'].includes(origin.protocol)&&origin.host===req.headers.host&&req.headers['x-animations-ui']==='1'&&req.headers['sec-fetch-site']!=='cross-site';}catch{return false;}
}
export async function servePlanner({port=0,host='127.0.0.1'}={}){
 const defaults=validateAnswers(JSON.parse(await fs.readFile(path.join(ROOT,'docs/universal/example-answers.json'),'utf8')));
 const server=http.createServer(async(req,res)=>{
  try{
   const name=safeRequest(req.url);
   if(['GET','HEAD'].includes(req.method)){
    if(name==='/api/schema'){json(res,200,{schemaVersion:1,questions:QUESTIONS,capabilities:capabilities(),defaults:{...defaults,previewAudio:'ask',rights:'pending'},limits:{maxBodyBytes:MAX_BODY,maxShots:1000,fps:30},execution:'Read-only planning; no automatic generation, render, asset import or approval.'},req.method==='HEAD');return;}
    const entry=FILES[name];if(!entry){json(res,404,{error:'Not found'});return;}
    const data=await fs.readFile(path.join(ROOT,'ui',entry[0]));res.writeHead(200,{...HEADERS,'Content-Type':entry[1],'Content-Length':data.length});res.end(req.method==='HEAD'?undefined:data);return;
   }
   if(req.method!=='POST'){json(res,405,{error:'Method not allowed'});return;}
   if(!['/api/plan','/api/intent'].includes(name)){json(res,404,{error:'Not found'});return;}
   if(!sameOrigin(req)){json(res,403,{error:'Same-origin workbench request required'});return;}
   const input=await body(req),result=name==='/api/plan'?planWorkflow(input):resolveIntent(input);
   json(res,200,result);
  }catch(e){if(!res.headersSent)json(res,e.status||400,{error:e.message});else res.destroy();}
 });
 server.requestTimeout=15000;server.headersTimeout=10000;
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,host,resolve);});
 return {port:server.address().port,close:()=>new Promise((resolve,reject)=>{server.closeAllConnections();server.close(e=>e?reject(e):resolve());})};
}
