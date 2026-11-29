// Circle and axis-aligned rectangle colliders share bounding radii for indexing.
export function rectCollider(x,z,w,d){return {x,z,radius:Math.hypot(w,d)/2,halfX:w/2,halfZ:d/2};}
export function blocks(c,x,z,margin=.6){if(Number.isFinite(c.halfX)&&Number.isFinite(c.halfZ)){const dx=Math.max(0,Math.abs(x-c.x)-c.halfX),dz=Math.max(0,Math.abs(z-c.z)-c.halfZ);return Math.hypot(dx,dz)<margin;}return Math.hypot(x-c.x,z-c.z)<c.radius+margin;}
export function bounds(c){return {minX:c.x-(c.halfX??c.radius),maxX:c.x+(c.halfX??c.radius),minZ:c.z-(c.halfZ??c.radius),maxZ:c.z+(c.halfZ??c.radius)};}
