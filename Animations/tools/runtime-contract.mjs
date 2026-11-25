// Host-side checks shared by present/future browser adapters. No backend substitution.
export const RUNTIME_METHODS=Object.freeze(['draw','capture','inspect','cues','snapshot']);
export function validateRuntimeDescriptor(actual,project){
 if(!actual||actual.version!==1)throw Error('Unsupported browser adapter version');
 if(actual.style!==project.style)throw Error('Browser adapter style differs from project');
 if(!Number.isFinite(actual.duration)||Math.abs(actual.duration-project.durationFrames/project.fps)>1e-6)throw Error('Browser adapter duration differs from project');
 if(actual.width!==project.width||actual.height!==project.height)throw Error('Browser canvas dimensions differ from project');
 if(!actual.methods||RUNTIME_METHODS.some(name=>actual.methods[name]!==true))throw Error('Incomplete browser adapter methods');
 return actual;
}
export function validateCapture(data){
 // Bound unexpected responses before decoding. Not a JPEG decoder: FFmpeg and QA
 // still verify the actual encoded frame stream and delivery dimensions.
 if(typeof data!=='string'||data.length>64*1024*1024||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(data))throw Error('Invalid JPEG capture');
 const payload=data.slice('data:image/jpeg;base64,'.length);
 const bytes=Buffer.from(payload,'base64');
 if(payload.length%4!==0||bytes.length<5||bytes[0]!==0xff||bytes[1]!==0xd8||bytes[2]!==0xff||bytes.at(-2)!==0xff||bytes.at(-1)!==0xd9)throw Error('Invalid JPEG capture bytes');
 return bytes;
}
export function validateSeekEvidence(first,second){
 // Snapshots may be empty for non-character inserts. In either case actual JPEG
 // output must agree after an out-of-order seek on the same browser instance.
 if(!Array.isArray(first?.snapshot)||!Array.isArray(second?.snapshot))throw Error('Invalid seek snapshot');
 for(const value of [first.snapshot,second.snapshot])assertFiniteSnapshot(value);
 if(JSON.stringify(first.snapshot)!==JSON.stringify(second.snapshot))throw Error('Animation snapshot is not seek deterministic');
 const a=validateCapture(first.capture),b=validateCapture(second.capture);
 if(!a.equals(b))throw Error('Animation pixels are not seek deterministic');
 return {deterministic:true,pixelDeterministic:true,seekCaptureBytes:a.length};
}
function assertFiniteSnapshot(value){
 for(const item of value){
  if(Array.isArray(item))assertFiniteSnapshot(item);
  else if(typeof item==='number'){if(!Number.isFinite(item))throw Error('Nonfinite seek snapshot');}
  else if(typeof item!=='string'&&typeof item!=='boolean'&&item!==null)throw Error('Invalid seek snapshot value');
 }
}
