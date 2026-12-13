// Standalone high-detail 3D visual module for Volume 1 · Chapter 1 · Part 8 (First Oceans, Comets & Million-Year Rain)
import * as THREE from '../../vendor/three.module.js';
import { createHydrothermalVent3D } from '../objects/index.js';

const loader = new THREE.TextureLoader();

export function createFirstOceansWorld3D() {
  const group = new THREE.Group();
  const earthTex = loader.load('./assets/earth/surface-8k.jpg');
  const cloudTex = loader.load('./assets/earth/clouds-4k.png');

  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(2.35, 64, 64),
    new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.55, metalness: 0.1, emissive: 0x0c4a6e, emissiveIntensity: 0.2 })
  );
  const clouds = new THREE.Mesh(
    new THREE.SphereGeometry(2.41, 64, 64),
    new THREE.MeshStandardMaterial({ map: cloudTex, transparent: true, opacity: 0.78, depthWrite: false })
  );
  const atmo = new THREE.Mesh(
    new THREE.SphereGeometry(2.52, 48, 48),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, side: THREE.BackSide, depthWrite: false })
  );
  group.add(earth, clouds, atmo);

  // 6 icy comets streaking toward Earth to deliver water
  const comets = [];
  for (let i = 0; i < 6; i++) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.9, 10), new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending }));
    group.add(c);
    comets.push({ mesh: c, phase: i * 0.17, ang: (i / 6) * Math.PI * 2, yOff: (i % 3 - 1) * 1.4 });
  }

  // 1,600 falling rain / water vapor condensation particles
  const RC = 1600, rPos = new Float32Array(RC * 3);
  for (let i = 0; i < RC; i++) {
    const r = 2.6 + Math.random() * 4.6, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    rPos[i*3] = r*Math.sin(ph)*Math.cos(th); rPos[i*3+1] = r*Math.sin(ph)*Math.sin(th); rPos[i*3+2] = r*Math.cos(ph);
  }
  const rGeo = new THREE.BufferGeometry();
  rGeo.setAttribute('position', new THREE.BufferAttribute(rPos, 3));
  const rain = new THREE.Points(rGeo, new THREE.PointsMaterial({ color: 0x7dd3fc, size: 0.08, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending }));
  group.add(rain);

  // Foreground 3D Hydrothermal Vent Chimney emerging in final beat (prog > 0.72)
  const vent3D = createHydrothermalVent3D();
  vent3D.group.scale.setScalar(0.52);
  vent3D.group.position.set(3.6, -1.6, 1.4);
  vent3D.group.visible = false;
  group.add(vent3D.group);

  return {
    group,
    update(t, prog) {
      earth.rotation.y = t * 0.22;
      vent3D.group.visible = prog > 0.72;
      vent3D.update(t);
      clouds.rotation.y = t * 0.34;
      clouds.material.opacity = 0.55 + Math.sin(prog * Math.PI) * 0.35;
      volcMat.opacity = Math.max(0.1, 0.9 - prog * 0.8);
      lightning.material.opacity = (prog > 0.3 && prog < 0.8 && Math.sin(t * 23) > 0.92) ? 0.22 : 0;
      rain.rotation.y = -t * 0.25;
      rain.scale.setScalar(1.0 - (t * 0.18 % 0.25));
      comets.forEach((cm) => {
        const p = (t * 0.45 + cm.phase) % 1;
        const r = 7.2 * (1 - p) + 2.4 * p;
        cm.mesh.position.set(Math.cos(cm.ang) * r, cm.yOff * (1 - p), Math.sin(cm.ang) * r);
        cm.mesh.lookAt(0, 0, 0);
        cm.mesh.material.opacity = prog < 0.55 ? (1 - p) * 0.9 : 0;
      });
    }
  };
}
