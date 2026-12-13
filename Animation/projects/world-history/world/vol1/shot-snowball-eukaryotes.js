// Dedicated 3D visual module for Volume 1 · Chapter 1 · Part 10 (Snowball Earth, Ozone Aurora & Eukaryotic Thaw)
import * as THREE from '../../vendor/three.module.js';
import { createEukaryoteCell3D } from '../objects/index.js';

const loader = new THREE.TextureLoader();

export function createSnowballEukaryotes3D() {
  const group = new THREE.Group();
  const earthTex = loader.load('./assets/earth/surface-8k.jpg');

  const blueEarth = new THREE.Mesh(
    new THREE.SphereGeometry(2.3, 64, 64),
    new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.5, metalness: 0.1 })
  );
  group.add(blueEarth);

  const iceShell = new THREE.Mesh(
    new THREE.SphereGeometry(2.34, 64, 64),
    new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 0.28, roughness: 0.22, transparent: true, opacity: 0.96 })
  );
  group.add(iceShell);

  // Polar Aurora / Ozone Shield Rings
  const auroraMat = new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.55, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const auroraN = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.35, 64), auroraMat);
  auroraN.rotation.x = Math.PI / 2; auroraN.position.y = 2.15;
  const auroraS = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.35, 64), auroraMat);
  auroraS.rotation.x = Math.PI / 2; auroraS.position.y = -2.15;
  group.add(auroraN, auroraS);

  // 12 pulsing equatorial volcanic rift vents piercing Snowball Earth ice sheet
  const ventMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85 });
  const ventGrp = new THREE.Group();
  for (let i = 0; i < 12; i++) {
    const v = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), ventMat);
    const a = (i / 12) * Math.PI * 2;
    v.position.set(Math.cos(a) * 2.36, ((i % 3) - 1) * 0.35, Math.sin(a) * 2.36);
    ventGrp.add(v);
  }
  iceShell.add(ventGrp);

  // 1,200 golden eukaryotic life sparks emerging on thaw
  const N = 1200, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const r = 2.5 + Math.random() * 2.4, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    pos[i*3] = r*Math.sin(ph)*Math.cos(th); pos[i*3+1] = r*Math.sin(ph)*Math.sin(th); pos[i*3+2] = r*Math.cos(ph);
  }
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const sparks = new THREE.Points(sGeo, new THREE.PointsMaterial({ color: 0xfde047, size: 0.09, transparent: true, opacity: 0, blending: THREE.AdditiveBlending }));
  const cell = createEukaryoteCell3D(0.85);
  cell.group.position.set(3.7, -0.3, 1.3);
  cell.group.visible = false;
  group.add(sparks, cell.group);

  return {
    group,
    update(t, prog) {
      blueEarth.rotation.y = t * 0.2;
      iceShell.rotation.y = t * 0.2;
      auroraN.rotation.z = t * 0.6; auroraS.rotation.z = -t * 0.6;
      const thaw = Math.max(0, (prog - 0.45) / 0.55);
      iceShell.material.opacity = Math.max(0.10, 0.96 - thaw * 0.86);
      sparks.material.opacity = thaw * 0.95;
      sparks.rotation.y = -t * 0.32;
      cell.group.visible = prog > 0.58;
      cell.update(t);
    }
  };
}
