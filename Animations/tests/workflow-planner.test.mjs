import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {PassThrough,Writable} from 'node:stream';
import {QUESTIONS,validateAnswers,planWorkflow,runPlanner} from '../tools/workflow-planner.mjs';
const base={contentType:'explainer',dimension:'3d',visualStyle:'stylized',pace:'medium',tone:'friendly',presentation:'character',durationSeconds:60,aspect:'vertical',language:'en',previewAudio:'with-audio',audioInput:'ask',voiceSource:'ask',effectsSource:'ask',musicSource:'ask',narration:'recording',captions:'burned',sound:'voice-sfx',hardware:'integrated-gpu',quality:'standard',offline:'yes',rights:'pending'};
test('planner keeps independent selections and never grants production approval',()=>{
 const input=structuredClone(base),p=planWorkflow(input);
 assert.deepEqual(input,base);assert.equal(p.selections.primary.id,'dimensional-three');
 assert.equal(p.delivery.frames,1800);assert.equal(p.delivery.preview.width,360);
 assert.equal(p.resources.benchmark,null);assert.equal(p.resources.workersToStart,1);
 assert.equal(p.readiness.productionApproved,false);assert.equal(p.readiness.canRenderAutomatically,false);
 assert.equal(p.blockers.length,1);assert.match(p.blockers[0],/Rights/);
 assert.equal(p.workflow.map(s=>s.gate).join(','),'topic,script,visual-bible,look,storyboard,preview,voice,build,delivery');
 for(const tone of QUESTIONS.find(q=>q.key==='tone').choices){
  for(const pace of QUESTIONS.find(q=>q.key==='pace').choices){
   const r=planWorkflow({...base,tone,pace});assert.equal(r.selections.primary.id,p.selections.primary.id);assert.equal(r.selections.tone,tone);assert.equal(r.editorial.pace,pace);
  }
 }
});
test('capability routing labels external and unimplemented backends',()=>{
 for(const [overrides,id,status] of [
  [{dimension:'3d',visualStyle:'photoreal'},'blender','proposed-integration'],
  [{dimension:'hybrid'},'shot-compositor','proposed-integration'],
  [{dimension:'2.5d'},'layered-three','manual-adaptation-required'],
  [{dimension:'2d',presentation:'diagram'},'manim','proposed-integration'],
  [{dimension:'2d',visualStyle:'kinetic-type'},'html-motion','proposed-integration'],
  [{dimension:'2d',visualStyle:'sketch'},'canvas-2d','available-with-authored-scene'],
  [{dimension:'live-action'},'live-action-editor','external-workflow']]){
  const p=planWorkflow({...base,...overrides});assert.equal(p.selections.primary.id,id);assert.equal(p.selections.primary.status,status);assert.equal(p.readiness.canRenderAutomatically,false);
 }
 for(const q of QUESTIONS.filter(q=>q.choices)) for(const value of q.choices) assert.doesNotThrow(()=>planWorkflow({...base,[q.key]:value}));
});
test('resource arithmetic and calibrated estimates do not invent a benchmark',()=>{
 const p=planWorkflow({...base,aspect:'landscape',durationSeconds:5.01,calibration:{secondsPerFrame:0.5,fixedOverheadSeconds:10}});
 assert.equal(p.delivery.frames,150);assert.equal(p.delivery.conformedSeconds,5);
 assert.equal(p.resources.residentRGBAFrameBytes,1920*1080*4);
 assert.equal(p.resources.uncompressedRGBAAllFramesBytes,1920*1080*4*150);
 assert.equal(p.resources.benchmark.estimatedRenderSeconds,85);
 assert.match(p.resources.benchmark.basis,/User-supplied/);
});
test('preview audio is per request; multilingual, offline voice and caption gaps are explicit',()=>{
 const p=planWorkflow({...base,narration:'none',rights:'cleared',language:'hi-IN',captions:'both'});
 assert.equal(p.blockers.length,0); // SFX/music can supply requested audio without narration.
 assert.equal(p.delivery.preview.audio,'with-audio');
 const silent=planWorkflow({...base,previewAudio:'silent',narration:'none',rights:'cleared'});
 assert.equal(silent.blockers.length,0);assert.equal(silent.delivery.preview.audio,'silent');
 assert.ok(!silent.delivery.preview.requires.some(s=>/narration|audio sources/.test(s)));
 assert.match(silent.workflow.find(s=>s.gate==='preview').action,/silent low-resolution/);
 const missing=planWorkflow({...base,previewAudio:'with-audio',narration:'none',sound:'voice-only',rights:'cleared'});
 assert.equal(missing.blockers.length,1);assert.match(missing.blockers[0],/no narration or non-speech/);
 const old={...base};delete old.previewAudio;
 const undecided=planWorkflow(old);assert.equal(undecided.delivery.preview.audio,'ask');
 assert.ok(undecided.warnings.some(s=>/Confirm whether this preview/.test(s)));
 assert.equal(old.previewAudio,undefined);
 assert.throws(()=>validateAnswers({...base,previewAudio:'always-audio'}));
 assert.ok(p.warnings.some(s=>s.includes('hi-IN')));assert.ok(p.warnings.some(s=>s.includes('Sidecar')));
 const synth=planWorkflow({...base,narration:'synthetic'});assert.ok(synth.warnings.some(s=>s.includes('licensed local model')));
});
test('strict answer validation rejects unknowns, omissions, coercion and invalid calibration',()=>{
 for(const bad of [null,[],{},'hi',{...base,pace:'turbo'},{...base,fps:60},{...base,durationSeconds:'60'},{...base,durationSeconds:NaN},{...base,durationSeconds:Infinity},{...base,durationSeconds:4},{...base,language:'../../foo'},{...base,calibration:null},{...base,calibration:{}},{...base,calibration:{secondsPerFrame:0,fixedOverheadSeconds:0}},{...base,calibration:{secondsPerFrame:1,fixedOverheadSeconds:-1}},{...base,calibration:{secondsPerFrame:1,fixedOverheadSeconds:0,workers:2}}]) assert.throws(()=>validateAnswers(bad));
 const a=validateAnswers(base);a.tone='funny';assert.equal(base.tone,'friendly');
});
test('interactive questionnaire asks every question and retries an invalid choice',async()=>{
 const input=new PassThrough();
 const replies=['not-a-content-type',...QUESTIONS.map(q=>String(base[q.key]))];
 let transcript='';
 const output=new Writable({write(chunk,encoding,done){
  const text=chunk.toString();transcript+=text;
  if(text.endsWith('> ')) queueMicrotask(()=>input.write(replies.shift()+'\n'));
  done();
 }});
 try{
  const p=await runPlanner(['--interactive'],{input,output});
  assert.deepEqual(p.answers,base);assert.equal(replies.length,0);
  assert.match(transcript,/Choose one of the listed values/);
  for(const q of QUESTIONS) assert.ok(transcript.includes(q.question));
 }finally{input.end();output.end();}
});
test('root CLI exposes questions and fixture plan without project initialization',async()=>{
 const q=await runPlanner(['--questions']);assert.equal(q.questions.length,21);
 await assert.rejects(runPlanner([]),/Use plan/);await assert.rejects(runPlanner(['--bogus']),/Use plan/);
 const cwd=fileURLToPath(new URL('..',import.meta.url));
 for(const [args,expected] of [
  [['tools/animations.mjs','plan','--questions'],'workflow-questions'],
  [['tools/animations.mjs','plan','docs/universal/example-answers.json'],'advisory-workflow-plan'],
  [['tools/workflow-planner.mjs','docs/universal/example-answers.json'],'advisory-workflow-plan']]){
  const r=spawnSync(process.execPath,args,{cwd,encoding:'utf8'});assert.equal(r.status,0,r.stderr);assert.equal(JSON.parse(r.stdout).kind,expected);
 }
});
