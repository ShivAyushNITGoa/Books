import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {effectSchedule,ReviewSFX} from './review-sfx.js';
const plan=JSON.parse(fs.readFileSync(new URL('./sfx-plan.json',import.meta.url)));
const project=JSON.parse(fs.readFileSync(new URL('./project.json',import.meta.url)));
const audio=JSON.parse(fs.readFileSync(new URL('./audio-settings.json',import.meta.url)));
const cues=project.shots.map(s=>({id:s.id,startSeconds:s.startFrame/project.fps}));
test('18 original scene-linked effects and eight local assets, no music or historical recordings',()=>{
 assert.equal(plan.events.length,18);assert.equal(Object.keys(plan.assets).length,8);
 assert.equal(plan.noMusic,true);assert.equal(plan.historicalRecording,false);
 assert.equal(new Set(plan.events.map(e=>e.id)).size,18);
 for(const a of Object.values(plan.assets)){assert.match(a.url,/^review\/timing\/sfx\/[a-z]+\.wav$/);assert.match(a.sha256,/^[a-f0-9]{64}$/);assert.ok(a.rms>0&&a.peak<1);}
});
test('effects anchor within their current shot and have conservative gains',()=>{
 for(const e of effectSchedule(plan,cues,audio.durationSeconds)){
  const i=cues.findIndex(c=>c.id===e.shot),end=cues[i+1]?.startSeconds??audio.durationSeconds;
  assert.ok(e.start>=cues[i].startSeconds&&e.start<end);assert.ok(e.gainDb<=-23&&e.gainDb>=-40);
 }
});
test('listening cue changes move effects, not narration or unrelated shots',()=>{
 const original=effectSchedule(plan,cues,audio.durationSeconds),edited=cues.map(c=>({...c}));
 edited.find(c=>c.id==='05b').startSeconds+=.2;
 const next=effectSchedule(plan,edited,audio.durationSeconds);
 const find=(a,id)=>a.find(e=>e.id===id).start;
 assert.ok(find(next,'remote-glass-crack')>find(original,'remote-glass-crack'));
 assert.equal(find(next,'aloft-pressure-release'),find(original,'aloft-pressure-release'));
});
test('no fictional second city explosion or gratuitous survey effects',()=>{
 assert.ok(plan.events.every(e=>!['12a','12b','06b','10a','11a','11b'].includes(e.shot)));
});
test('unknown shot is rejected',()=>assert.throws(()=>effectSchedule({...plan,events:[{shot:'missing'}]},cues,audio.durationSeconds),/Unknown SFX shot/));
test('initial state cannot autoplay; pause and disabled controls are safe before a gesture',()=>{
 const sfx=new ReviewSFX(plan,{}, {paused:true,volume:.85,muted:false},()=>cues,audio.durationSeconds);
 assert.equal(sfx.state().contextState,'not-created');sfx.stop();sfx.setEnabled(false);sfx.setLevel(2);
 assert.equal(sfx.state().scheduledSources,0);assert.equal(sfx.state().level,1);assert.equal(sfx.state().voiceUnmodified,true);
});
