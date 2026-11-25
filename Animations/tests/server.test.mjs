import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import {safeRequest,serve} from '../tools/server.mjs';
test('malformed, encoded, hidden and backslash paths are rejected',()=>{
 for(const s of ['/%','/%2e%2e/secret','/_engine/%2e%2e/secret','/a/../b','/.git/config','/a/%00','/a%5cb','/node_modules/.cache/file'])assert.throws(()=>safeRequest(s));
 assert.equal(safeRequest('/film.js?v=3'),'/film.js');
});
function request(port,url,method='GET',headers={}){return new Promise((resolve,reject)=>{const r=http.request({host:'127.0.0.1',port,path:url,method,headers},res=>{const b=[];res.on('data',x=>b.push(x));res.on('end',()=>resolve({code:res.statusCode,body:Buffer.concat(b).toString(),headers:res.headers}));});r.on('error',reject);r.end();});}
test('actual HTTP server isolates mounts, realpaths, methods and byte ranges',async()=>{
 const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'animations-http-')),project=path.join(tmp,'project');let server;
 try{
  await fs.mkdir(project);await fs.writeFile(path.join(project,'index.html'),'abcdef');await fs.writeFile(path.join(tmp,'secret'),'private');await fs.symlink(path.join(tmp,'secret'),path.join(project,'escape'));
  server=await serve(project);const port=server.port;
  assert.equal((await request(port,'/')).body,'abcdef');assert.equal((await request(port,'/','HEAD')).body,'');
  for(const url of ['/../secret','/%2e%2e/secret','/%','/escape','/.git/config','/_engine/../../../package.json','/node_modules/playwright/package.json'])assert.equal((await request(port,url)).code,404,url);
  assert.equal((await request(port,'/','POST')).code,405);
  const r=await request(port,'/','GET',{range:'bytes=1-3'});assert.equal(r.code,206);assert.equal(r.body,'bcd');
  assert.equal((await request(port,'/','GET',{range:'bytes=-2'})).body,'ef');
  for(const range of ['bytes=99-','bytes=3-1','bytes=-0','nope','bytes=0-1,3-4'])assert.equal((await request(port,'/','GET',{range})).code,416);
  assert.equal((await request(port,'/_engine/src/core.js')).code,200);
  const image=await request(port,'/_assets/fixtures/color-target.png');assert.equal(image.code,200);assert.equal(image.headers['content-type'],'image/png');assert.equal(Number(image.headers['content-length']),243);
  const sound=await request(port,'/_assets/fixtures/sync-marker.wav','GET',{range:'bytes=0-3'});assert.equal(sound.code,206);assert.equal(sound.body,'RIFF');assert.equal(sound.headers['content-type'],'audio/wav');
  assert.equal((await request(port,'/_assets/%2e%2e/agent.json')).code,404);
 }finally{if(server)await server.close();await fs.rm(tmp,{recursive:true,force:true});}
});
