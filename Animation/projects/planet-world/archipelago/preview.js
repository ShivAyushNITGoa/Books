import * as T from '../assets/vendor/three.module.js';
import {ISLANDS,LIMIT,heightAt,colorAt} from './world.js';
import {createIslandFeatures} from './features.js';
import {createErangelLandscape} from './erangel-landscape.js';
import {drawReliefMap} from './map.js';
const $=id=>document.getElementById(id),host=$('view');
try{
 const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;host.append(renderer.domElement);
 const scene=new T.Scene();scene.background=new T.Color('#a9c7d0');scene.fog=new T.FogExp2('#a9c7d0',.00028);scene.add(new T.HemisphereLight('#e5f2ff','#64715e',2));const light=new T.DirectionalLight('#ffead2',2.2);light.position.set(-500,800,-600);scene.add(light);
 const n=520,geometry=new T.PlaneGeometry(LIMIT*2,LIMIT*2,n,n);geometry.rotateX(-Math.PI/2);const pos=geometry.attributes.position,colors=[],color=new T.Color();for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i),h=heightAt(x,z);pos.setY(i,h);color.set(colorAt(x,z,h));colors.push(color.r,color.g,color.b);}geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.computeVertexNormals();scene.add(new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:1})));
 const sea=new T.Mesh(new T.PlaneGeometry(LIMIT*2,LIMIT*2),new T.MeshStandardMaterial({color:'#467d88',roughness:.35,metalness:.08}));sea.rotation.x=-Math.PI/2;sea.position.y=.05;scene.add(sea);const features=createIslandFeatures(scene);createErangelLandscape(features.groups[0]);
 const camera=new T.PerspectiveCamera(48,1,1,6000);let overhead=false;
 for(const i of ISLANDS){const option=document.createElement('option');option.value=i.id;option.textContent=`${i.name} · ${i.theme}`;$('island').append(option);}
 function update(){const island=ISLANDS.find(i=>i.id===$('island').value)||ISLANDS[0];$('description').textContent=`${island.feature} — ${island.description}`;camera.position.set(island.x,island.id==='paramo'?450:300,island.z+(overhead?1:320));camera.lookAt(island.x,heightAt(island.x,island.z),island.z);renderer.render(scene,camera);}
 function resize(){const rect=host.getBoundingClientRect();renderer.setSize(rect.width,rect.height,false);camera.aspect=rect.width/rect.height;camera.updateProjectionMatrix();update();}new ResizeObserver(resize).observe(host);$('island').onchange=update;$('angle').onclick=()=>{overhead=!overhead;$('angle').textContent=overhead?'Switch to angled view':'Switch to overhead view';update();};
 const canvas=$('map');drawReliefMap(canvas);canvas.onclick=e=>{const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width*LIMIT*2-LIMIT,z=(e.clientY-rect.top)/rect.height*LIMIT*2-LIMIT;const island=ISLANDS.reduce((a,b)=>Math.hypot(b.x-x,b.z-z)<Math.hypot(a.x-x,a.z-z)?b:a);if(Math.hypot(island.x-x,island.z-z)<Math.max(island.rx,island.rz)*1.2){$('island').value=island.id;update();}};resize();
}catch(error){$('error').textContent=`Unable to display the prototype: ${error.message}`;throw error;}
