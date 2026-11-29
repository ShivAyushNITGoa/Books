import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {THREE,label} from './three-kit.js';import {createContinuousWorld} from './continuous-world.js';
test('world signage retains transform anchors but renders no text or sign planes',()=>{
 const p=new THREE.Group(),s=label(p,'POST / 1890',[1,2,3]);assert(!s.isMesh);assert(s.userData.textSuppressed);assert.deepEqual(s.position.toArray(),[1,2,3]);
 const w=createContinuousWorld();let signs=0;w.root.traverse(o=>{if(o.userData.label){signs++;assert(o.userData.textSuppressed);assert(!o.isMesh);}});assert(signs>30);
});
test('the picture HUD draws only the two existing timed caption lines',()=>{
 const source=fs.readFileSync(new URL('three-preview.js',import.meta.url),'utf8'),hud=source.slice(source.indexOf(' function hud('),source.indexOf(' function paint('));
 assert(hud.includes('active.headingLines[i]'));assert.equal((hud.match(/\.fillText\(/g)||[]).length,1);
 assert(hud.includes("ctx.textAlign='center'"));assert(hud.includes('H*.82'));assert(hud.includes('ctx.fillText(line,W/2,y,W-64)'));assert(hud.includes('ctx.strokeText('));assert(!hud.includes('fillRect('));
 for(const t of ['ODDLY BRILLIANT','AIR. PIPES. ACTUAL LETTERS.','SCHEMATIC LOCAL ROUTES','active.id'])assert(!hud.includes(t));
});
