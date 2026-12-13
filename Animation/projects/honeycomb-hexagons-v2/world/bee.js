// Detailed 3D Bee Architect & Worker Bees (pure-function-of-time wing & cap animation)
import { T, ball, rod } from './kit.js';

export function createBee(parent, opts = {}) {
  const { glasses = true, hasCap = true, scale = 1.0 } = opts;
  const bee = new T.Group();
  bee.scale.setScalar(scale);

  const wingMat = new T.MeshPhysicalMaterial({
    color: 0xe0f2fe, transparent: true, opacity: 0.62, roughness: 0.08, side: T.DoubleSide
  });

  ball(bee, 0xfacc15, [0, 0.08, 0.52], 0.32);
  ball(bee, 0x18181b, [0, 0.06, 0.06], 0.38, [0.95, 0.92, 1.05]);
  ball(bee, 0xfacc15, [0, 0.0, -0.52], 0.44, [0.95, 0.92, 1.3]);

  [-0.30, -0.52, -0.74].forEach(z => {
    const s = new T.Mesh(new T.TorusGeometry(0.39, 0.06, 10, 24), new T.MeshStandardMaterial({ color: 0x18181b, roughness: 0.55 }));
    s.position.set(0, 0, z);
    bee.add(s);
  });

  // Eyes
  [-0.13, 0.13].forEach(x => {
    ball(bee, 0xffffff, [x, 0.13, 0.78], 0.095, [1, 1, 1], 0.2);
    ball(bee, 0x0f172a, [x, 0.13, 0.85], 0.05, [1, 1, 1], 0.2);
  });

  // Architect glasses
  if (glasses) {
    const dark = new T.MeshStandardMaterial({ color: 0x111827, roughness: 0.4 });
    [-0.13, 0.13].forEach(x => {
      const rim = new T.Mesh(new T.TorusGeometry(0.11, 0.016, 8, 20), dark);
      rim.position.set(x, 0.13, 0.84);
      bee.add(rim);
    });
  }

  // 4 flapping wings
  const wings = [];
  const wGeo = new T.SphereGeometry(0.38, 14, 10);
  wGeo.scale(1.35, 0.08, 0.56);
  [[-1, 0.14], [1, 0.14], [-1, -0.12], [1, -0.12]].forEach(([s, z], i) => {
    const piv = new T.Group();
    piv.position.set(s * 0.2, 0.34, z);
    const w = new T.Mesh(wGeo, wingMat);
    w.position.set(s * 0.36, 0, 0);
    w.scale.setScalar(i >= 2 ? 0.76 : 1.0);
    piv.add(w);
    bee.add(piv);
    wings.push({ piv, side: s, phase: i >= 2 ? 0.5 : 0 });
  });

  // Graduation cap
  const cap = new T.Group();
  if (hasCap) {
    rod(cap, 0x111827, [0, 0, 0], 0.2, 0.22, 0.12);
    const board = new T.Mesh(new T.BoxGeometry(0.54, 0.04, 0.54), new T.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 }));
    board.position.y = 0.08;
    board.rotation.y = Math.PI / 4;
    cap.add(board);
    rod(cap, 0xfbbf24, [0.24, -0.04, 0.08], 0.015, 0.025, 0.24, [0, 0, 0.35]);
    cap.position.set(0, 0.44, 0.52);
    cap.visible = false;
    bee.add(cap);
  }

  parent.add(bee);
  return {
    group: bee,
    cap,
    update(t) {
      wings.forEach(w => { w.piv.rotation.z = w.side * (0.28 + Math.sin(t * 40 + w.phase) * 0.42); });
    }
  };
}
