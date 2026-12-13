// Zone 2 (z = -34): Geometry Lab — Hollow Cylinders + Red Gap Markers + Squares + Triangles + Snapping Hexagons + Crossed-Out Calculator
import * as THREE from 'three';

export function buildZone2Geometry(scene, { makeRealisticHoneycombCell, waxMat, liquidHoneyMat }) {
  const z2 = new THREE.Group();
  z2.position.set(0, 0, -34);

  const circleMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.28, metalness: 0.18 });
  const squareMat = new THREE.MeshStandardMaterial({ color: 0xfb923c, roughness: 0.3, metalness: 0.15 });
  const triMat = new THREE.MeshStandardMaterial({ color: 0xa78bfa, roughness: 0.3, metalness: 0.15 });
  const gapMat = new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.85 });

  const cr = 0.82;
  for (let row = 0; row < 2; row++) {
    for (let col = -1; col <= 1; col++) {
      const cyl = makeRealisticHoneycombCell(cr, 0.7, circleMat, circleMat, 0.0, 0.0);
      cyl.position.set(col * cr * 2 + (row ? cr * 0.6 : 0), 2.5 - row * cr * 1.8, 0);
      z2.add(cyl);
      if (col < 1 && row === 0) {
        const gap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), gapMat);
        gap.position.set(col * cr * 2 + cr, 2.5 - cr * 0.75, 0.25);
        z2.add(gap);
      }
    }
  }

  const sq = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 0.65), squareMat);
  sq.position.set(-3.8, 1.2, 0.5);
  z2.add(sq);

  const tri = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.65, 3), triMat);
  tri.rotation.x = Math.PI / 2;
  tri.position.set(3.8, 1.2, 0.5);
  z2.add(tri);

  const z2Hexes = [];
  const hr2 = 0.95, dx2 = hr2 * Math.sqrt(3), dy2 = hr2 * 1.5;
  [[-dx2, -1.3], [0, -1.3], [dx2, -1.3], [-dx2 / 2, -1.3 - dy2], [dx2 / 2, -1.3 - dy2], [0, -1.3 - dy2 * 2]].forEach(([tx, ty], i) => {
    const h = makeRealisticHoneycombCell(hr2, 0.85, waxMat, liquidHoneyMat, 1, 0.68);
    h.userData = { tx, ty, i };
    h.position.set(tx, ty, 0);
    z2.add(h);
    z2Hexes.push(h);
  });

  const calc = new THREE.Group();
  calc.position.set(2.8, -3.5, 1.2);
  calc.rotation.z = -0.18;
  calc.add(new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.45, 0.22), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 })));
  const calcScreen = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.35, 0.25), new THREE.MeshBasicMaterial({ color: 0x86efac }));
  calcScreen.position.y = 0.4;
  calc.add(calcScreen);
  const xMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const x1 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.16, 0.32), xMat); x1.rotation.z = Math.PI / 4; calc.add(x1);
  const x2 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.16, 0.32), xMat); x2.rotation.z = -Math.PI / 4; calc.add(x2);
  z2.add(calc);

  scene.add(z2);
  return { z2, sq, tri, z2Hexes, calc };
}
