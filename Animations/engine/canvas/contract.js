// Original bounded vector scene contract. Coordinates are normalized to output size;
// radii, font sizes and line widths are fractions of the shorter output side.
import {validatePath,MAX_FRAME_PATH_POINTS} from './paths.js';
const common=['id','type','subject','opacity'];
const fields={circle:['x','y','r','fill','stroke','lineWidth'],rect:['x','y','w','h','fill','stroke','lineWidth'],line:['x','y','x2','y2','stroke','lineWidth'],text:['x','y','text','size','fill','align'],path:['points','closed','reveal','fill','stroke','lineWidth']};
export const color=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
export function validateShapes(value){
 if(!Array.isArray(value)||value.length>500)throw Error('Canvas frame requires at most 500 shapes');
 const ids=new Set();let pathPoints=0;
 for(const s of value){
  if(!s||typeof s!=='object'||Array.isArray(s)||!Object.hasOwn(fields,s.type))throw Error('Unknown Canvas shape');
  if(typeof s.id!=='string'||!s.id.trim()||s.id.length>128||ids.has(s.id))throw Error('Canvas shape IDs must be unique');ids.add(s.id);
  for(const k of Object.keys(s))if(!common.includes(k)&&!fields[s.type].includes(k))throw Error('Unknown Canvas shape field: '+k);
  if(s.subject!==undefined&&typeof s.subject!=='boolean')throw Error('Invalid Canvas subject flag');
  if(s.opacity!==undefined&&(!Number.isFinite(s.opacity)||s.opacity<0||s.opacity>1))throw Error('Invalid Canvas opacity');
  const required=s.type==='circle'?['x','y','r']:s.type==='rect'?['x','y','w','h']:s.type==='line'?['x','y','x2','y2']:s.type==='text'?['x','y','size']:[];
  for(const k of required)if(!Number.isFinite(s[k])||Math.abs(s[k])>10)throw Error('Invalid Canvas geometry: '+k);
  for(const k of ['r','w','h','size','lineWidth'])if(s[k]!==undefined&&(!Number.isFinite(s[k])||s[k]<=0||s[k]>2))throw Error('Invalid Canvas extent: '+k);
  for(const k of ['fill','stroke'])if(s[k]!==undefined&&!color(s[k]))throw Error('Canvas colors must be #RRGGBB');
  if(s.type==='path'){validatePath(s);pathPoints+=s.points.length;if(pathPoints>MAX_FRAME_PATH_POINTS)throw Error('Canvas frame path point budget exceeded');}
  if(s.type==='line'&&s.x===s.x2&&s.y===s.y2)throw Error('Canvas line has no length');
  if(s.type!=='path'&&(s.type==='line'?!s.stroke:!s.fill))throw Error('Canvas shape requires explicit color');
  if(s.type==='text'&&(typeof s.text!=='string'||!s.text.trim()||s.text.length>120||!['left','center','right',undefined].includes(s.align)))throw Error('Invalid Canvas text');
 }
 return structuredClone(value);
}
export function validateCanvasTimeline(scene,p){
 if(!scene||!color(scene.background)||!Array.isArray(scene.shots)||scene.shots.length!==p.shots.length)throw Error('Invalid Canvas scene/timeline');
 for(const [i,s] of scene.shots.entries()){
  const m=p.shots[i];if(s.id!==m.id||s.startFrame!==m.startFrame||s.endFrame!==m.endFrame||typeof s.frame!=='function')throw Error('Canvas shot differs from manifest');
 }
 return scene;
}
