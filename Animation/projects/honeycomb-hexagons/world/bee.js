// Dedicated World Element: Detailed 3D Bee Architect & Worker Bees
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

export function createDetailedBee(opts = {}) {
  const { glasses = true, hasCap = true } = opts;
  const bee = new THREE.Group();
  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.42, metalness: 0.08 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.55, metalness: 0.1 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 });
  const wingMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe, transparent: true, opacity: 0.62, roughness: 0.08, metalness: 0.1, side: THREE.DoubleSide
  });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.8 });

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 20), yellowMat);
  head.position.set(0, 0.1, 0.95);
  bee.add(head);

  const thorax = new THREE.Mesh(new THREE.SphereGeometry(0.74, 24, 20), darkMat);
  thorax.scale.set(0.95, 0.92, 1.08);
  thorax.position.set(0, 0.08, 0.1);
  bee.add(thorax);

  const abd = new THREE.Mesh(new THREE.SphereGeometry(0.85, 28, 22), yellowMat);
  abd.scale.set(0.95, 0.92, 1.32);
  abd.position.set(0, -0.02, -0.95);
  bee.add(abd);

  [-0.55, -0.95, -1.35].forEach(z => {
    const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.11, 12, 28), darkMat);
    stripe.position.set(0, -0.02, z);
    stripe.scale.set(0.96, 0.93, 1.0);
    bee.add(stripe);
  });

  const stinger = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.48, 12), darkMat);
  stinger.rotation.x = -Math.PI / 2;
  stinger.position.set(0, -0.04, -2.18);
  bee.add(stinger);

  [-0.24, 0.24].forEach(x => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 14), whiteMat);
    eye.position.set(x, 0.2, 1.44);
    bee.add(eye);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), darkMat);
    pupil.position.set(x, 0.2, 1.58);
    bee.add(pupil);
  });

  [-1, 1].forEach(s => {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(s * 0.18, 0.62, 1.15),
      new THREE.Vector3(s * 0.42, 1.08, 1.45),
      new THREE.Vector3(s * 0.62, 1.02, 1.68)
    );
    bee.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.035, 8, false), darkMat));
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), darkMat);
    tip.position.set(s * 0.62, 1.02, 1.68);
    bee.add(tip);
  });

  [-0.4, 0, 0.4].forEach((z, idx) => {
    [-1, 1].forEach(s => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.62, 8), darkMat);
      leg.position.set(s * 0.48, -0.62, z - 0.15);
      leg.rotation.z = s * 0.45;
      leg.rotation.x = (idx - 1) * 0.2;
      bee.add(leg);
    });
  });

  const wings = [];
  const wingGeo = new THREE.SphereGeometry(0.68, 18, 12);
  wingGeo.scale(1.35, 0.08, 0.58);
  [[-1, 0.25], [1, 0.25], [-1, -0.22], [1, -0.22]].forEach(([s, z], i) => {
    const pivot = new THREE.Group();
    pivot.position.set(s * 0.36, 0.62, z);
    const w = new THREE.Mesh(wingGeo, wingMat);
    w.position.set(s * 0.65, 0, 0);
    w.scale.setScalar(i >= 2 ? 0.78 : 1.0);
    pivot.add(w);
    bee.add(pivot);
    wings.push({ pivot, side: s, phase: i >= 2 ? 0.5 : 0 });
  });

  if (glasses) {
    const gGroup = new THREE.Group();
    gGroup.position.set(0, 0.2, 1.56);
    [-0.24, 0.24].forEach(x => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.028, 10, 24), darkMat);
      rim.position.x = x;
      gGroup.add(rim);
    });
    const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.12, 8), darkMat);
    bridge.rotation.z = Math.PI / 2;
    gGroup.add(bridge);
    bee.add(gGroup);
  }

  const cap = new THREE.Group();
  if (hasCap) {
    cap.add(new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.40, 0.22, 16), darkMat));
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.07, 0.98), darkMat);
    board.position.y = 0.14;
    board.rotation.y = Math.PI / 4;
    cap.add(board);
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), goldMat);
    btn.position.y = 0.2;
    cap.add(btn);
    const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.045, 0.45, 8), goldMat);
    tassel.position.set(0.45, -0.05, 0.15);
    tassel.rotation.z = 0.35;
    cap.add(tassel);
    cap.position.set(0, 2.4, 0.95);
    cap.visible = false;
    bee.add(cap);
  }

  bee.userData = { wings, cap };
  return bee;
}

export function animateBeeWings(bee, time) {
  bee.userData.wings.forEach(w => {
    w.pivot.rotation.z = w.side * (0.28 + Math.sin(time * 42 + w.phase) * 0.42);
  });
}
