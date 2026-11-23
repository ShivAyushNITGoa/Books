import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
const root=new URL('../projects/aral-sea/',import.meta.url);
const read=p=>readFileSync(new URL(p,root),'utf8');
const json=p=>JSON.parse(read(p));
const normalize=s=>s.replace(/\s+/g,' ').trim();
const words=s=>s.match(/[\w']+/g);
const n=json('narration.json'),d=json('audio/direction.json'),takes=json('audio/takes.json');
const body=read('script.txt').split('\n\n').slice(1).join('\n\n');

test('Aral tagged revision preserves the complete spoken transcript and new title',()=>{
 const tagged=read('script-tagged.txt').replace(/^\[[^\]]+\]\s*$/gm,'');
 assert.equal(normalize(tagged),normalize(read('script.txt')));
 assert.equal(n.title,'The Ocean That Suddenly Started Disappearing');
 assert.equal(normalize(takes.map(t=>t.text).join(' ')),normalize(body));
 assert.equal(normalize(n.segments.map(s=>s.text).join(' ')),normalize(body));
});
test('Aral synthesis uses selected voice, unchanged words, and no spoken direction tags',()=>{
 assert.equal(takes.length,7);
 for(const t of takes){
  assert.equal(t.voice,'voice-04');
  assert.deepEqual(words(t.synthesisText),words(t.text));
  assert.doesNotMatch(t.synthesisText,/[\[\]]/);
  assert.match(t.file,/^directed-original-0[1-7]\.mp3$/);
 }
 assert.equal(n.performance.nativeEmotionTagSupport,false);
 assert.equal(n.performance.tagsSpoken,false);
});
test('Aral final timeline has one originals-first 1.2x tempo and frame padding only',()=>{
 assert.equal(n.tempo.factor,1.2);
 assert.equal(n.tempo.filter,'atempo=1.2');
 assert.ok(n.tempo.pitchPreserved);
 assert.ok(n.tempo.framePaddingSeconds>=0&&n.tempo.framePaddingSeconds<1/24);
 assert.ok(Math.abs(n.duration-n.tempo.originalDurationWithEditorialPauses/1.2-n.tempo.framePaddingSeconds)<1e-6);
 assert.equal(n.frames,Math.round(n.duration*24));
});
test('Aral explicit tagged pauses survive at the final tempo, including long ending pause',()=>{
 assert.equal(d.paragraphs.length,n.segments.length);
 const edits=n.performance.pauseEdits;
 assert.equal(edits.length,10);
 for(const e of edits){
  assert.equal(e.addedSecondsAtFinalTempo,d.paragraphs[e.paragraph].pauseBeforeSecondsAtFinalTempo);
  assert.ok(Math.abs(e.insertSamples/48000/1.2-e.addedSecondsAtFinalTempo)<1/48000);
 }
 const ending=edits.find(e=>n.segments[e.paragraph].text.startsWith('Until one day'));
 assert.equal(ending.addedSecondsAtFinalTempo,1.6);
});
test('Aral captions and paragraph timings are ordered, bounded and cover all words',()=>{
 assert.equal(normalize(n.captions.map(c=>c.text).join(' ')),normalize(body));
 for(const rows of [n.captions,n.segments,n.chapters]){
  let previous=0;
  for(const s of rows){
   assert.ok(s.start>=previous-1e-6);
   assert.ok(s.end>s.start);
   assert.ok(s.end<=n.duration+1e-6);
   previous=s.end;
  }
 }
 for(const c of n.captions){
  assert.doesNotMatch(c.text,/[\[\]]/);
  assert.ok(n.segments.some(s=>c.start>=s.start-1e-6&&c.end<=s.end+1e-6));
 }
});
test('Aral audio hashes match the originals and delivery report',()=>{
 const report=json('delivery/audio-report.json');
 for(const f of report.inputs){
  const bytes=readFileSync(new URL('audio/'+f.file,root));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),f.sha256);
 }
 for(const f of report.outputs){
  const bytes=readFileSync(new URL(f.file,root));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),f.sha256);
  assert.equal(statSync(new URL(f.file,root)).size,f.bytes);
 }
 assert.equal(report.outputs[0].sha256,n.voiceoverSha256);
 assert.equal(report.outputs[1].sha256,n.mp3Sha256);
});
test('Aral amplitude envelope was remeasured across the final master',()=>{
 const a=json('audio/amplitude.json');
 assert.equal(a.length,1);assert.equal(a[0].start,0);assert.equal(a[0].step,.02);
 assert.ok(Math.abs(a[0].rms.length*.02-n.duration)<.021);
 assert.ok(a[0].rms.every(v=>Number.isFinite(v)&&v>=0&&v<=1));
});
