import {readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';

const root=process.cwd();
const lines=(await readFile(path.join(root,'narration.txt'),'utf8')).split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
const spec=JSON.parse(await readFile(path.join(root,'data/chapters.json'),'utf8'));
const MAX=1450;
const chunks=[];
for(const ch of spec.chapters){
  let current=null;
  for(let i=ch.start;i<ch.end;i++){
    const sentence=lines[i];
    if(!current){current={chapter:ch.id,chapterTitle:ch.title,sentences:[i],text:sentence};continue;}
    const candidate=current.text+' '+sentence;
    if(candidate.length<=MAX){current.text=candidate;current.sentences.push(i);}
    else {chunks.push(current);current={chapter:ch.id,chapterTitle:ch.title,sentences:[i],text:sentence};}
  }
  if(current)chunks.push(current);
}
chunks.forEach((c,i)=>{c.id=`vo-${String(i+1).padStart(2,'0')}`;c.chunk=i+1;});
await writeFile(path.join(root,'vo/chunks.json'),JSON.stringify({chunks,sentenceCount:lines.length},null,2)+'\n');
console.log(`sentences: ${lines.length}  chunks: ${chunks.length}`);
for(const c of chunks)console.log(`${c.id} ch=${c.chapter} s=${c.sentences[0]}-${c.sentences.at(-1)} chars=${c.text.length}`);
if(chunks.some(c=>c.text.length>1500))throw new Error('chunk exceeds 1500 characters');
