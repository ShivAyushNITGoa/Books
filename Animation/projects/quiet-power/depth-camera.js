/* Real perspective camera over independent painted 2.5D planes.
 * The illustrated scenery and performers remain flat canvases, but are placed
 * at separate Z coordinates. Camera translation and yaw are projected by WebGL,
 * so layers move against one another and planes change perspective. There is no
 * claim of full 3D characters or independently modelled furniture.
 */
const VERTEX = `
attribute vec2 aUV;
uniform vec3 uCamera;
uniform float uYaw;
uniform float uLayerZ;
uniform float uLayerScale;
varying vec2 vUV;
void main() {
  vec3 world = vec3((aUV.x - .5) * 540.0 * uLayerScale,
                    (aUV.y - .5) * 960.0 * uLayerScale, uLayerZ);
  vec3 delta = world - uCamera;
  float cs = cos(uYaw), sn = sin(uYaw);
  float x = cs * delta.x - sn * delta.z;
  float z = sn * delta.x + cs * delta.z;
  float f = 1000.0 / 480.0;
  float aspect = 540.0 / 960.0;
  float nearPlane = 1.0, farPlane = 5000.0;
  float clipZ = -(farPlane + nearPlane) / (farPlane - nearPlane) * z
                - (2.0 * farPlane * nearPlane) / (farPlane - nearPlane);
  gl_Position = vec4(x * f / aspect, delta.y * f, clipZ, -z);
  vUV = aUV;
}`;
const FRAGMENT = `
precision mediump float;
uniform sampler2D uImage;
varying vec2 vUV;
void main() { gl_FragColor = texture2D(uImage, vUV); }
`;
function shader(gl,type,source) {
  const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
  return s;
}
function texture(gl) {
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  return t;
}
export function createDepthCamera(width=1080,height=1920) {
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const gl=canvas.getContext('webgl',{alpha:false,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true});
  if(!gl) throw Error('WebGL is required for the layered perspective camera');
  const program=gl.createProgram();
  gl.attachShader(program,shader(gl,gl.VERTEX_SHADER,VERTEX));
  gl.attachShader(program,shader(gl,gl.FRAGMENT_SHADER,FRAGMENT));gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,0, 1,0, 0,1, 0,1, 1,0, 1,1]),gl.STATIC_DRAW);
  const attribute=gl.getAttribLocation(program,'aUV');gl.enableVertexAttribArray(attribute);
  gl.vertexAttribPointer(attribute,2,gl.FLOAT,false,0,0);
  const loc={camera:gl.getUniformLocation(program,'uCamera'),yaw:gl.getUniformLocation(program,'uYaw'),
    z:gl.getUniformLocation(program,'uLayerZ'),scale:gl.getUniformLocation(program,'uLayerScale')};
  const textures=[texture(gl),texture(gl)];
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  function layer(image,index,z,scale){
    gl.bindTexture(gl.TEXTURE_2D,textures[index]);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    gl.uniform1f(loc.z,z);gl.uniform1f(loc.scale,scale);
    gl.drawArrays(gl.TRIANGLES,0,6);
  }
  function render(background,performers,shot){
    const z=1000/shot.z, yaw=shot.yaw||0;
    // Aim at the chosen point in the performer plane; lateral camera placement
    // and yaw together keep the chosen subject framed while perspective changes.
    const x=shot.x-270+Math.tan(yaw)*z, y=480-shot.y;
    gl.viewport(0,0,width,height);gl.clearColor(.13,.10,.12,1);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform3f(loc.camera,x,y,z);gl.uniform1f(loc.yaw,yaw);
    layer(background,0,-100,1.10);
    layer(performers,1,0,1);
    gl.flush();
    return canvas;
  }
  return {canvas,render};
}
