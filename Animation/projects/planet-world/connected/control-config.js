export const CONTROL_KEY='planet-world-controls-v1';
export const DEFAULT_CONTROLS=Object.freeze({mode:'stick',visible:true,side:'left',size:'medium',deadzone:0.08,lookSensitivity:1,invertHorizontal:false,invertVertical:false});
export function validateControls(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Invalid controls');
 const c={...DEFAULT_CONTROLS,...raw};
 if(!['stick','pad'].includes(c.mode)||!['left','right'].includes(c.side)||!['small','medium','large'].includes(c.size)||typeof c.visible!=='boolean'||typeof c.invertHorizontal!=='boolean'||typeof c.invertVertical!=='boolean'||!Number.isFinite(c.deadzone)||c.deadzone<0||c.deadzone>.3||!Number.isFinite(c.lookSensitivity)||c.lookSensitivity<.3||c.lookSensitivity>2.5)throw Error('Invalid controls');
 return {mode:c.mode,visible:c.visible,side:c.side,size:c.size,deadzone:c.deadzone,lookSensitivity:c.lookSensitivity,invertHorizontal:c.invertHorizontal,invertVertical:c.invertVertical};
}
export function configuredStickAxes(stick,config){return {forward:-stick.y*(config.invertVertical?-1:1),right:-stick.x*(config.invertHorizontal?-1:1)};}
