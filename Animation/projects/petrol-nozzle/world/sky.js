/**
 * Daytime sky — deep blue vault, warm sun, layered cumulus, distant hills,
 * and a lighting rig tuned for CONTRAST: strong warm key + restrained fill
 * so the textured world reads with dimension instead of washing out.
 */
import {T, fresh, canvasTex, rng} from './kit.js';

export function buildSky(scene, renderer) {
  /* ── sky vault ─────────────────────────────────────────────────────── */
  const tex = canvasTex('day-sky-v2', 1024, 512, (g, W, H) => {
    const grad = g.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0.00, '#2560c8');
    grad.addColorStop(0.30, '#4d8ed8');
    grad.addColorStop(0.58, '#87bce8');
    grad.addColorStop(0.80, '#c9e0f2');
    grad.addColorStop(1.00, '#e6edf2');
    g.fillStyle = grad; g.fillRect(0, 0, W, H);

    const rnd = rng(20260125);
    // high cirrus streaks
    g.globalAlpha = 0.5;
    for (let i = 0; i < 9; i++) {
      const y = H * (0.06 + rnd() * 0.2), len = 120 + rnd() * 260;
      const x = rnd() * W;
      const streak = g.createLinearGradient(x, 0, x + len, 0);
      streak.addColorStop(0, 'rgba(255,255,255,0)');
      streak.addColorStop(0.5, 'rgba(255,255,255,0.55)');
      streak.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = streak;
      g.fillRect(x, y, len, 3 + rnd() * 5);
    }
    g.globalAlpha = 1;

    // fair-weather cumulus: kept HIGH (canvas y .22–.44 ≈ 40–60° elevation) so
    // eye-level beats see blue sky, not cloud bellies
    for (let i = 0; i < 8; i++) {
      const cx = rnd() * W, cy = H * (0.22 + rnd() * 0.22), s = 20 + rnd() * 40;
      // shadow belly
      for (let p = 0; p < 5; p++) {
        const px = cx + (rnd() - 0.5) * s * 2.2, py = cy + s * 0.16 + (rnd() - 0.5) * s * 0.4;
        const pr = s * (0.4 + rnd() * 0.45);
        const puff = g.createRadialGradient(px, py, 0, px, py, pr);
        puff.addColorStop(0, 'rgba(176,190,205,0.85)');
        puff.addColorStop(1, 'rgba(176,190,205,0)');
        g.fillStyle = puff;
        g.beginPath(); g.arc(px, py, pr, 0, Math.PI * 2); g.fill();
      }
      // sunlit crown
      for (let p = 0; p < 6; p++) {
        const px = cx + (rnd() - 0.5) * s * 2.2, py = cy - s * 0.14 + (rnd() - 0.5) * s * 0.5;
        const pr = s * (0.34 + rnd() * 0.5);
        const puff = g.createRadialGradient(px - pr * 0.2, py - pr * 0.3, 0, px, py, pr);
        puff.addColorStop(0, 'rgba(255,255,255,0.97)');
        puff.addColorStop(0.7, 'rgba(250,252,255,0.75)');
        puff.addColorStop(1, 'rgba(250,252,255,0)');
        g.fillStyle = puff;
        g.beginPath(); g.arc(px, py, pr, 0, Math.PI * 2); g.fill();
      }
    }

    // sun: south-east, matches the key light
    const sx = W * 0.74, sy = H * 0.20;
    const glow = g.createRadialGradient(sx, sy, 6, sx, sy, 170);
    glow.addColorStop(0, 'rgba(255,253,240,1)');
    glow.addColorStop(0.14, 'rgba(255,247,222,0.9)');
    glow.addColorStop(0.5, 'rgba(255,244,214,0.32)');
    glow.addColorStop(1, 'rgba(255,244,214,0)');
    g.fillStyle = glow;
    g.beginPath(); g.arc(sx, sy, 170, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fffdf4';
    g.beginPath(); g.arc(sx, sy, 20, 0, Math.PI * 2); g.fill();
  });
  const dome = new T.Mesh(
    new T.SphereGeometry(240, 40, 20),
    fresh({map: tex, side: T.BackSide, roughness: 1, metalness: 0, fog: false}),
  );
  scene.add(dome);

  /* ── distant hills: two hazy ridges close the horizon ──────────────── */
  const hillTex = canvasTex('hills', 1024, 128, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    const rnd = rng(99);
    for (const [band, col, yBase] of [
      [0, 'rgba(122,146,150,0.9)', H * 0.72],
      [1, 'rgba(96,124,118,0.95)', H * 0.86],
    ]) {
      g.fillStyle = col;
      g.beginPath(); g.moveTo(0, H);
      for (let x = 0; x <= W; x += 16) {
        const y = yBase - (Math.sin(x * 0.012 + band * 2.1) * 0.5 + 0.5) * H * 0.5
          - rnd() * H * 0.06;
        g.lineTo(x, y);
      }
      g.lineTo(W, H); g.closePath(); g.fill();
    }
  });
  const hills = new T.Mesh(
    new T.CylinderGeometry(215, 215, 34, 48, 1, true),
    fresh({map: hillTex, side: T.BackSide, roughness: 1, fog: true,
      transparent: true, depthWrite: false}),
  );
  hills.position.y = 9;
  scene.add(hills);

  scene.fog = new T.FogExp2(0xcfe2f2, 0.0032);

  /* ── lighting: warm key, cool restrained fill ──────────────────────── */
  const hemi = new T.HemisphereLight(0xbfd8ff, 0x8f8874, 0.4);
  scene.add(hemi);

  const sunLight = new T.DirectionalLight(0xfff0d8, 2.65);
  sunLight.position.set(12, 56, 50);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.left = -45; sunLight.shadow.camera.right = 45;
  sunLight.shadow.camera.top = 45; sunLight.shadow.camera.bottom = -45;
  sunLight.shadow.camera.far = 200;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.02;
  scene.add(sunLight);

  // gentle cool bounce from the north so shadow sides stay readable
  const bounce = new T.DirectionalLight(0xcfe0f4, 0.32);
  bounce.position.set(-18, 22, -30);
  scene.add(bounce);

  /* ── image-based lighting for metals ───────────────────────────────── */
  const envTex = canvasTex('env-equirect-v2', 256, 128, (g, W, H) => {
    const grad = g.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#3f7ad0');
    grad.addColorStop(0.48, '#9cc4ec');
    grad.addColorStop(0.56, '#e7eef4');
    grad.addColorStop(0.7, '#cfc6b2');
    grad.addColorStop(1, '#6e6a5c');
    g.fillStyle = grad; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,250,228,0.95)';
    g.beginPath(); g.ellipse(W * 0.74, H * 0.22, 30, 16, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,238,206,0.35)';
    g.beginPath(); g.ellipse(W * 0.35, H * 0.74, 80, 22, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(146,178,206,0.4)';
    g.beginPath(); g.ellipse(W * 0.85, H * 0.7, 60, 18, 0, 0, Math.PI * 2); g.fill();
  });
  envTex.mapping = T.EquirectangularReflectionMapping;
  const pmrem = new T.PMREMGenerator(renderer);
  const envRT = pmrem.fromEquirectangular(envTex);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.68;
  pmrem.dispose();

  return {dome, update() {}};
}
