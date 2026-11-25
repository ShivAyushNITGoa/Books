// Optional actual end-to-end codec/mixer/gate plumbing test using synthetic audio.
// Test-only approvals are NOT human creative acceptance and are removed with the fixture.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {ROOT} from '../tools/server.mjs';
import {schema,GATES} from '../tools/contracts.mjs';
import {approve,hash} from '../tools/projects.mjs';
import {render,qa,execute} from '../tools/production.mjs';
const dir=await fs.mkdtemp(path.join(ROOT,'examples','synthetic-final-test-'));
const p={...schema(),id:'synthetic-final-test',width:160,height:284,durationFrames:30,voice:'fixture.wav',words:'words.json',shots:[{id:'test',startFrame:0,endFrame:30}]};
let result;
try{
 await fs.writeFile(path.join(dir,'project.json'),JSON.stringify(p));
 await fs.copyFile(path.join(ROOT,'templates/dimensional/index.html'),path.join(dir,'index.html'));
 for(const [file,text] of Object.entries({'topic.md':'Automated synthetic pipeline fixture, not a story.','script.json':'["Fixture"]','visual-bible.md':'A rotating cube for encoder/mixer plumbing; no aesthetic acceptance.','cast.json':'{}','storyboard.json':'[{"shot":"test"}]','evidence.md':'AUTOMATED TEST FIXTURE ONLY. Not human approval, not measured speech, not a finished film.'}))await fs.writeFile(path.join(dir,file),text);
 await fs.writeFile(path.join(dir,'words.json'),'[{"w":"Fixture","s":0.1,"e":0.9}]');
 await fs.writeFile(path.join(dir,'film.js'),`import {THREE,run} from 'engine/core.js';
const scene=new THREE.Scene();scene.background=new THREE.Color(0x4a697e);
const camera=new THREE.PerspectiveCamera(45,160/284,.1,100);camera.position.set(0,0,4);
const cube=new THREE.Mesh(new THREE.BoxGeometry(.8,.8,.8),new THREE.MeshNormalMaterial());scene.add(cube);
const stage={scene,camera,paint:false,mood:{},moodName:'day'};
run({shots:[{start:0,end:1,stage,marks:{cube:{get:()=>cube.position.clone(),size:1}},update(t){cube.rotation.set(t*2,t*3,0);}}],music:{on:false}});
`);
 await execute('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','lavfi','-i','sine=frequency=220:duration=1','-ar','48000','-ac','2',path.join(dir,'fixture.wav')]);
 for(const gate of GATES.slice(0,-1))await approve(dir,p,gate,'AUTOMATED TEST — NOT HUMAN APPROVAL','evidence.md');
 const record=await render(dir,p,{final:true});assert.equal(record.mode,'final');assert.equal(record.frames,30);
 const report=await qa(dir,p);assert(report.passed);assert(report.loudness);assert.equal(report.decodedFrames,30);
 await approve(dir,p,'delivery','AUTOMATED TEST — NOT HUMAN APPROVAL','evidence.md');
 // Actual media tamper must invalidate the final QA path.
 await fs.appendFile(path.join(dir,'output/final.mp4'),'tamper');await assert.rejects(()=>qa(dir,p),/Changed video/);
 result={passed:true,kind:'actual synthetic audio/video final-path plumbing, NOT speech or aesthetic acceptance',frames:30,dimensions:[160,284],finalVideoHash:record.videoHash,mixerAndMux:true,orderedTestGates:true,qaPassed:true,tamperRejected:true,loudness:report.loudness};
}finally{await fs.rm(dir,{recursive:true,force:true});}
await fs.mkdir(path.join(ROOT,'docs/evidence'),{recursive:true});await fs.writeFile(path.join(ROOT,'docs/evidence/synthetic-final-pipeline.json'),JSON.stringify({at:new Date().toISOString(),...result},null,2)+'\n');console.log(JSON.stringify(result,null,2));
