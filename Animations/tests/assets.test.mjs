import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {createHash} from 'node:crypto';
import {ROOT} from '../tools/server.mjs';
import {validateAssetCatalog,verifyAssetCatalog} from '../tools/assets.mjs';
const catalog=JSON.parse(await fs.readFile(path.join(ROOT,'assets/catalog.json'),'utf8'));
test('curated required media has exact catalog identities and explicit limited rights',async()=>{
 const result=await verifyAssetCatalog();assert.equal(result.passed,true);assert.equal(result.assets,2);assert(result.bytes<100000);
 assert(result.catalog.assets.every(a=>a.rights.status==='cleared'&&a.purpose.length>20));
 const png=await fs.readFile(path.join(ROOT,'assets/fixtures/color-target.png'));
 assert.deepEqual([...png.subarray(0,8)],[137,80,78,71,13,10,26,10]);assert.equal(png.readUInt32BE(16),96);assert.equal(png.readUInt32BE(20),96);
 const wav=await fs.readFile(path.join(ROOT,'assets/fixtures/sync-marker.wav'));
 assert.equal(wav.subarray(0,4).toString(),'RIFF');assert.equal(wav.readUInt32LE(24),48000);assert.equal(wav.length,96044);
 for(const a of catalog.assets)assert.equal(createHash('sha256').update(await fs.readFile(path.join(ROOT,'assets',a.path))).digest('hex'),a.sha256);
});
test('asset catalog rejects unsafe paths, unknown fields, duplicate records, pending rights and oversized data',()=>{
 for(const mutate of [x=>x.schemaVersion=2,x=>x.assets.push(x.assets[0]),x=>x.assets[0].path='../secret',x=>x.assets[0].path='fixtures/%2e%2e/secret',x=>x.assets[0].rights.status='pending',x=>x.assets[0].rights.basis='',x=>x.assets[0].bytes=8*1024*1024+1,x=>x.assets[0].sha256='bad',x=>x.assets[0].download=true]){
  const v=structuredClone(catalog);mutate(v);assert.throws(()=>validateAssetCatalog(v));
 }
});
test('actual asset verification fails on modified, missing, uncataloged and symlinked media',async()=>{
 const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'animations-assets-'));
 async function fresh(){const p=await fs.mkdtemp(path.join(tmp,'case-'));await fs.cp(path.join(ROOT,'assets'),p,{recursive:true});return p;}
 try{
  let p=await fresh(),target=path.join(p,catalog.assets[0].path),bytes=await fs.readFile(target);bytes[bytes.length-1]^=1;await fs.writeFile(target,bytes);await assert.rejects(verifyAssetCatalog(p),/hash mismatch/);
  p=await fresh();await fs.rm(path.join(p,catalog.assets[0].path));await assert.rejects(verifyAssetCatalog(p),/Missing asset/);
  p=await fresh();await fs.writeFile(path.join(p,'fixtures','extra.mp3'),'unreviewed');await assert.rejects(verifyAssetCatalog(p),/Uncataloged/);
  p=await fresh();await fs.symlink(path.join(ROOT,'assets/fixtures/sync-marker.wav'),path.join(p,'fixtures','escape.wav'));await assert.rejects(verifyAssetCatalog(p),/symlink/);
  p=await fresh();await fs.writeFile(path.join(p,'sneaky.mp4'),'unreviewed');await assert.rejects(verifyAssetCatalog(p),/outside asset fixtures/);
 }finally{await fs.rm(tmp,{recursive:true,force:true});}
});
