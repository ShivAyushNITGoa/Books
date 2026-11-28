// World +Z is forward at yaw zero; positive yaw turns towards +X.
const ARROWS=['↑','↗','→','↘','↓','↙','←','↖'];
const DIRECTIONS=['ahead','ahead-right','right','behind-right','behind','behind-left','left','ahead-left'];
export function relativeDirection(from,to,yaw){
 if(!from||!to||![from.x,from.z,to.x,to.z,yaw].every(Number.isFinite))return null;
 const dx=to.x-from.x,dz=to.z-from.z,distance=Math.hypot(dx,dz);if(distance<1)return {distance,arrow:'•',direction:'here'};
 const angle=Math.atan2(dx,dz)-yaw,index=((Math.round(angle/(Math.PI/4))%8)+8)%8;
 return {distance,arrow:ARROWS[index],direction:DIRECTIONS[index]};
}
// Guidance describes existing routing rules; it does not calculate or promise a route.
export function travelAdvice({flying,aboard,here,there,source,mooring,distance}){
 if(flying)return 'Land before choosing a walking or sailing route. Flying remains available.';
 if(aboard)return there?'Aboard: the guide will sail to the destination island’s pier, then walk.':'Aboard: select an island destination for assisted docking, or steer manually.';
 if(!there||!here||here.id===there.id)return distance>3000?'Local walking routes are limited to 3 km; move closer or fly.':'Local guide walks or swims; obstacles may block the route.';
 if(!source||!mooring||mooring.name!==source.id||Math.hypot(mooring.x-source.x,mooring.z-source.z)>2)return `Inter-island travel needs the boat at ${source?.name||'the source'} pier. Use instant boat recovery (to your nearest pier) or sail it back first.`;
 return `Inter-island guide walks to ${source.name} pier, sails, docks and walks to the destination.`;
}
