/** Shared world contract. Ground units are compressed geography, never km.
 * Boston–Portland direction/separation is geographic; intracity streets use
 * human-scale detail. Solar distances/sizes have their own announced scale.
 */
export const PLANET_RADIUS=20000;
export const SPACE_SCALE=PLANET_RADIUS/24;
export const groundHeight=(x,z)=>-PLANET_RADIUS+Math.sqrt(Math.max(1,PLANET_RADIUS**2-x*x-z*z))+2;
export const PLACES={
 boston:[0,0,0],quebec:[-250,0,-830],portland:[95,0,-280],redhill:[1500,0,-580],harbour:[-420,0,580],
 city:[560,0,180],gallery:[435,0,225],grid:[442,0,110],transformers:[490,0,110],control:[590,0,220],
 space:[0,-PLANET_RADIUS,0],
};
for(const [name,p] of Object.entries(PLACES))if(name!=='space')p[1]=groundHeight(p[0],p[2]);
export const EARTH_RADIUS=24;
export const SUN_POSITION=[-950,0,0];
export const SUN_RADIUS=90;
export const TELEGRAPH_ROUTE=[[-2.4,5.0,-6.12],[-18,6,-12],[-9,6,-40],[16,6,-77],[20,6,-120],[45,6,-163],[52,6,-209],[72,6,-245],[92.6,5,-286.12]];
export const LINE_HEIGHT=6.02;
export const GRID_PHASES=[-2.7,0,2.7];
export const GRID_TOWERS=[[-36,0,-12],[-12,0,-12],[12,0,-12],[36,0,-12]];
// The receiver is the actual modern ground phone, not an unrelated ocean dot.
export const GNSS_SATELLITES=[[-36,55,38],[40,60,35],[-20,65,-12],[30,60,-29]];
export const PHONE_POSITION=[.1,1.26,1.05];
export const PHONE_SCALE=.08; // 20 cm device, not a person-height display prop
export const RECEIVER=localToWorld('gallery',PHONE_POSITION).map((v,i)=>(v-PLACES.space[i])/SPACE_SCALE);
export const BOSTON_LAT=42.3601*Math.PI/180,BOSTON_LON=-71.0589*Math.PI/180;
// UV coordinates of the Three.js equirectangular sphere; Boston's frame has
// East +X, Up +Y, North −Z in our surface world.
export function globeVector(lon,lat){return [Math.cos(lon)*Math.cos(lat),Math.sin(lat),-Math.sin(lon)*Math.cos(lat)];}
export const GLOBE_EAST=[-Math.sin(BOSTON_LON),0,-Math.cos(BOSTON_LON)];
export const GLOBE_UP=globeVector(BOSTON_LON,BOSTON_LAT);
export const GLOBE_NORTH=[-Math.cos(BOSTON_LON)*Math.sin(BOSTON_LAT),Math.cos(BOSTON_LAT),Math.sin(BOSTON_LON)*Math.sin(BOSTON_LAT)];
export const GEOGRAPHIC_AXIS=[0,Math.sin(BOSTON_LAT),-Math.cos(BOSTON_LAT)];
export function dipolePoints(L,phi,strength=0,radius=EARTH_RADIUS){
 const theta0=Math.asin(Math.sqrt(radius*1.025/L)),pts=[];
 for(let i=0;i<=96;i++){
  const theta=theta0+(Math.PI-2*theta0)*i/96,r=L*Math.sin(theta)**2;
  let x=r*Math.sin(theta)*Math.cos(phi),y=r*Math.cos(theta),z=r*Math.sin(theta)*Math.sin(phi);
  // Deform only OUTSIDE the surface: footpoints remain anchored. Sun on −X,
  // solar wind +X; compressed dayside and extended +X nightside tail.
  const outside=Math.max(0,(r-radius*1.025)/L);
  x*=x<0?1-(.34+.12*strength)*outside:1+(1.7+strength)*outside;
  const tilt=11*Math.PI/180;
  pts.push([x*Math.cos(tilt)-y*Math.sin(tilt),x*Math.sin(tilt)+y*Math.cos(tilt),z]);
 }
 return pts;
}
export function localToWorld(place,p){
 const origin=PLACES[place];if(place==='space')return p.map((v,i)=>origin[i]+v*SPACE_SCALE);
 const normal=[origin[0],origin[1]+PLANET_RADIUS-2,origin[2]],len=Math.hypot(...normal),n=normal.map(x=>x/len),k=[n[2],0,-n[0]],c=n[1];
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],v1=cross(k,p),v2=cross(k,v1);
 return p.map((v,i)=>origin[i]+v+v1[i]+v2[i]/(1+c));
}
export function straightSignalClear(a,b,radius=EARTH_RADIUS){
 const v=b.map((x,i)=>x-a[i]);const u=Math.max(0,Math.min(1,-a.reduce((s,x,i)=>s+x*v[i],0)/v.reduce((s,x)=>s+x*x,0)));
 return Math.hypot(...a.map((x,i)=>x+u*v[i]))>=radius;
}
