// Convert a pointer offset into a circular, dead-zoned 2D analog signal.
export function stickVector(dx,dy,radius,deadzone=.08){if(!Number.isFinite(dx)||!Number.isFinite(dy)||!Number.isFinite(radius)||radius<=0||!Number.isFinite(deadzone)||deadzone<0||deadzone>=1)return{x:0,y:0,visualX:0,visualY:0};const distance=Math.hypot(dx,dy);if(!distance)return{x:0,y:0,visualX:0,visualY:0};const raw=Math.min(1,distance/radius),scale=Math.max(0,(raw-deadzone)/(1-deadzone)),ux=dx/distance,uy=dy/distance;return{x:ux*scale,y:uy*scale,visualX:ux*raw,visualY:uy*raw};}
export function clampAxes(forward,right){const length=Math.hypot(forward,right),denominator=Math.max(1,length);return{forward:forward/denominator,right:right/denominator};}

// Forward/back use natural screen directions; preserve the existing left/right mapping.
export function movementStickAxes(stick){return {forward:-stick.y,right:-stick.x};}
