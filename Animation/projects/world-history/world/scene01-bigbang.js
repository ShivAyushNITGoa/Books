/**
 * SCENE 01 — THE BIG BANG & FORMATION OF EARTH (Narration-Driven 3D World)
 * Synced beat-by-beat to audio/vo-01.mp3:
 *   0.00–0.22  Planck Singularity & Cosmic Spark (13.8 Ga)
 *   0.22–0.45  Cosmic Inflation, Spacetime Grid & Primordial Hydrogen/Helium Cloud + Pop III Stars
 *   0.45–0.72  Supernova Nucleosynthesis (Carbon, Oxygen, Iron multi-shell detonation)
 *   0.72–1.00  Proto-Solar Yellow Star, Accretion Disk & Cooling Earth + Orbiting Moon (4.5 Ga)
 */
import * as THREE from '../vendor/three.module.js';

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function makeEarthCoolingTexture(coolFactor) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  // Blend from molten Hadean magma (coolFactor=0) to blue ocean Earth (coolFactor=1)
  const bg = g.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, coolFactor > 0.5 ? '#e2e8f0' : '#7c2d12');
  bg.addColorStop(0.15, coolFactor > 0.5 ? '#0369a1' : '#9a3412');
  bg.addColorStop(0.85, coolFactor > 0.5 ? '#075985' : '#7c2d12');
  bg.addColorStop(1, coolFactor > 0.5 ? '#e2e8f0' : '#7c2d12');
  g.fillStyle = bg; g.fillRect(0, 0, 512, 256);

  // Continents / crust plates
  g.fillStyle = coolFactor > 0.5 ? '#15803d' : '#f97316';
  const plates = [
    [96, 94, 48, 30], [148, 156, 28, 42], [262, 90, 44, 28],
    [288, 146, 38, 44], [366, 96, 70, 36], [418, 174, 28, 18]
  ];
  plates.forEach(([x, y, rx, ry]) => {
    g.beginPath(); g.ellipse(x, y, rx, ry, 0.2, 0, Math.PI * 2); g.fill();
  });

  // Glowing lava fissures when young, wispy clouds when cooled
  if (coolFactor <= 0.5) {
    g.strokeStyle = '#fef08a'; g.lineWidth = 2.5;
    for (let i = 0; i < 24; i++) {
      g.beginPath();
      g.moveTo(Math.random() * 512, Math.random() * 256);
      g.lineTo(Math.random() * 512, Math.random() * 256);
      g.stroke();
    }
  } else {
    g.fillStyle = 'rgba(255,255,255,0.26)';
    for (let i = 0; i < 32; i++) {
      g.beginPath();
      g.ellipse((i * 59) % 512, 28 + ((i * 37) % 200), 22 + (i % 4) * 10, 5 + (i % 3) * 2, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export function createScene01BigBang() {
  const root = new THREE.Group();

  // ---- BEAT 1: PLANCK SINGULARITY ----
  const singularityGroup = new THREE.Group();
  const sparkCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 40, 40),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );
  const sparkCorona = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.55 })
  );
  const sparkOuter = new THREE.Mesh(
    new THREE.SphereGeometry(1.65, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.22, wireframe: true })
  );
  singularityGroup.add(sparkCore, sparkCorona, sparkOuter);
  root.add(singularityGroup);

  // ---- BEAT 2: COSMIC INFLATION & PRIMORDIAL HYDROGEN/HELIUM CLOUD ----
  const inflationGroup = new THREE.Group();
  const plasmaCount = 4500;
  const plasmaPos = new Float32Array(plasmaCount * 3);
  const plasmaCol = new Float32Array(plasmaCount * 3);
  const plasmaDir = new Float32Array(plasmaCount * 3);
  for (let i = 0; i < plasmaCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const speed = 0.6 + Math.random() * 5.2;
    const dx = Math.sin(phi) * Math.cos(theta);
    const dy = Math.sin(phi) * Math.sin(theta);
    const dz = Math.cos(phi);
    plasmaDir[i * 3] = dx * speed;
    plasmaDir[i * 3 + 1] = dy * speed;
    plasmaDir[i * 3 + 2] = dz * speed;
    plasmaPos[i * 3] = dx * 0.2;
    plasmaPos[i * 3 + 1] = dy * 0.2;
    plasmaPos[i * 3 + 2] = dz * 0.2;
    const c = i % 3 === 0 ? new THREE.Color(0x93c5fd) : i % 3 === 1 ? new THREE.Color(0xfde68a) : new THREE.Color(0xc084fc);
    plasmaCol[i * 3] = c.r; plasmaCol[i * 3 + 1] = c.g; plasmaCol[i * 3 + 2] = c.b;
  }
  const plasmaGeo = new THREE.BufferGeometry();
  plasmaGeo.setAttribute('position', new THREE.BufferAttribute(plasmaPos, 3));
  plasmaGeo.setAttribute('color', new THREE.BufferAttribute(plasmaCol, 3));
  const plasmaMat = new THREE.PointsMaterial({ size: 0.085, vertexColors: true, transparent: true, opacity: 0.0 });
  const plasmaCloud = new THREE.Points(plasmaGeo, plasmaMat);

  // Expanding spacetime inflation ring
  const shockRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.0, 0.035, 16, 120),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.0 })
  );
  shockRing.rotation.x = Math.PI * 0.45;
  inflationGroup.add(plasmaCloud, shockRing);
  root.add(inflationGroup);

  // ---- BEAT 3: SUPERNOVA NUCLEOSYNTHESIS (CARBON / OXYGEN / IRON SHELLS) ----
  const supernovaGroup = new THREE.Group();
  const shellOxygen = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.4, 3),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, wireframe: true, transparent: true, opacity: 0.0 })
  );
  const shellCarbon = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.05, 2),
    new THREE.MeshBasicMaterial({ color: 0xf59e0b, wireframe: true, transparent: true, opacity: 0.0 })
  );
  const shellIron = new THREE.Mesh(
    new THREE.SphereGeometry(0.65, 24, 24),
    new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.0 })
  );
  supernovaGroup.add(shellOxygen, shellCarbon, shellIron);
  root.add(supernovaGroup);

  // ---- BEAT 4: YELLOW SUN, PROTOPLANETARY DISK & COOLING EARTH + MOON ----
  const solarGroup = new THREE.Group();
  solarGroup.visible = false;

  const yellowSun = new THREE.Mesh(
    new THREE.SphereGeometry(1.05, 40, 40),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  const sunGlow = new THREE.Mesh(
    new THREE.SphereGeometry(1.38, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.25 })
  );
  yellowSun.position.set(-2.9, 0.2, -1.2);
  sunGlow.position.copy(yellowSun.position);

  // Swirling 2,400-particle protoplanetary accretion disk
  const diskCount = 2400;
  const diskPos = new Float32Array(diskCount * 3);
  for (let i = 0; i < diskCount; i++) {
    const r = 1.6 + Math.random() * 4.8;
    const a = Math.random() * Math.PI * 2;
    diskPos[i * 3] = Math.cos(a) * r;
    diskPos[i * 3 + 1] = (Math.random() - 0.5) * 0.22;
    diskPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const diskGeo = new THREE.BufferGeometry();
  diskGeo.setAttribute('position', new THREE.BufferAttribute(diskPos, 3));
  const diskMesh = new THREE.Points(diskGeo, new THREE.PointsMaterial({ color: 0xfdba74, size: 0.055, transparent: true, opacity: 0.72 }));
  diskMesh.position.copy(yellowSun.position);

  // Earth + Atmosphere + Orbiting Moon
  const earthPivot = new THREE.Group();
  earthPivot.position.set(1.85, -0.1, 0.9);
  const earthTex = makeEarthCoolingTexture(1.0);
  const earthMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.45, 56, 56),
    new THREE.MeshStandardMaterial({ map: earthTex, roughness: 0.48, metalness: 0.12 })
  );
  const earthAtmo = new THREE.Mesh(
    new THREE.SphereGeometry(1.56, 36, 36),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.18 })
  );
  const moonPivot = new THREE.Group();
  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 28, 28),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.9 })
  );
  moonMesh.position.set(2.35, 0.25, 0);
  moonPivot.add(moonMesh);
  earthPivot.add(earthMesh, earthAtmo, moonPivot);

  solarGroup.add(yellowSun, sunGlow, diskMesh, earthPivot);
  root.add(solarGroup);

  function update(t, progress) {
    // Beat 1: Singularity pulse (0.00 -> 0.25)
    const b1 = 1 - smoothstep(0.18, 0.30, progress);
    singularityGroup.visible = b1 > 0.01;
    const sparkScale = 0.6 + Math.sin(t * 7.0) * 0.18 + smoothstep(0.0, 0.22, progress) * 1.1;
    singularityGroup.scale.setScalar(sparkScale * Math.max(0.01, b1));
    sparkOuter.rotation.y = t * 1.1;
    sparkOuter.rotation.x = t * 0.6;

    // Beat 2: Cosmic Inflation & Plasma Expansion (0.18 -> 0.68)
    const b2 = smoothstep(0.16, 0.28, progress) * (1 - smoothstep(0.62, 0.78, progress));
    plasmaMat.opacity = b2 * 0.88;
    const expand = smoothstep(0.18, 0.58, progress);
    const posAttr = plasmaGeo.attributes.position;
    for (let i = 0; i < plasmaCount; i++) {
      posAttr.array[i * 3] = plasmaDir[i * 3] * (0.15 + expand * 1.45);
      posAttr.array[i * 3 + 1] = plasmaDir[i * 3 + 1] * (0.15 + expand * 1.45);
      posAttr.array[i * 3 + 2] = plasmaDir[i * 3 + 2] * (0.15 + expand * 1.45);
    }
    posAttr.needsUpdate = true;
    plasmaCloud.rotation.y = t * 0.12;
    shockRing.scale.setScalar(0.5 + expand * 7.5);
    shockRing.material.opacity = b2 * 0.55;

    // Beat 3: Supernova Nucleosynthesis (0.44 -> 0.76)
    const b3In = smoothstep(0.42, 0.52, progress);
    const b3Out = 1 - smoothstep(0.66, 0.78, progress);
    const b3 = b3In * b3Out;
    supernovaGroup.visible = b3 > 0.01;
    const novaExpand = 0.5 + smoothstep(0.45, 0.74, progress) * 3.4;
    shellOxygen.scale.setScalar(novaExpand);
    shellCarbon.scale.setScalar(novaExpand * 0.78);
    shellIron.scale.setScalar(novaExpand * 0.42);
    shellOxygen.material.opacity = b3 * 0.65;
    shellCarbon.material.opacity = b3 * 0.75;
    shellIron.material.opacity = b3 * 0.85;
    supernovaGroup.rotation.y = t * 0.45;
    supernovaGroup.rotation.z = t * 0.25;

    // Beat 4: Yellow Sun + Accretion Disk + Cooling Earth & Moon (0.68 -> 1.00)
    const b4 = smoothstep(0.66, 0.78, progress);
    solarGroup.visible = b4 > 0.01;
    solarGroup.scale.setScalar(0.25 + b4 * 0.75);
    diskMesh.rotation.y = t * 0.28;
    earthMesh.rotation.y = t * 0.35;
    moonPivot.rotation.y = t * 0.75;
  }

  return { group: root, update };
}
