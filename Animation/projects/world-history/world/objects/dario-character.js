// Dario-Reference Dimensional 3D Cartoon Character Rig
// Large pale rounded head, compact egg/bean torso, clustered hair cap, thin dark tubular limbs & attached facial marks
import * as THREE from '../../vendor/three.module.js';

export function createDarioCharacter3D({ shirtColor = 0x6366f1, hairColor = 0x5c3a21, scale = 1.0 } = {}) {
  const group = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf8f4ec, roughness: 0.72 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.65 });
  const limbMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.85 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 });

  // Compact bean/egg torso
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.28 * scale, 24, 24), shirtMat);
  torso.scale.set(0.95, 1.25, 0.85);
  torso.position.y = 0.72 * scale;
  group.add(torso);

  // Large pale rounded head
  const headGrp = new THREE.Group();
  headGrp.position.y = 1.32 * scale;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36 * scale, 32, 32), skinMat);
  headGrp.add(head);

  // Continuous scalp cap + clustered hair curls (front/side/back coherent)
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.37 * scale, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), hairMat);
  cap.position.y = 0.03 * scale;
  headGrp.add(cap);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const curl = new THREE.Mesh(new THREE.SphereGeometry(0.11 * scale, 12, 12), hairMat);
    curl.position.set(Math.cos(a) * 0.28 * scale, 0.24 * scale, Math.sin(a) * 0.28 * scale);
    headGrp.add(curl);
  }

  // Attached drawn-style facial marks (eyes + minimal mouth) on curved front of head
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const eL = new THREE.Mesh(new THREE.SphereGeometry(0.035 * scale, 10, 10), eyeMat);
  eL.position.set(-0.11 * scale, 0.02 * scale, 0.34 * scale);
  const eR = new THREE.Mesh(new THREE.SphereGeometry(0.035 * scale, 10, 10), eyeMat);
  eR.position.set(0.11 * scale, 0.02 * scale, 0.34 * scale);
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.11 * scale, 0.022 * scale, 0.02 * scale), eyeMat);
  mouth.position.set(0, -0.12 * scale, 0.34 * scale);
  headGrp.add(eL, eR, mouth);
  group.add(headGrp);

  // Thin dark tubular arms & legs + spherical hands & rounded shoes
  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * scale, 0.03 * scale, 0.52 * scale, 10), limbMat);
  armL.position.set(-0.30 * scale, 0.72 * scale, 0); armL.rotation.z = 0.28;
  const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * scale, 0.03 * scale, 0.52 * scale, 10), limbMat);
  armR.position.set(0.30 * scale, 0.72 * scale, 0); armR.rotation.z = -0.28;
  const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.032 * scale, 0.032 * scale, 0.44 * scale, 10), limbMat);
  legL.position.set(-0.11 * scale, 0.22 * scale, 0);
  const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.032 * scale, 0.032 * scale, 0.44 * scale, 10), limbMat);
  legR.position.set(0.11 * scale, 0.22 * scale, 0);
  const shoeL = new THREE.Mesh(new THREE.SphereGeometry(0.075 * scale, 12, 12), shoeMat);
  shoeL.scale.set(0.9, 0.65, 1.35); shoeL.position.set(-0.11 * scale, 0.04 * scale, 0.04 * scale);
  const shoeR = new THREE.Mesh(new THREE.SphereGeometry(0.075 * scale, 12, 12), shoeMat);
  shoeR.scale.set(0.9, 0.65, 1.35); shoeR.position.set(0.11 * scale, 0.04 * scale, 0.04 * scale);
  group.add(armL, armR, legL, legR, shoeL, shoeR);

  return {
    group,
    update(t) {
      headGrp.rotation.y = Math.sin(t * 1.4) * 0.16;
      headGrp.rotation.z = Math.sin(t * 0.9) * 0.06;
      armR.rotation.z = -0.28 - Math.abs(Math.sin(t * 1.8)) * 0.35;
    }
  };
}
