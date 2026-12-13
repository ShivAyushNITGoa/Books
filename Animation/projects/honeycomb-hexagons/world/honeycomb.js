// Honeycomb World Assembler — delegates to canyon.js + 6 dedicated zone modules
import * as THREE from 'three';
import { createBeeswaxMaterial, createLiquidHoneyMaterial, createWoodMaterial } from './materials.js';
import { buildCanyonAndSwarm } from './canyon.js';
import { buildZone1Meadow } from './zones/zone1-meadow.js';
import { buildZone2Geometry } from './zones/zone2-geometry.js';
import { buildZone3Pantry } from './zones/zone3-pantry.js';
import { buildZone4WaxPhysics } from './zones/zone4-wax-physics.js';
import { buildZone5Cathedral } from './zones/zone5-cathedral.js';
import { buildZone6Outro } from './zones/zone6-outro.js';

function buildContourPoints(radius, morph, steps = 48) {
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2 - Math.PI / 6;
    const sector = ((a + Math.PI / 6) % (Math.PI / 3) + Math.PI / 3) % (Math.PI / 3) - Math.PI / 6;
    const hexR = (radius * Math.cos(Math.PI / 6)) / Math.cos(sector);
    const r = radius * (1 - morph) + hexR * morph;
    pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r));
  }
  return pts;
}

export function makeRealisticHoneycombCell(radius, depth, waxMat, liquidHoneyMat, morph = 1, fillLevel = 0.65) {
  const group = new THREE.Group();
  const wallThickness = radius * 0.14;
  const outerShape = new THREE.Shape(buildContourPoints(radius, morph));
  const innerHole = new THREE.Path(buildContourPoints(radius - wallThickness, morph).reverse());
  outerShape.holes.push(innerHole);

  const wallGeo = new THREE.ExtrudeGeometry(outerShape, {
    depth, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.025, bevelSegments: 2,
  });
  wallGeo.center();
  group.add(new THREE.Mesh(wallGeo, waxMat));

  if (fillLevel > 0) {
    const poolShape = new THREE.Shape(buildContourPoints(radius - wallThickness * 0.96, morph));
    const pool = new THREE.Mesh(new THREE.ShapeGeometry(poolShape), liquidHoneyMat);
    // Clean z-offset prevents coplanar z-fighting flicker
    pool.position.z = -depth * 0.5 + depth * fillLevel + 0.02;
    group.add(pool);
  }
  return group;
}

export function buildHoneycombWorld(scene) {
  const ctx = {
    makeRealisticHoneycombCell,
    waxMat: createBeeswaxMaterial(),
    liquidHoneyMat: createLiquidHoneyMaterial(),
    warmWaxMat: new THREE.MeshPhysicalMaterial({
      color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.34,
      roughness: 0.28, metalness: 0.04, clearcoat: 0.6, envMapIntensity: 1.5
    }),
    woodFrameMat: createWoodMaterial('#9c6644'),
  };

  const canyon = buildCanyonAndSwarm(scene, ctx);
  const z1 = buildZone1Meadow(scene, ctx);
  const z2 = buildZone2Geometry(scene, ctx);
  buildZone3Pantry(scene, ctx);
  const z4 = buildZone4WaxPhysics(scene, ctx);
  const z5 = buildZone5Cathedral(scene, ctx);
  const z6 = buildZone6Outro(scene, ctx);

  return { ...canyon, ...z1, ...z2, ...z4, ...z5, ...z6 };
}
