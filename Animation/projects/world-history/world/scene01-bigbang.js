/**
 * SCENE 01 — THE BIG BANG & FORMATION OF EARTH (Photorealistic 8K NASA + GLSL Shader World)
 * Synced beat-by-beat to audio/vo-01.mp3:
 *   0.00–0.22  Planck Singularity & GLSL Plasma Spark (13.8 Ga)
 *   0.22–0.45  Cosmic Inflation & 6,000 Soft-Sprite Primordial H/He Plasma + First Stars
 *   0.45–0.72  Supernova Nucleosynthesis (Volumetric GLSL Nebula & 2,000 Ejecta Filaments)
 *   0.72–1.00  Blazing GLSL Yellow Sun, 3,000-Particle Accretion Disk, Real 8K NASA Earth + 4K Clouds + Fresnel Atmosphere & Cratered Moon (4.5 Ga)
 */
import * as THREE from '../vendor/three.module.js';

function smoothstep(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

// Soft radial Gaussian glow sprite texture (eliminates hard square particles)
function makeGlowSpriteTexture() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0.0, 'rgba(255,255,255,1.0)');
  grad.addColorStop(0.25, 'rgba(255,255,255,0.85)');
  grad.addColorStop(0.55, 'rgba(255,255,255,0.22)');
  grad.addColorStop(1.0, 'rgba(255,255,255,0.0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

// Procedural high-detail cratered lunar texture
function makeMoonTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#9ca3af';
  g.fillRect(0, 0, 512, 256);
  // Dark lunar maria
  g.fillStyle = 'rgba(55,65,81,0.45)';
  [[140,100,60,40],[260,120,75,45],[360,90,45,35]].forEach(([x,y,rx,ry]) => {
    g.beginPath(); g.ellipse(x, y, rx, ry, 0.3, 0, Math.PI * 2); g.fill();
  });
  // Craters with sunlit rims
  for (let i = 0; i < 140; i++) {
    const x = Math.random() * 512, y = Math.random() * 256, r = 2 + Math.random() * 11;
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
    g.fillStyle = 'rgba(75,85,99,0.5)'; g.fill();
    g.strokeStyle = 'rgba(229,231,235,0.45)'; g.lineWidth = 1; g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

// Custom GLSL animated solar/singularity plasma shader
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
      float hash(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }
      void main() {
        float wave = sin(vPos.x * 5.0 + uTime * 2.4) * cos(vPos.y * 5.0 - uTime * 1.9) * sin(vPos.z * 5.0 + uTime * 2.1);
        float rim = pow(1.0 - max(0.0, dot(vNormal, vec3(0.0, 0.0, 1.0))), 2.2);
        vec3 col = mix(uColorA, uColorB, 0.5 + 0.5 * wave) + vec3(1.0, 0.95, 0.8) * rim * 0.65;
        gl_FragColor = vec4(col, uOpacity);
      }
    `,
    transparent: true
  });
}

// Custom GLSL Rayleigh Fresnel Atmosphere Shader for Earth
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

  // ---- BEAT 1: PLANCK SINGULARITY (GLSL PLASMA CORE + CORONA) ----
  const singularityGroup = new THREE.Group();
  const sparkMat = makePlasmaShaderMaterial(0xffffff, 0xfbbf24);
  const sparkCore = new THREE.Mesh(new THREE.SphereGeometry(0.52, 48, 48), sparkMat);
  const sparkGlow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, color: 0xfef08a, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.9
  }));
  sparkGlow.scale.set(3.8, 3.8, 1);
  singularityGroup.add(sparkCore, sparkGlow);
  root.add(singularityGroup);

  // ---- BEAT 2: COSMIC INFLATION & 6,000 SOFT-SPRITE PRIMORDIAL STARS/PLASMA ----
  const plasmaCount = 6000;
  const plasmaPos = new Float32Array(plasmaCount * 3);
  const plasmaCol = new Float32Array(plasmaCount * 3);
  const plasmaDir = new Float32Array(plasmaCount * 3);
  const cBlue = new THREE.Color(0x93c5fd), cGold = new THREE.Color(0xfde68a), cViolet = new THREE.Color(0xc084fc);
  for (let i = 0; i < plasmaCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const speed = 0.5 + Math.pow(Math.random(), 0.7) * 6.5;
    plasmaDir[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
    plasmaDir[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * speed;
    plasmaDir[i * 3 + 2] = Math.cos(phi) * speed;
    const c = i % 3 === 0 ? cBlue : i % 3 === 1 ? cGold : cViolet;
    plasmaCol[i * 3] = c.r; plasmaCol[i * 3 + 1] = c.g; plasmaCol[i * 3 + 2] = c.b;
  }
  const plasmaGeo = new THREE.BufferGeometry();
  plasmaGeo.setAttribute('position', new THREE.BufferAttribute(plasmaPos, 3));
  plasmaGeo.setAttribute('color', new THREE.BufferAttribute(plasmaCol, 3));
  const plasmaMat = new THREE.PointsMaterial({
    size: 0.16, map: glowTex, vertexColors: true,
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.0
  });
  const plasmaCloud = new THREE.Points(plasmaGeo, plasmaMat);
  root.add(plasmaCloud);

  // ---- BEAT 3: SUPERNOVA NUCLEOSYNTHESIS (2,000 EJECTA FILAMENTS + GLOWING CORONA) ----
  const supernovaGroup = new THREE.Group();
  const ejectaCount = 2000;
  const ejectaPos = new Float32Array(ejectaCount * 3);
  const ejectaCol = new Float32Array(ejectaCount * 3);
  const ejectaDir = new Float32Array(ejectaCount * 3);
  const cOxy = new THREE.Color(0x22d3ee), cCarb = new THREE.Color(0xf59e0b), cIron = new THREE.Color(0xef4444);
  for (let i = 0; i < ejectaCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const layer = i % 3;
    const speed = layer === 0 ? 4.2 : layer === 1 ? 3.1 : 2.0;
    const jitter = 0.8 + Math.random() * 0.4;
    ejectaDir[i * 3] = Math.sin(phi) * Math.cos(theta) * speed * jitter;
    ejectaDir[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * speed * jitter;
    ejectaDir[i * 3 + 2] = Math.cos(phi) * speed * jitter;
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
  const novaFlash = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, color: 0x38bdf8, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.0
  }));
  novaFlash.scale.set(5.5, 5.5, 1);
  supernovaGroup.add(ejectaMesh, novaFlash);
  root.add(supernovaGroup);

  // ---- BEAT 4: BLAZING YELLOW SUN, 3,000-PARTICLE ACCRETION DISK & REAL 8K NASA EARTH + MOON ----
  const solarGroup = new THREE.Group();
  solarGroup.visible = false;

  const sunMat = makePlasmaShaderMaterial(0xfef08a, 0xf97316);
  const yellowSun = new THREE.Mesh(new THREE.SphereGeometry(1.15, 48, 48), sunMat);
  yellowSun.position.set(-3.4, 0.25, -1.6);
  const sunCorona = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, color: 0xf59e0b, blending: THREE.AdditiveBlending, transparent: true, opacity: 0.85
  }));
  sunCorona.scale.set(5.4, 5.4, 1);
  sunCorona.position.copy(yellowSun.position);

  // Dedicated directional sunlight from the Yellow Sun onto Earth & Moon
  const solarLight = new THREE.PointLight(0xfff7ed, 4.5, 60);
  solarLight.position.copy(yellowSun.position);

  // 3,000-particle swirling protoplanetary accretion disk
  const diskCount = 3000;
  const diskPos = new Float32Array(diskCount * 3);
  for (let i = 0; i < diskCount; i++) {
    const r = 1.65 + Math.random() * 5.2;
    const a = Math.random() * Math.PI * 2;
    diskPos[i * 3] = Math.cos(a) * r;
    diskPos[i * 3 + 1] = (Math.random() - 0.5) * 0.18;
    diskPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const diskGeo = new THREE.BufferGeometry();
  diskGeo.setAttribute('position', new THREE.BufferAttribute(diskPos, 3));
  const diskMesh = new THREE.Points(diskGeo, new THREE.PointsMaterial({
    size: 0.09, map: glowTex, color: 0xfdba74,
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.65
  }));
  diskMesh.position.copy(yellowSun.position);

  // REAL 8K NASA EARTH + 4K CLOUDS + GLSL RAYLEIGH ATMOSPHERE + CRATERED MOON
  const earthPivot = new THREE.Group();
  earthPivot.position.set(1.65, -0.05, 1.1);
  const earthSurfaceTex = loader.load('./assets/earth/surface-8k.jpg');
  const earthReliefTex = loader.load('./assets/earth/relief-8k.jpg');
  const earthCloudsTex = loader.load('./assets/earth/clouds-4k.png');
  const earthMaskTex = loader.load('./assets/earth/land-mask.png');

  const earthMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.6, 72, 72),
    new THREE.MeshPhongMaterial({
      map: earthSurfaceTex,
      bumpMap: earthReliefTex,
      bumpScale: 0.06,
      specularMap: earthMaskTex,
      specular: new THREE.Color(0x38bdf8),
      shininess: 22
    })
  );
  earthMesh.rotation.z = 23.4 * Math.PI / 180;

  // 120 3D rocky planetesimals / asteroids orbiting in the protoplanetary disk
  const asteroidGroup = new THREE.Group();
  asteroidGroup.position.copy(yellowSun.position);
  const rockGeo = new THREE.DodecahedronGeometry(0.06, 0);
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.92, metalness: 0.15 });
  for (let i = 0; i < 120; i++) {
    const r = 1.9 + Math.random() * 4.5;
    const a = Math.random() * Math.PI * 2;
    const rock = new THREE.Mesh(rockGeo, rockMat);
    rock.position.set(Math.cos(a) * r, (Math.random() - 0.5) * 0.25, Math.sin(a) * r);
    const s = 0.5 + Math.random() * 1.4;
    rock.scale.set(s, s * 0.75, s * 0.9);
    rock.rotation.set(Math.random() * 3, Math.random() * 3, 0);
    asteroidGroup.add(rock);
  }

  // Logarithmic 4,000-star Spiral Galaxy backdrop
  const galCount = 4000;
  const galPos = new Float32Array(galCount * 3);
  const galCol = new Float32Array(galCount * 3);
  for (let i = 0; i < galCount; i++) {
    const arm = i % 3;
    const r = Math.pow(Math.random(), 0.75) * 14.0;
    const angle = r * 0.65 + (arm * Math.PI * 2) / 3 + (Math.random() - 0.5) * 0.45;
    galPos[i * 3] = Math.cos(angle) * r;
    galPos[i * 3 + 1] = (Math.random() - 0.5) * (0.8 / (1 + r * 0.2));
    galPos[i * 3 + 2] = Math.sin(angle) * r;
    const mixC = new THREE.Color(0xfef08a).lerp(new THREE.Color(0x60a5fa), Math.min(1, r / 10));
    galCol[i * 3] = mixC.r; galCol[i * 3 + 1] = mixC.g; galCol[i * 3 + 2] = mixC.b;
  }
  const galGeo = new THREE.BufferGeometry();
  galGeo.setAttribute('position', new THREE.BufferAttribute(galPos, 3));
  galGeo.setAttribute('color', new THREE.BufferAttribute(galCol, 3));
  const galaxyMesh = new THREE.Points(galGeo, new THREE.PointsMaterial({
    size: 0.14, map: glowTex, vertexColors: true,
    blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.32
  }));
  galaxyMesh.position.set(0, 1.5, -14);
  galaxyMesh.rotation.x = 0.75;
  root.add(galaxyMesh);

  const cloudsMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.628, 56, 56),
    new THREE.MeshStandardMaterial({
      map: earthCloudsTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false
    })
  );

  const atmoMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.74, 48, 48),
    makeAtmosphereMaterial()
  );

  const moonPivot = new THREE.Group();
  const moonMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 36, 36),
    new THREE.MeshStandardMaterial({ map: makeMoonTexture(), roughness: 0.92, metalness: 0.02 })
  );
  moonMesh.position.set(2.65, 0.28, 0);
  moonPivot.add(moonMesh);

  earthPivot.add(earthMesh, cloudsMesh, atmoMesh, moonPivot);
  solarGroup.add(yellowSun, sunCorona, solarLight, diskMesh, asteroidGroup, earthPivot);
  root.add(solarGroup);

  function update(t, progress) {
    sparkMat.uniforms.uTime.value = t;
    sunMat.uniforms.uTime.value = t;

    // Opening (0.00–0.08): Pitch-black void ("Before there were empires, borders, or even a single grain of sand...")
    // Ignition (0.08–0.28): "...there was a hot, dense spark 13.8 billion years ago."
    const ignite = smoothstep(0.08, 0.14, progress);
    const b1FadeOut = 1 - smoothstep(0.20, 0.30, progress);
    const b1 = ignite * b1FadeOut;
    singularityGroup.visible = b1 > 0.005;
    const sparkScale = (0.05 + ignite * 1.1 + Math.sin(t * 9.0) * 0.12) * Math.max(0.01, b1FadeOut);
    singularityGroup.scale.setScalar(sparkScale);
    sparkGlow.material.opacity = b1 * 0.95;

    // Beat 2: Cosmic Inflation & 6,000-particle Primordial Plasma (0.16 -> 0.72)
    const b2 = smoothstep(0.16, 0.28, progress) * (1 - smoothstep(0.64, 0.78, progress));
    plasmaMat.opacity = b2 * 0.92;
    const expand = smoothstep(0.18, 0.60, progress);
    const pAttr = plasmaGeo.attributes.position;
    for (let i = 0; i < plasmaCount; i++) {
      pAttr.array[i * 3] = plasmaDir[i * 3] * (0.12 + expand * 1.45);
      pAttr.array[i * 3 + 1] = plasmaDir[i * 3 + 1] * (0.12 + expand * 1.45);
      pAttr.array[i * 3 + 2] = plasmaDir[i * 3 + 2] * (0.12 + expand * 1.45);
    }
    pAttr.needsUpdate = true;
    plasmaCloud.rotation.y = t * 0.10;

    // Beat 3: Supernova Nucleosynthesis (0.44 -> 0.78)
    const b3 = smoothstep(0.42, 0.52, progress) * (1 - smoothstep(0.68, 0.80, progress));
    supernovaGroup.visible = b3 > 0.01;
    const novaExp = smoothstep(0.44, 0.76, progress);
    const eAttr = ejectaGeo.attributes.position;
    for (let i = 0; i < ejectaCount; i++) {
      eAttr.array[i * 3] = ejectaDir[i * 3] * (0.15 + novaExp * 1.65);
      eAttr.array[i * 3 + 1] = ejectaDir[i * 3 + 1] * (0.15 + novaExp * 1.65);
      eAttr.array[i * 3 + 2] = ejectaDir[i * 3 + 2] * (0.15 + novaExp * 1.65);
    }
    eAttr.needsUpdate = true;
    ejectaMat.opacity = b3 * 0.92;
    novaFlash.material.opacity = b3 * (1 - novaExp * 0.65) * 0.85;
    supernovaGroup.rotation.y = t * 0.25;

    // Beat 4: Yellow Sun + Accretion Disk + Real 8K NASA Earth & Moon (0.68 -> 1.00)
    const b4 = smoothstep(0.66, 0.78, progress);
    solarGroup.visible = b4 > 0.01;
    solarGroup.scale.setScalar(0.35 + b4 * 0.65);
    diskMesh.rotation.y = t * 0.22;
    asteroidGroup.rotation.y = t * 0.16;
    galaxyMesh.rotation.y = t * 0.025;
    galaxyMesh.material.opacity = smoothstep(0.22, 0.45, progress) * 0.36;
    earthMesh.rotation.y = t * 0.18;
    cloudsMesh.rotation.y = t * 0.23;
    moonPivot.rotation.y = t * 0.55;
  }

  return { group: root, update };
}
