// Standalone high-detail 3D visual module for Volume 1 · Chapter 1 · Part 7 (4.5 Ga — Theia Impact & Moon)
import * as THREE from '../../vendor/three.module.js';

export function createTheiaMoon3D() {
  const group = new THREE.Group();

  // 2,200-star deep-space skybox
  const sPos = new Float32Array(2200 * 3);
  for (let i = 0; i < 2200; i++) {
    const r = 45 + Math.random() * 65, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    sPos[i*3] = r*Math.sin(ph)*Math.cos(th); sPos[i*3+1] = r*Math.sin(ph)*Math.sin(th); sPos[i*3+2] = r*Math.cos(ph);
  }
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  group.add(new THREE.Points(sGeo, new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.22 })));

  // Molten Hadean Earth + 23.5° axial tilt rod
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(1.85, 64, 64),
    new THREE.MeshStandardMaterial({ color: 0x7c2d12, emissive: 0xea580c, emissiveIntensity: 0.85, roughness: 0.6 })
  );
  const tiltRod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 5.2, 12),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0 })
  );
  tiltRod.rotation.z = -23.5 * Math.PI / 180;
  group.add(earth, tiltRod);

  // Mars-sized proto-planet Theia
  const theia = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 48, 48),
    new THREE.MeshStandardMaterial({ color: 0xb45309, emissive: 0xf97316, emissiveIntensity: 0.55, roughness: 0.8 })
  );
  group.add(theia);

  // Impact flash shockwave
  const flash = new THREE.Mesh(
    new THREE.SphereGeometry(0.65, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0xfff7ed, transparent: true, opacity: 0, blending: THREE.AdditiveBlending })
  );
  group.add(flash);

  // 1,800-particle incandescent debris ring coalescing into the Moon
  const DC = 1800, dPos = new Float32Array(DC * 3), dCol = new Float32Array(DC * 3);
  const dAng = new Float32Array(DC), dRad = new Float32Array(DC), dY = new Float32Array(DC);
  for (let i = 0; i < DC; i++) {
    dAng[i] = Math.random() * Math.PI * 2;
    dRad[i] = 2.6 + Math.random() * 2.9;
    dY[i] = (Math.random() - 0.5) * 0.75;
    const c = new THREE.Color().setHSL(0.06 + Math.random() * 0.06, 0.95, 0.58);
    dCol[i*3] = c.r; dCol[i*3+1] = c.g; dCol[i*3+2] = c.b;
  }
  const dGeo = new THREE.BufferGeometry();
  dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  dGeo.setAttribute('color', new THREE.BufferAttribute(dCol, 3));
  const debrisMat = new THREE.PointsMaterial({ size: 0.14, vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending });
  group.add(new THREE.Points(dGeo, debrisMat));

  // Lunar orbit ring + cratered 3D Moon
  const orbitRing = new THREE.Mesh(
    new THREE.RingGeometry(4.28, 4.32, 96),
    new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0, side: THREE.DoubleSide })
  );
  orbitRing.rotation.x = Math.PI / 2;
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(0.56, 40, 40),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.92, metalness: 0.05 })
  );
  moon.visible = false;
  // Ocean tidal-bulge halo aligned with the Moon's gravity
  const tideRing = new THREE.Mesh(
    new THREE.RingGeometry(1.98, 2.18, 64),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })
  );
  tideRing.rotation.x = Math.PI / 2;
  group.add(orbitRing, moon, tideRing);

  return {
    group,
    update(t, prog) {
      earth.rotation.y = t * 0.35;
      if (prog < 0.38) {
        const k = prog / 0.38;
        theia.visible = true;
        theia.position.set(7.8 * (1 - k) + 1.8 * k, 2.3 * (1 - k) + 0.5 * k, 1.5 * (1 - k));
        theia.rotation.y = t * 0.85;
        flash.material.opacity = 0; debrisMat.opacity = 0; orbitRing.material.opacity = 0; tiltRod.material.opacity = 0;
        moon.visible = false;
      } else {
        const k = (prog - 0.38) / 0.62;
        theia.visible = k < 0.08;
        flash.position.set(1.5, 0.4, 0.2);
        flash.scale.setScalar(1 + k * 9.5);
        flash.material.opacity = Math.max(0, 1.0 - k * 3.2);
        earth.material.emissiveIntensity = 0.85 + Math.max(0, 1 - k * 2) * 1.4;

        debrisMat.opacity = Math.min(0.95, k * 3.0) * (1 - Math.max(0, (k - 0.55) / 0.45) * 0.72);
        const pos = dGeo.attributes.position.array;
        const mAng = t * 0.65, mx = Math.cos(mAng) * 4.3, mz = Math.sin(mAng) * 4.3;
        const cl = Math.max(0, (k - 0.35) / 0.65);
        for (let i = 0; i < DC; i++) {
          const a = dAng[i] + t * (0.9 / Math.sqrt(dRad[i]));
          pos[i*3] = Math.cos(a) * dRad[i] * (1 - cl * 0.55) + mx * (cl * 0.55);
          pos[i*3+1] = dY[i] * (1 - cl * 0.6);
          pos[i*3+2] = Math.sin(a) * dRad[i] * (1 - cl * 0.55) + mz * (cl * 0.55);
        }
        dGeo.attributes.position.needsUpdate = true;

        moon.visible = k > 0.38;
        moon.position.set(mx, 0.22, mz);
        moon.scale.setScalar(Math.min(1, (k - 0.38) / 0.45));
        orbitRing.material.opacity = Math.max(0, (k - 0.45) / 0.55) * 0.35;
        tiltRod.material.opacity = Math.max(0, (k - 0.52) / 0.48) * 0.7;
        tideRing.material.opacity = Math.max(0, (k - 0.58) / 0.42) * 0.42;
        tideRing.scale.set(1.12, 0.92, 1);
        tideRing.rotation.z = -mAng;
      }
    }
  };
}
