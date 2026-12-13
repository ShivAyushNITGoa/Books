// Zone 6 (z = -182): Mr. Syn Branded Sanctuary with Attached Circular Mascot Logo
import * as THREE from 'three';

export function buildZone6Outro(scene, { makeRealisticHoneycombCell, waxMat, liquidHoneyMat }) {
  const z6 = new THREE.Group();
  z6.position.set(0, 0, -182);

  const logoTex = new THREE.TextureLoader().load('./assets/mr-syn-logo.png');
  logoTex.colorSpace = THREE.SRGBColorSpace;

  const synOuter = makeRealisticHoneycombCell(3.3, 0.65, waxMat, liquidHoneyMat, 1, 0.0);
  const synInner = new THREE.Mesh(
    new THREE.CircleGeometry(2.55, 64),
    new THREE.MeshBasicMaterial({ map: logoTex, polygonOffset: true, polygonOffsetFactor: -1 })
  );
  synInner.position.z = 0.52;

  const synRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.65, 0.08, 12, 6),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  synRing.rotation.z = Math.PI / 6;

  z6.add(synOuter, synInner, synRing);
  scene.add(z6);
  return { z6, synOuter, synInner, synRing };
}
