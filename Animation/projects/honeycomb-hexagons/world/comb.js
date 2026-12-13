// Comb A: a real hexagon lattice (one instanced cell per wax room, ~2,900 cells)
// with the colony's natural layout — capped honey at the top, a band of
// multicoloured pollen, capped brood and curled larvae below, shallow new
// cells at the growing edge. Combs B and C hang behind it.
//
// Story behaviour (all pure functions of t):
//  • hook      — an outline wave runs over the hexagons on "perfect little hexagons"
//  • puzzle    — a 19-cell gap is filled piece by piece ("giant natural puzzle")
//  • pantry    — a block of cells fills with honey and is capped ("biggest pantry")
//  • build     — the 19 growing-edge cells are separate morph meshes: shallow round
//                tubes that deepen, glow warm and settle into hexagons (twist)
//  • payoff    — a glow sweep runs over the whole lattice ("efficient structure")
//  • ending    — logo tiles take over 19 front cells, which leave the comb
import {T, mat, mesh, box, ball} from './kit.js';
import {combFace} from './textures.js';
import {R, W, H, DEPTH, COMB, COMB_BOTTOM, combHalfWidth, cellCenter, hexDistance, BUILD, BUILD_RADIUS, PUZZLE, latticeCells, isPantry} from './layout.js';
import {hash, ramp, clamp, smooth} from '../direction/math.js';
import {swarm} from './bee.js';
import {TIMES} from '../story/beats.js';

const corner = i => Math.PI / 2 + i * Math.PI / 3;           // pointy-top hexagon corners
export function hexRadius(theta, apothem) {                      // edge normals at k·60°
  const step = Math.PI / 3, phi = ((theta + Math.PI / 6) % step + step) % step - Math.PI / 6;
  return apothem / Math.cos(phi);
}

/** Open hex cell: front rim + inner walls (group 0) and the cell floor (group 1). */
function cellGeometry(depth = DEPTH, rimOuter = R * .995, wall = .06) {
  const ri = rimOuter - wall / Math.cos(Math.PI / 6), pos = [], idx = [];
  const v = (x, y, z) => (pos.push(x, y, z), pos.length / 3 - 1);
  const outer = [], inner = [], deep = [];
  for (let i = 0; i < 6; i++) {
    const a = corner(i);
    outer.push(v(rimOuter * Math.cos(a), rimOuter * Math.sin(a), depth));
    inner.push(v(ri * Math.cos(a), ri * Math.sin(a), depth));
  }
  for (let i = 0; i < 6; i++) { const a = corner(i); deep.push(v(ri * Math.cos(a), ri * Math.sin(a), .04)); }
  for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; idx.push(outer[i], outer[j], inner[j], outer[i], inner[j], inner[i]); }
  for (let i = 0; i < 6; i++) { const j = (i + 1) % 6; idx.push(inner[i], inner[j], deep[j], inner[i], deep[j], deep[i]); }
  const wallCount = idx.length;
  const c = v(0, 0, .04);
  for (let i = 0; i < 6; i++) idx.push(c, deep[i], deep[(i + 1) % 6]);
  let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  g = g.toNonIndexed(); g.computeVertexNormals();
  g.addGroup(0, wallCount, 0); g.addGroup(wallCount, idx.length - wallCount, 1);
  return g;
}
function hexDisc(r, dome = 0) {
  const g = new T.CircleGeometry(r, 6); g.rotateZ(Math.PI / 2 - 0);   // corners up
  if (dome) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const d = Math.hypot(p.getX(i), p.getY(i)) / r; p.setZ(i, dome * (1 - d * d)); } g.computeVertexNormals(); }
  return g;
}

