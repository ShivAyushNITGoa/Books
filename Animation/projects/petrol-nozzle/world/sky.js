/** Daytime sky dome, sun, haze — one environment for the whole take. */
import {T, fresh, canvasTex} from './kit.js';

export function buildSky(scene, renderer) {
  const tex = canvasTex('day-sky', 1024, 512, (g, W, H) => {
    const grad = g.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#3f7fd4');
    grad.addColorStop(0.45, '#7db3ea');
    grad.addColorStop(0.72, '#b9d7f2');
    grad.addColorStop(1, '#e2eef7');
    g.fillStyle = grad; g.fillRect(0, 0, W, H);
    // deterministic fair-weather cumulus
    let seed = 20260125;
    const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    for (let i = 0; i < 14; i++) {
      const cx = rnd() * W, cy = H * (0.30 + rnd() * 0.34), s = 26 + rnd() * 60;
      g.globalAlpha = 0.55 + rnd() * 0.4;
      for (let p = 0; p < 6; p++) {
        const px = cx + (rnd() - 0.5) * s * 2.4, py = cy + (rnd() - 0.5) * s * 0.7;
        const pr = s * (0.35 + rnd() * 0.5);
        const puff = g.createRadialGradient(px, py, 0, px, py, pr);
        puff.addColorStop(0, 'rgba(255,255,255,0.95)');
        puff.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = puff;
        g.beginPath(); g.arc(px, py, pr, 0, Math.PI * 2); g.fill();
      }
    }
    g.globalAlpha = 1;
    // sun glow, south-east (matches the key light direction)
    const sun = g.createRadialGradient(W * 0.74, H * 0.22, 4, W * 0.74, H * 0.22, 130);
    sun.addColorStop(0, 'rgba(255,252,236,1)');
    sun.addColorStop(0.18, 'rgba(255,246,214,0.85)');
    sun.addColorStop(1, 'rgba(255,246,214,0)');
    g.fillStyle = sun;
    g.beginPath(); g.arc(W * 0.74, H * 0.22, 130, 0, Math.PI * 2); g.fill();
  });
  const dome = new T.Mesh(
    new T.SphereGeometry(240, 32, 16),
    fresh({map: tex, side: T.BackSide, roughness: 1, metalness: 0, fog: false}),
  );
  scene.add(dome);

  scene.fog = new T.FogExp2(0xcfe0ee, 0.0052);

  const hemi = new T.HemisphereLight(0xcfe4ff, 0x9aa288, 0.8);
  scene.add(hemi);
  // sun high from the south: front-lights the hero south faces and keeps the
  // canopy's shadow off the car's rear/filler (it lands z ≤ −8.5)
  const sunLight = new T.DirectionalLight(0xfff3e0, 2.2);
  sunLight.position.set(12, 56, 50);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.left = -45; sunLight.shadow.camera.right = 45;
  sunLight.shadow.camera.top = 45; sunLight.shadow.camera.bottom = -45;
  sunLight.shadow.camera.far = 200;
  sunLight.shadow.bias = -0.0006;
  scene.add(sunLight);

  // Image-based lighting: metal parts (nozzle shell, steel internals) render
  // black without an environment to reflect. Day gradient: blue sky, light ground.
  const envTex = canvasTex('env-equirect', 256, 128, (g, W, H) => {
    const grad = g.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#4d86d6');
    grad.addColorStop(0.5, '#9cc4ec');
    grad.addColorStop(0.58, '#d9e8f4');
    grad.addColorStop(1, '#6f7464');
    g.fillStyle = grad; g.fillRect(0, 0, W, H);
    // sun patch + warm bounce off the forecourt
    g.fillStyle = 'rgba(255,250,230,0.9)';
    g.beginPath(); g.ellipse(W * 0.74, H * 0.24, 26, 14, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,236,200,0.30)';
    g.beginPath(); g.ellipse(W * 0.35, H * 0.72, 70, 20, 0, 0, Math.PI * 2); g.fill();
  });
  envTex.mapping = T.EquirectangularReflectionMapping;
  const pmrem = new T.PMREMGenerator(renderer);
  const envRT = pmrem.fromEquirectangular(envTex);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 1.0;
  pmrem.dispose();

  return {dome, update() {}};
}
