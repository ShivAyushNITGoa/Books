import test from 'node:test';
import assert from 'node:assert/strict';
import {schema} from '../tools/contracts.mjs';
import {RUNTIME_METHODS,validateRuntimeDescriptor,validateCapture,validateSeekEvidence} from '../tools/runtime-contract.mjs';
// Tiny structural fixtures are intentionally not decodable image evidence.
const jpeg=body=>'data:image/jpeg;base64,'+Buffer.from([255,216,255,...body,255,217]).toString('base64');
const capture=jpeg([1,2,3]),snapshot=[['actor:lead',1,2,3,0,0,0,1]];
const project=schema();
const descriptor=()=>({version:1,style:project.style,duration:5,width:1080,height:1920,methods:Object.fromEntries(RUNTIME_METHODS.map(m=>[m,true]))});
test('adapter readiness is not a substitute for declared runtime identity and methods',()=>{
 assert.equal(validateRuntimeDescriptor(descriptor(),project).version,1);
 assert.throws(()=>validateRuntimeDescriptor(null,project),/version/);
 for(const field of ['version','style','duration','width','height']){
  const d=descriptor();d[field]=field==='style'?'canvas-2d':NaN;assert.throws(()=>validateRuntimeDescriptor(d,project));
 }
 for(const method of RUNTIME_METHODS){const d=descriptor();d.methods[method]=false;assert.throws(()=>validateRuntimeDescriptor(d,project),/methods/);}
 const future={...project,style:'canvas-2d'};assert.equal(validateRuntimeDescriptor({...descriptor(),style:'canvas-2d'},future).style,'canvas-2d');
 // This boundary is backend-neutral; project schema/capabilities still control availability.
});
test('capture validation rejects mislabeled, malformed and truncated JPEG payloads',()=>{
 assert.deepEqual(validateCapture(capture),Buffer.from([255,216,255,1,2,3,255,217]));
 for(const bad of [null,'','data:image/png;base64,abcd','data:image/jpeg;base64,a===','data:image/jpeg;base64,AAAA','data:image/jpeg;base64,/9j/AAAA',capture+'\n',capture.replace(/=$/,'')]){
  assert.throws(()=>validateCapture(bad),/JPEG/);
 }
});
test('out-of-order seek evidence binds both finite snapshots and actual captured pixels',()=>{
 const a={snapshot,capture};assert.equal(validateSeekEvidence(a,structuredClone(a)).pixelDeterministic,true);
 assert.throws(()=>validateSeekEvidence(a,{snapshot:[['actor:lead',9]],capture}),/snapshot.*deterministic/);
 assert.throws(()=>validateSeekEvidence(a,{snapshot,capture:jpeg([9,8,7])}),/pixels.*deterministic/);
 for(const invalid of [undefined,null,{},[['actor',NaN]],[['actor',Infinity]],[['actor',{}]]])assert.throws(()=>validateSeekEvidence({snapshot:invalid,capture},a),/snapshot/);
});
test('empty actor snapshots never bypass actual pixel equality for non-character adapters',()=>{
 const a={snapshot:[],capture};assert.equal(validateSeekEvidence(a,a).seekCaptureBytes,8);
 assert.throws(()=>validateSeekEvidence(a,{snapshot:[],capture:jpeg([9,8,7])}),/pixels.*deterministic/);
});
