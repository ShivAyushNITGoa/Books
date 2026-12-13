// Dario-Style Dimensional Cartoon Beekeeper (Project Pigeon / Dario reference proportions:
// large rounded pale head, egg/bean torso, clustered hair, thin dark tube limbs, rounded shoes)
import { T, ball, rod } from './kit.js';

export function createBeekeeper(parent, x, z, yaw = 0) {
  const g = new T.Group();
  g.position.set(x, 0, z);
  g.rotation.y = yaw;

  // Rounded shoes + thin dark tube legs
  [-0.14, 0.14].forEach(lx => {
    ball(g, 0x262626, [lx, 0.08, 0.04], 0.10, [1.0, 0.7, 1.4]);
    rod(g, 0x1f2937, [lx, 0.42, 0], 0.045, 0.045, 0.68);
  });

  // Compact egg/bean torso in cream beekeeper jacket
  ball(g, 0xfef3c7, [0, 0.96, 0], 0.28, [0.95, 1.25, 0.85]);

  // Thin dark tube arms + ball hands
  [-0.32, 0.32].forEach((ax, idx) => {
    const arm = rod(g, 0x1f2937, [ax, 0.98, 0.06], 0.038, 0.038, 0.46, [0.35, 0, idx === 0 ? 0.3 : -0.3]);
    ball(g, 0xfde68a, [ax * 1.15, 0.82, 0.22], 0.065);
    void arm;
  });

  // Large rounded pale head (2/5 of height) + clustered hair + simple eyes/glasses
  const head = new T.Group();
  head.position.set(0, 1.54, 0);
  ball(head, 0xfde8d0, [0, 0, 0], 0.32, [1.0, 1.05, 0.95]);
  // Clustered hair balls
  [[0, 0.28, -0.05, 0.18], [-0.2, 0.22, -0.06, 0.15], [0.2, 0.22, -0.06, 0.15], [0, 0.22, -0.22, 0.18]].forEach(([hx, hy, hz, hr]) => {
    ball(head, 0x3b2a1e, [hx, hy, hz], hr);
  });
  // Attached eyes
  [-0.10, 0.10].forEach(ex => ball(head, 0x111827, [ex, 0.03, 0.29], 0.035));
  g.add(head);

  parent.add(g);
  return { group: g, head };
}
