// Mix the unchanged selected WAV with the SAME deterministic SFX synthesis used by preview.
import fs from 'node:fs/promises';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {Soundtrack} from './soundtrack.js';import {execute} from '../../tools/production.mjs';import {json,hash} from '../../tools/projects.mjs';
const dir=path.dirname(fileURLToPath(import.meta.url)),out=path.join(dir,'output');await fs.mkdir(out,{recursive:true});
const auth=await json(path.join(dir,'render-authorization.json')),audio=await json(path.join(dir,'audio-settings.json')),p=await json(path.join(dir,'project.json')),timeline=await json(path.join(dir,'timeline.json'));
if(auth.paused||!auth.authorized||auth.revision!==7||audio.voiceId!=='voice-10'||audio.effectiveRateFactor!==1.45||audio.playerRate!==1)throw Error('Mix authorization/voice lock');
const source=path.join(dir,'../../',audio.master);if(hash(await fs.readFile(source))!==audio.masterSHA256)throw Error('Master changed');
// Minimal in-memory AudioContext interface: calls actual preview prepare(), not a second synthesis implementation.
globalThis.AudioContext=class{sampleRate=48000;destination={};createGain(){return{gain:{value:0},connect(){}};}createBuffer(channels,n,sr){const a=new Float32Array(n);return{getChannelData:()=>a,length:n,sampleRate:sr};}async resume(){}};
const fx=new Soundtrack({currentTime:0},timeline,audio.durationSeconds);await fx.prepare();
const raw=(await execute('ffmpeg',['-v','error','-i',source,'-f','f32le','-ar','48000','-ac','2','pipe:1'],{max:128*1024*1024})).stdout;
const voice=new Float32Array(raw.buffer,raw.byteOffset,raw.length/4),samples=Math.round(p.durationFrames/p.fps*48000),mix=new Float32Array(samples*2);mix.set(voice);
const events=[];for(const e of fx.events){const b=fx.buffers[e.kind].getChannelData(0),start=Math.round(e.time*48000),take=Math.min(b.length,samples-start,Math.round(audio.durationSeconds*48000)-start);for(let i=0;i<take;i++){const v=b[i]*fx.gain.gain.value;mix[(start+i)*2]+=v;mix[(start+i)*2+1]+=v;}events.push({...e,samples:take});}
let peak=0,clippedSamples=0;for(const v of mix){peak=Math.max(peak,Math.abs(v));if(Math.abs(v)>=1)clippedSamples++;}if(peak>=.98||clippedSamples)throw Error('Unsafe mix peak '+peak);
const temp=path.join(out,'revision-07-145-mix.partial.f32le'),target=path.join(out,'revision-07-145-review-mix.wav');try{await fs.stat(target);throw Error('Mix exists; refusing overwrite');}catch(e){if(e.code!=='ENOENT')throw e;}
await fs.writeFile(temp,Buffer.from(mix.buffer));await execute('ffmpeg',['-v','error','-n','-f','f32le','-ar','48000','-ac','2','-i',temp,'-c:a','pcm_s24le',target]);await fs.rm(temp);
const report={passed:true,kind:'nancy-review-export-mix',voiceSourceSHA256:audio.masterSHA256,voiceGain:1,effectiveNarrationRate:1.45,playerRate:1,sfxGain:fx.gain.gain.value,synthesis:'Actual unchanged Soundtrack.prepare() with in-memory 48 kHz buffers; original seeded procedural effects, same envelopes as preview.',events,sampleRate:48000,channels:2,samples,seconds:samples/48000,peak,clippedSamples,mix:path.basename(target),mixSHA256:hash(await fs.readFile(target)),music:false,noNewNarration:true,measuredWordAligned:false,humanListeningAccepted:false};await fs.writeFile(path.join(out,'revision-07-145-review-mix.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2));
