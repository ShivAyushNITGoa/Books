import {
  T,
  mat,
  group,
  box,
  cylinder,
  ball,
  beam,
  beams,
  instances,
  grainTexture,
  softTexture,
  rng,
  sign,
} from "./art.js";
import { makeActor } from "./characters.js";
import { sandstone, detailWorld } from "./scenery.js";
export const Y = 10;
export function createWorld(scene) {
  const all = group(scene),
    random = rng(872),
    steel = mat(0xa7acb2, 0.78, 0.3),
    rust = mat(0x8c482e, 0.55),
    dark = mat(0x20232b, 0.35),
    brass = mat(0xc3a354, 0.72, 0.3),
    red = mat(0x972821, 0.25),
    timber = new T.MeshStandardMaterial({
      map: grainTexture(),
      roughness: 0.94,
    }),
    rockMap = sandstone();
  const rock = new T.MeshStandardMaterial({ map: rockMap, roughness: 1 });
  const terrain = group(all);
  const geometry = new T.CylinderGeometry(1, 1, 1, 12, 12);
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const v = new T.Vector3().fromBufferAttribute(pos, i),
      r = 1 + 0.05 * Math.sin(v.y * 31 + v.x * 17) + 0.025 * Math.sin(v.y * 71);
    pos.setXYZ(i, v.x * r, v.y, v.z * r);
  }
  geometry.computeVertexNormals();
  function mesa(x, y, z, sx, sy, sz) {
    const o = new T.Mesh(geometry, rock);
    o.position.set(x, y, z);
    o.scale.set(sx, sy, sz);
    terrain.add(o);
    return o;
  }
  // One geographical layout: west cliff railway, parallel competing route, canyon spans,
  // and station on the far plateau. Scene cameras move through these coordinates.
  mesa(-44, -9, -28, 35, 75, 123);
  mesa(85, -17, -25, 30, 88, 125);
  mesa(2, -44, -150, 115, 38, 34);
  mesa(0, -48, 100, 120, 26, 25);
  for (let i = 0; i < 32; i++) {
    const side = i % 2 ? -1 : 1;
    mesa(
      side * (65 + random() * 75),
      -15 - random() * 35,
      -170 + random() * 280,
      10 + random() * 18,
      30 + random() * 40,
      12 + random() * 21,
    );
  }
  const ledge = box(terrain, 9, 0.65, 105, rock, -4, Y - 1, -22);
  ledge.name = "west cliff right of way";
  const ballastMat = mat(0xffffff);
  const ballast = [];
  for (let i = 0; i < 14000; i++) {
    const z = i < 11000 ? -14 + random() * 22 : -74 + random() * 108,
      x = -7.8 + random() * 7.5;
    ballast.push({
      p: [x, Y - 0.29 + random() * 0.05, z],
      s: [
        0.025 + random() * 0.065,
        0.025 + random() * 0.04,
        0.035 + random() * 0.07,
      ],
      r: [random() * 3, random() * 3, random() * 3],
    });
  }
  const pebbleColors = [
    0xbfb4a2, 0x6d737c, 0xa66f55, 0x8f7968, 0xd8cab6, 0x9f9a9a,
  ];
  const cells = new Map();
  for (const a of ballast) {
    const key = `${Math.floor(a.p[0] / 2)}:${Math.floor(a.p[2] / 3)}`;
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key).push(a);
  }
  for (const cell of cells.values()) {
    const fine = cell[0].p[2] > -2 && cell[0].p[2] < 6;
    const stones = instances(
      all,
      new T.IcosahedronGeometry(1, fine ? 1 : 0),
      ballastMat,
      cell,
    );
    for (let i = 0; i < cell.length; i++)
      stones.setColorAt(i, new T.Color(pebbleColors[i % pebbleColors.length]));
  }
  function rails(
    parent,
    z0,
    z1,
    x = 0,
    { joint = false, deck = true, heat = false, curve = 0 } = {},
  ) {
    const root = group(parent, x, 0, 0),
      ties = [],
      plates = [],
      n = Math.ceil((z1 - z0) / 0.65);
    for (let i = 0; i <= n; i++) {
      let z = z0 + i * 0.65;
      if (z > z1) break;
      let bend = curve * Math.sin((z - z0) * 0.5);
      ties.push({ p: [bend, Y - 0.22, z], s: [3.2, 0.22, 0.23] });
      for (const sx of [-0.78, 0.78])
        plates.push({ p: [sx + bend, Y - 0.06, z], s: [0.36, 0.055, 0.3] });
    }
    instances(root, new T.BoxGeometry(1, 1, 1), timber, ties);
    instances(root, new T.BoxGeometry(1, 1, 1), dark, plates);
    const railGroup = group(root);
    for (const sx of [-0.78, 0.78]) {
      const segments = joint
        ? [
            [z0, -0.055],
            [0.055, z1],
          ]
        : [[z0, z1]];
      for (const [a, b] of segments) {
        if (b <= a) continue;
        const length = b - a,
          z = (a + b) / 2;
        box(railGroup, 0.18, 0.08, length, steel, sx, Y + 0.19, z);
        box(railGroup, 0.055, 0.22, length, rust, sx, Y + 0.04, z);
        box(railGroup, 0.3, 0.055, length, steel, sx, Y - 0.08, z);
      }
    }
    return { root, railGroup };
  }
  const mainTrack = rails(all, -74, 30, -4, { joint: true });
  // Small measured joint is real geometry: the movable endpoints can close continuously.
  const joint = group(all, -4, 0, 0);
  for (const x of [-0.78, 0.78]) {
    box(joint, 0.19, 0.08, 0.11, steel, x, Y + 0.19, 0);
    box(joint, 0.055, 0.22, 0.11, rust, x, Y + 0.04, 0);
    box(joint, 0.3, 0.055, 0.11, steel, x, Y - 0.08, 0);
  }
  joint.visible = false;
  function cactus(x, z, s = 1) {
    const g = group(all, x, Y - 0.6, z);
    cylinder(g, 0.15 * s, 1.9 * s, mat(0x39716d), 0, 0.9 * s, 0, 8);
    ball(g, 0.15 * s, mat(0x39716d), 0, 1.86 * s, 0);
    for (const [side, h] of [
      [-1, 0.7],
      [1, 1.1],
    ]) {
      beam(
        g,
        [0, h * s, 0],
        [side * 0.45 * s, h * s, 0],
        0.17 * s,
        mat(0x39716d),
      );
      cylinder(
        g,
        0.09 * s,
        0.65 * s,
        mat(0x39716d),
        side * 0.45 * s,
        (h + 0.3) * s,
        0,
        7,
      );
    }
  }
  for (let i = 0; i < 17; i++)
    cactus(-7.4 - random() * 1.4, -62 + i * 5.4, 0.5 + random() * 0.7);
  const wireLines = [];
  for (let z = -68; z < 45; z += 12) {
    const x = -7.5;
    beam(all, [x, Y - 0.5, z], [x, Y + 4.5, z], 0.12, timber);
    box(all, 1.65, 0.09, 0.11, timber, x, Y + 4.15, z);
    for (const dx of [-0.65, 0, 0.65]) {
      cylinder(all, 0.045, 0.09, mat(0xafbcb6), x + dx, Y + 4.26, z, 7);
      for (let j = 0; j < 8; j++)
        wireLines.push([
          [x + dx, Y + 4.32 - Math.sin((j / 8) * Math.PI) * 0.22, z + j * 1.5],
          [
            x + dx,
            Y + 4.32 - Math.sin(((j + 1) / 8) * Math.PI) * 0.22,
            z + (j + 1) * 1.5,
          ],
          0.009,
        ]);
    }
  }
  beams(all, wireLines, dark);
  function bridge(parent, x, z0, z1, finished = true) {
    const g = group(parent, x, 0, 0),
      lines = [],
      len = z1 - z0;
    const end = finished ? z1 : z0 + len * 0.43;
    box(g, 3.5, 0.22, end - z0, timber, 0, Y - 0.4, (end + z0) / 2);
    g.userData.railGroup = rails(g, z0, end, 0).railGroup;
    for (const side of [-1, 1]) {
      const xx = side * 1.8;
      for (let z = z0; z < end; z += 4) {
        const zz = Math.min(z + 4, end),
          mid = (z - z0) / len;
        const y = Y - 3 - Math.sin(mid * Math.PI) * 12;
        const yn = Y - 3 - Math.sin(((zz - z0) / len) * Math.PI) * 12;
        lines.push(
          [[xx, Y - 0.5, z], [xx, Y - 0.5, zz], 0.16],
          [[xx, y, z], [xx, yn, zz], 0.25],
          [[xx, Y - 0.5, z], [xx, y, z], 0.13],
          [[xx, y, z], [xx, Y - 0.5, zz], 0.13],
        );
      }
    }
    for (let z = z0; z < end; z += 4)
      lines.push([[-1.8, Y - 0.8, z], [1.8, Y - 0.8, z], 0.15]);
    beams(g, lines, mat(0x424b53, 0.65));
    return g;
  }
  const construction = group(all),
    completed = group(all);
  bridge(construction, 10, -53, 28, false);
  bridge(construction, 22, -53, 28, false);
  bridge(completed, 10, -53, 28, true);
  const rivalBridge = bridge(completed, 22, -53, 28, true);
  completed.visible = false;
  function crane(x, z) {
    const g = group(construction, x, Y, z);
    const lines = [];
    for (let h = 0; h < 13; h += 1.3) {
      for (const a of [-0.7, 0.7]) {
        lines.push(
          [[a, h, -0.7], [a, h + 1.3, -0.7], 0.1],
          [[a, h, 0.7], [a, h + 1.3, 0.7], 0.1],
          [[-0.7, h, a], [0.7, h + 1.3, a], 0.06],
          [[a, h, -0.7], [a, h + 1.3, 0.7], 0.06],
        );
      }
    }
    for (let i = -3; i < 9; i++)
      lines.push(
        [[0, 13, i], [0, 13, i + 1], 0.16],
        [[-0.5, 13, i], [0.5, 13, i + 1], 0.06],
        [[0, 14, i], [0, 13, i + 1], 0.08],
        [[0, 14, i], [0, 14, i + 1], 0.1],
      );
    beams(g, lines, mat(0xdcc092, 0.15));
    box(g, 2, 1.3, 2, mat(0x874c39), 0, 12, 0);
    beam(g, [0, 14, -2], [0, 17, 0], 0.09, dark);
    beam(g, [0, 17, 0], [0, 14, 8], 0.05, dark);
    beam(g, [-0.3, 13, 7], [-0.3, 3, 7], 0.025, dark);
    beam(g, [0.3, 13, 7], [0.3, 3, 7], 0.025, dark);
    box(g, 3.8, 0.3, 0.5, timber, 0, 3, 7);
    return g;
  }
  crane(10, -25);
  crane(22, -21);
  const netLines = [];
  for (let i = -5; i <= 5; i++)
    netLines.push(
      [[10 + i * 0.7, Y - 3, -18], [10 + i * 0.7, Y - 3, -10], 0.018],
      [
        [6.5, Y - 3, -18 + (i + 5) * 0.8],
        [13.5, Y - 3, -18 + (i + 5) * 0.8],
        0.018,
      ],
    );
  beams(construction, netLines, mat(0xa6afa4));
  box(construction, 9, 0.23, 0.37, timber, 10, Y + 0.05, -14);
  function locomotive(parent, x = 0, z = 0) {
    const g = group(parent, x, Y, z),
      wheels = [];
    // Front faces positive Z; smoke box, boiler, firebox, cab, tender and rods are separate geometry.
    box(g, 2.2, 0.27, 6.1, mat(0x26282d, 0.55), 0, 0.63, -1.6);
    const boiler = cylinder(
      g,
      0.83,
      3.9,
      mat(0x20262c, 0.7, 0.35),
      0,
      1.65,
      -1.1,
      32,
    );
    boiler.rotation.x = Math.PI / 2;
    for (let zz = -2.7; zz < 0.9; zz += 0.6) {
      const ring = cylinder(g, 0.842, 0.045, steel, 0, 1.65, zz, 32);
      ring.rotation.x = Math.PI / 2;
    }
    const front = cylinder(
      g,
      0.85,
      0.14,
      mat(0x171e24, 0.6),
      0,
      1.65,
      0.92,
      32,
    );
    front.rotation.x = Math.PI / 2;
    const door = cylinder(g, 0.61, 0.045, dark, 0, 1.65, 1.01, 32);
    door.rotation.x = Math.PI / 2;
    sign(g, ["7"], 0.32, 0.32, 0, 1.58, 1.05, {
      bg: "#20202b",
      ink: "#eccb65",
      border: false,
    });
    box(g, 2.15, 0.18, 0.25, red, 0, 0.76, 1.2);
    const pilot = [];
    for (let i = -8; i <= 8; i++)
      pilot.push([[i * 0.115, 0.7, 1.18], [i * 0.14, 0.17, 1.85], 0.035]);
    beams(g, pilot, red);
    beam(g, [-1.12, 0.15, 1.84], [1.12, 0.15, 1.84], 0.07, red);
    cylinder(g, 0.28, 0.9, dark, 0, 2.8, 0.27, 16, 0.21);
    cylinder(g, 0.34, 0.11, brass, 0, 3.26, 0.27, 16);
    cylinder(g, 0.24, 0.45, brass, 0, 2.6, -1.1, 16);
    ball(g, 0.23, brass, 0, 2.83, -1.1);
    box(g, 1.96, 1.9, 1.8, dark, 0, 1.8, -3.3);
    box(g, 2.45, 0.14, 2.15, mat(0x23232a), 0, 2.85, -3.3);
    for (const s of [-1, 1]) {
      box(
        g,
        0.035,
        0.68,
        0.64,
        mat(0xe2b452, 0.25, 0.3),
        s * 0.995,
        2.18,
        -3.1,
      );
      box(g, 0.05, 0.76, 0.7, brass, s * 1.02, 2.2, -3.1);
      box(g, 0.07, 0.63, 0.57, mat(0x263b43, 0.4, 0.15), s * 1.055, 2.2, -3.1);
      beam(g, [s * 1.1, 1.8, -2.2], [s * 1.1, 1.8, 0.6], 0.04, brass);
    }
    box(g, 0.56, 0.63, 0.34, brass, 0, 2.43, 1.04);
    const lens = cylinder(
      g,
      0.22,
      0.1,
      new T.MeshBasicMaterial({ color: 0xfff3bd }),
      0,
      2.45,
      1.27,
      24,
    );
    lens.rotation.x = Math.PI / 2;
    const glow = new T.Sprite(
      new T.SpriteMaterial({
        map: softTexture(),
        color: 0xffdd69,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    glow.position.set(0, 2.45, 1.4);
    glow.scale.set(1, 1, 1);
    g.add(glow);
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const w = cylinder(
          g,
          i === 3 ? 0.3 : 0.49,
          0.16,
          dark,
          s * 1.03,
          0.5,
          -2.7 + i * 0.91,
          20,
        );
        w.rotation.z = Math.PI / 2;
        wheels.push(w);
        const hub = cylinder(
          g,
          0.13,
          0.18,
          brass,
          s * 1.045,
          0.5,
          -2.7 + i * 0.91,
          12,
        );
        hub.rotation.z = Math.PI / 2;
        const spoke = [];
        for (let a = 0; a < 8; a++) {
          const theta = (a * Math.PI) / 4;
          spoke.push([
            [s * 1.12, 0.5, -2.7 + i * 0.91],
            [
              s * 1.12,
              0.5 + Math.sin(theta) * 0.4,
              -2.7 + i * 0.91 + Math.cos(theta) * 0.4,
            ],
            0.04,
          ]);
        }
        beams(g, spoke, steel);
      }
    for (const s of [-1, 1])
      beam(g, [s * 1.18, 0.5, -2.7], [s * 1.18, 0.5, -0.0], 0.08, steel);
    box(g, 2.05, 1.3, 2.8, dark, 0, 1.1, -6);
    box(g, 1.8, 0.15, 2.6, mat(0x11141b), 0, 1.81, -6);
    const coal = [];
    for (let i = 0; i < 45; i++)
      coal.push({
        p: [
          (random() - 0.5) * 1.7,
          1.87 + random() * 0.25,
          -7.1 + random() * 2.2,
        ],
        s: [0.13, 0.12, 0.15],
      });
    instances(g, new T.DodecahedronGeometry(1, 0), mat(0x131820), coal);
    for (const z of [-6.8, -5.4])
      for (const s of [-1, 1]) {
        const w = cylinder(g, 0.35, 0.14, dark, s, 0.4, z);
        w.rotation.z = Math.PI / 2;
      }
    const coaches = [];
    for (let i = 0; i < 3; i++) {
      const c = group(g, 0, 0, -11 - i * 6.6);
      box(c, 2.3, 0.3, 5.9, dark, 0, 0.6, 0);
      box(c, 2.16, 1.9, 5.75, mat(0x343d31), 0, 1.7, 0);
      box(c, 2.45, 0.2, 6, mat(0x2a2d2c), 0, 2.78, 0);
      for (const s of [-1, 1])
        for (let z = -2.2; z < 2.7; z += 0.95) {
          box(c, 0.04, 0.81, 0.64, brass, s * 1.09, 1.97, z);
          box(c, 0.06, 0.69, 0.53, mat(0x496373, 0.4, 0.2), s * 1.12, 1.99, z);
        }
      for (const z of [-1.9, 1.9])
        for (const s of [-1, 1]) {
          const w = cylinder(c, 0.35, 0.15, dark, s * 1.01, 0.38, z);
          w.rotation.z = Math.PI / 2;
        }
      coaches.push(c);
    }
    const smoke = [];
    const tex = softTexture();
    for (let i = 0; i < 15; i++) {
      const sprite = new T.Sprite(
        new T.SpriteMaterial({
          map: tex,
          color: 0x25212d,
          transparent: true,
          opacity: 0.78,
          depthWrite: false,
        }),
      );
      g.add(sprite);
      smoke.push(sprite);
    }
    return {
      root: g,
      wheels,
      coaches,
      update(t) {
        for (let i = 0; i < smoke.length; i++) {
          const a = (t * 0.29 + i / 15) % 1;
          smoke[i].position.set(
            Math.sin(a * 10 + t * 0.3) * a * 0.7,
            3.45 + a * 10,
            0.27 - a * 1.7,
          );
          smoke[i].scale.setScalar(0.7 + a * 5);
          smoke[i].material.opacity = (1 - a) * 0.8;
        }
      },
    };
  }
  const train = locomotive(all, -4, -15),
    rivalTrain = locomotive(completed, 22, -39);
  const station = group(all, 0, Y, -83);
  box(station, 32, 0.3, 22, mat(0xb7a286), 0, -0.6, 0);
  box(station, 9, 0.07, 17, mat(0x97313b), 0, -0.39, 0);
  const arches = [];
  for (let z = -10; z <= 10; z += 4) {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI,
        b = ((i + 1) / 16) * Math.PI;
      arches.push([
        [Math.cos(a) * 15, 3 + Math.sin(a) * 9, z],
        [Math.cos(b) * 15, 3 + Math.sin(b) * 9, z],
        0.12,
      ]);
    }
    for (const x of [-15, 15]) arches.push([[x, -0.4, z], [x, 3, z], 0.16]);
  }
  beams(station, arches, mat(0x263846, 0.55));
  const roof = new T.Mesh(
    new T.CylinderGeometry(15, 15, 20, 32, 1, true, -Math.PI / 2, Math.PI),
    new T.MeshStandardMaterial({
      color: 0x587080,
      transparent: true,
      opacity: 0.45,
      side: T.DoubleSide,
      metalness: 0.3,
      roughness: 0.5,
    }),
  );
  roof.rotation.x = -Math.PI / 2;
  roof.position.y = 3;
  station.add(roof);
  sign(station, ["FIRST LINE IN", "GETS IT ALL!"], 8, 2.1, 0, 5.1, -7, {
    bg: "#e9cf8a",
    ink: "#483328",
  });
  sign(station, ["RED MESA", "UNION STATION"], 5, 1.5, 10, 3, 3, {
    bg: "#1c3a3e",
    ink: "#e9dfb7",
  });
  for (let level = 0; level < 5; level++)
    for (let i = 0; i < 5 - level; i++)
      box(
        station,
        0.88,
        0.34,
        0.55,
        brass,
        (i - (4 - level) / 2) * 0.95,
        level * 0.34,
        -5,
      );
  for (let i = 0; i < 6; i++) {
    const b = ball(station, 0.5, mat(0xa9946c), -3 + i * 1.17, -0.03, -6);
    b.scale.y = 1.35;
    sign(station, ["$"], 0.4, 0.5, -3 + i * 1.17, 0.1, -5.52, {
      bg: "#a9946c",
      ink: "#544329",
      border: false,
    });
  }
  box(station, 1.5, 0.7, 0.9, timber, 3, 0, -4);
  const lid = box(station, 1.5, 0.1, 0.9, timber, 3, 0.65, -4.35);
  lid.rotation.x = -0.9;
  box(station, 2.6, 0.13, 1.1, timber, -3, 0.7, -3);
  for (const x of [-4, -2])
    for (const z of [-3.4, -2.6])
      box(station, 0.1, 1.2, 0.1, timber, x, 0.1, z);
  // Two coach interiors remain attached to the route/station rather than independent worlds.
  function carriage(x, z, luxury) {
    const g = group(all, x, Y, z),
      wood = mat(luxury ? 0x64432c : 0x8a6043);
    box(g, 4, 0.15, 6, timber, 0, -0.15, 0);
    box(g, 4, 3, 0.13, wood, 0, 1.4, -2.7);
    box(g, 0.12, 3, 6, wood, -2, 1.4, 0);
    box(g, 0.12, 3, 6, wood, 2, 1.4, 0);
    box(g, 4, 0.13, 6, wood, 0, 3, 0);
    for (const side of [-1, 1]) {
      box(
        g,
        0.13,
        1.4,
        2.7,
        mat(luxury ? 0x9c8356 : 0x785840),
        side * 1.92,
        1.7,
        -0.3,
      );
      box(g, 0.14, 1.2, 2.4, mat(0x8cb5bb, 0.2, 0.25), side * 1.83, 1.8, -0.3);
    }
    box(g, 2.8, 0.35, 1, mat(luxury ? 0x5b294a : 0x805e3d), 0, 0.4, -1);
    box(g, 2.8, 1.3, 0.28, mat(luxury ? 0x602b4a : 0x805e3d), 0, 1, -1.5);
    for (let i = 0; i < 14; i++)
      box(g, 0.025, 1.16, 0.03, brass, -1.2 + i * 0.18, 1, -1.32);
    if (luxury) {
      for (const x of [-1.65, 1.65]) {
        box(g, 0.4, 2.5, 0.3, mat(0x7a293e), x, 1.7, -2.5);
        cylinder(g, 0.2, 0.5, brass, x, 2.5, -2, 12);
      }
      box(g, 1.3, 0.08, 1, timber, 0, 0.85, 0.4);
      beam(g, [0, -0.1, 0.4], [0, 0.85, 0.4], 0.12, brass);
    }
    return g;
  }
  const luxury = carriage(14, -78, true),
    coach = carriage(20, -78, false);
  const tools = group(all, -7, Y, -7);
  box(tools, 1.7, 0.5, 0.8, mat(0x37745b), 0, 0.1, 0);
  const lid2 = box(tools, 1.7, 0.1, 0.8, mat(0x438366), 0, 0.69, -0.3);
  lid2.rotation.x = -1.0;
  for (let i = 0; i < 5; i++)
    beam(
      tools,
      [-0.6 + i * 0.23, 0.38, -0.2],
      [-0.5 + i * 0.23, 0.4, 0.25],
      0.05,
      steel,
    );
  const calendar = sign(tools, ["MAY", "1869"], 1, 0.95, 0, 1.9, -0.3, {
    bg: "#f3e6c2",
    ink: "#25373c",
  });
  beam(tools, [0, 0, -0.3], [0, 2.5, -0.3], 0.06, timber);
  sign(tools, ["40°", "30°", "20°"], 0.26, 1.4, 0.9, 1.6, -0.3, {
    bg: "#e4d4af",
    ink: "#8e3029",
  });
  beam(tools, [-0.5, 0, 1], [-0.5, 2.8, 1], 0.055, dark);
  const flag = box(tools, 0.7, 0.5, 0.025, mat(0x3d83b6), -0.15, 2.4, 1);
  const measure = group(all, -4, Y, 0);
  const jaws = [];
  for (const x of [-0.98, -0.58]) {
    jaws.push(box(measure, 0.06, 0.08, 0.8, steel, x, 0.46, 0));
  }
  box(measure, 0.7, 0.06, 0.12, steel, -0.78, 0.5, -0.32);
  const coin = cylinder(measure, 0.12, 0.025, brass, -0.78, 0.46, 0.02, 24);
  coin.rotation.x = Math.PI / 2;
  const paper = box(measure, 0.3, 0.3, 0.008, mat(0xeee5c7), -0.78, 0.4, 0);
  measure.visible = false;
  paper.visible = false;
  const heat = group(all, -4, Y + 0.25, 0),
    heatMat = new T.MeshBasicMaterial({
      color: 0xae50cd,
      transparent: true,
      opacity: 0.35,
    });
  for (const x of [-0.78, 0.78]) box(heat, 0.22, 0.02, 21, heatMat, x, 0, -7);
  heat.visible = false;
  const lounge = group(all, 25.8, Y, -14);
  box(lounge, 1.7, 0.16, 2.4, timber, 1, 0.45, 0);
  box(lounge, 1.7, 0.2, 1, mat(0xddcead), 1, 0.7, -0.6);
  const umbrella = group(lounge, -1, 0, -1.1);
  beam(umbrella, [0, 0, 0], [0, 4.7, 0], 0.055, timber);
  const uc = [];
  for (let i = 0; i < 12; i++) {
    const geom = new T.ConeGeometry(
      2,
      0.65,
      1,
      1,
      true,
      (i * Math.PI) / 6,
      Math.PI / 6,
    );
    const mesh = new T.Mesh(geom, mat(i % 2 ? 0xf4e4bf : 0x8b343c));
    mesh.position.y = 4.5;
    umbrella.add(mesh);
  }
  box(lounge, 0.8, 0.1, 0.8, timber, -1, 0.95, 1);
  for (const x of [-1.2, -0.8])
    cylinder(lounge, 0.09, 0.22, mat(0xd8c2a0), x, 1.11, 1);
  const actors = {};
  function actor(id, kind, p, opts = {}) {
    actors[id] = makeActor(all, kind, p, opts);
    return actors[id];
  }
  actor("engineer", "engineer", [-5.3, Y, 0], { height: 2.7 });
  actor("boss", "boss", [-3, Y, 1.3], { height: 2.7 });
  actor("owner", "owner", [22, Y, -23], { height: 2.8 });
  actor("magnate", "magnate", [0, Y, -86], { height: 2.8 });
  for (let i = 0; i < 3; i++)
    actor("crew" + i, "worker", [9 + i * 1.2, Y - 0.7, -14], {
      height: 2.6,
      beard: i === 0,
      shirt: ["#233b55", "#55394d", "#373947"][i],
    });
  actor("beamWorker", "worker", [10, Y - 0.1, -10], { height: 2.4 });
  actor("layer", "worker", [21.4, Y, -22], { height: 2.7 });
  actor("rich", "rich", [14, Y + 0.1, -79], { height: 2.5 });
  actor("poor", "poor", [20, Y + 0.1, -79], { height: 2.5 });
  const crowd = [];
  for (let i = 0; i < 10; i++) {
    const a = actor(
      "passenger" + i,
      i % 2 ? "poor" : "rich",
      [-6 + i * 1.4, Y, -80 + (i % 3) * 1.1],
      {
        height: 2.3,
        shirt: ["#556775", "#66462b", "#405f54", "#523c5d"][i % 4],
      },
    );
    crowd.push(a);
  }
  const newspaper = sign(
    all,
    [
      "THE RED MESA HERALD",
      "CLICKETY CLACK!",
      "Travelers choose the silent line",
      "RAILWAY NEWS     •     MAY 1869",
    ],
    1.1,
    1.4,
    0,
    Y + 1.3,
    -79.4,
    { bg: "#e0cfaa", ink: "#282725" },
  );
  newspaper.mesh.visible = false;
  const fire = group(all, 22, Y - 7, 0),
    fireTex = softTexture(true),
    flames = [];
  for (let i = 0; i < 23; i++) {
    const s = new T.Sprite(
      new T.SpriteMaterial({
        map: fireTex,
        color: i % 3 ? 0xff8f1c : 0xffef9d,
        transparent: true,
        depthWrite: false,
        blending: T.NormalBlending,
        toneMapped: false,
      }),
    );
    fire.add(s);
    flames.push(s);
  }
  fire.visible = false;
  const sparks = group(all);
  const sparkItems = [];
  for (let i = 0; i < 28; i++) {
    const s = box(
      sparks,
      0.012,
      0.09,
      0.012,
      new T.MeshBasicMaterial({ color: i % 3 ? 0xffbe47 : 0xffffd7 }),
    );
    sparkItems.push(s);
  }
  sparks.visible = false;
  return detailWorld({
    all,
    terrain,
    rivalBridge,
    mainTrack,
    construction,
    completed,
    train,
    rivalTrain,
    actors,
    crowd,
    station,
    luxury,
    coach,
    tools,
    calendar,
    flag,
    joint,
    measure,
    coin,
    paper,
    heat,
    heatMat,
    lounge,
    newspaper,
    fire,
    flames,
    sparks,
    sparkItems,
    materials: { steel, rust, timber, dark },
    updateEffects(t) {
      train.update(t);
      rivalTrain.update(t);
      for (let i = 0; i < flames.length; i++) {
        const a = (t * 0.7 + i * 0.113) % 1;
        flames[i].position.set(
          Math.sin(i * 13.7) * a * 7,
          a * 13,
          Math.cos(i * 6.1) * a * 6,
        );
        flames[i].scale.setScalar(2 + a * 8);
        flames[i].material.opacity = (1 - a) * 0.58;
      }
      for (let i = 0; i < sparkItems.length; i++) {
        const a = (t * 2.5 + i / 28) % 1;
        sparkItems[i].position.set(
          Math.sin(i * 14) * a * 0.6,
          a * 0.7 - a * a * 0.5,
          Math.cos(i * 5) * a * 0.6,
        );
        sparkItems[i].rotation.set(i, t * 7, i);
      }
    },
  });
}
