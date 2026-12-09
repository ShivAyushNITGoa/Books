import{chromium}from'playwright';import{writeFile,mkdir}from'node:fs/promises';
const times=(process.env.T||'1,6,12').split(',').map(Number),out=process.env.OUT||'/tmp/qa',W=Number(process.env.W||360);await mkdir(out,{recursive:true});
const b=await chromium.launch({executablePath:'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1280,height:1000}});const errs=[];p.on('console',m=>{if(m.type()==='error')errs.push(m.type()+': '+m.text());});
const fail=new Promise((_,rej)=>{p.on('pageerror',e=>rej(e));p.on('console',m=>{if(m.type()==='error')rej(Error(m.text()));});});
await p.goto('http://127.0.0.1:5023/projects/jacquard-loom/index.html?width='+W+(process.env.Q||''));
try{await Promise.race([fail,p.waitForFunction(()=>window.jacquardLoom&&!document.querySelector('#play').disabled,null,{timeout:150000,polling:500})]);}catch(e){console.log('FAIL',e.message,e.stack?.split('\n').slice(0,4).join('\n'),errs.join('\n'));await b.close();process.exit(1);}
for(const t of times){const r=await p.evaluate(t=>{const f=jacquardLoom;const m=f.render(t);return{png:f.canvas.toDataURL(),shot:m.shot,eye:m.eye.map(v=>+v.toFixed(2)),aim:m.aim.map(v=>+v.toFixed(2))};},t);
 await writeFile(`${out}/t${t.toFixed(2).padStart(6,'0')}.png`,Buffer.from(r.png.split(',')[1],'base64'));console.log(t,r.shot,JSON.stringify(r.eye),JSON.stringify(r.aim));}
console.log('ERRS',errs.slice(0,20).join('\n'));await b.close();
