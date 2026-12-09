import{chromium}from'playwright';import{writeFileSync,mkdirSync,rmSync}from'fs';
const b=await chromium.launch({executablePath:'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader']});
const p=await b.newPage({viewport:{width:600,height:800}});
p.on('pageerror',e=>console.log('[pageerror]',e.message));
await p.goto('http://127.0.0.1:5023/projects/jacquard-loom/index.html');
await p.waitForFunction(()=>window.jacquardLoom?.ready,null,{timeout:60000});
rmSync('/tmp/bhs',{recursive:true,force:true});mkdirSync('/tmp/bhs',{recursive:true});
const shots=await p.evaluate(()=>jacquardLoom.story.shots.map(s=>[s.id,(s.start+s.end)/2]));
const info=[];
for(const[id,t]of shots){const r=await p.evaluate(t=>{const f=jacquardLoom;const m=f.render(t);const d=f.camera.getWorldDirection(f.camera.position.clone());return{png:f.canvas.toDataURL('image/jpeg',.7).split(',')[1],eye:m.eye.map(v=>+v.toFixed(1)),dir:[d.x,d.y,d.z].map(v=>+v.toFixed(2))};},t);writeFileSync(`/tmp/bhs/${id}.jpg`,Buffer.from(r.png,'base64'));info.push([id,+t.toFixed(2),r.eye.join(','),r.dir.join(',')]);}
writeFileSync('/tmp/bhs/info.txt',info.map(x=>x.join('  ')).join('\n'));await b.close();
