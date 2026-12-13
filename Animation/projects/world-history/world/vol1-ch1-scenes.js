// Dedicated bespoke 3D & 2D scenes for Volume 1 · Chapter 1 (Before Anything)
// Synced beat-by-beat to audio/vol-01/part-01.mp3 .. part-10.mp3
import * as THREE from '../vendor/three.module.js';

const texLoader = new THREE.TextureLoader();

function createAtmosphereMesh(radius, colorHex, intensity = 1.2) {
  return new THREE.Mesh(
    new THREE.SphereGeometry(radius * 1.07, 48, 48),
    new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: Math.min(0.28, 0.16 * intensity),
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      depthWrite: false
    })
  );
}

export function createTheiaCollision3D() {
  const group = new THREE.Group();
  // Starfield
  const sPos = new Float32Array(2000 * 3);
  for (let i = 0; i < 2000; i++) {
    const r = 45 + Math.random() * 65, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    sPos[i*3] = r*Math.sin(ph)*Math.cos(th); sPos[i*3+1] = r*Math.sin(ph)*Math.sin(th); sPos[i*3+2] = r*Math.cos(ph);
  }
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  group.add(new THREE.Points(sGeo, new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.22 })));

  // Molten Hadean Earth
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(1.85, 64, 64),
    new THREE.MeshStandardMaterial({ color: 0x7c2d12, emissive: 0xea580c, emissiveIntensity: 0.85, roughness: 0.6 })
  );
  group.add(earth);

  // Mars-sized proto-planet Theia
  const theia = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 48, 48),
    new THREE.MeshStandardMaterial({ color: 0xb45309, emissive: 0xf97316, emissiveIntensity: 0.5, roughness: 0.8 })
  );
  group.add(theia);

  // Impact flash shockwave
  const flash = new THREE.Mesh(
    new THREE.SphereGeometry(0.6, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0xfff7ed, transparent: true, opacity: 0, blending: THREE.AdditiveBlending })
  );
  group.add(flash);

  // 1,600-particle molten debris ring -> coalescing into Moon
  const DC = 1600, dPos = new Float32Array(DC * 3), dCol = new Float32Array(DC * 3);
  const dAng = new Float32Array(DC), dRad = new Float32Array(DC), dY = new Float32Array(DC);
  for (let i = 0; i < DC; i++) {
    dAng[i] = Math.random() * Math.PI * 2;
    dRad[i] = 2.6 + Math.random() * 2.8;
    dY[i] = (Math.random() - 0.5) * 0.7;
    const c = new THREE.Color().setHSL(0.06 + Math.random() * 0.06, 0.95, 0.58);
    dCol[i*3] = c.r; dCol[i*3+1] = c.g; dCol[i*3+2] = c.b;
  }
  const dGeo = new THREE.BufferGeometry();
  dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  dGeo.setAttribute('color', new THREE.BufferAttribute(dCol, 3));
  const debrisMat = new THREE.PointsMaterial({ size: 0.14, vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending });
  const debris = new THREE.Points(dGeo, debrisMat);
  group.add(debris);

  // Newly formed cratered Moon
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 40, 40),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.92, metalness: 0.05 })
  );
  moon.visible = false;
  group.add(moon);

  return {
    group,
    update(t, prog) {
      earth.rotation.y = t * 0.35;
      // 0..0.38: Theia approaches Earth
      if (prog < 0.38) {
        const k = prog / 0.38;
        theia.visible = true;
        theia.position.set(7.5 * (1 - k) + 1.8 * k, 2.2 * (1 - k) + 0.5 * k, 1.5 * (1 - k));
        theia.rotation.y = t * 0.8;
        flash.material.opacity = 0;
        debrisMat.opacity = 0;
        moon.visible = false;
      } else {
        // 0.38..1.0: Collision flash, molten debris ring, Moon coalesces
        const k = (prog - 0.38) / 0.62;
        theia.visible = k < 0.08;
        flash.position.set(1.5, 0.4, 0.2);
        flash.scale.setScalar(1 + k * 9.0);
        flash.material.opacity = Math.max(0, 1.0 - k * 3.2);
        earth.material.emissiveIntensity = 0.85 + Math.max(0, 1 - k * 2) * 1.4;

        debrisMat.opacity = Math.min(0.95, k * 3.0) * (1 - Math.max(0, (k - 0.55) / 0.45) * 0.7);
        const pos = dGeo.attributes.position.array;
        const mAng = t * 0.65;
        const mx = Math.cos(mAng) * 4.3, mz = Math.sin(mAng) * 4.3;
        const cl = Math.max(0, (k - 0.35) / 0.65);
        for (let i = 0; i < DC; i++) {
          const a = dAng[i] + t * (0.9 / Math.sqrt(dRad[i]));
          const rx = Math.cos(a) * dRad[i], ry = dY[i] * (1 - cl * 0.6), rz = Math.sin(a) * dRad[i];
          pos[i*3] = rx * (1 - cl * 0.55) + mx * (cl * 0.55);
          pos[i*3+1] = ry;
          pos[i*3+2] = rz * (1 - cl * 0.55) + mz * (cl * 0.55);
        }
        dGeo.attributes.position.needsUpdate = true;

        moon.visible = k > 0.38;
        moon.position.set(mx, 0.25, mz);
        moon.scale.setScalar(Math.min(1, (k - 0.38) / 0.45));
        moon.rotation.y = t * 0.4;
      }
    }
  };
}

