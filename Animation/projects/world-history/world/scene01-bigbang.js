/**
 * SCENE 01 — THE BIG BANG & FORMATION OF EARTH (Astrophysically Logical 8K NASA + GLSL World)
 * Exact narration-driven cosmological timeline (vo-01.mp3):
 *   0.00–0.14  Absolute Void ("Before there were empires, borders, or even a single grain of sand...")
 *   0.14–0.27  Planck Singularity Ignition ("...there was a hot, dense spark 13.8 billion years ago.")
 *   0.27–0.48  Metric Expansion of Space, Cooling H/He Filaments & First Blazing Blue Stars
 *   0.48–0.71  Massive Blue Supergiant -> Core-Collapse Implosion -> Heavy-Element Supernova
 *   0.71–1.00  Ordinary Yellow Sun, Keplerian Accretion Disk, Molten Hadean -> Cooling 8K NASA Earth + 4K Clouds + Moon
 */
import * as THREE from '../vendor/three.module.js';

function smoothstep(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

function makeGlowSpriteTexture() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0.0, 'rgba(255,255,255,1.0)');
  grad.addColorStop(0.22, 'rgba(255,255,255,0.85)');
  grad.addColorStop(0.52, 'rgba(255,255,255,0.20)');
  grad.addColorStop(1.0, 'rgba(255,255,255,0.0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function makeMoonTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#9ca3af'; g.fillRect(0, 0, 512, 256);
  g.fillStyle = 'rgba(55,65,81,0.48)';
  [[140,100,60,40],[260,120,75,45],[360,90,45,35]].forEach(([x,y,rx,ry]) => {
    g.beginPath(); g.ellipse(x, y, rx, ry, 0.3, 0, Math.PI * 2); g.fill();
  });
  for (let i = 0; i < 140; i++) {
    const x = Math.random() * 512, y = Math.random() * 256, r = 2 + Math.random() * 10;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
    g.fillStyle = 'rgba(75,85,99,0.5)'; g.fill();
    g.strokeStyle = 'rgba(229,231,235,0.45)'; g.lineWidth = 1; g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function makePlasmaShaderMaterial(colorA, colorB) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColorA: { value: new THREE.Color(colorA) },
      uColorB: { value: new THREE.Color(colorB) },
      uOpacity: { value: 1.0 }
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vPos;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform float uOpacity;
      varying vec3 vNormal;
      varying vec3 vPos;
      void main() {
        float turb = sin(vPos.x * 5.5 + uTime * 2.6) * cos(vPos.y * 5.5 - uTime * 2.0) * sin(vPos.z * 5.5 + uTime * 2.2);
        float rim = pow(1.0 - max(0.0, dot(vNormal, vec3(0.0, 0.0, 1.0))), 2.0);
        vec3 col = mix(uColorA, uColorB, 0.5 + 0.5 * turb) + vec3(1.0, 0.96, 0.85) * rim * 0.65;
        gl_FragColor = vec4(col, uOpacity);
      }
    `,
    transparent: true
  });
}

function makeAtmosphereMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {},
    vertexShader: `
      varying vec3 vNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vNormal;
      void main() {
        float intensity = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
        gl_FragColor = vec4(0.28, 0.68, 1.0, 1.0) * intensity * 1.35;
      }
    `,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false
  });
}

export function createScene01BigBang() {
  const root = new THREE.Group();
  const loader = new THREE.TextureLoader();
  const glowTex = makeGlowSpriteTexture();

  // ---- BEAT 1: PLANCK SINGULARITY (Pure White-Hot Pinpoint Spark) ----
  const singularityGroup = new THREE.Group();
  const sparkMat = makePlasmaShaderMaterial(0xffffff, 0xe0f2fe);
  const sparkCore = new THREE.Mesh(new THREE.SphereGeometry(0.28, 40, 40), sparkMat);
  const sparkGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, color: 0xffffff, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.0
  }));
  sparkGlow.scale.set(3.2, 3.2, 1);
  singularityGroup.add(sparkCore, sparkGlow);
  singularityGroup.visible = false;
  root.add(singularityGroup);

  // ---- BEAT 2: METRIC EXPANSION & COOLING H/He FILAMENTS + FIRST BLAZING STARS ----
  const plasmaCount = 5500;
  const plasmaPos = new Float32Array(plasmaCount * 3);
  const plasmaCol = new Float32Array(plasmaCount * 3);
  const plasmaDir = new Float32Array(plasmaCount * 3);
  const cHot = new THREE.Color(0xbfdbfe), cCoolH = new THREE.Color(0x60a5fa), cStar = new THREE.Color(0xfef9c3);
  for (let i = 0; i < plasmaCount; i++) {
    // Filamentary cosmic-web clustering along 12 radial attractors
    const filament = (i % 12) * (Math.PI * 2 / 12);
    const theta = filament + (Math.random() - 0.5) * 0.55;
    const phi = Math.acos(2 * Math.random() - 1);
    const speed = 0.7 + Math.pow(Math.random(), 0.75) * 6.8;
    plasmaDir[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
    plasmaDir[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * speed;
    plasmaDir[i * 3 + 2] = Math.cos(phi) * speed;
    const c = i % 5 === 0 ? cStar : i % 2 === 0 ? cHot : cCoolH;
    plasmaCol[i * 3] = c.r; plasmaCol[i * 3 + 1] = c.g; plasmaCol[i * 3 + 2] = c.b;
  }
  const plasmaGeo = new THREE.BufferGeometry();
  plasmaGeo.setAttribute('position', new THREE.BufferAttribute(plasmaPos, 3));
  plasmaGeo.setAttribute('color', new THREE.BufferAttribute(plasmaCol, 3));
  const plasmaMat = new THREE.PointsMaterial({
    size: 0.14, map: glowTex, vertexColors: true,
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.0
  });
  const plasmaCloud = new THREE.Points(plasmaGeo, plasmaMat);
  root.add(plasmaCloud);

  // ---- BEAT 3: BLUE SUPERGIANT -> CORE COLLAPSE -> SUPERNOVA NUCLEOSYNTHESIS ----
  const supernovaGroup = new THREE.Group();
  supernovaGroup.visible = false;
  const giantMat = makePlasmaShaderMaterial(0x93c5fd, 0x3b82f6);
  const supergiant = new THREE.Mesh(new THREE.SphereGeometry(0.95, 48, 48), giantMat);
  const giantGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, color: 0x60a5fa, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.9
  }));
  giantGlow.scale.set(4.6, 4.6, 1);

  const ejectaCount = 2400;
  const ejectaPos = new Float32Array(ejectaCount * 3);
  const ejectaCol = new Float32Array(ejectaCount * 3);
  const ejectaDir = new Float32Array(ejectaCount * 3);
  const cOxy = new THREE.Color(0x22d3ee), cCarb = new THREE.Color(0xf59e0b), cIron = new THREE.Color(0xef4444);
  for (let i = 0; i < ejectaCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const layer = i % 3;
    const speed = (layer === 0 ? 4.8 : layer === 1 ? 3.4 : 2.1) * (0.75 + Math.random() * 0.5);
    ejectaDir[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
    ejectaDir[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * speed;
    ejectaDir[i * 3 + 2] = Math.cos(phi) * speed;
    const c = layer === 0 ? cOxy : layer === 1 ? cCarb : cIron;
    ejectaCol[i * 3] = c.r; ejectaCol[i * 3 + 1] = c.g; ejectaCol[i * 3 + 2] = c.b;
  }
  const ejectaGeo = new THREE.BufferGeometry();
  ejectaGeo.setAttribute('position', new THREE.BufferAttribute(ejectaPos, 3));
  ejectaGeo.setAttribute('color', new THREE.BufferAttribute(ejectaCol, 3));
  const ejectaMat = new THREE.PointsMaterial({
    size: 0.22, map: glowTex, vertexColors: true,
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.0
  });
  const ejectaMesh = new THREE.Points(ejectaGeo, ejectaMat);
  supernovaGroup.add(supergiant, giantGlow, ejectaMesh);
  root.add(supernovaGroup);

  // ---- BEAT 4: YELLOW SUN, KEPLERIAN ACCRETION DISK, MOLTEN -> 8K NASA EARTH & MOON ----
  const solarGroup = new THREE.Group();
  solarGroup.visible = false;

  const sunMat = makePlasmaShaderMaterial(0xfef08a, 0xf97316);
  const yellowSun = new THREE.Mesh(new THREE.SphereGeometry(2.6, 56, 56), sunMat);
  yellowSun.position.set(-3.8, 0.2, -1.2);
  const sunCorona = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, color: 0xf59e0b, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.85
  }));
  sunCorona.scale.set(11.0, 11.0, 1);
  sunCorona.position.copy(yellowSun.position);

  const solarLight = new THREE.PointLight(0xfff7ed, 5.2, 75);
  solarLight.position.copy(yellowSun.position);

  // Subtle solar prominence flare rings & Earth orbital path line
  const flareRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.78, 0.045, 12, 96),
    new THREE.MeshBasicMaterial({ color: 0xfb923c, transparent: true, opacity: 0.45 })
  );
  flareRing.position.copy(yellowSun.position);
  flareRing.rotation.set(0.8, 0.4, 0);
  const earthOrbitRing = new THREE.Mesh(
    new THREE.TorusGeometry(6.4, 0.014, 8, 128),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28 })
  );
  earthOrbitRing.position.copy(yellowSun.position);
  earthOrbitRing.rotation.x = Math.PI / 2;

  // Keplerian protoplanetary disk (inner particles orbit faster than outer particles)
  const diskCount = 3000;
  const diskPos = new Float32Array(diskCount * 3);
  const diskR = new Float32Array(diskCount);
  const diskAng = new Float32Array(diskCount);
  for (let i = 0; i < diskCount; i++) {
    const r = 3.1 + Math.random() * 5.8;
    const a = Math.random() * Math.PI * 2;
    diskR[i] = r; diskAng[i] = a;
    diskPos[i * 3] = Math.cos(a) * r;
    diskPos[i * 3 + 1] = (Math.random() - 0.5) * 0.16;
    diskPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const diskGeo = new THREE.BufferGeometry();
  diskGeo.setAttribute('position', new THREE.BufferAttribute(diskPos, 3));
  const diskMesh = new THREE.Points(diskGeo, new THREE.PointsMaterial({
    size: 0.085, map: glowTex, color: 0xfdba74,
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.65
  }));
  diskMesh.position.copy(yellowSun.position);

  // 120 3D rocky planetesimals orbiting in the disk
  const asteroidGroup = new THREE.Group();
  asteroidGroup.position.copy(yellowSun.position);
  const rockGeo = new THREE.DodecahedronGeometry(0.055, 0);
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.92, metalness: 0.15 });
  for (let i = 0; i < 120; i++) {
    const r = 3.3 + Math.random() * 5.0, a = Math.random() * Math.PI * 2;
    const rock = new THREE.Mesh(rockGeo, rockMat);
    rock.position.set(Math.cos(a) * r, (Math.random() - 0.5) * 0.22, Math.sin(a) * r);
    const s = 0.5 + Math.random() * 1.3;
    rock.scale.set(s, s * 0.75, s * 0.9);
    asteroidGroup.add(rock);
  }

  // Earth: Molten Hadean Proto-Earth cooling smoothly into Real 8K NASA Blue Marble (properly scaled smaller than the Sun)
  const earthPivot = new THREE.Group();
  earthPivot.position.set(2.4, -0.1, 0.6);
  const earthSurfaceTex = loader.load('./assets/earth/surface-8k.jpg');
  const earthReliefTex = loader.load('./assets/earth/relief-8k.jpg');
  const earthCloudsTex = loader.load('./assets/earth/clouds-4k.png');
  const earthMaskTex = loader.load('./assets/earth/land-mask.png');

  const earthMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 72, 72),
    new THREE.MeshPhongMaterial({
      map: earthSurfaceTex,
      bumpMap: earthReliefTex,
      bumpScale: 0.05,
      specularMap: earthMaskTex,
      specular: new THREE.Color(0x38bdf8),
      shininess: 22
    })
  );
  earthMesh.rotation.z = 23.4 * Math.PI / 180;

  // Molten Hadean lava overlay shell that cools & fades away (0.72 -> 0.85)
  const moltenMat = makePlasmaShaderMaterial(0xf97316, 0x7c2d12);
  const moltenShell = new THREE.Mesh(new THREE.SphereGeometry(0.96, 48, 48), moltenMat);

  const cloudsMat = new THREE.MeshStandardMaterial({
    map: earthCloudsTex, transparent: true, opacity: 0.0, depthWrite: false
  });
  const cloudsMesh = new THREE.Mesh(new THREE.SphereGeometry(0.972, 56, 56), cloudsMat);
  const atmoMesh = new THREE.Mesh(new THREE.SphereGeometry(1.04, 48, 48), makeAtmosphereMaterial());

  const moonPivot = new THREE.Group();
  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 36, 36),
    new THREE.MeshStandardMaterial({ map: makeMoonTexture(), roughness: 0.92, metalness: 0.02 })
  );
  moonMesh.position.set(1.65, 0.2, 0);
  moonPivot.add(moonMesh);

  earthPivot.add(earthMesh, moltenShell, cloudsMesh, atmoMesh, moonPivot);
  solarGroup.add(yellowSun, sunCorona, flareRing, earthOrbitRing, solarLight, diskMesh, asteroidGroup, earthPivot);
  root.add(solarGroup);

  function update(t, progress) {
    sparkMat.uniforms.uTime.value = t;
    giantMat.uniforms.uTime.value = t;
    sunMat.uniforms.uTime.value = t;
    moltenMat.uniforms.uTime.value = t;

    // 1. Absolute Void (0.00–0.13) -> Planck Singularity Ignition (0.13–0.28)
    const ignite = smoothstep(0.13, 0.18, progress);
    const sparkOut = 1 - smoothstep(0.24, 0.31, progress);
    const b1 = ignite * sparkOut;
    singularityGroup.visible = b1 > 0.004;
    singularityGroup.scale.setScalar((0.04 + ignite * 1.15) * Math.max(0.01, sparkOut));
    sparkGlow.material.opacity = b1 * 0.95;

    // 2. Metric Expansion of Space & Cooling H/He Filaments (0.34–0.60)
    const b2 = smoothstep(0.34, 0.42, progress) * (1 - smoothstep(0.54, 0.64, progress));
    plasmaCloud.visible = b2 > 0.004;
    plasmaMat.opacity = b2 * 0.9;
    const expand = smoothstep(0.34, 0.60, progress);
    const pAttr = plasmaGeo.attributes.position;
    for (let i = 0; i < plasmaCount; i++) {
      pAttr.array[i * 3] = plasmaDir[i * 3] * (0.06 + expand * 1.5);
      pAttr.array[i * 3 + 1] = plasmaDir[i * 3 + 1] * (0.06 + expand * 1.5);
      pAttr.array[i * 3 + 2] = plasmaDir[i * 3 + 2] * (0.06 + expand * 1.5);
    }
    pAttr.needsUpdate = true;
    plasmaCloud.rotation.y = t * 0.08;

    // 3. Blue Supergiant -> Core-Collapse Implosion -> Supernova Detonation (0.46–0.75)
    const b3In = smoothstep(0.46, 0.52, progress);
    const b3Out = 1 - smoothstep(0.68, 0.76, progress);
    const b3 = b3In * b3Out;
    supernovaGroup.visible = b3 > 0.005;
    // Implode briefly at 0.57–0.60, then detonate!
    const detonate = smoothstep(0.59, 0.74, progress);
    const giantScale = detonate < 0.05 ? (1.0 - smoothstep(0.55, 0.59, progress) * 0.65) : Math.max(0.01, 1 - detonate * 2.5);
    supergiant.visible = detonate < 0.35;
    supergiant.scale.setScalar(giantScale * b3In);
    giantGlow.material.opacity = b3 * (1 - detonate * 0.6);

    const eAttr = ejectaGeo.attributes.position;
    for (let i = 0; i < ejectaCount; i++) {
      eAttr.array[i * 3] = ejectaDir[i * 3] * (0.08 + detonate * 1.75);
      eAttr.array[i * 3 + 1] = ejectaDir[i * 3 + 1] * (0.08 + detonate * 1.75);
      eAttr.array[i * 3 + 2] = ejectaDir[i * 3 + 2] * (0.08 + detonate * 1.75);
    }
    eAttr.needsUpdate = true;
    ejectaMat.opacity = b3 * smoothstep(0.58, 0.62, progress) * 0.95;

    // 4. Yellow Sun, Keplerian Disk & Molten Hadean -> Cooling 8K NASA Earth + Moon (0.69–1.00)
    const b4 = smoothstep(0.69, 0.77, progress);
    solarGroup.visible = b4 > 0.005;
    solarGroup.scale.setScalar(0.45 + b4 * 0.55);

    // Real Keplerian differential rotation (v ~ 1 / sqrt(r))
    const dAttr = diskGeo.attributes.position;
    for (let i = 0; i < diskCount; i++) {
      const r = diskR[i];
      const ang = diskAng[i] + t * (0.75 / Math.pow(r, 1.2));
      dAttr.array[i * 3] = Math.cos(ang) * r;
      dAttr.array[i * 3 + 2] = Math.sin(ang) * r;
    }
    dAttr.needsUpdate = true;
    asteroidGroup.rotation.y = t * 0.16;
    flareRing.rotation.z = t * 0.35;
    flareRing.material.opacity = 0.32 + Math.sin(t * 3.2) * 0.14;

    // Earth cools from molten Hadean (0.72) to blue-ocean 8K NASA Earth + clouds (0.85+)
    const cool = smoothstep(0.75, 0.87, progress);
    moltenMat.uniforms.uOpacity.value = Math.max(0, 1 - cool);
    moltenShell.visible = cool < 0.98;
    cloudsMat.opacity = cool * 0.78;
    earthMesh.rotation.y = t * 0.18;
    cloudsMesh.rotation.y = t * 0.23;
    moonPivot.rotation.y = t * 0.55;
  }

  return { group: root, update };
}
