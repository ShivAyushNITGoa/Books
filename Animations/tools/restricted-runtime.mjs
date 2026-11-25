// Optional Linux x64 runtime for environments unable to download Playwright/system codecs.
// No binaries are committed. npm/PyPI-installed tools are located explicitly, never silently fetched.
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';
const require=createRequire(import.meta.url),ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
if(process.platform!=='linux'||process.arch!=='x64')throw Error('This helper is Linux x64 only; use normal system dependencies elsewhere');
const {default:chromium,inflate}=await import('@sparticuz/chromium');
const bin=path.resolve(path.dirname(require.resolve('@sparticuz/chromium')),'..');
const libs=await inflate(path.join(bin,'bin/al2023.tar.br'));
const ffmpeg=execFileSync(path.join(ROOT,'.venv/bin/python'),['-c','import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())'],{encoding:'utf8'}).trim();
const ffprobe=require('@ffprobe-installer/ffprobe').path;await fs.chmod(ffprobe,0o755);
const env={...process.env,CHROMIUM_PATH:await chromium.executablePath(),LD_LIBRARY_PATH:path.join(libs,'lib')+(process.env.LD_LIBRARY_PATH?':'+process.env.LD_LIBRARY_PATH:''),FFMPEG_PATH:ffmpeg,FFPROBE_PATH:ffprobe,PYTHON:path.join(ROOT,'.venv/bin/python')};
// ASR helper uses ffmpeg from PATH; supply an ignored local link as well.
const local=path.join(ROOT,'.venv/bin/ffmpeg');try{await fs.symlink(ffmpeg,local);}catch(e){if(e.code!=='EEXIST')throw e;}
env.PATH=path.join(ROOT,'.venv/bin')+':'+process.env.PATH;
const argv=process.argv.slice(2);if(!argv.length)throw Error('Usage: node tools/restricted-runtime.mjs tools/animations.mjs inspect examples/dimensional-demo');
const child=spawn(process.execPath,argv,{stdio:'inherit',env});child.on('error',e=>{console.error(e);process.exitCode=1;});
for(const s of ['SIGINT','SIGTERM'])process.on(s,()=>child.kill(s));
child.on('exit',(code,signal)=>{process.exitCode=code??(signal?1:0);});
