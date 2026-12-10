/** Generic small-amplitude sea response and qualitative wave-interference helpers. */
export function vesselSeaMotion(time,{heave=0,heaveA=.10,heaveB=.035,heaveRateA=.72,heaveRateB=1.13,pitch=.0015,pitchRate=.63,roll=.0012,rollRate=.49,rollPhase=.8}={}) {
  if(!Number.isFinite(time)) throw Error('Time must be finite');
  return {heave:heave+heaveA*Math.sin(time*heaveRateA)+heaveB*Math.sin(time*heaveRateB),
    pitch:pitch*Math.sin(time*pitchRate),roll:roll*Math.sin(time*rollRate+rollPhase)};
}
/** Dimensionless illustrative interference; not CFD or a resistance prediction. */
export function waveInterference(phase,{gain=.64,mismatch=0}={}) {
  if(!Number.isFinite(phase)||!Number.isFinite(gain)||!Number.isFinite(mismatch)) throw Error('Wave inputs must be finite');
  const hull=Math.sin(phase),bulb=gain*Math.sin(phase+Math.PI+mismatch);
  return {hull,bulb,result:hull+bulb,qualitativeOnly:true};
}
/** Smoothly change the illustrative wave condition over normalized progress. */
export function waveCondition(progress,{start=.54,end=.83,gainStart=.64,gainEnd=.49,maxMismatch=2.4}={}) {
  if(!(end>start)||![progress,start,end,gainStart,gainEnd,maxMismatch].every(Number.isFinite)) throw Error('Invalid wave condition');\n  const clamp=v=>Math.max(0,Math.min(1,v)),u=clamp((progress-start)/(end-start)),s=u*u*(3-2*u);
  return {gain:gainStart+(gainEnd-gainStart)*s,mismatch:maxMismatch*s,qualitativeOnly:true};
}
