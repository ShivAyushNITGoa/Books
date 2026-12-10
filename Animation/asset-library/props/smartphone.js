import * as THREE from '../../engine/vendor/three.module.js';
const mat=(color,roughness=.65,metalness=.15)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
/** Static, configurable smartphone prop with simple signal/GNSS indicators. */
export function createSmartphone(parent,{position=[0,0,0],scale=1,bodyColor=0x152832,screenColor=0x183b4b,frameColor=0x87969b}={}){
 const root=new THREE.Group();root.position.fromArray(position);root.scale.setScalar(scale);parent.add(root);
 const body=mat(bodyColor,.45,.5),frame=mat(frameColor,.4,.65),screenMat=new THREE.MeshBasicMaterial({color:screenColor}),indicatorOn=mat(0x69c8a5,.4),indicatorOff=mat(0x40515a,.8);
 const shape=new THREE.Shape(),w=.6,h=1.25,r=.09;shape.moveTo(-w+r,-h);shape.lineTo(w-r,-h);shape.quadraticCurveTo(w,-h,w,-h+r);shape.lineTo(w,h-r);shape.quadraticCurveTo(w,h,w-r,h);shape.lineTo(-w+r,h);shape.quadraticCurveTo(-w,h,-w,h-r);shape.lineTo(-w,-h+r);shape.quadraticCurveTo(-w,-h,-w+r,-h);
 const shell=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.11,bevelEnabled:true,bevelThickness:.025,bevelSize:.025,bevelSegments:3}),body);root.add(shell);
 const screen=new THREE.Mesh(new THREE.PlaneGeometry(1.09,2.23),screenMat);screen.position.set(0,-.015,.135);root.add(screen);
 const speaker=new THREE.Mesh(new THREE.BoxGeometry(.26,.035,.012),frame);speaker.position.set(0,1.17,.14);root.add(speaker);
 const camera=new THREE.Mesh(new THREE.SphereGeometry(.025,8,6),indicatorOff);camera.position.set(.25,1.17,.14);root.add(camera);
 const bars=[];for(let i=0;i<4;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(.08,.08+i*.055,.025),indicatorOff);b.position.set(-.38+i*.11,-.95,.15);root.add(b);bars.push(b);}
 const gps=new THREE.Mesh(new THREE.CircleGeometry(.055,12),indicatorOff);gps.position.set(.38,-.95,.15);root.add(gps);
 const data=new THREE.Mesh(new THREE.CircleGeometry(.055,12),indicatorOff);data.position.set(.2,-.95,.15);root.add(data);
 function setStatus({signal=4,gpsEnabled=true,dataEnabled=true}={}){if(!Number.isInteger(signal)||signal<0||signal>4)throw new Error('Signal must be an integer from 0 to 4');bars.forEach((b,i)=>b.material= i<signal?indicatorOn:indicatorOff);gps.material=gpsEnabled?indicatorOn:indicatorOff;data.material=dataEnabled?indicatorOn:indicatorOff;}
 return {root,screen,setStatus,dispose(){root.removeFromParent();root.traverse(o=>o.geometry?.dispose());for(const m of[body,frame,screenMat,indicatorOn,indicatorOff])m.dispose();}};
}
