import * as THREE from "three";
import { fbm, vnoise, rng, clamp, lerp } from "./util";

const cache = new Map<string, THREE.CanvasTexture>();

function finish(c: HTMLCanvasElement, rep: [number, number] = [1, 1], srgb = true) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rep[0], rep[1]);
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function pixels(w: number, h: number, fn: (x: number, y: number) => [number, number, number]) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  const im = g.createImageData(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const [r, gg, b] = fn(x, y);
      const i = (y * w + x) * 4;
      im.data[i] = clamp(r, 0, 255);
      im.data[i + 1] = clamp(gg, 0, 255);
      im.data[i + 2] = clamp(b, 0, 255);
      im.data[i + 3] = 255;
    }
  g.putImageData(im, 0, 0);
  return c;
}
const hex = (h: number): [number, number, number] => [(h >> 16) & 255, (h >> 8) & 255, h & 255];

function memo(key: string, f: () => THREE.CanvasTexture) {
  let t = cache.get(key);
  if (!t) {
    t = f();
    cache.set(key, t);
  }
  return t;
}
function hashTone(i: number, seed: number) {
  return vnoise(i * 3.1, seed, seed);
}

/** warm lime plaster with stains */
export function texPlaster(color = 0xe6d8bd, seed = 3, rep: [number, number] = [1, 1]) {
  return memo(`pl${color}${seed}${rep}`, () => {
    const [r, g, b] = hex(color);
    return finish(
      pixels(512, 512, (x, y) => {
        const n = fbm(x / 60, y / 60, seed, 5);
        const s = fbm(x / 9, y / 9, seed + 9, 2);
        const k = 0.8 + n * 0.35 + (s - 0.5) * 0.12;
        const stain = Math.max(0, fbm(x / 120, y / 40, seed + 4, 3) - 0.6) * 1.2;
        return [r * k * (1 - stain * 0.5), g * k * (1 - stain * 0.55), b * k * (1 - stain * 0.7)];
      }),
      rep,
    );
  });
}

/** ashlar stone blocks */
export function texStone(color = 0xcdb894, seed = 5, rep: [number, number] = [1, 1], rows = 8) {
  return memo(`st${color}${seed}${rep}${rows}`, () => {
    const [r, g, b] = hex(color);
    const rh = 512 / rows;
    const rand = rng(seed);
    const offs = Array.from({ length: rows }, () => rand() * 200);
    const bw = 170;
    return finish(
      pixels(512, 512, (x, y) => {
        const row = Math.floor(y / rh);
        const ly = y - row * rh;
        const xx = (x + offs[row]) % bw;
        const mortar = ly < 3 || xx < 3 ? 1 : 0;
        const blockId = Math.floor((x + offs[row]) / bw) + row * 7;
        const tone = 0.85 + hashTone(blockId, seed) * 0.25;
        const n = fbm(x / 28, y / 28, seed, 4);
        const k = (0.7 + n * 0.5) * tone;
        const m = mortar ? 0.55 : 1;
        const edge = Math.min(ly, rh - ly, xx, bw - xx);
        const bev = clamp(edge / 8) * 0.18 + 0.82;
        return [r * k * m * bev, g * k * m * bev, b * k * m * bev];
      }),
      rep,
    );
  });
}

/** flagstone / sandy ground */
export function texGround(base = 0xd2b98d, seed = 11, rep: [number, number] = [1, 1], pavers = true) {
  return memo(`gr${base}${seed}${rep}${pavers}`, () => {
    const [r, g, b] = hex(base);
    return finish(
      pixels(512, 512, (x, y) => {
        const n = fbm(x / 40, y / 40, seed, 5);
        const fine = vnoise(x / 2.2, y / 2.2, seed + 5);
        let k = 0.72 + n * 0.5 + (fine - 0.5) * 0.18;
        if (pavers) {
          const cx = 128,
            cy = 128;
          const row = Math.floor(y / cy);
          const ox = (x + row * 53) % cx;
          const oy = y % cy;
          const e = Math.min(ox, cx - ox, oy, cy - oy);
          k *= e < 3 ? 0.62 : 0.92 + 0.12 * hashTone(Math.floor((x + row * 53) / cx) + row * 9, seed);
        }
        return [r * k, g * k, b * k];
      }),
      rep,
    );
  });
}

export function texWood(color = 0x7a5232, seed = 2, rep: [number, number] = [1, 1], planks = 6) {
  return memo(`wd${color}${seed}${rep}${planks}`, () => {
    const [r, g, b] = hex(color);
    return finish(
      pixels(512, 512, (x, y) => {
        const p = Math.floor((y / 512) * planks);
        const pt = 0.82 + hashTone(p, seed) * 0.35;
        const grain = fbm(x / 160, y / 5 + p * 40, seed + p, 4);
        const ring = Math.sin((grain * 14 + y * 0.03) * 3.1) * 0.08;
        const k = (0.65 + grain * 0.7 + ring) * pt;
        const edge = (y / (512 / planks)) % 1;
        const seam = edge < 0.015 || edge > 0.985 ? 0.5 : 1;
        return [r * k * seam, g * k * seam, b * k * seam];
      }),
      rep,
    );
  });
}

