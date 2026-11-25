// Production source loaded through VM modules; Three r187 math/geometry are real.
// WebGLRenderer and Canvas are stubs: no claim of pixels, shader or font validation.
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import * as RealThree from './runtime/node_modules/three/build/three.module.js';
const HERE=path.dirname(fileURLToPath(import.meta.url));
const ROOT=path.resolve(HERE,'../../external/3d-video-studio');
const results={environment:{three:RealThree.REVISION,renderer:'stub',canvas:'stub'},checks:[],observations:{}};
function canvas(){const c={width:1080,height:1920,toDataURL:()=> 'data:image/jpeg;base64,'};const ctx=new Proxy({canvas:c,measureText:s=>({width:String(s).length*28}),createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>k in o?o[k]:(()=>{} )});c.getContext=()=>ctx;return c;}
class Renderer {constructor(){this.shadowMap={};this.autoClear=true;}setPixelRatio(){}setSize(){}setRenderTarget(){}clear(){}clearDepth(){}render(){}getClearColor(c){return c.set(0);}getClearAlpha(){return 1;}setClearColor(){}}
class PMREM {fromEquirectangular(){return {texture:new RealThree.Texture()};}dispose(){}}
const context=vm.createContext({console,window:{},document:{createElement:()=>canvas(),getElementById:()=>canvas(),fonts:{load:()=>Promise.resolve([])}},Uint8ClampedArray,Float32Array,performance});
const cache=new Map();
const overrides={...RealThree,WebGLRenderer:Renderer,PMREMGenerator:PMREM};
const three=new vm.SyntheticModule(Object.keys(overrides),function(){for(const [k,v] of Object.entries(overrides))this.setExport(k,v);},{context,identifier:'three'});
function moduleAt(file){file=path.resolve(file);if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(fs.readFileSync(file,'utf8'),{context,identifier:file});cache.set(file,m);return m;}
function linker(spec,from){if(spec==='three')return three;
 if(spec.startsWith('three/addons/'))return moduleAt(path.join(HERE,'runtime/node_modules/three/examples/jsm',spec.slice(13)));
 if(spec.startsWith('engine/'))return moduleAt(path.join(ROOT,'engine/src',spec.slice(7)));
 return moduleAt(path.resolve(path.dirname(from.identifier),spec));}
