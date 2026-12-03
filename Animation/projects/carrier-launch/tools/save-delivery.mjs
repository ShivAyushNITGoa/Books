// Promote only a completely decoded and verified render into durable Git storage.
import assert from'node:assert/strict';
import{readFile,writeFile,copyFile,mkdir,rename,stat}from'node:fs/promises';
import{createReadStream}from'node:fs';
import{createHash}from'node:crypto';
const project=new URL('../',import.meta.url),output=new URL('../../../output/carrier-launch/',import.meta.url),delivery=new URL('delivery/',project);
const report=JSON.parse(await readFile(new URL('qa/encoded-verification.json',output))),metadata=JSON.parse(await readFile(new URL('runway-at-sea-2k.json',output))),policy=JSON.parse(await readFile(new URL('render-policy.json',project)));
assert(report.passed&&report.wholeFileDecode&&metadata.fullFilm&&metadata.decodePassed&&!metadata.reviewPreview);
assert.equal(metadata.revision,policy.pictureRevision);assert.equal(metadata.width,1440);assert.equal(metadata.height,2560);assert.equal(metadata.fps,24);assert.equal(metadata.frames,2176);
const source=new URL('runway-at-sea-2k.mp4',output),size=(await stat(source)).size;
assert(size<100*1024*1024,'Delivery exceeds GitHub per-file limit; use a release asset instead.');
async function sha256(file){const h=createHash('sha256');for await(const chunk of createReadStream(file))h.update(chunk);return h.digest('hex');}
assert.equal(await sha256(source),report.sha256);assert.equal(size,report.fileBytes);
await mkdir(delivery,{recursive:true});const final=new URL('runway-at-sea-2k.mp4',delivery),temp=new URL('runway-at-sea-2k.mp4.tmp',delivery);
await copyFile(source,temp);assert.equal(await sha256(temp),report.sha256);await rename(temp,final);
await writeFile(new URL('runway-at-sea-2k.json',delivery),JSON.stringify({...metadata,sha256:report.sha256,fileBytes:size,storage:'Git-backed delivery; not a cache or ignored output.',encodedVerification:{passed:true,wholeFileDecode:true,pictureProbes:report.probes.length,audioLUFS:report.audioLUFS,audioTruePeakDBFS:report.audioTruePeakDBFS}},null,2)+'\n');
console.log(JSON.stringify({saved:final.pathname,sha256:report.sha256,fileBytes:size}));