/** Round → hexagon morphing cell (used at the growing edge and on the compare board). */
export function morphCellGeometry({depth = DEPTH, circleOuter = .405, circleInner = .335, hexOuter = W / 2, wall = .05, segments = 36} = {}) {
  const ring = (rad) => Array.from({length: segments}, (_, j) => { const th = Math.PI / 2 + j * 2 * Math.PI / segments; return [th, rad(th)]; });
  const base = [], target = [], idx = [];
  const shapes = {
    co: ring(() => circleOuter), ci: ring(() => circleInner),
    ho: ring(th => hexRadius(th, hexOuter * .995)), hi: ring(th => hexRadius(th, hexOuter - wall)),
  };
  const push = (k1, k2, z) => { const idx0 = base.length / 3;
    for (let j = 0; j < segments; j++) {
      const [th, r1] = shapes[k1][j], [, r2] = shapes[k2][j];
      base.push(r1 * Math.cos(th), r1 * Math.sin(th), z); target.push(r2 * Math.cos(th), r2 * Math.sin(th), z);
    } return idx0; };
  const oF = push('co', 'ho', depth), iF = push('ci', 'hi', depth), oB = push('co', 'ho', 0), iB = push('ci', 'hi', .04);
  for (let j = 0; j < segments; j++) {
    const k = (j + 1) % segments;
    idx.push(oF + j, oF + k, iF + k, oF + j, iF + k, iF + j);   // front rim
    idx.push(oB + j, oB + k, oF + k, oB + j, oF + k, oF + j);   // outer wall (visible while round)
    idx.push(iF + j, iF + k, iB + k, iF + j, iB + k, iB + j);   // inner wall
  }
  let g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(base, 3)); g.setIndex(idx);
  const t = new T.BufferGeometry(); t.setAttribute('position', new T.Float32BufferAttribute(target, 3)); t.setIndex(idx);
  g = g.toNonIndexed(); const tg = t.toNonIndexed(); g.computeVertexNormals(); tg.computeVertexNormals();
  g.morphAttributes.position = [tg.attributes.position]; g.morphAttributes.normal = [tg.attributes.normal];
  return g;
}

function outlineShape(scale = 1, dx = 0) {
  const s = new T.Shape(), pts = [];
  for (let y = COMB.top; y >= COMB_BOTTOM; y -= .5) pts.push([COMB.x + dx + combHalfWidth(y) * scale, y]);
  pts.push([COMB.x + dx, COMB_BOTTOM]);
  for (let y = COMB_BOTTOM + .5; y <= COMB.top; y += .5) pts.push([COMB.x + dx - combHalfWidth(y) * scale, y]);
  s.moveTo(...pts[0]); for (const p of pts.slice(1)) s.lineTo(...p); s.closePath();
  return s;
}
function texturedSlab(parent, shape, z, thickness, honey) {
  const tex = combFace(honey).clone(); tex.needsUpdate = true; tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(1 / 16, 1 / 16);
  const g = new T.ExtrudeGeometry(shape, {depth: thickness, bevelEnabled: false, curveSegments: 4});
  return mesh(parent, g, [new T.MeshStandardMaterial({map: tex, roughness: .55, metalness: 0}), mat(0xc58a26, .6, 0)], [0, 0, z]);
}

