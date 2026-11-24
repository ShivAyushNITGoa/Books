import {
  T,
  canvas,
  texture,
  rng,
  mat,
  group,
  box,
  cylinder,
  beam,
  beams,
  instances,
  sign,
} from "./art.js";
function hash(x, y) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise(x, y) {
  const a = Math.floor(x),
    b = Math.floor(y),
    u = x - a,
    v = y - b,
    U = u * u * (3 - 2 * u),
    V = v * v * (3 - 2 * v);
  return (
    (hash(a, b) * (1 - U) + hash(a + 1, b) * U) * (1 - V) +
    (hash(a, b + 1) * (1 - U) + hash(a + 1, b + 1) * U) * V
  );
}
export function sandstone() {
  const c = canvas(1024, 2048),
    g = c.getContext("2d"),
    image = g.createImageData(c.width, c.height),
    r = rng(22);
  const bands = [];
  for (let y = 0; y < 2048; y++) {
    const n = noise(0, y * 0.026);
    const base = [148, 54, 55];
    if (n > 0.58) {
      base[0] = 175;
      base[1] = 68;
      base[2] = 53;
    } else if (n < 0.32) {
      base[0] = 115;
      base[1] = 44;
      base[2] = 61;
    }
    const s = noise(13, y * 0.2);
    bands.push(base.map((v) => v * (0.85 + s * 0.3)));
  }
  for (let y = 0; y < 2048; y++)
    for (let x = 0; x < 1024; x++) {
      const wobble = Math.floor(
          Math.sin(x * 0.007) * 14 + noise(x * 0.016, 0) * 12,
        ),
        yy = (y + wobble + 2048) % 2048;
      const base = bands[yy];
      let relief =
        noise(x * 0.014, y * 0.018) * 0.5 +
        noise(x * 0.056, y * 0.06) * 0.2 +
        noise(x * 0.12, y * 0.14) * 0.08;
      const erosion = Math.pow(
        Math.abs(Math.sin(x * 0.019 + noise(x * 0.009, y * 0.005) * 5)),
        13,
      );
      const factor = 0.74 + relief * 0.6 - erosion * 0.22;
      const k = (y * 1024 + x) * 4;
      for (let z = 0; z < 3; z++)
        image.data[k + z] = base[z] * factor + (r() - 0.5) * 8;
      image.data[k + 3] = 255;
    }
  g.putImageData(image, 0, 0);
  const t = texture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(4, 2);
  return t;
}
export function sky(scene) {
  const c = canvas(1024, 512),
    g = c.getContext("2d"),
    image = g.createImageData(1024, 512);
  for (let y = 0; y < 512; y++)
    for (let x = 0; x < 1024; x++) {
      const h = y / 512,
        cloud =
          Math.max(
            0,
            noise(x * 0.012, y * 0.018) * 0.65 +
              noise(x * 0.031, y * 0.045) * 0.25 -
              0.37,
          ) * 3.5;
      const C = cloud * Math.min(1, Math.max(0, (0.82 - h) * 5));
      const base = [72 + h * 101, 129 + h * 55, 202 + h * 15];
      const k = (y * 1024 + x) * 4;
      for (let i = 0; i < 3; i++)
        image.data[k + i] = base[i] * (1 - C) + (237 + i * 4) * C;
      image.data[k + 3] = 255;
    }
  g.putImageData(image, 0, 0);
  const mesh = new T.Mesh(
    new T.SphereGeometry(480, 32, 20),
    new T.MeshBasicMaterial({ map: texture(c), side: T.BackSide, fog: false }),
  );
  scene.add(mesh);
  return mesh;
}
export function detailWorld(world) {
  const { station, all, materials, lounge } = world,
    { timber, dark, steel } = materials;
  const tiles = [];
  for (let x = -15; x < 15; x++)
    for (let z = -10; z < 11; z++)
      if (Math.abs(x) > 4)
        tiles.push({ p: [x + 0.5, -0.425, z + 0.5], s: [0.96, 0.025, 0.96] });
  instances(station, new T.BoxGeometry(1, 1, 1), mat(0x798c8e), tiles);
  const redbrick = mat(0x8a4b48);
  box(station, 30, 5, 0.2, redbrick, 0, 2, -10.4);
  for (const x of [-15, 15]) box(station, 0.2, 4.5, 21, redbrick, x, 1.7, 0);
  for (let x = -13; x <= 13; x += 2.6) {
    box(station, 1.9, 2.3, 0.05, mat(0x85a5ad, 0.15, 0.35), x, 2.7, -10.25);
    box(station, 0.1, 2.5, 0.08, mat(0xc5b497), x, 2.7, -10.2);
    box(station, 2.05, 0.1, 0.08, mat(0xc5b497), x, 2.3, -10.2);
    box(station, 0.2, 5, 0.35, mat(0xb3a68d), x + 1.25, 2, -10.1);
  }
  for (let z = -8; z <= 8; z += 4)
    for (const x of [-13.8, 13.8]) {
      box(station, 0.35, 6, 0.35, mat(0x858e85, 0.3), x, 2.7, z);
      const lamp = cylinder(
        station,
        0.27,
        0.55,
        mat(0xe1c37f, 0.25),
        x,
        4,
        z,
        12,
      );
      box(
        station,
        0.5,
        0.65,
        0.05,
        new T.MeshBasicMaterial({ color: 0xffdf91 }),
        x,
        4,
        z + 0.28,
      );
    }
  sign(station, ["QUIET EXPRESS →"], 4, 0.7, 6, 2.9, -3, {
    bg: "#284839",
    ink: "#eddfbd",
  });
  sign(station, ["← CLICKETY CLACK"], 4, 0.7, -6, 2.9, -3, {
    bg: "#3f4e53",
    ink: "#eddfbd",
  });
  // Umbrella canopy uses explicit angular gores and piped spokes, not degenerate cones.
  box(all, 7, 0.2, 7, timber, 25.5, 9.67, -14);
  for (const x of [24, 26]) {
    box(lounge, 0.1, 1.6, 0.1, mat(0xd4ad46), x - 25.8, 0.8, 0);
  }
  const chair = group(lounge, 1, 0.6, -0.7);
  for (let i = 0; i < 9; i++)
    box(
      chair,
      0.12,
      1.6,
      0.06,
      mat(i % 2 ? 0xe1bd49 : 0x252c32),
      -0.7 + i * 0.17,
      0.7,
      -0.2,
    );
  beam(chair, [-0.8, -0.4, 0.5], [-0.8, 1.6, -0.3], 0.065, dark);
  beam(chair, [0.8, -0.4, 0.5], [0.8, 1.6, -0.3], 0.065, dark);
  cylinder(lounge, 0.55, 0.07, mat(0x8d2931), -1, 1, 1, 24);
  cylinder(lounge, 0.07, 1, mat(0xc29a45), -1, 0.5, 1, 12);
  const canopy = group(lounge, -1, 4.65, -1.1);
  for (let i = 0; i < 12; i++) {
    const positions = [],
      segments = 5;
    for (let j = 0; j < segments; j++) {
      const a = ((i + j / segments) * Math.PI) / 6,
        b = ((i + (j + 1) / segments) * Math.PI) / 6;
      positions.push(
        0,
        0.25,
        0,
        Math.cos(a) * 2,
        -0.45,
        Math.sin(a) * 2,
        Math.cos(b) * 2,
        -0.45,
        Math.sin(b) * 2,
      );
    }
    const geom = new T.BufferGeometry();
    geom.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
    geom.computeVertexNormals();
    canopy.add(
      new T.Mesh(
        geom,
        new T.MeshStandardMaterial({
          color: i % 2 ? 0xf2dfb4 : 0x913c49,
          side: T.DoubleSide,
          roughness: 0.9,
        }),
      ),
    );
    beam(
      canopy,
      [0, 0.25, 0],
      [Math.cos((i * Math.PI) / 6) * 2, -0.45, Math.sin((i * Math.PI) / 6) * 2],
      0.025,
      mat(0x5b4e3b),
    );
  }
  // A persistent complete rival track with S deformation, enabled only once buckling starts.
  const buckle = group(all, 22, 10, 0),
    paths = [];
  for (const side of [-0.78, 0.78])
    for (let j = 0; j < 3; j++) {
      const v = [];
      for (let k = 0; k <= 60; k++)
        v.push(new T.Vector3(side, [-0.08, 0.03, 0.19][j], -19 + k * 0.32));
      const geo = new T.BufferGeometry().setFromPoints(v);
      const mesh = new T.Mesh(
        new T.TubeGeometry(
          new T.CatmullRomCurve3(v),
          120,
          j === 1 ? 0.04 : 0.09,
          4,
          false,
        ),
        j === 1 ? world.materials.rust : steel,
      );
      buckle.add(mesh);
      paths.push({ mesh, side, level: j });
    }
  buckle.visible = false;
  const hat = group(all);
  cylinder(hat, 0.34, 0.65, mat(0x272833), 0, 0.3, 0, 24);
  cylinder(hat, 0.57, 0.06, mat(0x272833), 0, -0.01, 0, 28);
  cylinder(hat, 0.345, 0.09, mat(0xb4974e), 0, 0.03, 0, 24);
  hat.visible = false;
  world.flyingHat = hat;
  world.buckle = buckle;
  world.bucklePaths = paths;
  const caliper = world.measure;
  const woodHandle = mat(0x573d2b);
  for (const x of [-1.08, -0.48]) {
    box(caliper, 0.055, 0.08, 0.45, steel, x, 0.5, -0.2);
    box(caliper, 0.055, 0.2, 0.04, steel, x, 0.38, 0.025);
  }
  box(caliper, 0.85, 0.07, 0.14, steel, -0.78, 0.55, -0.3);
  for (let i = 0; i < 20; i++)
    box(
      caliper,
      0.007,
      0.003,
      i % 5 ? 0.04 : 0.07,
      dark,
      -1.18 + i * 0.04,
      0.587,
      -0.28,
    );
  box(caliper, 0.15, 0.1, 0.19, dark, -0.5, 0.55, -0.3);
  const screw = cylinder(caliper, 0.05, 0.09, steel, -0.5, 0.63, -0.3);
  world.coin.material = mat(0xe5b448, 0.3, 0.4);
  world.coin.scale.setScalar(0.45);
  world.paper.scale.set(0.5, 0.5, 1);
  const n = world.newspaper,
    g2 = n.ctx,
    w = n.canvas.width,
    h = n.canvas.height;
  g2.fillStyle = "#e5d7ae";
  g2.fillRect(0, 0, w, h);
  g2.strokeStyle = "#655f4b";
  g2.lineWidth = 4;
  g2.strokeRect(18, 18, w - 36, h - 36);
  g2.textAlign = "center";
  g2.fillStyle = "#554f3c";
  g2.font = "70px Georgia";
  g2.fillText("The Red Mesa Herald", w / 2, 108, w - 80);
  g2.fillRect(42, 145, w - 84, 4);
  g2.font = "bold 83px Georgia";
  g2.fillText("THE CLICKETY", w / 2, 261, w - 70);
  g2.fillText("CLACK LINE!", w / 2, 358, w - 70);
  g2.strokeRect(90, 420, w - 180, 320);
  g2.lineWidth = 9;
  g2.strokeRect(190, 500, 400, 105);
  g2.strokeRect(534, 458, 135, 147);
  g2.strokeRect(248, 465, 36, 37);
  g2.strokeRect(300, 465, 36, 37);
  g2.beginPath();
  g2.moveTo(140, 630);
  g2.lineTo(850, 630);
  g2.stroke();
  for (const x of [265, 385, 505, 655]) {
    g2.beginPath();
    g2.arc(x, 626, 48, 0, Math.PI * 2);
    g2.stroke();
  }
  g2.font = "23px Georgia";
  for (let col = 0; col < 3; col++)
    for (let row = 0; row < 10; row++)
      g2.fillText(
        "RAILWAY NEWS AND TRAVEL",
        205 + col * 302,
        810 + row * 29,
        260,
      );
  n.mesh.material.map.needsUpdate = true;
  // Contact shadow anchors keep graphic bodies grounded in the 3D lighting.
  const c = canvas(64, 64),
    g = c.getContext("2d"),
    grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "#151b2380");
  grad.addColorStop(1, "#151b2300");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const st = texture(c);
  world.shadows = {};
  for (const id of Object.keys(world.actors)) {
    const shadow = new T.Mesh(
      new T.PlaneGeometry(1.3, 0.65),
      new T.MeshBasicMaterial({
        map: st,
        transparent: true,
        depthWrite: false,
      }),
    );
    shadow.rotation.x = -Math.PI / 2;
    all.add(shadow);
    world.shadows[id] = shadow;
  }
  return world;
}
export function updateBuckle(world, amount) {
  if (!world.buckle.visible) return;
  for (const { mesh, side, level } of world.bucklePaths) {
    const points = [];
    for (let k = 0; k <= 60; k++) {
      const z = -19 + k * 0.32;
      const env = Math.sin((k / 60) * Math.PI);
      points.push(
        new T.Vector3(
          side + Math.sin((k / 60) * Math.PI * 3) * env * amount,
          [-0.08, 0.03, 0.19][level],
          z,
        ),
      );
    }
    mesh.geometry.dispose();
    mesh.geometry = new T.TubeGeometry(
      new T.CatmullRomCurve3(points),
      90,
      level === 1 ? 0.04 : 0.09,
      4,
      false,
    );
  }
}
