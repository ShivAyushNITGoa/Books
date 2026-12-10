/** Wheel/rotor/propeller and steering animation, evaluated from absolute time. */
export function wheelRotation(distance,radius){if(!(radius>0))throw Error('Wheel radius must be positive');return distance/radius;}
export function propellerRotation(time,rpm=1200,phase=0){return time*rpm*Math.PI*2/60+phase;}
export const rotorRotation=propellerRotation;
export function steeringAngle(input,maxAngle=.55){return Math.max(-1,Math.min(1,input))*maxAngle;}
export function updateWheels(wheels,{distance=0,radius=.35,steer=0,maxSteer=.55}={}){const spin=wheelRotation(distance,radius),angle=steeringAngle(steer,maxSteer);for(const w of wheels){if(w.steerPivot)w.steerPivot.rotation.y=angle;if(w.spinPivot)w.spinPivot.rotation.x=spin;}return{spin,steer:angle};}
export function updateRotors(rotors,time,{rpm=1200,phase=0}={}){const angle=propellerRotation(time,rpm,phase);rotors.forEach((r,i)=>r.rotation.x=angle+(i%2)*Math.PI);return angle;}
