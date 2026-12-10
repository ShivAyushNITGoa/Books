import * as THREE from '../../../../engine/vendor/three.module.js';
import { box, sphere, rod } from './primitives.js';
import { batchStaticMeshes } from './batching.js';

// Stylized articulated figures and prop rigs. Each builder returns a Group
// whose `userData` exposes the animated pivots so a director can drive them.
// Materials are created internally; pass your own by pre-building the group is
// not supported — keep these as self-contained "character" assets.

const CHAR_COLORS = {
  shirt: 0xbc794d,
  skin: 0xcda887,
  hat: 0xcbb88c,
  dark: 0x2c3435,
  tripod: 0x404442,
  metal: 0xa3a9a0,
};

function charMat(color, roughness = 0.85, metalness = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

/**
 * A simple articulated researcher figure: torso, head, two arms (each a
 * pivoted group for gesturing), and legs. The arms are exposed in
 * `group.userData.arms` for animation.
 *
 * @param {THREE.Scene} scene
 * @param {number} x,z  Ground position.
 * @returns {THREE.Group}  With `userData.arms = [leftArm, rightArm]`.
 */
export function researcher(scene, x, z) {
  const shirt = charMat(CHAR_COLORS.shirt);
  const skin = charMat(CHAR_COLORS.skin);
  const hat = charMat(CHAR_COLORS.hat);
  const dark = charMat(CHAR_COLORS.dark);

  const g = new THREE.Group();
  g.position.set(x, 0, z);
  scene.add(g);
  const arms = [];

  // Torso
  box(g, 0.55, 0.9, 0.35, 0, 1.27, 0, shirt);
  // Shoulder band
  box(g, 0.58, 0.16, 0.37, 0, 1.30, 0.005, hat);
  // Head
  sphere(g, 0.25, 0, 1.99, 0, skin);
  // Eyes
  for (const ex of [-0.08, 0.08]) sphere(g, 0.027, ex, 2.01, 0.23, dark);
  // Hat
  sphere(g, 0.27, 0, 2.18, 0, hat);
  box(g, 0.64, 0.07, 0.42, 0, 2.13, 0, hat);

  // Arms + legs per side
  for (const side of [-1, 1]) {
    // Leg
    rod(g, [side * 0.17, 0.84, 0], [side * 0.19, 0.18, 0], 0.11, dark);
    box(g, 0.24, 0.14, 0.38, side * 0.19, 0.07, 0.05, dark);
    // Arm pivot group (animated)
    const arm = new THREE.Group();
    arm.position.set(side * 0.29, 1.6, 0);
    g.add(arm);
    rod(arm, [0, 0, 0], [side * 0.16, -0.47, 0.1], 0.095, shirt);
    sphere(arm, 0.10, side * 0.16, -0.50, 0.1, skin);
    arms.push(arm);
  }

  batchStaticMeshes(g);
  g.userData.arms = arms;
  return g;
}

/**
 * A tripod-mounted camera rig: three legs, a body box, and a lens cylinder.
 * Used as a prop for "observer" shots.
 *
 * @param {THREE.Scene} scene
 * @param {number} x,z  Ground position.
 * @returns {THREE.Group}
 */
export function tripodCamera(scene, x, z) {
  const tripod = charMat(CHAR_COLORS.tripod, 0.65, 0.3);
  const dark = charMat(CHAR_COLORS.dark);
  const metal = charMat(CHAR_COLORS.metal, 0.42, 0.55);

  const g = new THREE.Group();
  g.position.set(x, 0, z);
  scene.add(g);

  // Three legs
  for (const [dx, dz] of [[-0.48, -0.28], [0.48, -0.28], [0, 0.52]]) {
    rod(g, [0, 1.45, 0], [dx, 0.02, dz], 0.045, tripod);
  }
  // Body
  box(g, 0.65, 0.38, 0.43, 0, 1.65, 0, dark);
  box(g, 0.4, 0.27, 0.14, 0, 1.64, 0.28, metal);
  // Lens
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.2, 16), dark);
  lens.rotation.x = Math.PI / 2;
  lens.position.set(0, 1.64, 0.4);
  g.add(lens);

  return g;
}
