import * as T from '../../../engine/vendor/three.module.js';
import {noise, hash, mix, ramp, smooth, clamp} from '../direction/math.js';

export const LAKE_CENTER = [0, 0];
export const WATER_RADIUS = 272;      // shoreline of the crater lake
export const BED_DEPTH = -58;         // deepest point of the lake bed
export const RIM_ANGLE_SW = 3.93;     // south-west valley gap (rad)
export const RIM_ANGLE_NE = -0.79;    // north-east valley gap (rad)

function angDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}
/** 1 inside a valley gap, 0 on solid rim — gaps sit exactly on village routes. */
export function gapFactor(x, z) {
  const d = Math.hypot(x, z * 1.06);
  const ang = Math.atan2(z, x);
  const g = Math.max(
    Math.exp(-((angDiff(ang, RIM_ANGLE_SW) / 0.38) ** 2)),
    Math.exp(-((angDiff(ang, RIM_ANGLE_NE) / 0.38) ** 2)));
  return d > 250 ? g * (1 - ramp(720, 1150, d)) : 0;
}

export function heightAt(x, z) {
  const d = Math.hypot(x, z * 1.06);
  // Crater bowl: deepest at the centre, meeting the shoreline at WATER_RADIUS.
  const u = clamp(d / 290);
  const bed = BED_DEPTH * (1 - u * u) * (1 - u * 0.15);
  // Outer land: rolling ground that falls away from the crater, with two
  // valleys cut through the rim so the heavier-than-air cloud has a route out.
  const gap = gapFactor(x, z);
  const rim = 70 * Math.exp(-(((d - 370) / 100) ** 2)) * (1 - 0.9 * gap);
  let outer = 16 + 30 * noise(x / 300, z / 300) + 18 * Math.exp(-(((d - 520) / 240) ** 2));
  outer -= 42 * gap * ramp(380, 950, d);
  const land = outer + rim;
  return mix(bed, land, ramp(255, 330, d));
}

export const SECTION = Object.freeze({
  x: 0, z: 620, base: heightAt(0, 620), width: 340, height: 70, faceZ: 623.1, depth: 6,
});
export const SECTION_BANDS = Object.freeze([
  {name: 'surface', y0: heightAt(0, 620) + 64, y1: heightAt(0, 620) + 70, color: '#7fb7c9'},
  {name: 'upper', y0: heightAt(0, 620) + 48, y1: heightAt(0, 620) + 64, color: '#4e93ad'},
  {name: 'thermo', y0: heightAt(0, 620) + 40, y1: heightAt(0, 620) + 48, color: '#2f6f88'},
  {name: 'deep', y0: heightAt(0, 620) + 4, y1: heightAt(0, 620) + 40, color: '#173f55'},
  {name: 'bed', y0: heightAt(0, 620), y1: heightAt(0, 620) + 4, color: '#12283a'},
]);
export const BOTTLE = Object.freeze({x: 120, z: 700, base: heightAt(120, 700), r: 6.5, h: 30});
export const PIPES = Object.freeze({x: 120, z: -140});
export const VILLAGE_SW = Object.freeze({x: -350, z: -350, ground: heightAt(-350, -350)});
export const VILLAGE_NE = Object.freeze({x: 365, z: -370, ground: heightAt(365, -370)});

export function buildGeography(scene, k) {
  function axis(low, high, denseLow, denseHigh, extra = []) {
    const values = new Set(extra);
    for (let v = low; v <= high; v += 110) values.add(v);
    for (let v = denseLow; v <= denseHigh; v += 22) values.add(v);
    return [...values].sort((a, b) => a - b);
  }
  const xs = axis(-1500, 1500, -560, 560, [-176, -164, 164, 176, -40, 40]);
  const zs = axis(-1500, 1500, -560, 560, [612, 624, 636, 700, 712]);
  const positions = [], colors = [], indices = [], color = new T.Color();
  for (let iz = 0; iz < zs.length; iz++) {
    for (let ix = 0; ix < xs.length; ix++) {
      const x = xs[ix], z = zs[iz], h = heightAt(x, z);
      positions.push(x, h, z);
      const d = Math.hypot(x, z * 1.06);
      color.set(d < 290 ? '#27535f' : d < 330 ? '#8fa583' : gapFactor(x, z) > 0.5 ? '#8d9a63' : '#77904f');
      color.multiplyScalar(0.93 + noise(x / 130, z / 130) * 0.14);
      colors.push(color.r, color.g, color.b);
      if (ix < xs.length - 1 && iz < zs.length - 1) {
        const i = iz * xs.length + ix, n = i + xs.length;
        indices.push(i, n, i + 1, i + 1, n, n + 1);
      }
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices); geometry.computeVertexNormals();
  const terrain = new T.Mesh(geometry, new T.MeshPhongMaterial({vertexColors: true, shininess: 1}));
  terrain.name = 'Crater terrain, lake bed and two valley gaps'; scene.add(terrain);

  // Regional trees on the outer slopes, clear of the lake, the villages, the
  // section wall and the camera routes.
  const cone = new T.ConeGeometry(1, 1, 6), trunk = new T.CylinderGeometry(0.09, 0.13, 1, 5);
  const trees = [];
  for (let i = 0; i < 2400; i++) {
    const x = -1400 + hash(i, 0) * 2800, z = -1400 + hash(i, 1) * 2800;
    const d = Math.hypot(x, z * 1.06);
    if (d < 420 || gapFactor(x, z) > 0.45) continue;
    if (Math.hypot(x + 350, z + 350) < 150 || Math.hypot(x - 365, z + 370) < 130) continue;
    if (z > 560 && z < 780 && Math.abs(x) < 260) continue;
    trees.push({x, z, y: heightAt(x, z), h: 7 + hash(i, 2) * 12});
  }
  const leaf = new T.InstancedMesh(cone, k.material('#557448'), trees.length);
  const bark = new T.InstancedMesh(trunk, k.M.wood, trees.length);
  const dummy = new T.Object3D();
  trees.forEach((tree, i) => {
    dummy.position.set(tree.x, tree.y + tree.h * 0.65, tree.z);
    dummy.scale.set(tree.h * 0.27, tree.h * 0.75, tree.h * 0.27); dummy.updateMatrix(); leaf.setMatrixAt(i, dummy.matrix);
    dummy.position.y = tree.y + tree.h * 0.28; dummy.scale.set(tree.h * 0.27, tree.h * 0.56, tree.h * 0.27);
    dummy.updateMatrix(); bark.setMatrixAt(i, dummy.matrix);
  });
  leaf.computeBoundingSphere(); bark.computeBoundingSphere(); scene.add(leaf, bark);
  return {terrain, trees: trees.length, stats: {
    worldWidthMeters: 3000, sharedLandAndSeabed: true, regionalTrees: trees.length,
    lakeBedDepthMeters: -heightAt(0, 0), waterRadiusMeters: WATER_RADIUS,
    rimHeightMeters: heightAt(0, 370), valleyGapDepthMeters: -heightAt(-470, -465),
  }};
}