const imports={core:'core.js',chars:'chars.js',cars:'cars.js',props:'props.js',scenery:'scenery.js',stage:'stage.js',fx:'fx.js',transitions:'transitions.js',room:'sets/room.js',house:'sets/house.js',highway:'sets/highway.js',variety:'variety.js',lookcheck:'lookcheck.js'};
const source=Object.entries(imports).map(([k,p])=>`import * as ${k} from ${JSON.stringify(path.join(ROOT,'engine/src',p))};`).join('\n')+'\nexport {'+Object.keys(imports).join(',')+'};';
const main=new vm.SourceTextModule(source,{context,identifier:path.join(ROOT,'probe.mjs')});await main.link(linker);await main.evaluate();
const M=main.namespace,T=RealThree;
function finite(root){root.updateMatrixWorld(true);const issues=[];root.traverse(o=>{if(!o.matrixWorld.elements.every(Number.isFinite))issues.push('matrix:'+o.type);if(o.geometry?.attributes.position){const a=o.geometry.attributes.position.array;if(!a.every(Number.isFinite))issues.push('vertices:'+o.geometry.type);}});return issues;}
function test(name,fn){const value=fn();results.checks.push({name,...value});}
test('cast deterministic in this Node process',()=>{const opts={seed:42,chars:['schemer','quiet','officer','agent','victim'],cars:['schemer','upgrade','quiet','buddy','traffic','traffic']};assert.equal(JSON.stringify(M.variety.cast(opts)),JSON.stringify(M.variety.cast(opts)));return {passed:true};});
const camera=new T.PerspectiveCamera(50,1080/1920,.03,2500);camera.position.set(3,2,4);camera.lookAt(0,1,0);camera.updateMatrixWorld(true);
let charCount=0;
for(const style of M.chars.HAIR_STYLES)for(const build of M.chars.BUILD_NAMES){
 const ch=M.chars.makeChar({R:.2,shirt:0x4477aa,hair:'#222222',hair2:'#444444',style,build});
 ch.pose(M.chars.stand(ch,{walk:.7,expr:'shock'}),camera);assert.deepEqual(finite(ch),[]);charCount++;
}
results.checks.push({name:'hairstyle x body-build finite geometry/standing pose',passed:true,cases:charCount});
for(const outfit of M.chars.OUTFIT_NAMES){const ch=M.chars.makeChar({R:.2,shirt:0x4477aa,hair:'#222222',hair2:'#444444',style:'side',outfit});ch.pose(M.chars.sitOn(ch,{seat:.33,expr:'smug'}),camera);assert.deepEqual(finite(ch),[]);}
results.checks.push({name:'all outfit seated construction finite',passed:true,cases:M.chars.OUTFIT_NAMES.length});
const carRows=[];
for(const type of Object.keys(M.cars.CAR_TYPES))for(const interior of [false,'modern','old']){
 const car=M.cars.buildCar({type,color:0x4477aa,interior,skin:{wood:true,stripe:0xffffff,rack:true,rust:true,bow:0xff0000},shape:{jitter:.8,jitter2:-.8}});
 M.cars.rollWheels(car,10);M.cars.brakeLights(car,true);assert.deepEqual(finite(car),[]);carRows.push({type,interior,meshes:(()=>{let n=0;car.traverse(o=>{if(o.isMesh)n++});return n;})()});
}
results.checks.push({name:'all body types x interiors, combined skins finite',passed:true,cases:carRows.length});results.observations.cars=carRows;
for(const name of M.props.PROPS){const args=name==='panel'?[1,.5]:['sign','deskPlate','counter'].includes(name)?['TEST']:[];const p=M.props[name](...args);assert.deepEqual(finite(p),[],name);}
results.checks.push({name:'registered prop construction finite with required text/dimensions',passed:true,cases:M.props.PROPS.length});
const roomKinds=['office','kitchen','living','shop','empty'];
for(const kind of roomKinds){const sc=new T.Scene();M.room.addRoom(sc,{kind});assert.deepEqual(finite(sc),[]);}
for(const roof of M.house.HOUSE_STYLES.roof){const sc=new T.Scene();M.house.addHouse(sc,{roof});assert.deepEqual(finite(sc),[]);}
const hw=new T.Scene();M.highway.addHighway(hw,{houses:false,tufts:false,lines:false,trees:8});assert.deepEqual(finite(hw),[]);
results.checks.push({name:'set variants and reduced-dressing highway finite',passed:true,rooms:roomKinds.length,houses:M.house.HOUSE_STYLES.roof.length});
// Empty and out-of-range QA probes. These are observations of fail-open behavior.
const st={scene:new T.Scene(),camera};
M.core.run({shots:[{start:0,end:1,stage:st,update(){},locked:true}],captions:[]});
results.observations.emptyChecks={reversed:Array.from(context.window.check(2,1)),outside:Array.from(context.window.check(5,6)),nanRange:Array.from(context.window.check(NaN,NaN))};
assert.equal(results.observations.emptyChecks.reversed.length,0);assert.equal(results.observations.emptyChecks.outside.length,0);assert.equal(results.observations.emptyChecks.nanRange.length,0);
// Seek negative control: the template resets the complete bumper Euler before impact.
const template=moduleAt(path.join(ROOT,'engine/template/video.js'));await template.link(linker);await template.evaluate();
const snapshots=[];const shot=context.window.__shots[0];
function bumperRotations(){const out=[];shot.stage.scene.traverse(o=>{if(o.bumperR)out.push(o.bumperR.rotation.y)});return out;}
context.window.draw(1,1);snapshots.push({sequence:'fresh t=1',rearYaw:bumperRotations()});
context.window.draw(4.5,1);snapshots.push({sequence:'post-impact t=4.5',rearYaw:bumperRotations()});
context.window.draw(1,1);snapshots.push({sequence:'return t=1',rearYaw:bumperRotations()});
results.observations.templateSeeks=snapshots;
assert.ok(snapshots[0].rearYaw.length>0);assert.deepEqual(snapshots[0].rearYaw,snapshots[2].rearYaw);
results.checks.push({name:'template pre-impact bumper yaw restored after seek',passed:true});
// Rounding each independent render range loses/adds frames at non-frame-aligned cuts.
results.observations.segmentQuantization={fps:30,boundaries:[0,.05,.1],independentFrames:Math.round(.05*30)*2,wholeFrames:Math.round(.1*30)};
fs.writeFileSync(path.join(HERE,'engine-probes.json'),JSON.stringify(results,null,2)+'\n');console.log(JSON.stringify(results,null,2));
