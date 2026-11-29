import * as T from '../../../engine/vendor/three.module.js';
import {canvasTexture} from '../assets/drawing.js';

/** Deterministic high-resolution surface detail, not downloaded imagery.
 * Physical objects carry the silhouette; these maps add small-scale wear. */
export function surface(kind, repeatX = 1, repeatY = 1) {
  let seed = 1944;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const texture = canvasTexture(1024, 1024, ctx => {
    const data = ctx.createImageData(1024, 1024);
    const base = kind === 'asphalt' ? [69, 76, 79] : kind === 'timber' ? [137, 112, 76] : [142, 148, 139];
    for (let y = 0; y < 1024; y++) for (let x = 0; x < 1024; x++) {
      const noise = (random() - .5) * (kind === 'asphalt' ? 23 : 14);
      const grain = kind === 'timber' ? Math.sin(y * .13 + Math.sin(x * .009) * 2) * 5 : 0;
      const i = (y * 1024 + x) * 4;
      for (let c = 0; c < 3; c++) data.data[i + c] = base[c] + noise + grain;
      data.data[i + 3] = 255;
    }
    ctx.putImageData(data, 0, 0);
    if (kind === 'concrete') {
      ctx.strokeStyle = '#5b625b'; ctx.lineWidth = 3;
      for (let i = 0; i <= 1024; i += 256) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 1024); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(1024, i); ctx.stroke();
      }
      for (let i = 0; i < 24; i++) {
        ctx.fillStyle = '#6e756b13'; ctx.beginPath();
        ctx.ellipse(random()*1024,random()*1024,20+random()*70,10+random()*40,random()*6,0,Math.PI*2); ctx.fill();
      }
    } else if (kind === 'timber') {
      for (let y = 0; y < 1024; y += 64) {
        ctx.fillStyle = '#4e483a'; ctx.fillRect(0,y,1024,3);
        for (let x = 64; x < 1024; x += 256) {
          ctx.fillStyle = '#564b39'; ctx.fillRect(x,y+7,3,3); ctx.fillRect(x,y+54,3,3);
        }
      }
    } else {
      ctx.strokeStyle = '#30383b'; ctx.lineWidth = 1.5;
      for (let i = 0; i < 6; i++) {
        let x=random()*1024,y=random()*1024;ctx.beginPath();ctx.moveTo(x,y);
        for(let j=0;j<5;j++){x+=(random()-.5)*70;y+=random()*28;ctx.lineTo(x,y);}ctx.stroke();
      }
    }
  });
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY); texture.anisotropy = 4;
  return new T.MeshPhongMaterial({color: '#ffffff', map: texture, shininess: kind === 'asphalt' ? 3 : 10});
}
