// Local temporal-glitch scan (R02). The R10 flicker test compares whole
// thumbnails, so it misses small-area problems: sub-pixel threads crawling,
// alpha-tested holes sparkling, a highlight snapping on. This one works on
// 360 px frames in 18x18 px tiles (caption band masked) and reports per window:
//  * abaTiles: tiles that flip and flip back (A-B-A) - flicker / twinkle
//  * jerk: mean |f(i-1) - 2 f(i) + f(i+1)| over the frame - smooth motion is
//    near zero, crawling/shimmering detail and snaps are not
//  * jerkRatio: jerk / mean |f(i+1) - f(i-1)| / 2 (how un-smooth the motion is)
// Windows: the middle second of every location run (where the camera is calm and
// shimmer is most visible) plus each flight, or T0/T1 for a single window.
// Run: PREVIEW_URL=http://127.0.0.1:5023 node tests/shimmer.mjs [OUT=name]
import{chromium}from'playwright';
import{readFile,writeFile,mkdir}from'node:fs/promises';
const P=new URL('../',import.meta.url),out=new URL('../../../output/jacquard-loom/review02/',import.meta.url);await mkdir(out,{recursive:true});
const cues=JSON.parse(await readFile(new URL('sfx-cues.json',P)));
let win=[];
if(process.env.T0)win=[{name:'window',a:+process.env.T0,b:+process.env.T1}];
else{for(const r of cues.runs){const m=(r.start+r.end)/2;win.push({name:'dwell '+r.scene+' '+m.toFixed(1),a:m-.5,b:m+.5});}
 if(process.env.FLIGHTS)for(const f of cues.flights)win.push({name:'flight '+f.pair,a:f.t0,b:f.t1});}
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader']});
const results=[];
try{const p=await browser.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto((process.env.PREVIEW_URL||'http://127.0.0.1:5023')+'/projects/jacquard-loom/index.html'+(process.env.Q||''));
 await p.waitForFunction(()=>window.jacquardLoom&&!document.querySelector('#play').disabled,null,{timeout:150000});await p.evaluate(()=>jacquardLoom.setResolution(360));
 for(const w of win){
  const r=await p.evaluate(({a,b})=>{const f=jacquardLoom,W=f.canvas.width,H=f.canvas.height,HB=Math.floor(H*.7),TS=18,tx=Math.floor(W/TS),ty=Math.floor(HB/TS);
   const fr=[];for(let i=Math.floor(a*24);i<=Math.ceil(b*24);i++){f.render(i/24);const d=f.canvas.getContext('2d').getImageData(0,0,W,HB).data,g=new Float32Array(W*HB);for(let k=0;k<g.length;k++)g[k]=(d[4*k]*.3+d[4*k+1]*.59+d[4*k+2]*.11);fr.push({t:i/24,g});}
   let aba=0,jerkS=0,velS=0,worst={t:0,tiles:0,jerk:0},n=0;
   for(let i=1;i+1<fr.length;i++){const A=fr[i-1].g,B=fr[i].g,C=fr[i+1].g;let j=0,v=0,tiles=0;
    for(let k=0;k<B.length;k++){j+=Math.abs(A[k]-2*B[k]+C[k]);v+=Math.abs(C[k]-A[k])/2;}
    for(let yy=0;yy<ty;yy++)for(let xx=0;xx<tx;xx++){let ab=0,bc=0,ac=0;for(let y=yy*TS;y<yy*TS+TS;y++)for(let x=xx*TS;x<xx*TS+TS;x++){const k=y*W+x;ab+=Math.abs(A[k]-B[k]);bc+=Math.abs(B[k]-C[k]);ac+=Math.abs(A[k]-C[k]);}
     ab/=TS*TS;bc/=TS*TS;ac/=TS*TS;if(ab>7&&bc>7&&ac<.4*Math.min(ab,bc))tiles++;}
    j/=B.length;v/=B.length;jerkS+=j;velS+=v;aba+=tiles;n++;if(tiles>worst.tiles||(tiles===worst.tiles&&j>worst.jerk))worst={t:+fr[i].t.toFixed(3),tiles,jerk:+j.toFixed(2)};}
   return{frames:fr.length,abaTiles:aba,jerk:+(jerkS/n).toFixed(3),jerkRatio:+(jerkS/Math.max(1e-6,velS)).toFixed(3),worst};},w);
  results.push({...w,a:+w.a.toFixed(2),b:+w.b.toFixed(2),...r});console.log(JSON.stringify(results.at(-1)));}
 const report={windows:results.length,abaTilesTotal:results.reduce((s,r)=>s+r.abaTiles,0),meanJerk:+(results.reduce((s,r)=>s+r.jerk,0)/results.length).toFixed(3),results,errors};
 await writeFile(new URL((process.env.OUT||'shimmer')+'.json',out),JSON.stringify(report,null,1)+'\n');
 console.log('SUMMARY',JSON.stringify({windows:report.windows,abaTilesTotal:report.abaTilesTotal,meanJerk:report.meanJerk,errors}));
}finally{await browser.close();}
