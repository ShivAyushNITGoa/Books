import {frameCount,fitShots,splitLastShot,editBoundary,removeShot,newIntent,handoff} from './model.js';
const $=s=>document.querySelector(s),node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;};
const overrideKeys=['contentType','dimension','visualStyle','pace','tone','presentation'];
let schema,intent,resolved,plan,revision=0,timer;
const labels={contentType:'Content type',dimension:'Spatial dimension',visualStyle:'Appearance',pace:'Editorial pace',tone:'Tone',presentation:'Presentation',durationSeconds:'Duration (seconds)',aspect:'Delivery shape',language:'Language tag',previewAudio:'Audio for this preview',narration:'Narration source',audioInput:'Audio supplied / to create',voiceSource:'VO / dialogue origin',effectsSource:'SFX / ambience origin',musicSource:'Music origin',captions:'Captions',sound:'Sound design',hardware:'Render machine',quality:'Finish target',offline:'Offline requirement',rights:'Rights review'};
const groups={look:['contentType','dimension','visualStyle','pace','tone','presentation'],sound:['language','previewAudio','narration','audioInput','voiceSource','effectsSource','musicSource','captions','sound'],resource:['durationSeconds','aspect','hardware','quality','offline','rights']};
async function api(url,value){const r=await fetch(url,value===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json','X-Animations-UI':'1'},body:JSON.stringify(value)});const data=await r.json();if(!r.ok)throw Error(data.error||'Planning request failed');return data;}
function select(options,value){const e=node('select');for(const [v,label] of options){const o=node('option',label);o.value=v;e.append(o);}e.value=value;return e;}
function disableExports(){for(const b of document.querySelectorAll('.export-actions button'))b.disabled=true;resolved=null;plan=null;}
function showError(e){const status=$('#validation-status');status.className='error';status.textContent=e.message;$('#results').replaceChildren();disableExports();}
function field(q){
 const label=node('label',labels[q.key]),control=q.choices?select(q.choices.map(v=>[v,v.replaceAll('-',' ')]),intent.answers[q.key]):node('input');
 control.id='answer-'+q.key;control.name=q.key;control.title=q.question;
 if(!q.choices){control.type=q.type==='number'?'number':'text';control.value=intent.answers[q.key];control.required=true;if(q.min!==undefined)control.min=q.min;if(q.max!==undefined)control.max=q.max;if(q.type==='number')control.step='any';else control.maxLength=64;}
 control.addEventListener('input',()=>{intent.answers[q.key]=q.type==='number'?Number(control.value):control.value;$('#timeline-size').textContent=frameCount(intent.answers)+' frames · 30 fps';schedule();});
 label.append(control);return label;
}
function labeled(text,input){const l=node('label',text);l.append(input);return l;}
function renderForm(){
 $('#intent-id').value=intent.id;$('#audience').value=intent.audience;$('#goal').value=intent.goal;$('#assets-json').value=JSON.stringify(intent.assets,null,2);
 for(const [name,keys] of Object.entries(groups)){const target=$('#'+name+'-fields');target.replaceChildren(...keys.map(k=>field(schema.questions.find(q=>q.key===k))));}
 renderShots();
}
function renderShots(){
 $('#timeline-size').textContent=frameCount(intent.answers)+' frames · 30 fps';$('#add-shot').disabled=intent.shots.length>=100;
 const cards=intent.shots.map((s,i)=>{
  const card=node('article',undefined,'shot');card.dataset.shot=String(i);const head=node('div',undefined,'shot-head');head.append(node('strong','SHOT '+String(i+1).padStart(2,'0')));
  const remove=node('button','Remove','remove-shot');remove.type='button';remove.disabled=intent.shots.length===1;remove.addEventListener('click',()=>{intent.shots=removeShot(intent.shots,i);renderShots();schedule();});head.append(remove);card.append(head);
  const grid=node('div',undefined,'grid'),id=node('input');id.value=s.id;id.maxLength=64;id.setAttribute('aria-label','Shot '+(i+1)+' ID');id.addEventListener('input',()=>{intent.shots[i].id=id.value;schedule();});grid.append(labeled('Shot ID',id));
  const end=node('input');end.type='number';end.step='1';end.value=s.endFrame;end.setAttribute('aria-label','Shot '+(i+1)+' end frame');end.addEventListener('input',()=>{intent.shots=editBoundary(intent.shots,i,Number(end.value));const next=$('[data-shot="'+(i+1)+'"] .start-frame');if(next)next.textContent='Starts at frame '+Number(end.value);schedule();});grid.append(labeled('End frame (exclusive)',end));
  const start=node('p','Starts at frame '+s.startFrame,'hint start-frame');grid.append(start);
  const backend=select([['','Recommended by selections'],...schema.capabilities.backends.map(b=>[b.id,b.id+' · '+b.status])],s.backend||'');backend.setAttribute('aria-label','Shot '+(i+1)+' backend');backend.addEventListener('input',()=>{const target=intent.shots[i];if(backend.value)target.backend=backend.value;else delete target.backend;schedule();});grid.append(labeled('Backend selection',backend));
  const acceptance=node('textarea');acceptance.rows=2;acceptance.value=s.acceptance.join('\n');acceptance.setAttribute('aria-label','Shot '+(i+1)+' acceptance');acceptance.addEventListener('input',()=>{intent.shots[i].acceptance=acceptance.value.split('\n').map(s=>s.trim()).filter(Boolean);schedule();});const acceptLabel=labeled('Acceptance criteria (one per line)',acceptance);acceptLabel.className='full';grid.append(acceptLabel);card.append(grid);
  const details=node('details'),summary=node('summary','Independent shot overrides');details.append(summary);const overrides=node('div',undefined,'grid overrides');
  for(const key of overrideKeys){const q=schema.questions.find(q=>q.key===key),choice=select([['','Inherit global choice'],...q.choices.map(v=>[v,v.replaceAll('-',' ')])],s.overrides?.[key]||'');choice.setAttribute('aria-label','Shot '+(i+1)+' '+labels[key]);choice.addEventListener('input',()=>{const target=intent.shots[i];target.overrides??={};if(choice.value)target.overrides[key]=choice.value;else delete target.overrides[key];schedule();});overrides.append(labeled(labels[key],choice));}
  details.append(overrides);const refs=node('input');refs.value=(s.assets||[]).join(', ');refs.setAttribute('aria-label','Shot '+(i+1)+' asset IDs');refs.addEventListener('input',()=>{intent.shots[i].assets=refs.value.split(',').map(v=>v.trim()).filter(Boolean);schedule();});details.append(labeled('Asset IDs (comma-separated)',refs));card.append(details);return card;
 });
 $('#shot-list').replaceChildren(...cards);
}
function panel(title,lines,list=false){const section=node('div',undefined,'result-panel');section.append(node('h3',title));if(list){const ul=node('ul');for(const line of lines)ul.append(node('li',line));section.append(ul);}else for(const line of lines)section.append(node('p',line));return section;}
function renderResults(){
 const status=$('#validation-status');status.className='';status.textContent='Contract valid · '+resolved.blockers.length+' blocker'+(resolved.blockers.length===1?'':'s')+' to resolve · no production approval';
 const out=$('#results'),d=plan.delivery;out.replaceChildren();const badges=node('div',undefined,'badges');for(const t of [d.width+' × '+d.height,d.frames+' frames',d.fps+' fps',d.conformedSeconds+' sec','preview: '+intent.answers.previewAudio])badges.append(node('span',t,'badge'));out.append(badges);
 out.append(panel('Selected workflow',[plan.selections.primary.label||plan.selections.primary.id,plan.selections.primary.reason]));
 const routes=panel('Shot routing',[]);for(const s of resolved.shots)routes.append(node('div',s.id+' · ['+s.startFrame+', '+s.endFrame+') → '+s.selectedBackend.id+' · '+s.selectedBackend.status+' · '+s.selections.dimension+' / '+s.selections.visualStyle,'route'));out.append(routes);
 out.append(panel('Audio intake',[plan.audio.input+' · '+plan.audio.mixPolicy,...plan.audio.tracks.map(t=>t.role+' / '+t.origin+' — '+t.steps),...plan.audio.checks,plan.audio.execution],true));
 if(plan.audio.scriptToAudio){const s=plan.audio.scriptToAudio;out.append(panel('Script only → AI narration (planning, not generated audio)',[s.preview,...s.stages.map(t=>t.id+' — '+t.action),s.final,'No script, voice output or measured alignment has been verified by this planner.'],true));}
 out.append(panel('Blockers',resolved.blockers.length?resolved.blockers:['None at declaration level. Authorship, dependencies, rights evidence and approval still need review.'],true));
 out.append(panel('Warnings',resolved.warnings.length?resolved.warnings:['No extra declaration warnings.'],true));
 const r=plan.resources;out.append(panel('Processor & resource plan',[r.deviceNote,'Start with '+r.workersToStart+' worker. One RGBA frame: '+(r.residentRGBAFrameBytes/1048576).toFixed(2)+' MiB. '+r.memoryCaveat,r.benchmark?r.benchmark.estimatedRenderSeconds+' seconds from supplied calibration. '+r.benchmark.basis:'No render-time benchmark supplied. '+r.benchmarkInstructions,...r.processorStages]));
 out.append(panel('Production steps',plan.workflow.map(s=>s.step+'. '+s.gate+' — '+s.action),true));
 for(const b of document.querySelectorAll('.export-actions button'))b.disabled=false;
}
function schedule(){
 const current=++revision;clearTimeout(timer);disableExports();$('#validation-status').className='';$('#validation-status').textContent='Validating current choices…';$('#results').replaceChildren();
 timer=setTimeout(async()=>{try{
  intent.id=$('#intent-id').value;intent.audience=$('#audience').value;intent.goal=$('#goal').value;intent.assets=JSON.parse($('#assets-json').value);
  const snapshot=structuredClone(intent),[r,p]=await Promise.all([api('/api/intent',snapshot),api('/api/plan',snapshot.answers)]);
  if(current!==revision)return;resolved=r;plan=p;renderResults();
 }catch(e){if(current===revision)showError(e);}},180);
}
function download(name,value){if(!resolved||!plan)return;const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)+'\n'],{type:'application/json'})),a=node('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
$('#planner').addEventListener('submit',e=>{e.preventDefault();schedule();});
for(const id of ['intent-id','audience','goal','assets-json'])$('#'+id).addEventListener('input',schedule);
$('#add-shot').addEventListener('click',()=>{try{intent.shots=splitLastShot(intent.shots);renderShots();schedule();}catch(e){showError(e);}});
$('#fit-shots').addEventListener('click',()=>{try{intent.shots=fitShots(intent.shots,frameCount(intent.answers));renderShots();schedule();}catch(e){showError(e);}});
$('#reset').addEventListener('click',()=>{if(!schema||!confirm('Reset this unsaved plan? Download first if you want to keep it.'))return;intent=newIntent(schema.defaults);renderForm();schedule();});
$('#download-intent').addEventListener('click',()=>download(intent.id+'.intent.json',resolved?.intent));
$('#download-answers').addEventListener('click',()=>download(intent.id+'.answers.json',intent.answers));
$('#download-resolution').addEventListener('click',()=>download(intent.id+'.resolution.json',resolved));
$('#download-handoff').addEventListener('click',()=>{if(resolved)download(intent.id+'.handoff.json',handoff(resolved.intent,resolved));});
$('#import-file').addEventListener('change',async e=>{
 const file=e.target.files[0];if(!file||!schema)return;const before=++revision;clearTimeout(timer);disableExports();
 try{
  if(file.size>schema.limits.maxBodyBytes)throw Error('Import exceeds 256 KiB');const value=JSON.parse(await file.text());let imported;
  if(value.schemaVersion===1&&Array.isArray(value.shots)){const r=await api('/api/intent',value);imported=r.intent;}else{const p=await api('/api/plan',value);imported=newIntent(p.answers);}
  if(imported.shots.length>100)throw Error('Workbench editor is limited to 100 shots; use the CLI for larger intents');
  if(before!==revision)return;intent=imported;renderForm();schedule();
 }catch(error){if(before===revision)showError(error);}finally{e.target.value='';}
});
try{schema=await api('/api/schema');intent=newIntent(schema.defaults);renderForm();$('#loading').hidden=true;$('#planner').hidden=false;schedule();}
catch(e){$('#loading').hidden=true;$('#fatal').hidden=false;$('#fatal').textContent='Cannot load the workbench: '+e.message;}
