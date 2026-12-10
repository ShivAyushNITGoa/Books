/** Generic industrial kinematics helpers; all inputs use caller-defined units. */
const TAU=Math.PI*2;
export function gearAngle(inputAngle,ratio=1,phase=0,direction=-1){if(!Number.isFinite(ratio)||!Number.isFinite(inputAngle))throw Error('Finite angle and ratio required');return phase+inputAngle*ratio*direction;}
/** Slider displacement for a crank and connecting rod, measured from dead centre. */
export function crankSlider(angle,crankRadius,rodLength){if(!(crankRadius>0&&rodLength>=crankRadius))throw Error('Rod length must be >= positive crank radius');const x=crankRadius*Math.cos(angle)+Math.sqrt(rodLength**2-crankRadius**2*Math.sin(angle)**2);return{position:x-(rodLength+crankRadius),velocity:-crankRadius*Math.sin(angle)-(crankRadius**2*Math.sin(angle)*Math.cos(angle))/Math.sqrt(rodLength**2-crankRadius**2*Math.sin(angle)**2)};}
/** Four-bar approximation returning coupler endpoint for fixed link lengths. */
export function fourBarPoint(inputAngle,{ground=1,input=1,coupler=1,output=1,branch=1}={}){if(!(ground>0&&input>0&&coupler>0&&output>0))throw Error('Link lengths must be positive');const A={x:input*Math.cos(inputAngle),y:input*Math.sin(inputAngle)},B={x:ground,y:0},d=Math.hypot(B.x-A.x,B.y-A.y);if(d>coupler+output||d<Math.abs(coupler-output)||d===0)throw Error('Four-bar configuration is unreachable');const a=(coupler**2-output**2+d**2)/(2*d),h=Math.sqrt(Math.max(0,coupler**2-a**2)),ux=(B.x-A.x)/d,uy=(B.y-A.y)/d;return{x:A.x+a*ux-branch*h*uy,y:A.y+a*uy+branch*h*ux};}
/** Distance travelled by a conveyor belt and normalized loop phase. */
export function conveyorState(time,{speed=1,length=4,offset=0}={}){if(!(length>0))throw Error('Belt length must be positive');const distance=time*speed+offset;return{distance,phase:((distance%length)+length)%length/length,speed};}
/** Return absolute-time rotating joint angle with optional oscillation. */
export function linkageAngle(time,{speed=1,phase=0,amplitude=0,frequency=1}={}){return phase+time*speed+amplitude*Math.sin(time*frequency*TAU);}
export function applyLinkageTargets(targets,values){for(const t of targets){const v=values[t.channel]??0;if(t.kind==='rotation')t.object.rotation[t.axis||'z']=t.from+v*t.scale;else if(t.kind==='position')t.object.position[t.axis||'x']=t.from+v*t.scale;}return targets;}
