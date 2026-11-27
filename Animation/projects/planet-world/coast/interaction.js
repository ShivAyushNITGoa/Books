import {GUIDE} from './terrain.js';
export const LINES=Object.freeze([
 'Welcome to the community house. Come inside through the open doorway.',
 'The harbour jetty leads to open water. The boat can take you to the island.',
 'The island beacon helps travellers find the outpost. Watch for seabirds over the trees.'
]);
export function canTalk(x,z,aboard=false){return !aboard&&Math.hypot(x-GUIDE.x,z-GUIDE.z)<=9;}
export function lineAt(index){return LINES[((index%LINES.length)+LINES.length)%LINES.length];}
