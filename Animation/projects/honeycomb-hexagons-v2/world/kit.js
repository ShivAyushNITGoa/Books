// Geometry & Material Kit (Project Pigeon pattern: cached materials, never mutate shared mat)
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
export { THREE as T };

const MAT_CACHE = new Map();
export function mat(color, roughness = 0.72, metalness = 0.06) {
  const key = `${color}:${roughness}:${metalness}`;
  if (!MAT_CACHE.has(key)) {
    MAT_CACHE.set(key, new THREE.MeshStandardMaterial({ color, roughness, metalness }));
  }
  return MAT_CACHE.get(key);
}

export function box(parent, color, pos, size, rot = [0, 0, 0], rough = 0.72) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(...size), typeof color === 'number' ? mat(color, rough) : color);
  m.position.set(...pos);
  m.rotation.set(...rot);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}

export function ball(parent, color, pos, radius, scale = [1, 1, 1], rough = 0.65) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 18, 14), typeof color === 'number' ? mat(color, rough) : color);
  m.position.set(...pos);
  m.scale.set(...scale);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}

export function rod(parent, color, pos, rTop, rBot, h, rot = [0, 0, 0], rough = 0.7) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, 14), typeof color === 'number' ? mat(color, rough) : color);
  m.position.set(...pos);
  m.rotation.set(...rot);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}

function contourPts(radius, morph, steps = 42) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2 - Math.PI / 6;
    const sec = ((a + Math.PI / 6) % (Math.PI / 3) + Math.PI / 3) % (Math.PI / 3) - Math.PI / 6;
    const hexR = (radius * Math.cos(Math.PI / 6)) / Math.cos(sec);
    const r = radius * (1 - morph) + hexR * morph;
    pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r));
  }
  return pts;
}

// Realistic hollow thin-walled beeswax cell + recessed glossy liquid amber honey pool
export function makeHollowCell(radius, depth, waxMat, honeyMat, morph = 1, fill = 0.68) {
  const g = new THREE.Group();
  const wallT = radius * 0.14;
  const outer = new THREE.Shape(contourPts(radius, morph));
  outer.holes.push(new THREE.Path(contourPts(radius - wallT, morph).reverse()));
  const wallGeo = new THREE.ExtrudeGeometry(outer, {
    depth, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 1,
  });
  wallGeo.center();
  const wall = new THREE.Mesh(wallGeo, waxMat);
  wall.castShadow = wall.receiveShadow = true;
  g.add(wall);

  if (fill > 0) {
    const pool = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(contourPts(radius - wallT * 0.96, morph))), honeyMat);
    pool.position.z = -depth * 0.5 + depth * fill + 0.025;
    g.add(pool);
  }
  return g;
}

// REALISTIC CONTINUOUS SHARED-WALL HONEYCOMB SHEET:
// One continuous beeswax midrib backing + tightly shared 120° hexagonal walls (zero gaps!)
// + mixed deep glossy amber honey cells AND pale domed wax-capped honey cells.
export function makeContinuousHoneycombSheet(rows, cols, r, depth, waxMat, honeyMat) {
  const g = new THREE.Group();
  const capMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.62, metalness: 0.02 });
  const dx = r * Math.sqrt(3);
  const dy = r * 1.5;

  // Continuous beeswax midrib foundation backing sheet (offset behind cell backs for zero z-fighting)
  const sheetW = (cols + 0.6) * dx;
  const sheetH = (rows + 0.4) * dy;
  const midrib = new THREE.Mesh(new THREE.BoxGeometry(sheetW, sheetH, depth * 0.16), waxMat);
  midrib.position.z = -depth * 0.62;
  midrib.castShadow = midrib.receiveShadow = true;
  g.add(midrib);

  // Tightly interlocking shared-wall hexagonal cavities (overlapping wall thickness so walls fuse seamlessly)
  const wallR = r * 1.04;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const cx = (col - (cols - 1) / 2) * dx + (row % 2 ? dx / 2 : 0) - (rows > 1 ? dx * 0.25 : 0);
      const cy = (row - (rows - 1) / 2) * dy;
      const hash = ((row * 31 + col * 17) % 10);
      const isCapped = hash < 3; // ~30% sealed with pale domed beeswax caps (real honeycomb look!)
      const fill = isCapped ? 0.0 : (hash < 6 ? 0.78 : 0.42);
      const cell = makeHollowCell(wallR, depth, waxMat, honeyMat, 1, fill);
      cell.position.set(cx, cy, 0);
      if (isCapped) {
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.86, r * 0.88, depth * 0.14, 6), capMat);
        cap.rotation.x = Math.PI / 2;
        cap.rotation.y = Math.PI / 6;
        cap.position.z = depth * 0.38;
        cell.add(cap);
      }
      g.add(cell);
    }
  }
  return g;
}
