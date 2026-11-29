// Run with the restricted toolkit runtime; checks visual/SFX decisions against
// machine-estimated narration anchors, not against a human-reviewed transcript.
import {withBrowser} from '../../tools/production.mjs';
import {loadProject} from '../../tools/projects.mjs';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const {dir}=await loadProject('projects/madoff-3d');
const pace=JSON.parse(await fs.readFile(`${dir}/pace-map.json`,'utf8'));
const sync=JSON.parse(await fs.readFile(`${dir}/sync-cues.json`,'utf8'));
const audio=JSON.parse(await fs.readFile(`${dir}/sound-cues.json`,'utf8'));
const cue=id=>sync.anchors[id].source;
function map(t){
 for(const s of pace.map){if(t<s.sourceStart)return s.newStart;if(t<=s.sourceEnd)return s.newStart+(t-s.sourceStart)*(s.newEnd-s.newStart)/(s.sourceEnd-s.sourceStart);}
 return pace.map.at(-1).newEnd;
}
await withBrowser(dir,async page=>{
 const cases=[
  ['false profits',cue('profits')+.8,v=>v.monitors],
  ['fake statement',cue('statements')+1,v=>v.ledger],
  ['date',cue('year_2008')+.35,v=>v.market&&v.title.text==='2008'],
  ['withdrawal',cue('withdrawals')+.6,v=>v.requests>0],
  ['failure',cue('nothing_left')+.3,v=>v.fracture],
  ['confession before agents',cue('confessed')+.2,v=>v.agents===0],
  ['agents',cue('fbi_agents')+.3,v=>v.agents===2],
  ['statement total',cue('statement_total')+.35,v=>v.title.text==='$64.8 BILLION'&&v.title.sub.includes('FICTITIOUS')],
  ['notional total stays visible',cue('never_existed')+.3,v=>v.title.text==='$64.8 BILLION'],
  ['sentence',cue('years_150')+.3,v=>v.title.text==='150 YEARS'],
 ];
 for(const [name,source,test] of cases){
  const playback=map(source),v=await page.evaluate(t=>{window.animations.draw(t);return window.madoffSyncInspect(t);},playback);
  assert.ok(test(v),`${name}: source ${source}, playback ${playback}: ${JSON.stringify(v)}`);
 }
 const has=(kind,time,tolerance)=>audio.events.some(e=>e.kind===kind&&Math.abs(e.sourceTime-time)<tolerance);
 assert.ok(has('door',cue('fbi_agents'),.3),'door not near agent cue');
 assert.ok(has('break',cue('nothing_left'),.3),'break not near failure cue');
 assert.ok(has('break',cue('paper'),.3),'title crack not near paper cue');
 assert.ok(audio.revealMutedBedAndFx[0]<=map(cue('statement_total'))&&audio.revealMutedBedAndFx[1]>=map(cue('never_existed')));
 console.log(JSON.stringify({voiceAnchors:Object.keys(sync.anchors).length,visualChecks:cases.length,sfxChecks:3,wordAccuracy:sync.accuracy},null,2));
});