export function createFirstOceans3D() {
  const group = new THREE.Group();
  const earthTex = texLoader.load('./assets/earth/surface-8k.jpg');
  const cloudTex = texLoader.load('./assets/earth/clouds-4k.png');
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(2.35, 64, 64),
    new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.55, metalness: 0.1, emissive: 0x0c4a6e, emissiveIntensity: 0.18 })
  );
  group.add(earth);
  const clouds = new THREE.Mesh(
    new THREE.SphereGeometry(2.41, 64, 64),
    new THREE.MeshStandardMaterial({ map: cloudTex, transparent: true, opacity: 0.78, depthWrite: false })
  );
  group.add(clouds);
  group.add(createAtmosphereMesh(2.35, 0x38bdf8, 1.35));

  // Falling rain / comet ice particles
  const RC = 1400, rPos = new Float32Array(RC * 3);
  for (let i = 0; i < RC; i++) {
    const r = 2.6 + Math.random() * 4.5, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    rPos[i*3] = r*Math.sin(ph)*Math.cos(th); rPos[i*3+1] = r*Math.sin(ph)*Math.sin(th); rPos[i*3+2] = r*Math.cos(ph);
  }
  const rGeo = new THREE.BufferGeometry();
  rGeo.setAttribute('position', new THREE.BufferAttribute(rPos, 3));
  const rain = new THREE.Points(rGeo, new THREE.PointsMaterial({ color: 0x7dd3fc, size: 0.08, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending }));
  group.add(rain);

  return {
    group,
    update(t, prog) {
      earth.rotation.y = t * 0.22;
      clouds.rotation.y = t * 0.34;
      clouds.material.opacity = 0.55 + Math.sin(prog * Math.PI) * 0.35;
      rain.rotation.y = -t * 0.25;
      rain.scale.setScalar(1.0 - (t * 0.18 % 0.25));
    }
  };
}

export function createSnowballEarth3D() {
  const group = new THREE.Group();
  const earthTex = texLoader.load('./assets/earth/surface-8k.jpg');
  const blueEarth = new THREE.Mesh(
    new THREE.SphereGeometry(2.3, 64, 64),
    new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.5, metalness: 0.1 })
  );
  group.add(blueEarth);
  const iceShell = new THREE.Mesh(
    new THREE.SphereGeometry(2.34, 64, 64),
    new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 0.28, roughness: 0.25, transparent: true, opacity: 0.96 })
  );
  group.add(iceShell);
  group.add(createAtmosphereMesh(2.34, 0xbae6fd, 1.4));

  // Eukaryote golden life sparks rising as Earth thaws
  const EC = 900, ePos = new Float32Array(EC * 3);
  for (let i = 0; i < EC; i++) {
    const r = 2.5 + Math.random() * 2.2, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    ePos[i*3] = r*Math.sin(ph)*Math.cos(th); ePos[i*3+1] = r*Math.sin(ph)*Math.sin(th); ePos[i*3+2] = r*Math.cos(ph);
  }
  const eGeo = new THREE.BufferGeometry();
  eGeo.setAttribute('position', new THREE.BufferAttribute(ePos, 3));
  const sparks = new THREE.Points(eGeo, new THREE.PointsMaterial({ color: 0xfde047, size: 0.09, transparent: true, opacity: 0, blending: THREE.AdditiveBlending }));
  group.add(sparks);

  return {
    group,
    update(t, prog) {
      blueEarth.rotation.y = t * 0.2;
      iceShell.rotation.y = t * 0.2;
      const thaw = Math.max(0, (prog - 0.45) / 0.55);
      iceShell.material.opacity = Math.max(0.12, 0.96 - thaw * 0.84);
      sparks.material.opacity = thaw * 0.9;
      sparks.rotation.y = -t * 0.3;
    }
  };
}

