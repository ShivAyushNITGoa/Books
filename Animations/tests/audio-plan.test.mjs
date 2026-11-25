import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {AUDIO_QUESTIONS,planAudio} from '../tools/audio-plan.mjs';
import {validateAnswers,planWorkflow} from '../tools/workflow-planner.mjs';
import {resolveIntent} from '../tools/intent.mjs';
const legacy=JSON.parse(await fs.readFile(new URL('../docs/universal/example-answers.json',import.meta.url),'utf8'));
const base={...legacy,rights:'cleared',previewAudio:'silent'};
test('legacy audio intake defaults stay unresolved without mutating old answers',()=>{
 const before=structuredClone(base),p=planWorkflow(base);assert.deepEqual(base,before);
 for(const q of AUDIO_QUESTIONS)assert.equal(p.answers[q.key],'ask');
 assert(p.audio.unresolved.includes('audioInput'));assert(p.audio.warnings.some(x=>/no automatic acquisition/.test(x)));
 assert.equal(p.audio.support.automaticImport,false);assert.equal(p.audio.support.generation,false);assert.equal(p.audio.support.downloads,false);
 assert.equal(p.audio.support.finalVoiceAndApprovalGatesUnchanged,true);
});
test('all intake modes and independent origins are explicit strict declarations',()=>{
 for(const q of AUDIO_QUESTIONS)for(const choice of q.choices){
  const a={...base,[q.key]:choice},p=planWorkflow(a);assert.equal(p.answers[q.key],choice);assert.equal(p.readiness.canRenderAutomatically,false);assert.equal(p.readiness.productionApproved,false);
 }
 for(const q of AUDIO_QUESTIONS){assert.throws(()=>validateAnswers({...base,[q.key]:'auto-anything'}));assert.throws(()=>validateAnswers({...base,[q.key]:null}));}
 assert.throws(()=>planAudio({...base,voiceSource:'invalid'}));
 const generated=planWorkflow({...base,audioInput:'create',voiceSource:'generate',effectsSource:'generate',musicSource:'none'}).audio;
 assert.deepEqual(generated.tracks.map(t=>t.origin),['generate','generate','none']);assert(generated.tracks[0].steps.includes('explicitly authorized'));assert(generated.checks.some(t=>/extension is not/.test(t)));
});
test('supplied full mix is one master, never silently routed as clean VO or double mixed',()=>{
 const p=planWorkflow({...base,previewAudio:'with-audio',audioInput:'full-mix',narration:'none',sound:'voice-only'});
 assert.equal(p.audio.tracks.length,1);assert.equal(p.audio.tracks[0].role,'master');assert.match(p.audio.tracks[0].steps,/Do not add duplicate/);
 assert.equal(p.audio.support.premixedMasterPassthrough,false);assert(p.blockers.some(x=>/audio import\/mix adapter/.test(x)));
 assert(!p.blockers.some(x=>/no narration or non-speech/.test(x)));assert(!p.delivery.preview.requires.includes('consented narration'));
 assert(planWorkflow({...base,audioInput:'full-mix',voiceSource:'provided'}).blockers.some(x=>/ambiguous/.test(x)));
 assert.equal(planWorkflow({...base,audioInput:'full-mix'}).blockers.length,0,'Silent visual planning does not need a master import');
});
test('separate stems, online/library and hybrid choices retain offline, permission and import limits',()=>{
 const p=planWorkflow({...base,audioInput:'separate-stems',voiceSource:'provided',effectsSource:'internet',musicSource:'library'});
 assert.deepEqual(p.audio.tracks.map(t=>t.role),['voice','effects','music']);assert(p.blockers.some(x=>/conflicts with offline/.test(x)));
 const online=planWorkflow({...p.answers,offline:'no',previewAudio:'with-audio'});
 assert(!online.blockers.some(x=>/conflicts with offline/.test(x)));assert(online.blockers.some(x=>/import\/mix adapter/.test(x)));
 assert.match(online.audio.tracks[1].steps,/Publicly accessible is not cleared/);assert.match(online.audio.tracks[2].steps,/license\/receipt/);
 const hybrid=planWorkflow({...base,audioInput:'hybrid',voiceSource:'provided',effectsSource:'procedural',musicSource:'none'});
 assert.equal(hybrid.audio.support.arbitraryStemMixing,false);assert(hybrid.audio.checks.some(x=>/source in\/out and offsets/.test(x)));
});
test('no-audio contradictions and recorded/generated voice mismatch are explained not rewritten',()=>{
 const p=planWorkflow({...base,audioInput:'none',previewAudio:'with-audio',effectsSource:'provided'});
 assert(p.blockers.some(x=>/audioInput is none/.test(x)));assert(p.blockers.some(x=>/conflicts with selected/.test(x)));assert.equal(p.audio.tracks.length,0);
 const v=planWorkflow({...base,audioInput:'create',voiceSource:'generate',effectsSource:'none',musicSource:'none',narration:'recording'});
 assert.equal(v.answers.narration,'recording');assert(v.warnings.some(x=>/declarations differ/.test(x)));assert(v.warnings.some(x=>/already available licensed local model/.test(x)));
});
test('intent preserves full-mix and ambience declarations without granting importer or asset existence proof',async()=>{
 const intent=JSON.parse(await fs.readFile(new URL('../docs/universal/example-dimensional-intent.json',import.meta.url),'utf8'));
 intent.answers={...intent.answers,audioInput:'hybrid',voiceSource:'provided',effectsSource:'library',musicSource:'none',previewAudio:'with-audio'};
 intent.assets=[{id:'master',kind:'audio-mix',path:'audio/approved-master.wav',rights:'pending',notes:'Supplied finished mix; do not duplicate VO or effects.'},{id:'room',kind:'ambience',path:'audio/room.wav',rights:'pending',notes:'Confirm license, source offset and loop boundaries before any import.'}];
 intent.shots[0].assets=['master','room'];
 const r=resolveIntent(intent);assert.equal(r.intent.answers.audioInput,'hybrid');assert.equal(r.intent.assets[0].kind,'audio-mix');assert(r.blockers.some(x=>/Asset rights pending: master/.test(x)));assert(r.blockers.some(x=>/import\/mix adapter/.test(x)));assert.equal(r.readiness.productionApproved,false);
 intent.assets[0].path='../private.wav';assert.throws(()=>resolveIntent(intent),/asset declaration/);
});
test('script-only explicitly plans approved script to generated speech without claiming any execution',()=>{
 const input={...base,audioInput:'script-only',voiceSource:'generate',narration:'synthetic',effectsSource:'none',musicSource:'none'};
 const before=structuredClone(input);
 for(const previewAudio of ['silent','with-audio','ask']){
  const p=planWorkflow({...input,previewAudio}),s=p.audio.scriptToAudio;
  assert.equal(s.kind,'advisory-script-to-audio');assert.equal(s.suppliedAudio,false);assert.equal(s.requestedVoiceOrigin,'generate');
  for(const key of ['executionSupported','scriptPresentVerified','scriptApproved','audioGenerated','alignmentMeasured'])assert.equal(s[key],false);
  assert.deepEqual(s.stages.map(x=>x.id),['script','voice','generate','decode','align','conform','review']);
  assert.match(s.stages[0].action,/script hash/);assert.match(s.stages[1].action,/cost limit, privacy/);assert.match(s.stages[2].action,/actual outputs\/hashes/);
  assert.match(s.stages[3].action,/Do not concatenate encoded/);assert.match(s.stages[4].action,/Correct measured word boundaries/);assert.match(s.stages[5].action,/reapprove/);
  assert.match(s.final,/No final gate is relaxed/);assert.equal(p.audio.support.generation,false);assert.equal(p.readiness.productionApproved,false);
  if(previewAudio==='silent'){assert.match(s.preview,/without generating audio/);assert(!p.delivery.preview.requires.includes('consented narration'));}
  if(previewAudio==='with-audio'){assert.match(s.preview,/before an audible/);assert(p.delivery.preview.requires.includes('consented narration'));}
  if(previewAudio==='ask')assert.match(s.preview,/Ask whether/);
  assert.equal(p.blockers.length,0,'Valid planning declaration has no input conflict; it still grants no render readiness');
 }
 assert.deepEqual(input,before);assert.equal(planWorkflow(base).audio.scriptToAudio,null);
});
test('script-only preserves unresolved sources and rejects contradictory supplied/no-voice declarations',()=>{
 const a={...base,audioInput:'script-only',narration:'synthetic',voiceSource:'ask',effectsSource:'ask',musicSource:'ask'};
 const p=planWorkflow(a);assert.deepEqual(p.audio.unresolved,['voiceSource','effectsSource','musicSource']);assert.equal(p.answers.voiceSource,'ask');
 for(const voiceSource of ['provided','record','internet','library','none']){
  const r=planWorkflow({...a,voiceSource});assert(r.blockers.some(x=>/script-only requests AI narration/.test(x)));assert.equal(r.answers.voiceSource,voiceSource);
 }
 for(const narration of ['none','recording'])assert(planWorkflow({...a,narration,voiceSource:'generate'}).blockers.some(x=>/confirm narration synthetic/.test(x)));
 for(const key of ['effectsSource','musicSource'])assert(planWorkflow({...a,[key]:'provided'}).blockers.some(x=>/no supplied audio/.test(x)));
 const stems=planWorkflow({...a,voiceSource:'generate',effectsSource:'generate',musicSource:'none',previewAudio:'with-audio'});
 assert(stems.blockers.some(x=>/import\/mix adapter/.test(x)),'Generated effects do not gain an arbitrary-stem importer');
 assert(stems.warnings.some(x=>/already available licensed local model/.test(x)));
});
test('script-only intent and portable handoff retain staged preparation without approval',async()=>{
 const {handoff}=await import('../ui/model.js');
 const intent=JSON.parse(await fs.readFile(new URL('../docs/universal/example-dimensional-intent.json',import.meta.url),'utf8'));
 intent.answers={...intent.answers,audioInput:'script-only',voiceSource:'generate',narration:'synthetic',effectsSource:'none',musicSource:'none',previewAudio:'with-audio'};
 const r=resolveIntent(intent),h=handoff(r.intent,r);
 assert.equal(r.audio.scriptToAudio.audioGenerated,false);assert.equal(h.requirements.audioInput,'script-only');
 assert.deepEqual(h.audioPreparation,r.audio.scriptToAudio);h.audioPreparation.stages[0].action='mutated';assert.notEqual(r.audio.scriptToAudio.stages[0].action,'mutated');
 assert.equal(h.humanApprovalGranted,false);assert.equal(r.readiness.canRenderAutomatically,false);
});
