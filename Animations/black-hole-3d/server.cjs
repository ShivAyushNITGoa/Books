// Standalone preview. Requires Three.js installed in THREE_DIR, or the toolkit
// path below. All browser-facing assets are same-origin and audio supports seeks.
const http=require('http'),fs=require('fs'),path=require('path');
const root=__dirname,three=process.env.THREE_DIR||path.resolve(root,'../work/tunguska/runtime/Books-Animation-Agent/Animations/node_modules/three/build');
const port=Number(process.env.PORT||42372);const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.mp3':'audio/mpeg','.mp4':'video/mp4'};
http.createServer((req,res)=>{
 if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end();}
 let url;try{url=decodeURIComponent(new URL(req.url,'http://local').pathname);}catch{res.writeHead(400);return res.end();}
 let dir=root,relative=url==='/'?(process.env.DEFAULT_PAGE||'index.html'):url.slice(1);if(url.startsWith('/three/')){dir=three;relative=url.slice('/three/'.length);}
 const file=path.resolve(dir,relative);if(!file.startsWith(path.resolve(dir)+path.sep)){res.writeHead(403);return res.end();}
 fs.stat(file,(err,st)=>{if(err||!st.isFile()){res.writeHead(404);return res.end('Not found');}let a=0,b=st.size-1,range=req.headers.range;
 if(range){const k=/^bytes=(\d*)-(\d*)$/.exec(range);if(!k||(!k[1]&&!k[2])){res.writeHead(416,{'Content-Range':`bytes */${st.size}`});return res.end();}if(!k[1])a=Math.max(0,st.size-Number(k[2]));else{a=Number(k[1]);if(k[2])b=Math.min(b,Number(k[2]));}if(a>b||a>=st.size){res.writeHead(416,{'Content-Range':`bytes */${st.size}`});return res.end();}}
 const headers={'Content-Type':types[path.extname(file)]||'application/octet-stream','Content-Length':b-a+1,'Accept-Ranges':'bytes','Cache-Control':'no-cache'};if(range)headers['Content-Range']=`bytes ${a}-${b}/${st.size}`;res.writeHead(range?206:200,headers);if(req.method==='HEAD')return res.end();fs.createReadStream(file,{start:a,end:b}).pipe(res);});
}).listen(port,'0.0.0.0',()=>console.log(`Black-hole draft preview listening on ${port}`));
