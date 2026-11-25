// Verify explicitly curated repository media; never downloads or follows symlinks.
import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {ROOT} from './server.mjs';
import {keys,safeRelative} from './capabilities.mjs';
const MAX_FILE=8*1024*1024,MAX_TOTAL=64*1024*1024;
export function validateAssetCatalog(value){
 keys(value,['schemaVersion','assets'],'asset catalog');
 if(value.schemaVersion!==1||!Array.isArray(value.assets))throw Error('Invalid asset catalog');
 const ids=new Set(),paths=new Set();let total=0;
 for(const a of value.assets){
  keys(a,['id','path','kind','bytes','sha256','purpose','source','rights'],'asset');
  if(typeof a.id!=='string'||!/^[a-z0-9][a-z0-9-]{0,63}$/.test(a.id)||ids.has(a.id))throw Error('Invalid/duplicate asset id');ids.add(a.id);
  if(!safeRelative(a.path)||!a.path.startsWith('fixtures/')||paths.has(a.path))throw Error('Invalid/duplicate curated asset path');paths.add(a.path);
  if(!['image','audio','video','font','model','data'].includes(a.kind)||!Number.isSafeInteger(a.bytes)||a.bytes<=0||a.bytes>MAX_FILE||!/^[a-f0-9]{64}$/.test(a.sha256||''))throw Error('Invalid asset size/kind/hash');
  for(const name of ['purpose','source'])if(typeof a[name]!=='string'||!a[name].trim())throw Error('Missing asset '+name);
  keys(a.rights,['status','license','basis','allowedUse'],'asset rights');
  if(a.rights.status!=='cleared')throw Error('Repository asset rights must be cleared before inclusion');
  for(const name of ['license','basis','allowedUse'])if(typeof a.rights[name]!=='string'||!a.rights[name].trim())throw Error('Missing asset rights '+name);
  total+=a.bytes;
 }
 if(total>MAX_TOTAL)throw Error('Curated assets exceed 64 MiB; review external/LFS storage explicitly');
 return structuredClone(value);
}
export async function verifyAssetCatalog(base=path.join(ROOT,'assets')){
 if((await fs.lstat(base)).isSymbolicLink())throw Error('Asset root cannot be a symlink');
 const root=await fs.realpath(base),catalog=validateAssetCatalog(JSON.parse(await fs.readFile(path.join(root,'catalog.json'),'utf8')));
 const seen=new Set();
 async function walk(dir,prefix=''){
  for(const d of await fs.readdir(dir,{withFileTypes:true})){
   if(d.isSymbolicLink())throw Error('Asset symlink refused: '+prefix+d.name);
   if(d.isDirectory())await walk(path.join(dir,d.name),prefix+d.name+'/');
   else if(d.isFile()&&prefix.startsWith('fixtures/'))seen.add(prefix+d.name);
   else if(d.isFile()&&!['catalog.json','README.md'].includes(prefix+d.name))throw Error('Uncataloged file outside asset fixtures: '+prefix+d.name);
  }
 }
 await walk(root);
 for(const a of catalog.assets){
  const file=path.join(root,a.path);if(!seen.delete(a.path))throw Error('Missing asset: '+a.path);
  const stat=await fs.stat(file);if(stat.size!==a.bytes)throw Error('Asset size mismatch: '+a.path);
  const bytes=await fs.readFile(file);if(createHash('sha256').update(bytes).digest('hex')!==a.sha256)throw Error('Asset hash mismatch: '+a.path);
 }
 if(seen.size)throw Error('Uncataloged curated assets: '+[...seen].sort().join(', '));
 return {passed:true,assets:catalog.assets.length,bytes:catalog.assets.reduce((sum,a)=>sum+a.bytes,0),scope:'Curated assets/fixtures only; not a legal audit of all repository media',catalog};
}