export function texSand(seed = 21, rep: [number, number] = [1, 1], base = 0xc7b27e) {
  return memo(`sd${seed}${rep}${base}`, () => {
    const [r, g, b] = hex(base);
    return finish(
      pixels(512, 512, (x, y) => {
        const w = fbm(x / 90 + Math.sin(y / 70) * 0.7, y / 22, seed, 4);
        const fine = vnoise(x / 1.7, y / 1.7, seed + 2);
        const k = 0.7 + w * 0.5 + (fine - 0.5) * 0.14;
        return [r * k, g * k, b * k];
      }),
      rep,
    );
  });
}

export function texRock(color = 0x8a8478, seed = 7, rep: [number, number] = [1, 1]) {
  return memo(`rk${color}${seed}${rep}`, () => {
    const [r, g, b] = hex(color);
    return finish(
      pixels(512, 512, (x, y) => {
        const n = fbm(x / 70, y / 70, seed, 6);
        const vein = Math.abs(fbm(x / 36, y / 90, seed + 3, 3) - 0.5);
        const c = vein < 0.008 ? 0.74 : vein < 0.024 ? 0.9 : 1;
        const k = (0.45 + n * 0.9) * c;
        return [r * k, g * k, b * k];
      }),
      rep,
    );
  });
}

/** bronze with verdigris patina. returns map + roughness map */
export function texBronze(seed = 4, patina = 0.35, rep: [number, number] = [1, 1]) {
  const key = `br${seed}${patina}${rep}`;
  const map = memo(key, () =>
    finish(
      pixels(512, 512, (x, y) => {
        const n = fbm(x / 45, y / 45, seed, 5);
        const p = clamp((fbm(x / 70, y / 70, seed + 8, 4) - (1 - patina) + 0.1) * 2.2) * 0.8;
        const scratch = 1;
        const bronze = [196, 156, 84];
        const green = [96, 138, 112];
        const k = (0.82 + n * 0.32) * scratch;
        return [lerp(bronze[0], green[0], p) * k, lerp(bronze[1], green[1], p) * k, lerp(bronze[2], green[2], p) * k];
      }),
      rep,
    ),
  );
  const rough = memo(key + "r", () =>
    finish(
      pixels(256, 256, (x, y) => {
        const n = fbm(x / 20, y / 20, seed + 1, 4);
        const v = 70 + n * 150;
        return [v, v, v];
      }),
      rep,
      false,
    ),
  );
  return { map, rough };
}

export function texCloth(c1 = 0xb8442f, c2 = 0xf1e4c4, stripes = 6, seed = 1, rep: [number, number] = [1, 1]) {
  return memo(`cl${c1}${c2}${stripes}${seed}${rep}`, () => {
    const a = hex(c1),
      b = hex(c2);
    return finish(
      pixels(256, 256, (x, y) => {
        const s = Math.floor((x / 256) * stripes * 2) % 2 === 0;
        const base = s ? a : b;
        const weave = 0.86 + 0.14 * (((x >> 1) + (y >> 1)) % 2) + (fbm(x / 6, y / 6, seed, 2) - 0.5) * 0.2;
        return [base[0] * weave, base[1] * weave, base[2] * weave];
      }),
      rep,
    );
  });
}

export function texPlain(color: number, seed = 1, rep: [number, number] = [1, 1], contrast = 0.25) {
  return memo(`pn${color}${seed}${rep}${contrast}`, () => {
    const [r, g, b] = hex(color);
    return finish(
      pixels(256, 256, (x, y) => {
        const k = 1 - contrast / 2 + fbm(x / 24, y / 24, seed, 4) * contrast;
        return [r * k, g * k, b * k];
      }),
      rep,
    );
  });
}

export function texTerracotta(seed = 9) {
  return texPlain(0xb3562f, seed, [1, 1], 0.5);
}

export type DrawTex = THREE.CanvasTexture & { ctx: CanvasRenderingContext2D; cv: HTMLCanvasElement };
/** generic drawable canvas texture (non-cached). */
export function drawTex(
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D, w: number, h: number) => void,
  srgb = true,
): DrawTex {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c) as DrawTex;
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.ctx = g;
  t.cv = c;
  return t;
}

/** soft radial sprite */
export function texGlow() {
  return memo("glow", () => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.25, "rgba(255,255,255,0.5)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    return finish(c, [1, 1]);
  });
}

/** soft light-shaft (fades toward the end and at the sides) */
export function texShaft() {
  return memo("shaft", () => {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 256;
    const g = c.getContext("2d")!;
    const gr = g.createLinearGradient(0, 0, 64, 0);
    gr.addColorStop(0, "rgba(255,255,255,0)");
    gr.addColorStop(0.5, "rgba(255,255,255,1)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 256);
    const g2 = g.createLinearGradient(0, 0, 0, 256);
    g2.addColorStop(0, "rgba(0,0,0,0)");
    g2.addColorStop(1, "rgba(0,0,0,0.9)");
    g.globalCompositeOperation = "destination-out";
    g.fillStyle = g2;
    g.fillRect(0, 0, 64, 256);
    return finish(c, [1, 1]);
  });
}

/** cloud/sky noise */
export function texClouds(seed = 5) {
  return memo(`cd${seed}`, () => {
    const c = pixels(512, 256, (x, y) => {
      const n = fbm(x / 70, y / 40, seed, 6);
      const a = clamp((n - 0.5) * 3.2) * 255;
      return [a, a, a];
    });
    return finish(c, [1, 1], false);
  });
}
