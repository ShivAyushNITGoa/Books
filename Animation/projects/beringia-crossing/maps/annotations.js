import {T} from '../engine/geometry.js';
// Lightweight map annotation for the Americas-spread scene.
// Draws compass + a small legend overlay drawn in screen space by overlay.js;
// here we only provide a camera-relative marker helper if needed.
export function drawMapAnnotations(ctx,camera,details,shot){
 // The Americas map annotation is rendered by overlay.js directly (text + path),
 // so no 3D annotation is required here. Kept for interface parity.
 return {annotated:false};
}
