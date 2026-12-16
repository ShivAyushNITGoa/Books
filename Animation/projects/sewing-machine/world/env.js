// Image-based lighting for the metals: a tiny procedural "lobby" (warm walls, bright
// ceiling light panels, darker floor) pre-filtered once with PMREM. Blurred on
// purpose — soft reflections read as polished steel/brass without specular sparkle.
import {T} from './kit.js';

export function applyEnvironment(renderer, scene, intensity = .45) {
  const env = new T.Scene();
  const room = new T.Mesh(new T.BoxGeometry(30, 9, 30), new T.MeshBasicMaterial({side: T.BackSide, vertexColors: true}));
  // vertex colours: floor darker, walls warm, ceiling light
  const pos = room.geometry.attributes.position, col = new Float32Array(pos.count * 3), c = new T.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    c.set(y > 0 ? 0xf3ece0 : 0x8f8274); col.set([c.r, c.g, c.b], i * 3);
  }
  room.geometry.setAttribute('color', new T.BufferAttribute(col, 3)); env.add(room);
  const panelM = new T.MeshBasicMaterial({color: new T.Color(4, 3.8, 3.4)});
  for (const x of [-9, -3, 3, 9]) for (const z of [-8, 0, 8]) { const p = new T.Mesh(new T.PlaneGeometry(2.4, 1.2), panelM); p.rotation.x = Math.PI / 2; p.position.set(x, 4.4, z); env.add(p); }
  const wallM = new T.MeshBasicMaterial({color: new T.Color(1.4, 1.25, 1.0)});
  for (const [x, z, ry] of [[0, -14.9, 0], [0, 14.9, Math.PI], [-14.9, 0, Math.PI / 2], [14.9, 0, -Math.PI / 2]]) { const w = new T.Mesh(new T.PlaneGeometry(22, 2.2), wallM); w.position.set(x, 1.5, z); w.rotation.y = ry; env.add(w); }
  const pm = new T.PMREMGenerator(renderer);
  const rt = pm.fromScene(env, .035);
  scene.environment = rt.texture; scene.environmentIntensity = intensity;
  pm.dispose();
  return rt;
}
