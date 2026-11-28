// Horizontal recoil is authoritative. Repeated shots build a bounded alternating
// deflection, recovering over time. Aiming reduces deflection; it never supplies hits.
export function recoilShot(recoil,lastAt,now,shotCount,aiming){
 const recovered=Math.max(0,Math.min(8,recoil)-Math.max(0,now-lastAt)*.001);
 const angle=recovered*.004*(aiming?.45:1)*(shotCount%2===0?1:-1);
 return {angle,recoil:Math.min(8,recovered+1),at:now};
}
