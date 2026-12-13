// Dedicated 3D visual module for Volume 1 · Chapter 1 · Part 6 (Yellow Sun & Proto-Earth Accretion Disk)
import * as THREE from '../../vendor/three.module.js';

export function createSolarAccretion3D() {
  const group = new THREE.Group();

  // Towering Yellow Sun
  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(2.1, 64, 64),
    new THREE.MeshBasicMaterial({ color: 0xfde047 })
  );
  const corona = new THREE.Mesh(
    new THREE.SphereGeometry(2.42, 48, 48),
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, side: THREE.BackSide })
  );
  group.add(sun, corona);

  // 2,400-particle Keplerian protoplanetary accretion disk
  const N = 2400, pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const r = 2.9 + Math.random() * 4.8, a = Math.random() * Math.PI * 2;
    pos[i*3] = Math.cos(a) * r; pos[i*3+1] = (Math.random() - 0.5) * 0.35; pos[i*3+2] = Math.sin(a) * r;
    const c = new THREE.Color().setHSL(0.08 + Math.random() * 0.08, 0.9, 0.58);
    col[i*3] = c.r; col[i*3+1] = c.g; col[i*3+2] = c.b;
  }
  const dGeo = new THREE.BufferGeometry();
  dGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  dGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const disk = new THREE.Points(dGeo, new THREE.PointsMaterial({ size: 0.1, vertexColors: true, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending }));
  group.add(disk);

  // 4 Inner Rocky Proto-Planets (Mercury, Venus, Molten Proto-Earth, Mars)
  const planets = [
    { r: 0.22, dist: 3.1, spd: 1.15, col: 0x94a3b8, em: 0x475569 },
    { r: 0.38, dist: 3.85, spd: 0.82, col: 0xd97706, em: 0xb45309 },
    { r: 0.50, dist: 4.75, spd: 0.58, col: 0x9a3412, em: 0xea580c },
    { r: 0.30, dist: 5.75, spd: 0.42, col: 0xb91c1c, em: 0x7f1d1d }
  ].map((cfg, i) => {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(cfg.r, 32, 32),
      new THREE.MeshStandardMaterial({ color: cfg.col, emissive: cfg.em, emissiveIntensity: 0.75, roughness: 0.65 })
    );
    group.add(mesh);
    return { ...cfg, mesh, phase: i * 1.6 };
  });

  // 80 tumbling 3D rocky planetesimals / asteroids
  const astGeo = new THREE.DodecahedronGeometry(0.09, 0);
  const astMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.9 });
  const asteroids = [];
  for (let i = 0; i < 80; i++) {
    const m = new THREE.Mesh(astGeo, astMat);
    const dist = 3.0 + Math.random() * 4.5, ang = Math.random() * Math.PI * 2, y = (Math.random() - 0.5) * 0.5;
    m.scale.setScalar(0.5 + Math.random() * 1.1);
    group.add(m);
    asteroids.push({ mesh: m, dist, ang, y, spd: 0.3 + Math.random() * 0.5 });
  }

  // Background Milky Way spiral galaxy visible during opening beat
  const galaxy = createMilkyWayGalaxy(2400, 9.5);
  galaxy.group.position.set(0, 1.8, -8.5);
  galaxy.group.rotation.x = 0.55;
  group.add(galaxy.group);

  return {
    group,
    update(t, prog) {
      galaxy.group.visible = prog < 0.52;
      galaxy.update(t);
      sun.scale.setScalar(0.85 + Math.min(0.25, prog * 0.4) + Math.sin(t * 4) * 0.02);
      corona.scale.setScalar(1.0 + Math.sin(t * 5) * 0.04);
      flareGrp.rotation.y = t * 0.3;
      disk.rotation.y = t * 0.22;
      planets.forEach((pl) => {
        const a = pl.phase + t * pl.spd;
        pl.mesh.position.set(Math.cos(a) * pl.dist, 0.04, Math.sin(a) * pl.dist);
        pl.mesh.rotation.y = t * 0.9;
      });
      asteroids.forEach((as) => {
        const a = as.ang + t * as.spd;
        as.mesh.position.set(Math.cos(a) * as.dist, as.y, Math.sin(a) * as.dist);
        as.mesh.rotation.x = t * 1.4; as.mesh.rotation.y = t * 1.1;
      });
    }
  };
}
