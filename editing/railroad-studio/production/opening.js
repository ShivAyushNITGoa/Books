// Opening-shot repair. Articulated geometry, source-matched screen anchors,
// explicit hand/grip/blade constraints. Not a whole-character billboard.
import {
  T,
  mat,
  group,
  box,
  cylinder,
  ball,
  beam,
  canvas,
  texture,
  rng,
} from "./art.js";
const BASE = 10;
function limb(parent, r = 0.025) {
  const m = new T.Mesh(new T.CylinderGeometry(r, r, 1, 10), mat(0x272428));
  m.castShadow = true;
  parent.add(m);
  return m;
}
function between(mesh, a, b) {
  const A = new T.Vector3(...a),
    B = new T.Vector3(...b);
  mesh.position.copy(A).lerp(B, 0.5);
  mesh.scale.y = A.distanceTo(B);
  mesh.quaternion.setFromUnitVectors(
    new T.Vector3(0, 1, 0),
    B.sub(A).normalize(),
  );
}
function roundedShape(w, h, r) {
  const s = new T.Shape(),
    x = -w / 2,
    y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
function faceMap() {
  const c = canvas(768, 768),
    g = c.getContext("2d");
  g.clearRect(0, 0, 768, 768);
  g.save();
  g.beginPath();
  g.arc(384, 384, 371, 0, Math.PI * 2);
  g.clip();
  const shade = g.createLinearGradient(70, 100, 650, 700);
  shade.addColorStop(0, "#fffef9");
  shade.addColorStop(1, "#e6e3e0");
  g.fillStyle = shade;
  g.fillRect(0, 0, 768, 768);
  g.fillStyle = "#604729";
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(768, 0);
  g.lineTo(751, 186);
  g.quadraticCurveTo(687, 159, 635, 128);
  g.lineTo(588, 142);
  g.quadraticCurveTo(487, 219, 441, 165);
  g.lineTo(369, 93);
  g.quadraticCurveTo(294, 224, 225, 246);
  g.quadraticCurveTo(134, 205, 89, 140);
  g.lineTo(64, 345);
  g.lineTo(0, 343);
  g.fill();
  g.strokeStyle = "#302829";
  g.lineWidth = 11;
  g.beginPath();
  g.moveTo(8, 305);
  g.lineTo(54, 159);
  g.quadraticCurveTo(148, 263, 225, 246);
  g.quadraticCurveTo(301, 211, 369, 93);
  g.stroke();
  g.lineCap = "round";
  g.lineWidth = 20;
  for (const [x, y, tilt] of [
    [301, 379, -0.1],
    [511, 407, 0.1],
  ]) {
    g.save();
    g.translate(x, y);
    g.rotate(tilt);
    g.strokeStyle = "#272328";
    g.beginPath();
    g.moveTo(-65, -44);
    g.lineTo(50, -39);
    g.stroke();
    g.beginPath();
    g.moveTo(-57, -6);
    g.lineTo(50, -2);
    g.lineWidth = 14;
    g.stroke();
    g.fillStyle = "#252128";
    g.beginPath();
    g.ellipse(10, 15, 28, 20, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  g.fillStyle = "#292328";
  g.beginPath();
  g.moveTo(371, 492);
  g.quadraticCurveTo(445, 503, 430, 547);
  g.quadraticCurveTo(387, 583, 368, 532);
  g.closePath();
  g.fill();
  g.restore();
  return texture(c);
}
function cap(parent) {
  const navy = mat(0x203c56, 0.12, 0.65),
    ivory = mat(0xf0eee4);
  const g = group(parent, 0, 0.5, 0);
  g.rotation.x = 0.6;
  g.scale.set(0.86, 1, 0.9);
  const band = cylinder(g, 0.451, 0.065, navy, 0, 0, 0, 64);
  band.scale.z = 0.85;
  const brim = cylinder(g, 0.49, 0.027, navy, 0, -0.038, 0.09, 64);
  brim.scale.z = 0.79;
  const geom = new T.SphereGeometry(
    1,
    72,
    18,
    0,
    Math.PI * 2,
    0,
    Math.PI / 2,
  ).toNonIndexed();
  const colors = [],
    p = geom.attributes.position;
  for (let i = 0; i < p.count; i += 3) {
    const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3,
      z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
    const angle = Math.atan2(z, x) + Math.PI;
    const color = new T.Color(
      Math.floor((angle / (Math.PI * 2)) * 28) % 2 ? 0xf1eee3 : 0x244762,
    );
    for (let k = 0; k < 3; k++) colors.push(color.r, color.g, color.b);
  }
  geom.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  const top = new T.Mesh(
    geom,
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.85,
      side: T.DoubleSide,
    }),
  );
  top.scale.set(0.47, 0.17, 0.4);
  top.position.y = 0.02;
  g.add(top);
  top.castShadow = true;
  cylinder(g, 0.026, 0.033, ivory, 0, 0.205, 0, 16);
  // Narrow stitched piping catches light around the cap's actual volume.
  const ring = new T.Mesh(new T.TorusGeometry(0.451, 0.006, 6, 80), ivory);
  ring.rotation.x = Math.PI / 2;
  ring.scale.y = 0.85;
  ring.position.y = 0.033;
  g.add(ring);
  return g;
}
function sleeve(parent, x, y) {
  const o = cylinder(
    parent,
    0.092,
    0.22,
    mat(0x259f97),
    x,
    y,
    0.025,
    16,
    0.105,
  );
  o.rotation.z = -0.5;
  o.castShadow = true;
  return o;
}
function solveElbow(a, b, L1, L2, bend = -1) {
  const A = new T.Vector3(...a),
    B = new T.Vector3(...b),
    D = B.clone().sub(A),
    distance = D.length(),
    direction = D.clone().normalize();
  if (distance > L1 + L2)
    throw new Error("Opening arm target exceeds articulated reach");
  const along = (L1 * L1 - L2 * L2 + distance * distance) / (2 * distance),
    height = Math.sqrt(Math.max(0, L1 * L1 - along * along));
  const down = new T.Vector3(-0.15, bend, 0);
  down.addScaledVector(direction, -down.dot(direction)).normalize();
  return A.addScaledVector(direction, along)
    .addScaledVector(down, height)
    .toArray();
}

export function createOpeningRepair(world, scene, renderer, sun) {
  const root = group(world.all, -5.7, BASE, -0.7),
    coatRoot = group(root, 0.1, 0.74, 0);
  coatRoot.rotation.z = -0.42;
  const coat = new T.Mesh(
    new T.ExtrudeGeometry(roundedShape(0.47, 0.62, 0.055), {
      depth: 0.15,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.018,
      bevelThickness: 0.018,
    }),
    mat(0x219e97, 0.03, 0.65),
  );
  coat.position.z = -0.07;
  coatRoot.add(coat);
  coat.castShadow = true;
  coat.receiveShadow = true;
  // Physical costume layers: fabric suspenders, buckles, pocket piping, buttons.
  for (const x of [-0.13, 0.13]) {
    box(coatRoot, 0.033, 0.53, 0.014, mat(0x2b302d), x, 0.018, 0.112);
    const buckle = group(coatRoot, x, -0.232, 0.13);
    for (const [w, h, xx, yy] of [
      [0.052, 0.009, 0, 0.023],
      [0.052, 0.009, 0, -0.023],
      [0.009, 0.046, -0.022, 0],
      [0.009, 0.046, 0.022, 0],
    ])
      box(buckle, w, h, 0.012, mat(0xd9b067, 0.5, 0.4), xx, yy, 0);
  }
  for (const y of [0.0, -0.11, -0.2]) {
    const b = cylinder(
      coatRoot,
      0.017,
      0.009,
      mat(0xf0dec0, 0.25, 0.4),
      0,
      y,
      0.128,
      14,
    );
    b.rotation.x = Math.PI / 2;
    const hole = cylinder(coatRoot, 0.004, 0.01, mat(0x2c3736), 0, y, 0.134, 8);
    hole.rotation.x = Math.PI / 2;
  }
  for (const x of [-0.19, 0.19]) {
    box(coatRoot, 0.059, 0.093, 0.009, mat(0x2ba59a), x, -0.117, 0.115);
    for (const xx of [x - 0.029, x + 0.029])
      box(coatRoot, 0.003, 0.095, 0.004, mat(0x176860), xx, -0.117, 0.123);
    box(coatRoot, 0.06, 0.003, 0.004, mat(0x176860), x, -0.164, 0.123);
  }
  const scarfC = canvas(256, 256),
    sg = scarfC.getContext("2d");
  sg.fillStyle = "#a82d29";
  sg.fillRect(0, 0, 256, 256);
  sg.fillStyle = "#e8ddc8";
  for (let y = 18; y < 256; y += 31)
    for (let x = 15; x < 256; x += 34) {
      sg.beginPath();
      sg.arc(x + (y % 2) * 12, y, 5, 0, Math.PI * 2);
      sg.fill();
    }
  const scarfGeom = new T.BufferGeometry();
  scarfGeom.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      [-0.095, 0.295, 0.138, 0.095, 0.295, 0.138, 0, 0.095, 0.15],
      3,
    ),
  );
  scarfGeom.setAttribute(
    "uv",
    new T.Float32BufferAttribute([0, 1, 1, 1, 0.5, 0], 2),
  );
  scarfGeom.computeVertexNormals();
  coatRoot.add(
    new T.Mesh(
      scarfGeom,
      new T.MeshStandardMaterial({
        map: texture(scarfC),
        side: T.DoubleSide,
        roughness: 0.9,
      }),
    ),
  );
  sleeve(root, -0.13, 0.76);
  sleeve(root, 0.43, 0.9);
  const head = group(root, 0.49, 1.43, 0.015);
  head.scale.setScalar(1.15);
  head.rotation.z = -0.29;
  head.rotation.y = 0.18;
  const edge = cylinder(head, 0.447, 0.145, mat(0x352c2d), 0, 0, 0, 64);
  edge.rotation.x = Math.PI / 2;
  const face = cylinder(head, 0.429, 0.148, mat(0xf1efea), 0, 0, 0, 64);
  face.rotation.x = Math.PI / 2;
  const features = new T.Mesh(
    new T.PlaneGeometry(0.87, 0.87),
    new T.MeshBasicMaterial({
      map: faceMap(),
      transparent: true,
      alphaTest: 0.03,
      toneMapped: false,
    }),
  );
  features.position.z = 0.077;
  head.add(features);
  cap(head);
  edge.castShadow = true;
  const trousers = cylinder(
    root,
    0.15,
    0.18,
    mat(0x4b4236),
    -0.04,
    0.43,
    -0.01,
    14,
    0.14,
  );
  trousers.castShadow = true;
  const hip = [-0.05, 0.44, -0.01],
    leftKnee = [-0.26, 0.23, 0.03],
    rightKnee = [0.1, 0.25, 0.12];
  const legs = [
    limb(root, 0.023),
    limb(root, 0.023),
    limb(root, 0.023),
    limb(root, 0.023),
  ];
  between(legs[0], hip, leftKnee);
  between(legs[1], leftKnee, [-0.15, -0.15, 0.15]);
  between(legs[2], [0.1, 0.44, 0], rightKnee);
  between(legs[3], rightKnee, [0.25, -0.07, 0.05]);
  const feet = [];
  for (const p of [
    [-0.15, -0.17, 0.16],
    [0.25, -0.09, 0.06],
  ]) {
    const f = box(root, 0.16, 0.035, 0.065, mat(0x272428), ...p);
    f.rotation.y = -0.25;
    f.castShadow = true;
    feet.push(f);
  }
  const saw = group(world.all, -4.78, BASE + 0.235, 0),
    handle = mat(0x9a4a22, 0.1, 0.5),
    frameMat = mat(0x30272a, 0.45, 0.4),
    bladeMat = mat(0xc8cbce, 0.58, 0.26);
  // Saw teeth meet the steel head at local y=0. Hand grips sit on the real frame.
  const top = beam(saw, [-0.46, 0.28, 0], [0.43, 0.28, 0], 0.022, frameMat);
  beam(saw, [-0.46, 0.28, 0], [-0.46, 0.018, 0], 0.023, handle);
  beam(saw, [0.43, 0.28, 0], [0.47, 0.018, 0], 0.023, frameMat);
  box(saw, 0.93, 0.023, 0.014, bladeMat, 0, 0.012, 0);
  box(saw, 0.075, 0.11, 0.035, handle, -0.46, 0.27, 0);
  for (let i = 0; i < 60; i++) {
    const z = i % 2 ? -0.002 : 0.002;
    const tooth = new T.Mesh(new T.ConeGeometry(0.006, 0.012, 3), bladeMat);
    tooth.rotation.z = Math.PI;
    tooth.position.set(-0.45 + i * 0.015, 0.0, z);
    saw.add(tooth);
  }
  saw.traverse((o) => {
    if (o.isMesh) o.castShadow = true;
  });
  const arms = [
      limb(root, 0.022),
      limb(root, 0.022),
      limb(root, 0.022),
      limb(root, 0.022),
    ],
    hands = [
      ball(root, 0.028, mat(0x292529)),
      ball(root, 0.028, mat(0x292529)),
    ];
  // Dedicated opening steel profile, with bevels that catch a real highlight.
  const tracks = group(world.all, -4, 0, 0),
    profile = new T.Shape();
  profile.moveTo(-0.15, -0.075);
  profile.lineTo(0.15, -0.075);
  profile.lineTo(0.15, -0.035);
  profile.lineTo(0.032, -0.02);
  profile.lineTo(0.032, 0.14);
  profile.lineTo(0.088, 0.16);
  profile.lineTo(0.088, 0.215);
  profile.quadraticCurveTo(0, 0.235, -0.088, 0.215);
  profile.lineTo(-0.088, 0.16);
  profile.lineTo(-0.032, 0.14);
  profile.lineTo(-0.032, -0.02);
  profile.lineTo(-0.15, -0.035);
  profile.closePath();
  const railMetal = new T.MeshStandardMaterial({
    color: 0xa3a6ac,
    metalness: 0.58,
    roughness: 0.25,
  });
  const railSides = new T.MeshStandardMaterial({
    color: 0xa75d39,
    metalness: 0.18,
    roughness: 0.77,
  });
  for (const x of [-0.78, 0.78])
    for (const [a, b] of [
      [-38, -0.012],
      [0.012, 15],
    ]) {
      const geo = new T.ExtrudeGeometry(profile, {
        depth: b - a,
        bevelEnabled: true,
        bevelSize: 0.004,
        bevelThickness: 0.004,
        bevelSegments: 2,
        steps: 1,
      });
      const r = new T.Mesh(geo, [railMetal, railSides]);
      r.position.set(x, BASE, a);
      tracks.add(r);
      r.receiveShadow = true;
      r.castShadow = true;
      // Smooth clean running surface above oxidized web.
      const headStrip = box(
        tracks,
        0.145,
        0.009,
        b - a,
        new T.MeshStandardMaterial({
          color: 0xc7c9cf,
          metalness: 0.42,
          roughness: 0.2,
        }),
        x,
        BASE + 0.225,
        (a + b) / 2,
      );
      headStrip.receiveShadow = true;
    }
  // A broad shadowed continuation behind the train closes the open-sky backdrop.
  const backdrop = group(world.all, 0, 0, 0),
    random = rng(82);
  const rockMaterial = world.terrain.children[0].material;
  const wall = box(backdrop, 32, 55, 6, rockMaterial, -4, BASE + 15, -43);
  wall.receiveShadow = true;
  const cliffGeo = new T.PlaneGeometry(57, 39, 140, 100),
    cp = cliffGeo.attributes.position;
  for (let i = 0; i < cp.count; i++) {
    const z = cp.getX(i) - 12,
      y = cp.getY(i) + BASE + 14;
    const ridge =
      Math.pow(0.5 + 0.5 * Math.sin(z * 2.1 + Math.sin(y * 0.35) * 0.8), 8) *
        0.38 +
      Math.sin(z * 0.51 + y * 0.17) * 0.1;
    cp.setXYZ(i, -9.8 + ridge, y, z);
  }
  cliffGeo.computeVertexNormals();
  const cliff = new T.Mesh(
    cliffGeo,
    new T.MeshStandardMaterial({
      map: rockMaterial.map,
      roughness: 1,
      side: T.DoubleSide,
    }),
  );
  backdrop.add(cliff);
  cliff.receiveShadow = true;
  cliff.castShadow = true;
  const train = world.train.root,
    brass = mat(0xc5a15b, 0.45, 0.4);
  const rim = new T.Mesh(new T.TorusGeometry(0.19, 0.013, 8, 40), brass);
  rim.position.set(0, 1.58, 1.067);
  train.add(rim);
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    ball(
      train,
      0.017,
      mat(0x7f807e, 0.6, 0.4),
      Math.cos(a) * 0.7,
      1.65 + Math.sin(a) * 0.7,
      1.017,
    );
  }
  for (const side of [-1, 1]) {
    beam(
      train,
      [side * 0.74, 2.04, 0.7],
      [side * 0.74, 2.04, -2.45],
      0.025,
      brass,
    );
    beam(
      train,
      [side * 0.82, 1.01, 0.8],
      [side * 0.99, 1.01, -2.5],
      0.035,
      mat(0x777a7c, 0.45, 0.4),
    );
    for (const z of [-2, -1, 0])
      beam(train, [side * 0.78, 1.85, z], [side * 0.74, 2.04, z], 0.022, brass);
  }
  train.traverse((o) => {
    if (o.isMesh) o.castShadow = true;
    if (
      o.material?.isMeshBasicMaterial &&
      o.geometry?.parameters?.radiusTop === 0.22
    )
      o.scale.set(0.65, 1, 0.65);
    if (o.isSprite) o.scale.multiplyScalar(0.75);
  });

  const originalTrainScale = world.train.root.scale.clone();
  let active = false;
  // Shadow rendering is restricted to this near shot, not the entire film/world.
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  sun.position.set(3, BASE + 11, 8);
  sun.target.position.set(-4, BASE, 0);
  scene.add(sun.target);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -12;
  sun.shadow.camera.right = 12;
  sun.shadow.camera.top = 14;
  sun.shadow.camera.bottom = -12;
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 90;
  sun.shadow.normalBias = 0.025;
  sun.shadow.bias = -0.00008;
  world.all.traverse((o) => {
    if (o.isMesh) o.receiveShadow = true;
  });
  const markers = {
    grips: [],
    hands: [],
    blade: [0, 0, 0],
    railContact: [-4.78, BASE + 0.235, 0],
  };
  return {
    root,
    saw,
    head,
    tracks,
    backdrop,
    markers,
    setActive(on) {
      active = on;
      root.visible = saw.visible = tracks.visible = backdrop.visible = on;
      world.terrain.children[0].visible = !on;
      world.mainTrack.railGroup.visible = !on;
      if (!on) world.train.root.scale.copy(originalTrainScale);
      renderer.shadowMap.enabled = on;
    },
    update(t, camera) {
      if (!active) return;
      world.actors.engineer.root.visible = false;
      world.shadows.engineer.visible = false;
      root.position.set(-5.7, BASE, -0.7);
      root.rotation.y = 0.05;
      const phase = Math.sin(t * 13) * 0.11;
      saw.position.set(-4.78 + phase, BASE + 0.235, 0);
      saw.rotation.set(0, 0, 0);
      root.updateMatrixWorld(true);
      saw.updateMatrixWorld(true);
      const grips = [
        new T.Vector3(-0.46, 0.28, 0),
        new T.Vector3(0.43, 0.28, 0),
      ].map((p) => saw.localToWorld(p));
      const shoulders = [
        [-0.13, 0.76, 0.04],
        [0.43, 0.9, 0.04],
      ];
      for (let i = 0; i < 2; i++) {
        const target = root.worldToLocal(grips[i].clone()).toArray();
        const a = shoulders[i],
          elbow = solveElbow(a, target, i ? 0.69 : 0.54, i ? 0.69 : 0.54, -1);
        between(arms[i * 2], a, elbow);
        between(arms[i * 2 + 1], elbow, target);
        hands[i].position.set(...target);
        markers.grips[i] = grips[i].toArray();
        markers.hands[i] = root
          .localToWorld(hands[i].position.clone())
          .toArray();
      }
      markers.blade = [-4.78, BASE + 0.229, 0];
      markers.railContact = [-4.78, BASE + 0.2295, 0];
      head.rotation.z = -0.29 + Math.sin(t * 13) * 0.012;
      head.rotation.y = 0.18;
      world.train.root.position.set(-4, BASE, -21);
      world.train.root.scale.setScalar(1.6);
      world.sparks.visible = true;
      world.sparks.position.set(...markers.railContact);
      for (const s of world.sparkItems) s.scale.setScalar(0.45);
      train.traverse((o) => {
        if (o.isSprite && o.material.color.getHex() === 0x25212d) {
          o.material.color.setHex(0x161220);
          o.material.toneMapped = false;
        }
        if (o.isSprite && o.material.color.getHex() === 0x161220)
          o.material.opacity = Math.min(1, o.material.opacity * 1.4);
      });
    },
  };
}