export function drawOriginOfLife2D(ctx, W, H, t, prog) {
  // Deep sunlit primordial ocean gradient
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0284c7'); g.addColorStop(0.45, '#0c4a6e'); g.addColorStop(1, '#020617');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  // Sunbeams piercing ocean surface
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const rx = W * (0.15 + i * 0.14) + Math.sin(t * 0.6 + i) * 30;
    const rg = ctx.createLinearGradient(rx, 0, rx + 80, H * 0.75);
    rg.addColorStop(0, 'rgba(186,230,253,0.18)'); rg.addColorStop(1, 'rgba(186,230,253,0)');
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.moveTo(rx - 30, 0); ctx.lineTo(rx + 45, 0); ctx.lineTo(rx + 150, H * 0.78); ctx.lineTo(rx - 60, H * 0.78); ctx.fill();
  }
  ctx.restore();

  // Hydrothermal vent chimneys on seafloor
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, H * 0.84, W, H * 0.16);
  const vents = [W * 0.22, W * 0.5, W * 0.78];
  vents.forEach((vx, idx) => {
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.moveTo(vx - 48, H * 0.88); ctx.lineTo(vx - 16, H * 0.66); ctx.lineTo(vx + 16, H * 0.66); ctx.lineTo(vx + 48, H * 0.88); ctx.fill();
    // Mineral plume
    for (let k = 0; k < 10; k++) {
      const py = H * 0.65 - ((t * 55 + k * 28 + idx * 40) % (H * 0.45));
      const px = vx + Math.sin(t * 2 + k + idx) * 18;
      ctx.fillStyle = `rgba(249,115,22,${Math.max(0, 0.35 - (H * 0.65 - py) / (H * 0.5))})`;
      ctx.beginPath(); ctx.arc(px, py, 10 + k * 2.2, 0, Math.PI * 2); ctx.fill();
    }
  });

  // Glowing Cyanobacteria Stromatolites + O2 Bubbles
  for (let i = 0; i < 14; i++) {
    const sx = W * (0.08 + i * 0.065), sy = H * 0.84;
    ctx.fillStyle = '#10b981';
    ctx.beginPath(); ctx.ellipse(sx, sy, 28, 16 + (i % 3) * 6, 0, Math.PI, 0); ctx.fill();
    // Rising O2 bubbles
    for (let b = 0; b < 3; b++) {
      const by = sy - 14 - ((t * 70 + i * 45 + b * 90) % (H * 0.78));
      const bx = sx + Math.sin(t * 3 + i + b) * 12;
      ctx.strokeStyle = 'rgba(167,243,208,0.85)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(bx, by, 4 + (b % 2) * 3, 0, Math.PI * 2); ctx.stroke();
    }
  }

  // Dividing Protocells (mitosis)
  for (let c = 0; c < 6; c++) {
    const cx = W * (0.16 + c * 0.135) + Math.cos(t + c) * 20;
    const cy = H * (0.34 + (c % 2) * 0.14) + Math.sin(t * 1.2 + c) * 16;
    const sep = Math.abs(Math.sin(t * 0.9 + c)) * 18;
    ctx.strokeStyle = 'rgba(56,189,248,0.9)'; ctx.lineWidth = 2.5;
    ctx.fillStyle = 'rgba(16,185,129,0.28)';
    ctx.beginPath(); ctx.arc(cx - sep * 0.5, cy, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx + sep * 0.5, cy, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
}
