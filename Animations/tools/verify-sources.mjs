import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const m=JSON.parse(fs.readFileSync(path.join(root,'provenance/sources.json')));
const expected=new Set();let count=0;
for(const row of m.files){
 const p=path.join(root,'sources',row.source,row.path);
 if(row.status==='included'){
  const key=row.source+'/'+row.path;if(expected.has(key))throw Error('Duplicate '+key);expected.add(key);
  const b=fs.readFileSync(p);if(b.length!==row.bytes||crypto.createHash('sha256').update(b).digest('hex')!==row.sha256)throw Error('Changed source '+key);count++;
 }else if(fs.existsSync(p))throw Error('Excluded asset present '+p);
}
function walk(dir,prefix=''){for(const d of fs.readdirSync(dir,{withFileTypes:true})){const rel=prefix+d.name;if(d.isSymbolicLink())throw Error('Source symlink '+rel);if(d.isDirectory())walk(path.join(dir,d.name),rel+'/');else if(!expected.has(rel))throw Error('Unexpected source '+rel);}}
walk(path.join(root,'sources'));
console.log(JSON.stringify({passed:true,verified:count,excluded:m.files.length-count,sources:m.sources},null,2));