export function buildComb(scene) {
  const group = new T.Group(); group.name = 'comb'; scene.add(group);
  // midrib of comb A (plain wax behind the cells, textured back face) + combs B/C
  const midrib = mesh(group, new T.ExtrudeGeometry(outlineShape(1.0), {depth: .34, bevelEnabled: false, curveSegments: 4}), mat(0x8f5b14, .7, 0), [0, 0, -.31]);
  texturedSlab(group, outlineShape(.93, 1), -2.9, .9, true);
  texturedSlab(group, outlineShape(.86, -1), -5.7, .9, false);
  // wax fillets where the combs grip the branch
  for (const [z, s] of [[.2, 1], [-2.45, .93], [-5.25, .86]]) {
    const f = mesh(group, new T.CylinderGeometry(1, 1, COMB.hw * 2 * s, 12), mat(0xd9a640, .6, 0), [COMB.x, COMB.top + .6, z], [1.1, 1, .9]);
    f.rotation.z = Math.PI / 2;
  }

  // lattice
  const cells = [];
  for (const {col, row, x, y} of latticeCells()) {
    const k = hash(col + 500, row + 500, 41);
    const edge = (combHalfWidth(y) - Math.abs(x - COMB.x)) < 1.6 || y < COMB_BOTTOM + 4;
    let kind;
    if (edge) kind = k > .5 ? 'empty' : 'shallow';
    else if (row < 13) kind = k > .14 ? 'honeycap' : 'honey';
    else if (row < 19) kind = k > .55 ? 'pollen' : k > .3 ? 'honey' : 'empty';
    else kind = k > .3 ? 'brood' : k > .14 ? 'larva' : 'empty';
    cells.push({col, row, x, y, kind, k, puzzle: hexDistance(col, row, PUZZLE.col, PUZZLE.row) <= PUZZLE.radius,
      ring: hexDistance(col, row, PUZZLE.col, PUZZLE.row)});
  }
  // pantry block: emptied for the "biggest pantry" fill, then capped left → right
  for (const c of cells) {
    c.pantry = isPantry(c);
    if (c.pantry) { c.kind = 'honeycap'; c.fillAt = TIMES.pantryFill + (c.x - 1) / 16.5 * 3.1 + hash(c.col, c.row, 5) * .35; }
  }
  // ending: 19 front cells around the logo source become the flying logo tiles
  const LOGO_SRC = {col: 0, row: 30};
  for (const c of cells) { c.logo = hexDistance(c.col, c.row, LOGO_SRC.col, LOGO_SRC.row) <= 2; }
  const n = cells.length;
  const waxMats = [new T.MeshStandardMaterial({color: 0xffffff, roughness: .5, metalness: 0}),
    new T.MeshStandardMaterial({color: 0xc0882c, roughness: .75, metalness: 0})];
  const rim = new T.InstancedMesh(cellGeometry(), waxMats, n); rim.name = 'comb-cells';
  rim.castShadow = false; rim.receiveShadow = true; group.add(rim);
  const glossy = new T.InstancedMesh(hexDisc(R * .86), new T.MeshStandardMaterial({color: 0xffffff, roughness: .18, metalness: .05, emissive: 0x8a4a00, emissiveIntensity: .45}), n);
  const matte = new T.InstancedMesh(hexDisc(R * .87, .05), new T.MeshStandardMaterial({color: 0xffffff, roughness: .8, metalness: 0}), n);
  // larvae only exist in larva cells: a compact instance list (zero-scaled instances still cost triangles)
  let nl = 0; for (const c of cells) c.li = c.kind === 'larva' ? nl++ : -1;
  const larvae = new T.InstancedMesh(new T.TorusGeometry(.17, .085, 6, 12, Math.PI * 1.6), mat(0xfbf6ea, .5, 0), Math.max(1, nl));
  for (const im of [glossy, matte, larvae]) { group.add(im); im.frustumCulled = false; }
  rim.frustumCulled = false;
  const M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), P = new T.Vector3(), C = new T.Color();
  const WAX = new T.Color(0xe9b84e), WAX_HI = new T.Color(0xffffff), HONEY = new T.Color(0xe39a19),
    CAP = new T.Color(0xf6dd93), BROOD = new T.Color(0xc99a5a);
  const POLLEN = [0xf28c1c, 0xf5c518, 0xd9452b, 0xe8e35a, 0xb8642a].map(c => new T.Color(c));
  const zero = new T.Matrix4().makeScale(0, 0, 0);
  const place = (im, i, x, y, z, s = 1, rot = 0) => { Q.setFromAxisAngle(new T.Vector3(0, 0, 1), rot); im.setMatrixAt(i, M.compose(P.set(x, y, z), Q, S.set(s, s, s))); };

  // growing-edge morph cells (science twist)
  const build = [];
  const buildGeo = morphCellGeometry();
  const warm = new T.MeshStandardMaterial({color: 0xf0c060, roughness: .45, metalness: 0, emissive: 0xff7a10, emissiveIntensity: 0});
  for (let dr = -BUILD_RADIUS; dr <= BUILD_RADIUS; dr++) for (let dc = -BUILD_RADIUS - 1; dc <= BUILD_RADIUS + 1; dc++) {
    const col = BUILD.col + dc, row = BUILD.row + dr, d = hexDistance(col, row, BUILD.col, BUILD.row);
    if (d > BUILD_RADIUS) continue;
    const [x, y] = cellCenter(col, row), m = mesh(group, buildGeo, warm, [x, y, 0]);
    m.morphTargetInfluences = [0]; m.name = 'build-cell';
    const floor = mesh(group, hexDisc(.4), mat(0x9a6416, .75, 0), [x, y, .045]);
    build.push({m, floor, d, x, y, col, row, seed: hash(col, row, 9)});
  }
  // a tiny thermometer pinned at the edge (warm, soft wax)
  const thermo = new T.Group(); group.add(thermo);
  const [bx, by] = cellCenter(BUILD.col, BUILD.row);
  thermo.position.set(bx + 3.4, by + .4, .9);
  mesh(thermo, new T.CylinderGeometry(.09, .09, 1.6, 12), new T.MeshStandardMaterial({color: 0xffffff, transparent: true, opacity: .55, roughness: .1}), [0, .8, 0]);
  ball(thermo, mat(0xd8322a, .4, 0), [0, 0, 0], .17);
  const mercury = mesh(thermo, new T.CylinderGeometry(.05, .05, 1, 10), new T.MeshStandardMaterial({color: 0xd8322a, roughness: .4}), [0, .1, 0]);
  for (let i = 0; i < 5; i++) box(thermo, mat(0x333333, .5, 0), [.1, .3 + i * .28, 0], [.06, .02, .02]);

  // crawling workers (instanced) — every bee a pure function of t
  const crowd = swarm(group, 120);
  const homes = [];
  for (let i = 0; homes.length < 110 && i < 4000; i++) {
    const c = cells[Math.floor(hash(i, 3, 17) * n)];
    if (c.puzzle || c.pantry || c.logo || Math.abs(c.x - 24) < 3.5 && Math.abs(c.y - 199) < 3) continue;
    if (Math.abs(c.x - cellCenter(BUILD.col, BUILD.row)[0]) < 4.5 && c.y < COMB_BOTTOM + 7) continue;
    homes.push({x: c.x, y: c.y, s: hash(i, 4, 17), dive: hash(i, 5, 17) < .22});
  }
  const fwd = new T.Vector3(), up = new T.Vector3(0, 0, 1), at = new T.Vector3();

  return {
    group, cells, build, thermo, stats: {combCells: n, buildCells: build.length},
    logoCells: cells.filter(c => c.logo),
    puzzleArrivals: () => cells.filter(c => c.puzzle).map(c => TIMES.puzzle + c.ring * .32 + hash(c.col, c.row, 3) * .2),
    update(t) {
      const hookWave = t > TIMES.hookWave - .3 && t < TIMES.hookWave + 2.2;
      const sweep = t > TIMES.efficient - .2 && t < TIMES.efficient + 2.6;
      for (let i = 0; i < n; i++) {
        const c = cells[i];
        let s = 1, ox = 0, oy = 0, oz = 0, rot = 0;
        if (c.puzzle) {
          const ta = TIMES.puzzle + c.ring * .32 + hash(c.col, c.row, 3) * .2, u = clamp((t - (ta - .45)) / .45);
          if (t < ta - .45) s = 0;
          else { const e = 1 - Math.pow(1 - u, 3); oz = (1 - e) * 5; ox = (1 - e) * (hash(c.col, 1) - .5) * 4; oy = (1 - e) * 2.5; rot = (1 - e) * 2.2; }
        }
        if (c.logo && t > TIMES.logoLift) s = 0;
        if (s === 0) { rim.setMatrixAt(i, zero); glossy.setMatrixAt(i, zero); matte.setMatrixAt(i, zero); if (c.li >= 0) larvae.setMatrixAt(c.li, zero); continue; }
        place(rim, i, c.x + ox, c.y + oy, oz, 1, rot);
        let glow = 0;
        if (hookWave) { const d = Math.hypot(c.x - 6, c.y - 214) - (t - TIMES.hookWave + .3) * 16; glow = Math.max(glow, Math.exp(-d * d / 6)); }
        if (sweep) { const d = (c.x - COMB.x) * .6 - (c.y - 205) - (t - TIMES.efficient - .2) * 26 + 34; glow = Math.max(glow, Math.exp(-d * d / 10)); }
        rim.setColorAt(i, C.copy(WAX).lerp(WAX_HI, glow * .9));
        // contents
        let kind = c.kind, fill = 1;
        if (c.pantry) { fill = clamp((t - c.fillAt) / .9); if (t < c.fillAt + 1.1) kind = fill > 0 ? 'honey' : 'empty'; }
        glossy.setMatrixAt(i, zero); matte.setMatrixAt(i, zero); if (c.li >= 0) larvae.setMatrixAt(c.li, zero);
        if (kind === 'honey') { place(glossy, i, c.x + ox, c.y + oy, oz + .08 + fill * (DEPTH - .16), 1, rot); glossy.setColorAt(i, HONEY); }
        else if (kind === 'honeycap') { place(matte, i, c.x + ox, c.y + oy, oz + DEPTH - .03, 1, rot); matte.setColorAt(i, C.copy(CAP).multiplyScalar(.92 + c.k * .12)); }
        else if (kind === 'pollen') { place(matte, i, c.x + ox, c.y + oy, oz + .24, 1, rot); matte.setColorAt(i, POLLEN[Math.floor(c.k * 97) % 5]); }
        else if (kind === 'brood') { place(matte, i, c.x + ox, c.y + oy, oz + DEPTH - .01, 1.02, rot); matte.setColorAt(i, C.copy(BROOD).multiplyScalar(.9 + c.k * .2)); }
        else if (kind === 'larva') { place(larvae, c.li, c.x + ox, c.y + oy, oz + .14, 1, c.k * 6); }
        else if (kind === 'shallow') { rim.setMatrixAt(i, M.compose(P.set(c.x, c.y, 0), Q.identity(), S.set(1, 1, .45))); }
      }
      for (const im of [rim, glossy, matte, larvae]) { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
      // growing edge: deepen (bees build), warm and soften, then settle to hexagons
      const deepen = ramp(TIMES.buildCells - .3, TIMES.buildCells + 2.4, t);
      const heat = ramp(TIMES.warmWax - .4, TIMES.warmWax + .8, t) * (1 - ramp(TIMES.hexSettle + 1.6, TIMES.hexSettle + 3.4, t));
      const settle = smooth(clamp((t - TIMES.hexSettle) / 1.9));
      warm.emissiveIntensity = heat * .55;
      warm.color.setHex(0xf0c060).lerp(new T.Color(0xffd68a), heat * .5);
      for (const b of build) {
        const start = .25 + .1 * b.d;
        const depth = Math.max(.12, start + (1 - start) * clamp(deepen * 1.3 - b.d * .12));
        const wobble = heat * (1 - settle) * .035 * Math.sin(t * 5.3 + b.seed * 9);
        b.m.scale.set(1 + wobble, 1 - wobble, depth);
        b.m.morphTargetInfluences[0] = clamp(settle * 1.15 - b.d * .08 - b.seed * .05);
      }
      mercury.scale.y = .25 + 1.15 * ramp(TIMES.warmWax - .6, TIMES.warmWax + .9, t);
      mercury.position.y = .1 + mercury.scale.y * .5;
      thermo.visible = t > TIMES.buildCells - 2 && t < TIMES.payoff;
      // workers crawling over the comb
      crowd.begin();
      homes.forEach((h, i) => {
        if (h.dive) {   // head-first in a cell, abdomen sticking out, wiggling
          at.set(h.x, h.y, DEPTH + .1 + Math.sin(t * 6 + i) * .04);
          crowd.add(at, fwd.set(0, 0, -1), new T.Vector3(0, 1, 0), {t});
          return;
        }
        const w = .35 + h.s * .4, ph = h.s * 40;
        const dx = Math.sin(t * w * .7 + ph) * 1.6, dy = Math.sin(t * w * .53 + ph * 1.7) * 1.2;
        const vx = Math.cos(t * w * .7 + ph) * 1.6 * w * .7, vy = Math.cos(t * w * .53 + ph * 1.7) * 1.2 * w * .53;
        at.set(h.x + dx, h.y + dy, DEPTH + .2);
        crowd.add(at, fwd.set(vx, vy, 0).normalize(), up, {t, wing: 0});
      });
      crowd.end();
    },
  };
}
