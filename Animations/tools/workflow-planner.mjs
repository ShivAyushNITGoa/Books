// Advisory planning only: does not install, render, contact services or grant approvals.
import fs from 'node:fs/promises';
import readline from 'node:readline/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {backend} from './capabilities.mjs';
import {AUDIO_QUESTIONS,audioDefaults,planAudio} from './audio-plan.mjs';

export const QUESTIONS = Object.freeze([
  {key:'contentType', question:'What are you making?', choices:['explainer','lesson','story','comedy','podcast','product-demo','documentary','music-visual','social-short']},
  {key:'dimension', question:'What spatial treatment should the main scenes use?', choices:['2d','2.5d','3d','hybrid','live-action']},
  {key:'visualStyle', question:'What should it look like? Sketch is a style, not a spatial dimension.', choices:['stylized','sketch','technical','minimal','painterly','kinetic-type','photoreal']},
  {key:'pace', question:'What is the overall editorial pace?', choices:['slow','medium','fast']},
  {key:'tone', question:'How should the story feel? Independent of content type.', choices:['serious','friendly','funny','dramatic','reflective']},
  {key:'presentation', question:'What carries the explanation or story?', choices:['character','diagram','typography','screen','interview','mixed']},
  {key:'durationSeconds', question:'Target duration in seconds (5–3600)?', type:'number', min:5, max:3600},
  {key:'aspect', question:'Delivery shape?', choices:['vertical','landscape','square']},
  {key:'language', question:'Narration language tag, for example en or hi-IN?', type:'language'},
  {key:'previewAudio', question:'For this preview, do you want silence or audio? Choose ask if undecided.', choices:['silent','with-audio','ask']},
  {key:'narration', question:'Narration source, if needed? Independent of this preview audio choice.', choices:['recording','synthetic','none']},
  ...AUDIO_QUESTIONS,
  {key:'captions', question:'Caption delivery?', choices:['burned','sidecar','both','none']},
  {key:'sound', question:'Sound design beyond voice?', choices:['voice-only','voice-sfx','voice-music-sfx']},
  {key:'hardware', question:'Available render machine? These are planning tiers, not benchmarks.', choices:['cpu-only','integrated-gpu','dedicated-gpu','remote-worker']},
  {key:'quality', question:'Target finish?', choices:['draft','standard','premium']},
  {key:'offline', question:'Must production work without network services?', choices:['yes','no']},
  {key:'rights', question:'Have code, fonts, models, music and voice rights been cleared?', choices:['cleared','pending']}
]);
const questionKeys = new Set(QUESTIONS.map(q=>q.key));
const own = (o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function object(value){return value !== null && typeof value === 'object' && !Array.isArray(value);}
export function validateAnswers(input){
  if(!object(input)) throw Error('Answers must be a JSON object');
  // Older answer files leave the preview choice unresolved, never inherit a global policy.
  input=audioDefaults({...input,previewAudio:own(input,'previewAudio')?input.previewAudio:'ask'});
  for(const k of Object.keys(input)) if(!questionKeys.has(k) && k!=='calibration') throw Error('Unknown answer: '+k);
  for(const q of QUESTIONS){
    if(!own(input,q.key)) throw Error('Missing answer: '+q.key);
    const v=input[q.key];
    if(q.choices && !q.choices.includes(v)) throw Error(`Invalid ${q.key}: choose ${q.choices.join(', ')}`);
    if(q.type==='number' && (typeof v!=='number'||!Number.isFinite(v)||v<q.min||v>q.max)) throw Error('Invalid '+q.key);
    if(q.type==='language' && (typeof v!=='string'||!/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,3}$/.test(v))) throw Error('Invalid language tag');
  }
  if(own(input,'calibration')){
    const c=input.calibration;
    if(!object(c)||Object.keys(c).some(k=>!['secondsPerFrame','fixedOverheadSeconds'].includes(k))||!own(c,'secondsPerFrame')||!own(c,'fixedOverheadSeconds')) throw Error('Calibration requires secondsPerFrame and fixedOverheadSeconds only');
    if(typeof c.secondsPerFrame!=='number'||!Number.isFinite(c.secondsPerFrame)||c.secondsPerFrame<=0||c.secondsPerFrame>86400||typeof c.fixedOverheadSeconds!=='number'||!Number.isFinite(c.fixedOverheadSeconds)||c.fixedOverheadSeconds<0||c.fixedOverheadSeconds>1e9) throw Error('Invalid calibration');
  }
  return structuredClone(input);
}
const resolutions = {vertical:[1080,1920],landscape:[1920,1080],square:[1080,1080]};
export function planWorkflow(input){
  const a=validateAnswers(input);
  const audio=planAudio(a);
  const blockers=[...audio.blockers],warnings=[...audio.warnings],specialists=[];
  let primary;
  if(a.dimension==='live-action') primary={id:'live-action-editor',status:'external-workflow',reason:'Footage logging, consent, transcript editing and compositing; current renderer is not a nonlinear film editor.'};
  else if(a.dimension==='hybrid') primary={id:'shot-compositor',status:'proposed-integration',reason:'Route individual shots to 2D, 3D or footage backends, then conform frame, color and audio contracts.'};
  else if(a.dimension==='3d' && (a.visualStyle==='photoreal'||a.quality==='premium')) primary={id:'blender',status:'proposed-integration',reason:'DCC modeling, materials, lighting and complex rigs. Blender render adapter and resumable worker are not implemented here.'};
  else if(a.dimension==='3d') primary={id:'dimensional-three',status:'available-with-authored-scene',reason:'Existing volumetric actor, studio set, absolute-time Three.js rendering and root production contracts; not automatic scene generation.'};
  else if(a.dimension==='2.5d') primary={id:'layered-three',status:'manual-adaptation-required',reason:'Author layered planes and camera depth; current studio alternate supplies sprite-faced characters, not a universal parallax importer.'};
  else if(a.presentation==='diagram' && ['lesson','explainer'].includes(a.contentType)) primary={id:'manim',status:'proposed-integration',reason:'Semantic diagrams and equation animation; narration/bookmark integration must be implemented and tested.'};
  else if(a.visualStyle==='kinetic-type'||a.presentation==='typography') primary={id:'html-motion',status:'proposed-integration',reason:'Local HTML/Canvas timeline for type, graphics and layout. No production-ready adapter is installed by this planner.'};
  else primary={id:'canvas-2d',status:'available-with-authored-scene',reason:'Native seekable 2D circle/rect/line/text vector backend for authored minimal/technical scenes; not a flattened 3D actor or a brush/character generator.'};
  const declaration=backend(primary.id);primary={...primary,status:declaration.status,capability:declaration};
  if(primary.id==='canvas-2d'&&!['minimal','technical'].includes(a.visualStyle)) blockers.push('Canvas appearance '+a.visualStyle+' needs additional authoring/backend work; current tested lane is minimal/technical vectors, not a silent style substitution.');
  if(primary.id==='canvas-2d'&&a.language!=='en') blockers.push('Canvas language/font contract currently supports English only; requested shaping and coverage need implementation/tests.');
  if(a.presentation==='diagram' && primary.id!=='manim') specialists.push('Optional Manim/Canvas diagram insert rendered to the shared shot contract.');
  if(a.presentation==='character') specialists.push('Rig, pose, gait/contact, expression and identity review; mouth-cue tooling is optional and not integrated.');
  if(a.presentation==='screen') specialists.push('Record screen with redacted private data, readable UI framing and explicit recording rights.');
  if(a.contentType==='podcast') specialists.push('Multi-speaker tracks, speaker consent, turn timing and loudness matching; no voice cloning without permission.');
  if(a.visualStyle==='sketch') specialists.push('Seed stroke reveal order, stabilize line width and preserve an intentional hand-drawn vocabulary.');
  if(a.visualStyle==='photoreal' && a.dimension!=='3d' && a.dimension!=='live-action') warnings.push('Photoreal appearance needs suitable cleared imagery or footage; a dimension choice alone cannot create it.');
  if(a.visualStyle==='painterly') warnings.push('Brush simulation may dominate CPU time; bake deterministic stroke states and benchmark representative frames.');
  if(a.previewAudio==='ask') warnings.push('Confirm whether this preview should be silent or with audio before rendering; do not infer a permanent preference.');
  if(a.previewAudio==='with-audio' && a.narration==='none' && a.sound==='voice-only' && a.audioInput!=='full-mix') blockers.push('Audio preview requested but no narration or non-speech sound selected. Choose an audio source or request a silent preview.');
  if(a.rights!=='cleared') blockers.push('Rights review pending: inherited sources have no blanket redistribution grant; separately check fonts, characters, footage, code, music and narration.');
  if(a.offline==='yes' && a.narration==='synthetic') warnings.push('Synthetic voice must use a consented, licensed local model already available on the machine, or switch to recorded narration. No cloud provider is assumed.');
  if(a.offline==='yes') warnings.push('Prefetch and pin permitted dependencies/assets explicitly. The planner never downloads them; offline=yes is a requirement, not proof of offline readiness.');
  if(a.captions==='sidecar'||a.captions==='both') warnings.push('Sidecar caption export is proposed; current pipeline burns captions from corrected measured words.');
  if(a.captions==='none') warnings.push('Caption-free delivery needs an accessibility/platform decision; existing final renderer currently draws measured captions.');
  if(a.language!=='en') warnings.push('Confirm voice, forced-alignment model, font coverage, shaping and caption segmentation for '+a.language+'; language input does not certify support.');
  if(primary.status!=='available-with-authored-scene') warnings.push('Selected primary workflow is not a turnkey supported root renderer. Implement and validate its adapter or deliberately choose an existing treatment.');
  if(a.dimension==='3d' && !['stylized','technical','minimal','photoreal'].includes(a.visualStyle)) warnings.push('Selected 3D style requires authored materials/line rendering/type composition; current default scene does not implement this appearance.');
  if(a.sound!=='voice-only') warnings.push('Choose rights-cleared sound and review intelligibility. Procedural sound exists; custom music import/automatic scoring is not implied.');
  const pace={slow:{shotSeconds:[6,12],instruction:'One concept at a time; allow observation and reading holds.'},medium:{shotSeconds:[3,7],instruction:'Balance scene changes with concept boundaries and measured speech.'},fast:{shotSeconds:[1.5,4],instruction:'Use concise beats and motivated cuts, not accelerated narration; retain reading time.'}}[a.pace];
  const fps=30,frames=Math.round(a.durationSeconds*fps),[width,height]=resolutions[a.aspect];
  const previewWidth=Math.round(width/3),previewHeight=Math.round(height/3);
  const roughShotRange=[Math.ceil(a.durationSeconds/pace.shotSeconds[1]),Math.ceil(a.durationSeconds/pace.shotSeconds[0])];
  const rawFrameBytes=width*height*4;
  const previewRequires=[];
  if(a.previewAudio==='ask') previewRequires.push('confirm preview audio choice with user');
  if(a.previewAudio==='with-audio'){
    previewRequires.push('selected audio sources and sync/listening review');
    if(a.audioInput==='script-only')previewRequires.push('approved actual script and voice selection','explicitly authorized TTS output, decoded/listened and configured as clean voice','measured/corrected alignment of actual generated narration');
    if(a.narration!=='none'&&a.audioInput!=='full-mix') previewRequires.push('consented narration','measured/corrected words for narration sync');
  }
  if(a.captions!=='none') previewRequires.push('selected captions; label any estimated silent-preview timing');
  const previewAction=a.previewAudio==='silent'
    ?'Build a silent low-resolution feedback preview as requested; review visuals, pacing and selected captions. Do not require narration or audio approval for this preview.'
    :a.previewAudio==='with-audio'
      ?'Build a low-resolution preview with the requested narration and/or sound, plus selected captions. Check sync and watch/listen; do not present silence or a buzz as requested narration.'
      :'Ask whether this preview should be silent or with audio, then prepare and review the selected version.';
  const benchmark=a.calibration?{estimatedRenderSeconds:Math.ceil(frames*a.calibration.secondsPerFrame+a.calibration.fixedOverheadSeconds),basis:'User-supplied measured seconds per frame at matching backend, resolution, effects and worker configuration. No new benchmark was run. Excludes unmeasured authoring, voice and review time.'}:null;
  return {
    schemaVersion:1,kind:'advisory-workflow-plan',answers:a,
    execution:'No rendering, installation, service call, source modification or approval is performed.',
    audio,
    selections:{primary,specialists,style:a.visualStyle,dimension:a.dimension,tone:a.tone,contentType:a.contentType},
    delivery:{fps,width,height,frames,requestedSeconds:a.durationSeconds,conformedSeconds:frames/fps,preview:{width:previewWidth,height:previewHeight,audio:a.previewAudio,requires:previewRequires},captionRequest:a.captions},
    editorial:{pace:a.pace,...pace,roughShotRange,rule:'Shot ranges are authoring heuristics, not quotas. Resolve script, word timing and reading holds before locking cuts; comedy/seriousness are independent of speed.'},
    resources:{hardware:a.hardware,workersToStart:1,
      deviceNote:a.hardware==='cpu-only'?'Browser software rendering may work slowly; do not assume GPU availability. Test a short shot first.':a.hardware==='integrated-gpu'?'Share GPU/system memory conservatively; benchmark transparency, shadows and layered text.':a.hardware==='dedicated-gpu'?'Benchmark device memory at delivery settings; encoding/ASR may still run on CPU.':'Pin worker image, dependency hashes and asset access; protect unreleased footage/voice and budget transfer/storage.',
      residentRGBAFrameBytes:rawFrameBytes,uncompressedRGBAAllFramesBytes:rawFrameBytes*frames,
      memoryCaveat:'RGBA byte counts are arithmetic, not total RAM or encoded MP4 size. Textures, browser, geometry, encoder and audio buffers add overhead. Stream frames; do not allocate the whole sequence.',
      benchmark,benchmarkInstructions:'Measure representative first/middle/last plus the heaviest shot at target resolution after warm-up. Record setup, sustained seconds/frame, peak RAM/VRAM and encode/mix/decode overhead. Calibrate only a matching worker configuration; do not assume linear parallel speedup.',
      processorStages:['CPU: script/timing/layout and scene evaluation','GPU or software rasterizer: scene rendering (backend-dependent)','CPU or configured hardware encoder: H.264 video and AAC sound','CPU/GPU depending on chosen models: optional TTS/alignment','CPU: full decode, geometry/audio checks; human: visual and listening acceptance']},
    workflow:[
      {step:1,gate:'topic',action:'Confirm audience, factual sources, purpose, length, format and rights constraints.'},
      {step:2,gate:'script',action:'Write the script with tone and beat changes. Choose text review, silent motion feedback or an audio preview according to this request.'},
      {step:3,gate:'visual-bible',action:'Define style, spatial treatment, palette, typography, actor identity, camera and asset/license ledger independently.'},
      {step:4,gate:'look',action:'Review representative stills/materials and legibility. A still is not a rendered script-feedback preview.'},
      {step:5,gate:'storyboard',action:'Map beats to shots, backend, camera, actors, diagrams, dependencies and intended sound. Resolve audio intake (supplied full mix, VO only, separate stems, script only with no supplied audio and authorized AI narration generation, recording, online/library, procedural or hybrid); preserve source timing and rights. Prepare audio/word timing if requested for this preview; label estimated timing in silent blocking.'},
      {step:6,gate:'preview',action:previewAction},
      {step:7,gate:'voice',action:'Approve the final consented performance and corrected measured word boundaries. Retime and reapprove stale preview/earlier gates after any changes.'},
      {step:8,gate:'build',action:'Freeze source/assets/settings hashes; inspect seek determinism, contacts and heavy frames; authorize full render with existing ordered gates.'},
      {step:9,gate:'delivery',action:'Render and mix, run full decode/spec/audio QA, watch/listen end-to-end, check facts and rights, then human delivery approval bound to this build.'}
    ],blockers,warnings,
    readiness:{planningComplete:true,canRenderAutomatically:false,productionApproved:false,note:'A plan is not a scene, an installed backend, a rights clearance or a gate approval. Even an available backend requires authored scene files and fresh evidence.'}
  };
}
export async function runPlanner(args,{input=process.stdin,output=process.stdout}={}){
  let answers;
  if(args.length===1 && args[0]==='--questions') return {kind:'workflow-questions',questions:QUESTIONS};
  if(args.length===1 && args[0]==='--interactive'){
    const rl=readline.createInterface({input,output}); answers={};
    try{
      for(const q of QUESTIONS){
        const prompt=q.question+(q.choices?' ['+q.choices.join(' / ')+']':'')+'\n> ';
        for(;;){
          const raw=await rl.question(prompt); const value=q.type==='number'?Number(raw):raw.trim();
          if(q.choices && !q.choices.includes(value)){output.write('Choose one of the listed values.\n');continue;}
          if(q.type==='number' && (!raw.trim()||!Number.isFinite(value)||value<q.min||value>q.max)){output.write('Enter a number within range.\n');continue;}
          if(q.type==='language'&&!/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8}){0,3}$/.test(value)){output.write('Enter a language tag such as en or hi-IN.\n');continue;}
          answers[q.key]=value; break;
        }
      }
    }finally{rl.close();}
  }else if(args.length===1 && !args[0].startsWith('-')) answers=JSON.parse(await fs.readFile(args[0],'utf8'));
  else throw Error('Use plan <answers.json>, plan --questions or plan --interactive');
  return planWorkflow(answers);
}
if(process.argv[1] && fileURLToPath(import.meta.url)===path.resolve(process.argv[1])){
  try{console.log(JSON.stringify(await runPlanner(process.argv.slice(2)),null,2));}catch(e){console.error('FAIL:',e.message);process.exitCode=1;}
}
