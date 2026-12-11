#!/usr/bin/env node
import fs from 'node:fs/promises';
import path from 'node:path';
import {ROOT,serve} from './server.mjs';
import {schema,GATES} from './contracts.mjs';
import {loadProject,approve,readApprovals,fingerprint} from './projects.mjs';
import {runPlanner} from './workflow-planner.mjs';
import {parseRenderOptions,PREVIEW_AUDIO_MODES} from './render-options.mjs';
import {capabilities} from './capabilities.mjs';
import {resolveIntent} from './intent.mjs';
import {migrateIntent} from './migrate-intent.mjs';
import {agentContext} from './agent-context.mjs';
import {verifyAssetCatalog} from './assets.mjs';
const help=`Animations — combined production toolkit
  workbench [--port 3334]                   local guided planner/shot editor; no writes/render
  automate [describe|plan|draft|status|run]  reusable skill workflow; use automate describe
  context [<folder>]                       read-only provider-neutral agent context (JSON)
  assets --verify                          verify curated media provenance/size/hashes
  plan <answers.json> | --questions | --interactive  guided advisory workflow selector
  capabilities                             list declared backends and evidence/limits
  intent <intent.json>                      validate/resolve advisory shot-level intent
  migrate <intent.json> --draft             create an unapproved dimensional or Canvas draft
  init <id> [--style dimensional|studio|canvas-2d]     create a source-only project
  validate <folder>                         validate timebase, paths, shots
  serve <folder> [--port 3333]               preview, bound to 0.0.0.0
  inspect <folder> [--all]                   scene checks + seek determinism
  render <folder> [--audio silent|narration|mix|soundtrack|master] [--overwrite]
  render <folder> --final [--overwrite]      full mix; final requires approvals
  qa <folder> [--preview] [--audio silent|narration|mix|soundtrack|master]  spec/decode/audio QA
  status <folder>                           show current approval freshness
  approve <folder> <gate> --reviewer NAME --evidence relative/file.md
  doctor                                    check dependencies
Gates: ${GATES.join(', ')}
Default render is a SILENT PREVIEW; select --audio narration, mix or soundtrack for audio feedback.
Preview audio is chosen per request. Previews never count as final approval.
`;
const args=process.argv.slice(2),command=args.shift();
function option(key){const i=args.indexOf('--'+key);return i<0?undefined:args[i+1];}
try{
 if(!command||['help','--help','-h'].includes(command))console.log(help);
 else if(command==='workbench'){
  if(!(args.length===0||(args.length===2&&args[0]==='--port')))throw Error('Use workbench [--port 3334]');
  const port=Number(option('port')||3334);if(!Number.isInteger(port)||port<1||port>65535)throw Error('Invalid port');
  const {servePlanner}=await import('./planner-server.mjs');const server=await servePlanner({port,host:'0.0.0.0'});console.log(`Animations workbench: http://0.0.0.0:${server.port}`);
  for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close().then(()=>process.exit(0)));
 }else if(command==='automate'){
  const {runAutomation}=await import('./automation.mjs');
  console.log(JSON.stringify(await runAutomation(args),null,2));
 }else if(command==='context'){
  if(args.length>1||(args[0]&&args[0].startsWith('--')))throw Error('Use context [<project-folder>]');
  console.log(JSON.stringify(await agentContext(args[0]),null,2));
 }else if(command==='assets'){
  if(args.length!==1||args[0]!=='--verify')throw Error('Use assets --verify');
  console.log(JSON.stringify(await verifyAssetCatalog(),null,2));
 }else if(command==='plan') console.log(JSON.stringify(await runPlanner(args),null,2));
 else if(command==='capabilities'){
  if(args.length)throw Error('capabilities takes no arguments');
  console.log(JSON.stringify(capabilities(),null,2));
 }else if(command==='intent'){
  if(args.length!==1)throw Error('Use intent <intent.json>');
  console.log(JSON.stringify(resolveIntent(JSON.parse(await fs.readFile(args[0],'utf8'))),null,2));
 }else if(command==='migrate'){
  if(args.length!==2||args[1]!=='--draft')throw Error('Use migrate <intent.json> --draft');
  console.log(JSON.stringify(await migrateIntent(JSON.parse(await fs.readFile(args[0],'utf8')),{draft:true}),null,2));
 }else if(command==='doctor'){
  const {execute}=await import('./production.mjs');
  for(const [cmd,a] of [['node',['--version']],['ffmpeg',['-version']],['ffprobe',['-version']],['python3',['--version']]]){const r=await execute(cmd,a);console.log((r.stdout.toString()||r.stderr).split('\n')[0]);}
  const {chromium}=await import('playwright');console.log('Chromium:',process.env.CHROMIUM_PATH||chromium.executablePath());
  console.log('Install browser explicitly: npx playwright install chromium. Optional audio: python3 -m pip install -r requirements.txt');
 }else if(command==='init'){
  if(!(args.length===1||(args.length===3&&args[1]==='--style')))throw Error('Use init <id> [--style dimensional|studio|canvas-2d]');
  const id=args[0],style=option('style')||'dimensional';
  if(!/^[a-z0-9][a-z0-9-]{0,63}$/.test(id||'')||!['dimensional','studio','canvas-2d'].includes(style))throw Error('Use a lowercase id and supported style');
  const parent=path.join(ROOT,'projects');await fs.mkdir(parent,{recursive:true});
  if((await fs.lstat(parent)).isSymbolicLink()||await fs.realpath(parent)!==path.join(await fs.realpath(ROOT),'projects'))throw Error('Projects directory must be a real toolkit directory');
  const dir=path.join(parent,id);await fs.mkdir(dir); // exclusive ownership; never overwrite
  try{
  await fs.cp(path.join(ROOT,'templates',style==='canvas-2d'?'canvas-2d':'dimensional'),dir,{recursive:true});
  const p={...schema(),id,style};
  if(style==='studio'){
   await fs.copyFile(path.join(ROOT,'studio/engine/template/video.js'),path.join(dir,'film.js'));
   await fs.copyFile(path.join(ROOT,'studio/engine/template/sets.js'),path.join(dir,'sets.js'));
   await fs.writeFile(path.join(dir,'visual-bible.md'),'# Studio style\nExplicit alternate treatment: sprite-faced stylized cast. The default starter demonstrates a highway crash, not the dimensional engineer. Replace this bible and storyboard before approval.\n');
   await fs.writeFile(path.join(dir,'storyboard.json'),JSON.stringify([{shot:'opening',startFrame:0,endFrame:150,action:'Brake check and highway collision',camera:'Interior to exterior fly-out',status:'starter; rewrite for chosen story'}],null,2));
  }
  await fs.writeFile(path.join(dir,'project.json'),JSON.stringify(p,null,2)+'\n');console.log('Created',path.relative(ROOT,dir));
  }catch(e){await fs.rm(dir,{recursive:true,force:true});throw e;}
 }else{
  const {dir,config:p}=await loadProject(args[0]);
  const production=['inspect','render','qa'].includes(command)?await import('./production.mjs'):null;
  if(command==='validate')console.log('PASS',p.id,p.durationFrames+' frames at '+p.fps+' fps');
  else if(command==='serve'){
   const port=Number(option('port')||3333);if(!Number.isInteger(port)||port<1||port>65535)throw Error('Invalid port');
   const s=await serve(dir,{port,host:'0.0.0.0'});console.log(`Animations preview: http://0.0.0.0:${s.port}`);
   for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>s.close().then(()=>process.exit(0)));
  }else if(command==='inspect')console.log(JSON.stringify(await production.inspectProject(dir,p,{all:args.includes('--all')}),null,2));
  else if(command==='render')console.log(JSON.stringify(await production.render(dir,p,parseRenderOptions(args.slice(1))),null,2));
  else if(command==='qa'){
   const expectedAudio=option('audio');
   if(args.includes('--audio')&&!PREVIEW_AUDIO_MODES.includes(expectedAudio))throw Error('--audio requires silent, narration, mix, soundtrack or master');
   console.log(JSON.stringify(await production.qa(dir,p,{mode:args.includes('--preview')?'preview':'final',expectedAudio}),null,2));
  }
  else if(command==='approve')console.log(JSON.stringify(await approve(dir,p,args[1],option('reviewer'),option('evidence')),null,2));
  else if(command==='status'){
   const state=await readApprovals(dir);for(const gate of GATES){const r=state[gate];console.log(gate,r?r.fingerprint===await fingerprint(dir,p,gate)?'approved (fingerprint fresh; evidence revalidated at use)':'STALE':'pending');}
  }else throw Error('Unknown command. Run npm run animations -- help');
 }
}catch(e){if(e.report)console.log(JSON.stringify(e.report,null,2));console.error('FAIL:',e.message);process.exitCode=1;}
