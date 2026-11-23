import {createRequire} from 'module';import {serve} from '../../tools/server.mjs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {writeFile} from 'node:fs/promises';
const here=path.dirname(fileURLToPath(import.meta.url)),req=createRequire(path.resolve(here,'../../../editing/three-demo/render.mjs'));
const chromiumPkg=req('@sparticuz/chromium').default??req('@sparticuz/chromium'),{chromium}=req('playwright-core');
process.env.LD_LIBRARY_PATH='/tmp/tv12-chromium-libs/lib:'+(process.env.LD_LIBRARY_PATH||'');
const server=await serve({port:0});let browser;
try{browser=await chromium.launch({executablePath:await chromiumPkg.executablePath(),headless:true,args:[...chromiumPkg.args,'--no-sandbox']});let page=await browser.newPage();await page.goto(`http://127.0.0.1:${server.port}/projects/absence-codex-inspired/index.html`,{waitUntil:'networkidle'});await page.waitForFunction(()=>window.ready);
for(const who of ['A','B']){const b=await page.evaluate(w=>{window.drawReference(w);return document.querySelector('canvas').toDataURL('image/png').split(',')[1]},who);await writeFile(path.join(here,'assets',`character-${who}.png`),Buffer.from(b,'base64'));}
}finally{await browser?.close();await server.close()}
