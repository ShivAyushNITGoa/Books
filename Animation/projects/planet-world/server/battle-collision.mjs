// Circular footprints are a deliberately simple top-down approximation.
export const VEHICLE_RADIUS=2.2;

// Test a movement segment, not just its endpoint, to avoid clipping obstacles.
// Existing overlaps may only move farther apart, allowing recovery without teleporting.
export function entersCircle(x,z,nx,nz,ox,oz,radius){
 const dx=nx-x,dz=nz-z,start=Math.hypot(x-ox,z-oz),end=Math.hypot(nx-ox,nz-oz);
 if(start<radius-1e-9)return end<=start+1e-9;
 const length2=dx*dx+dz*dz;
 if(length2===0)return false;
 const t=Math.max(0,Math.min(1,((ox-x)*dx+(oz-z)*dz)/length2));
 return Math.hypot(x+dx*t-ox,z+dz*t-oz)<radius-1e-9;
}
