/** Night sky dome, moon, fog — one environment for the whole take. */
import {T, fresh, canvasTex, mat} from './kit.js';

export function buildSky(scene, renderer) {
  const tex = canvasTex('night-sky', 1024, 512, (g, W, H) => {
    const grad = g.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#05070f');
    grad.addColorStop(0.55, '#0b1226');
    grad.addColorStop(0.82, '#152138');
    grad.addColorStop(1, '#1b2a3e');
    g.fillStyle = grad; g.fillRect(0, 0, W, H);
    // deterministic stars
    let seed = 12345;
    const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    for (let i = 0; i < 340; i++) {
      const x = rnd() * W, y = rnd() * H * 0.7, r = rnd() * 1.3 + 0.3;
      g.globalAlpha = 0.25 + rnd() * 0.7;
      g.fillStyle = i % 9 ? '#dfe8ff' : '#ffe9c4';
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
  });
  const dome = new T.Mesh(
    new T.SphereGeometry(240, 32, 16),
    fresh({map: tex, side: T.BackSide, roughness: 1, metalness: 0, fog: false}),
  );
  scene.add(dome);

  const moon = new T.Mesh(new T.SphereGeometry(4.5, 20, 12), fresh({
    color: 0xf4f0dd, emissive: 0xf4f0dd, emissiveIntensity: 0.9, toneMapped: false, fog: false,
  }));
  moon.position.set(-70, 90, -140);
  scene.add(moon);

  scene.fog = new T.FogExp2(0x0c1322, 0.0075);

  const hemi = new T.HemisphereLight(0x8fa8d8, 0x14161c, 0.9);
  scene.add(hemi);
  const moonLight = new T.DirectionalLight(0xbfd0ff, 1.15);
  moonLight.position.set(-40, 60, -50);
  moonLight.castShadow = true;
  moonLight.shadow.mapSize.set(2048, 2048);
  moonLight.shadow.camera.left = -45; moonLight.shadow.camera.right = 45;
  moonLight.shadow.camera.top = 45; moonLight.shadow.camera.bottom = -45;
  moonLight.shadow.camera.far = 200;
  moonLight.shadow.bias = -0.0006;
  scene.add(moonLight);

  // Image-based lighting: metal parts (nozzle shell, steel internals) render
  // black without an environment to reflect. Night gradient + warm lamp patches.
  const envTex = canvasTex('env-equirect', 256, 128, (g, W, H) => {
    const grad = g.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#0a1226');
    grad.addColorStop(0.5, '#141f36');
    grad.addColorStop(0.62, '#1d2740');
    grad.addColorStop(1, '#0b0d12');
    g.fillStyle = grad; g.fillRect(0, 0, W, H);
    // warm pools where the station and exhibit lights sit
    g.fillStyle = 'rgba(255,214,150,0.5)';
    g.beginPath(); g.ellipse(W * 0.30, H * 0.66, 46, 16, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,226,190,0.42)';
    g.beginPath(); g.ellipse(W * 0.72, H * 0.62, 40, 14, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(150,190,255,0.30)';
    g.beginPath(); g.ellipse(W * 0.55, H * 0.30, 60, 24, 0, 0, Math.PI * 2); g.fill();
  });
  envTex.mapping = T.EquirectangularReflectionMapping;
  const pmrem = new T.PMREMGenerator(renderer);
  const envRT = pmrem.fromEquirectangular(envTex);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 1.0;
  pmrem.dispose();

  return {dome, moon, update() {}};
}
