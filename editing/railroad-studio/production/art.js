import * as T from "three";
export { T };
// Small canvas/random utilities adapted from codewithsiddique-04/3d-video-studio,
// commit f26f4d7f38cf2629072e5d93bf4a867d3b57fb75, engine/src/core.js.
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
export function canvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}
export function texture(c) {
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = (x) => {
  x = clamp(x);
  return x * x * (3 - 2 * x);
};
export const mix = (a, b, t) => a + (b - a) * t;
const materials = new Map();
export function mat(color, metal = 0, rough = 0.82) {
  const key = `${color}-${metal}-${rough}`;
  if (!materials.has(key))
    materials.set(
      key,
      new T.MeshStandardMaterial({ color, metalness: metal, roughness: rough }),
    );
  return materials.get(key);
}
export function group(p, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  p.add(g);
  return g;
}
export function box(p, w, h, d, m, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(
    new T.BoxGeometry(w, h, d),
    typeof m === "number" ? mat(m) : m,
  );
  o.position.set(x, y, z);
  p.add(o);
  return o;
}
export function cylinder(p, r, h, m, x = 0, y = 0, z = 0, n = 16, rb = r) {
  const o = new T.Mesh(
    new T.CylinderGeometry(r, rb, h, n),
    typeof m === "number" ? mat(m) : m,
  );
  o.position.set(x, y, z);
  p.add(o);
  return o;
}
export function ball(p, r, m, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(
    new T.SphereGeometry(r, 12, 8),
    typeof m === "number" ? mat(m) : m,
  );
  o.position.set(x, y, z);
  p.add(o);
  return o;
}
export function beam(p, a, b, width, m, depth = width) {
  const A = new T.Vector3(...a),
    B = new T.Vector3(...b);
  const o = box(p, width, A.distanceTo(B), depth, m);
  o.position.copy(A).lerp(B, 0.5);
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize());
  return o;
}
export function instances(p, geometry, material, items) {
  const m = new T.InstancedMesh(geometry, material, items.length),
    o = new T.Object3D();
  for (let i = 0; i < items.length; i++) {
    const a = items[i];
    o.position.set(...a.p);
    o.rotation.set(...(a.r || [0, 0, 0]));
    o.scale.set(...(a.s || [1, 1, 1]));
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
  }
  p.add(m);
  return m;
}
export function beams(p, lines, m) {
  const o = new T.Object3D(),
    items = [];
  for (const [a, b, w = 0.06] of lines) {
    const A = new T.Vector3(...a),
      B = new T.Vector3(...b);
    o.position.copy(A).lerp(B, 0.5);
    o.quaternion.setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      B.sub(A).normalize(),
    );
    o.scale.set(w, A.distanceTo(new T.Vector3(...b)), w);
    o.updateMatrix();
    items.push(o.matrix.clone());
  }
  const mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), m, items.length);
  items.forEach((v, i) => mesh.setMatrixAt(i, v));
  p.add(mesh);
  return mesh;
}
export function sign(
  p,
  lines,
  w,
  h,
  x,
  y,
  z,
  { bg = "#eee2b9", ink = "#302722", font = "Georgia", border = true } = {},
) {
  const c = canvas(1024, Math.round((1024 * h) / w)),
    ctx = c.getContext("2d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);
  if (border) {
    ctx.strokeStyle = ink;
    ctx.lineWidth = 8;
    ctx.strokeRect(12, 12, c.width - 24, c.height - 24);
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = ink;
  ctx.font = `bold ${Math.min(c.height / (lines.length + 1), (1024 / Math.max(...lines.map((l) => l.length))) * 1.55)}px ${font}`;
  lines.forEach((s, i) =>
    ctx.fillText(s, 512, (c.height * (i + 1)) / (lines.length + 1), 960),
  );
  const o = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map: texture(c), side: T.DoubleSide }),
  );
  o.position.set(x, y, z);
  p.add(o);
  return { mesh: o, canvas: c, ctx };
}
export function grainTexture(kind = "wood") {
  const c = canvas(1024, 1024),
    g = c.getContext("2d"),
    r = rng(kind === "rock" ? 53 : 31);
  if (kind === "rock") {
    g.fillStyle = "#be5c35";
    g.fillRect(0, 0, 1024, 1024);
    const colors = [
      "#dc7635",
      "#e38c48",
      "#9d3234",
      "#eb9e58",
      "#662f49",
      "#b84b38",
      "#efba70",
    ];
    let y = 0;
    while (y < 1024) {
      const h = 7 + r() * 35;
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= 1024; x += 16)
        g.lineTo(
          x,
          y + Math.sin(x * 0.012 + y * 0.03) * 8 + Math.sin(x * 0.045) * 3,
        );
      for (let x = 1024; x >= 0; x -= 16)
        g.lineTo(x, y + h + Math.sin(x * 0.012 + y * 0.03) * 8);
      g.closePath();
      g.fillStyle = colors[Math.floor(r() * colors.length)];
      g.fill();
      g.strokeStyle = "#401c2844";
      g.lineWidth = 1;
      g.stroke();
      y += h * 0.85;
    }
    for (let i = 0; i < 1700; i++) {
      g.fillStyle = r() > 0.5 ? "#f6d1a514" : "#2d1a2114";
      g.fillRect(r() * 1024, r() * 1024, 3 + r() * 80, 0.5 + r() * 2);
    }
  } else {
    g.fillStyle = "#91877a";
    g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 260; i++) {
      const y = r() * 1024;
      g.strokeStyle = i % 2 ? "#cdc2a850" : "#37373060";
      g.lineWidth = 0.5 + r() * 2;
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= 1024; x += 24)
        g.lineTo(x, y + Math.sin(x * 0.012 + i) * 3);
      g.stroke();
    }
    for (let i = 0; i < 10; i++) {
      g.strokeStyle = "#292e2c66";
      g.beginPath();
      g.ellipse(
        r() * 1024,
        r() * 1024,
        12 + r() * 25,
        3 + r() * 5,
        0,
        0,
        Math.PI * 2,
      );
      g.stroke();
    }
  }
  const t = texture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}
export function softTexture(fire = false) {
  const c = canvas(256, 256),
    g = c.getContext("2d"),
    r = rng(70);
  for (let i = 0; i < 12; i++) {
    const x = 65 + r() * 120,
      y = 65 + r() * 120,
      R = 45 + r() * 50,
      grad = g.createRadialGradient(x, y, 0, x, y, R);
    grad.addColorStop(0, fire ? "#fff9cfff" : "#ffffffd9");
    grad.addColorStop(0.4, fire ? "#ffb325cc" : "#ffffff99");
    grad.addColorStop(1, fire ? "#ec4e0000" : "#ffffff00");
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
  }
  return texture(c);
}
