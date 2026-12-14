/**
 * Daytime sky — FROM SCRATCH (pass 10): azure-to-ivory vault with lenticular
 * cloud bands (no cumulus puffs), warm south-east sun, hazy teal ridges, and
 * the same proven contrast rig: strong warm key + restrained cool fill.
 */
import {T, fresh, canvasTex, rng} from './kit.js';

export function buildSky(scene, renderer) {
  /* ── sky vault ─────────────────────────────────────────────────────── */
  const tex = canvasTex('day-sky-v3', 1024, 512, (g, W, H) => {
    const grad = g.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0.00, '#1c56c4');
    grad.addColorStop(0.34, '#3f86da');
    grad.addColorStop(0.62, '#8dc0ea');
    grad.addColorStop(0.84, '#d8e6f0');
    grad.addColorStop(1.00, '#f2ecdc');
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);

    const rnd = rng(20261125);
    // thin cirrus hairs, high up
    g.globalAlpha = 0.45;
    for (let i = 0; i < 14; i++) {
      const y = H * (0.04 + rnd() * 0.16), len = 160 + rnd() * 300;
      const x = rnd() * W;
      const streak = g.createLinearGradient(x, 0, x + len, 0);
      streak.addColorStop(0, 'rgba(255,255,255,0)');
      streak.addColorStop(0.5, 'rgba(255,255,255,0.6)');
      streak.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = streak;
      g.fillRect(x, y, len, 2 + rnd() * 3);
    }
    g.globalAlpha = 1;

    // lenticular cloud bands — long soft lenses, NOT puffs (new silhouette)
    for (let i = 0; i < 7; i++) {
      const cx = rnd() * W, cy = H * (0.20 + rnd() * 0.24);
      const rx = 90 + rnd() * 170, ry = 9 + rnd() * 13;
      const lens = g.createRadialGradient(cx, cy, 0, cx, cy, rx);
      lens.addColorStop(0, 'rgba(255,255,255,0.92)');
      lens.addColorStop(0.55, 'rgba(250,252,255,0.55)');
      lens.addColorStop(1, 'rgba(248,251,255,0)');
      g.fillStyle = lens;
      g.save();
      g.translate(cx, cy);
      g.scale(1, ry / rx);
      g.beginPath();
      g.arc(0, 0, rx, 0, Math.PI * 2);
      g.fill();
      g.restore();
      // soft underside shade for depth
      const under = g.createRadialGradient(cx, cy + ry * 0.7, 0, cx, cy + ry * 0.7, rx * 0.8);
      under.addColorStop(0, 'rgba(168,184,202,0.4)');
      under.addColorStop(1, 'rgba(168,184,202,0)');
      g.fillStyle = under;
      g.save();
      g.translate(cx, cy + ry * 0.7);
      g.scale(1, (ry * 0.6) / (rx * 0.8));
      g.beginPath();
      g.arc(0, 0, rx * 0.8, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    // sun: south-east, wide warm halo (matches the key light)
    const sx = W * 0.74, sy = H * 0.18;
    const glow = g.createRadialGradient(sx, sy, 4, sx, sy, 210);
    glow.addColorStop(0, 'rgba(255,254,246,1)');
    glow.addColorStop(0.10, 'rgba(255,248,226,0.92)');
    glow.addColorStop(0.42, 'rgba(255,243,210,0.35)');
    glow.addColorStop(1, 'rgba(255,243,210,0)');
    g.fillStyle = glow;
    g.beginPath();
    g.arc(sx, sy, 210, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#fffdf5';
    g.beginPath();
    g.arc(sx, sy, 22, 0, Math.PI * 2);
    g.fill();
  });
  const dome = new T.Mesh(
    new T.SphereGeometry(240, 40, 20),
    fresh({map: tex, side: T.BackSide, roughness: 1, metalness: 0, fog: false}),
  );
  scene.add(dome);

  /* ── distant ridges: hazy teal silhouettes close the horizon ───────── */
  const hillTex = canvasTex('hills-v2', 1024, 128, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    const rnd = rng(4711);
    for (const [band, col, yBase] of [
      [0, 'rgba(128,158,164,0.88)', H * 0.70],
      [1, 'rgba(94,128,124,0.95)', H * 0.87],
    ]) {
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(0, H);
      for (let x = 0; x <= W; x += 14) {
        const y = yBase - (Math.sin(x * 0.009 + band * 3.3) * 0.5 + 0.5) * H * 0.52
          - rnd() * H * 0.05;
        g.lineTo(x, y);
      }
      g.lineTo(W, H);
      g.closePath();
      g.fill();
    }
  });
  const hills = new T.Mesh(
    new T.CylinderGeometry(215, 215, 34, 48, 1, true),
    fresh({map: hillTex, side: T.BackSide, roughness: 1, fog: true,
      transparent: true, depthWrite: false}),
  );
  hills.position.y = 9;
  scene.add(hills);

  scene.fog = new T.FogExp2(0xd6e4ee, 0.0030);

  /* ── lighting: warm key, cool restrained fill ──────────────────────── */
  const hemi = new T.HemisphereLight(0xc3d9ff, 0x938c78, 0.4);
  scene.add(hemi);

  const sunLight = new T.DirectionalLight(0xfff1da, 2.65);
  sunLight.position.set(12, 56, 50);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.left = -45;
  sunLight.shadow.camera.right = 45;
  sunLight.shadow.camera.top = 45;
  sunLight.shadow.camera.bottom = -45;
  sunLight.shadow.camera.far = 200;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.02;
  scene.add(sunLight);

  const bounce = new T.DirectionalLight(0xcfe0f4, 0.32);
  bounce.position.set(-18, 22, -30);
  scene.add(bounce);

  /* ── image-based lighting for metals ───────────────────────────────── */
  const envTex = canvasTex('env-equirect-v3', 256, 128, (g, W, H) => {
    const grad = g.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#3772cc');
    grad.addColorStop(0.48, '#9cc6ee');
    grad.addColorStop(0.57, '#eef1f2');
    grad.addColorStop(0.72, '#d4cbb6');
    grad.addColorStop(1, '#6f6b5c');
    g.fillStyle = grad;
    g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,250,228,0.95)';
    g.beginPath();
    g.ellipse(W * 0.74, H * 0.20, 32, 17, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = 'rgba(255,238,206,0.35)';
    g.beginPath();
    g.ellipse(W * 0.35, H * 0.74, 80, 22, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = 'rgba(150,182,210,0.4)';
    g.beginPath();
    g.ellipse(W * 0.85, H * 0.7, 60, 18, 0, 0, Math.PI * 2);
    g.fill();
  });
  envTex.mapping = T.EquirectangularReflectionMapping;
  const pmrem = new T.PMREMGenerator(renderer);
  const envRT = pmrem.fromEquirectangular(envTex);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.68;
  pmrem.dispose();

  return {dome, update() {}};
}
