// Dedicated 3D visual module for Volume 1 · Chapter 1 · Part 4 (13.8 Ga — Big Bang & Quark-Gluon Plasma)
import * as THREE from '../../vendor/three.module.js';

export function createBigBangQuarks3D() {
  const group = new THREE.Group();

  // White-hot Planck Singularity pinpoint
  const spark = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 })
  );
  group.add(spark);

  // Expanding 3D spacetime metric lattice
  const lattice = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.0, 3),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending })
  );
  group.add(lattice);

  // 3,000-particle Quark-Gluon Plasma -> Hydrogen & Helium atoms
  const N = 3000, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), dirs = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1), spd = 1.5 + Math.random() * 8.5;
    dirs[i*3] = Math.sin(ph)*Math.cos(th)*spd; dirs[i*3+1] = Math.sin(ph)*Math.sin(th)*spd; dirs[i*3+2] = Math.cos(ph)*spd;
    const c = new THREE.Color().setHSL(0.08 + (i % 3) * 0.25, 0.95, 0.65);
    col[i*3] = c.r; col[i*3+1] = c.g; col[i*3+2] = c.b;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const plasmaMat = new THREE.PointsMaterial({ size: 0.11, vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending });
  const plasma = new THREE.Points(pGeo, plasmaMat);
  group.add(plasma);

  // Cosmic Microwave Background (CMB) thermal sphere glow
  const cmbMat = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0, side: THREE.BackSide, blending: THREE.AdditiveBlending });
  const cmb = new THREE.Mesh(new THREE.SphereGeometry(9.5, 48, 48), cmbMat);
  group.add(cmb);

  // 16 3D Hydrogen/Helium atom clusters condensing in final beat (prog > 0.65)
  const atomGrp = new THREE.Group();
  const atomMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0 });
  for (let i = 0; i < 16; i++) {
    const a = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.02, 8, 24), atomMat);
    const th = (i / 16) * Math.PI * 2, r = 2.2 + (i % 3) * 1.1;
    a.position.set(Math.cos(th) * r, ((i % 4) - 1.5) * 1.1, Math.sin(th) * r);
    a.rotation.set(i * 0.5, i * 0.8, 0);
    atomGrp.add(a);
  }
  group.add(atomGrp);

  return {
    group,
    update(t, prog) {
      // Strictly zero particles/stars before Planck spark (prog < 0.12)
      if (prog < 0.12) {
        spark.material.opacity = prog / 0.12;
        spark.scale.setScalar(0.3 + prog * 4);
        lattice.material.opacity = 0;
        plasmaMat.opacity = 0;
        cmbMat.opacity = 0;
        atomMat.opacity = 0;
        return;
      }
      const k = (prog - 0.12) / 0.88;
      spark.material.opacity = Math.max(0, 1 - k * 2.5);
      spark.scale.setScalar(1 + k * 6);

      lattice.scale.setScalar(0.4 + k * 7.2);
      lattice.rotation.y = t * 0.25; lattice.rotation.x = t * 0.15;
      lattice.material.opacity = Math.sin(Math.min(1, k) * Math.PI) * 0.35;

      cmbMat.opacity = Math.sin(Math.min(1, k) * Math.PI) * 0.14;
      atomMat.opacity = Math.max(0, (prog - 0.62) / 0.38) * 0.85;
      atomGrp.rotation.y = -t * 0.35;

      plasmaMat.opacity = Math.min(0.95, k * 2.5);
      const arr = pGeo.attributes.position.array;
      for (let i = 0; i < N; i++) {
        arr[i*3] = dirs[i*3] * k; arr[i*3+1] = dirs[i*3+1] * k; arr[i*3+2] = dirs[i*3+2] * k;
      }
      pGeo.attributes.position.needsUpdate = true;
      plasma.rotation.y = t * 0.12;
    }
  };
}
