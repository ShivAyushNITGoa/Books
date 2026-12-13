// Reusable 3D Object: 24-Satellite LEO Constellation + dual orbital rings
import * as THREE from '../../vendor/three.module.js';

export function createSatelliteConstellation(count = 24, baseRadius = 2.85) {
  const group = new THREE.Group();
  const satGeo = new THREE.BoxGeometry(0.08, 0.04, 0.16);
  const satMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.95 });
  const sats = [];
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(satGeo, satMat);
    sats.push({ mesh: m, ang: (i / count) * Math.PI * 2, rad: baseRadius + (i % 3) * 0.25, inc: (i % 4) * 0.42 - 0.6, spd: 0.45 + (i % 3) * 0.15 });
    group.add(m);
  }
  return {
    group, satMat,
    update(t, opacity = 1.0) {
      satMat.opacity = opacity;
      sats.forEach((s) => {
        const a = s.ang + t * s.spd;
        s.mesh.position.set(Math.cos(a) * s.rad, Math.sin(a) * Math.sin(s.inc) * s.rad, Math.sin(a) * Math.cos(s.inc) * s.rad);
        s.mesh.lookAt(0, 0, 0);
      });
    }
  };
}
