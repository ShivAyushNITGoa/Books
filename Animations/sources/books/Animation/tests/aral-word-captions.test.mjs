import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {wordAt,captionAt,layoutWords} from '../projects/aral-sea/ui/word-captions.js';
const root=new URL('../projects/aral-sea/',import.meta.url);
const json=p=>JSON.parse(fs.readFileSync(new URL(p,root),'utf8'));
const data=json('delivery/captions-word-timed.json'),n=json('narration.json');

test('Word alignment covers every original display token exactly and in order',()=>{
 const text=n.chapters.flatMap(c=>c.text.split(/\s+/)).join(' ');
 assert.equal(data.words.map(w=>w.text).join(' '),text);
 assert.equal(data.words.length,893);
 assert.equal(data.captions.map(c=>c.text).join(' '),text);
 assert.match(data.method,/acoustic forced alignment/);
 assert.equal(data.frameSeconds,.01);
});
test('Word alignment matches the unchanged final clean narration master',()=>{
 const bytes=fs.readFileSync(new URL('delivery/voiceover.flac',root));
 assert.equal(createHash('sha256').update(bytes).digest('hex'),data.narrationSha256);
 assert.equal(data.narrationSha256,n.voiceoverSha256);assert.equal(data.tempo,1.2);
 const old=json('delivery/revision-2/preview-qa.json');
 const mix=fs.readFileSync(new URL('delivery/narration-with-external-sfx.mp3',root));
 assert.equal(createHash('sha256').update(mix).digest('hex'),old.audio.mixSha256);
});
test('Exactly the current acoustic word is active; no cumulative/next-word highlight',()=>{
 let previous=0;
 for(const [i,w] of data.words.entries()){
  assert.equal(w.index,i);assert.ok(w.start>=previous-1e-6);assert.ok(w.end>w.start&&w.end<=data.duration);
  assert.equal(wordAt(data,(w.start+w.end)/2),w);assert.equal(wordAt(data,w.start),w);
  assert.notEqual(wordAt(data,w.end)?.index,w.index);previous=w.end;
 }
});
test('Genuine inter-word and editorial pauses do not hold a stale highlighted word',()=>{
 let gaps=0;
 for(let i=1;i<data.words.length;i++){
  const previous=data.words[i-1],next=data.words[i];if(next.start-previous.end>.015){assert.equal(wordAt(data,(previous.end+next.start)/2),null);gaps++;}
 }
 assert.ok(gaps>50);assert.equal(wordAt(data,0),null);assert.equal(wordAt(data,data.duration),null);
});
test('Word-timed caption phrases contain their highlight and never overlap',()=>{
 let previous=0,index=0;
 for(const c of data.captions){
  assert.equal(c.wordStart,index);assert.ok(c.start>=previous-1e-6);
  assert.equal(c.start,data.words[c.wordStart].start);assert.equal(c.end,data.words[c.wordEnd-1].end);
  assert.ok(c.displayEnd>=c.end&&c.displayEnd<=data.duration);
  for(let i=c.wordStart;i<c.wordEnd;i++){const w=data.words[i];assert.equal(captionAt(data,(w.start+w.end)/2),c);}
  index=c.wordEnd;previous=c.displayEnd;
 }
 assert.equal(index,data.words.length);
});
test('Arbitrary seek order returns the same word without running animation state',()=>{
 for(const t of [307,51.4,1.5,232,97,0,175.3,40.2,310.7,3.5,261]){
  const expected=data.words.find(w=>t>=w.start&&t<w.end)||null;
  assert.deepEqual(wordAt(data,t),expected);wordAt(data,300);assert.deepEqual(wordAt(data,t),expected);
 }
});
test('Word layout wraps deterministically without changing text or word indices',()=>{
 const words=[{index:0,text:'A'},{index:1,text:'fishing'},{index:2,text:'boat'},{index:3,text:'is'},{index:4,text:'sitting.'}];
 const measure=s=>s.length*10,rows=layoutWords(words,measure,110);
 assert.equal(rows.flatMap(r=>r.words).map(w=>w.text).join(' '),'A fishing boat is sitting.');
 assert.deepEqual(rows.flatMap(r=>r.words).map(w=>w.index),[0,1,2,3,4]);
 assert.ok(rows.every(r=>r.width<=110));for(const row of rows)for(const w of row.words)assert.ok(w.x>=0&&w.x+w.width<=row.width);
 assert.deepEqual(layoutWords(words,measure,110),rows);assert.deepEqual(layoutWords([],measure),[]);
});
