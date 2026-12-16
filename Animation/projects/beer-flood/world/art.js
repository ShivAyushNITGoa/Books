// beer-flood — canvas-baked textures: Victorian brick, cobble, wood vats,
// faces, signage, newspaper. All deterministic (no Date/Math.random).

import * as THREE from '../../../engine/vendor/three.module.js';

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function canvasTex(w, h, draw, { repeat, srgb = true } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  if (repeat) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  tex.anisotropy = 4;
  return tex;
}

// ---------- masonry ----------
export function brickTex(base = '#8a4a3a', mortar = '#c9b9a4', seed = 7) {
  return canvasTex(256, 256, (ctx, w, h) => {
    const r = rng(seed);
    ctx.fillStyle = mortar;
    ctx.fillRect(0, 0, w, h);
    const bw = 32, bh = 16;
    for (let y = 0; y < h; y += bh) {
      const off = ((y / bh) % 2) * (bw / 2);
      for (let x = -bw; x < w + bw; x += bw) {
        const v = (r() - 0.5) * 26;
        ctx.fillStyle = shade(base, v);
        ctx.fillRect(x + off + 1.5, y + 1.5, bw - 3, bh - 3);
      }
    }
  }, { repeat: [2, 2] });
}

function shade(hex, dv) {
  const n = parseInt(hex.slice(1), 16);
  const cl = (v) => Math.max(0, Math.min(255, Math.round(v)));
  const r = cl(((n >> 16) & 255) + dv);
  const g = cl(((n >> 8) & 255) + dv);
  const b = cl((n & 255) + dv);
  return `rgb(${r},${g},${b})`;
}

export function cobbleTex() {
  return canvasTex(256, 256, (ctx, w, h) => {
    const r = rng(21);
    ctx.fillStyle = '#3d3a36';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 22) {
      const off = ((y / 22) % 2) * 16;
      for (let x = -32; x < w + 32; x += 32) {
        const v = (r() - 0.5) * 30;
        ctx.fillStyle = shade('#565049', v);
        ctx.beginPath();
        ctx.roundRect(x + off + 2, y + 2, 28, 18, 6);
        ctx.fill();
      }
    }
  }, { repeat: [4, 14] });
}

export function woodTex(dark = false) {
  const base = dark ? '#5b3a22' : '#7a4f2c';
  return canvasTex(256, 256, (ctx, w, h) => {
    const r = rng(dark ? 9 : 5);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    // vertical staves
    for (let x = 0; x < w; x += 32) {
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(x, 0, 3, h);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(x + 4, 0, 3, h);
      // grain
      for (let i = 0; i < 8; i++) {
        ctx.strokeStyle = `rgba(0,0,0,${0.05 + r() * 0.08})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        const gx = x + 8 + r() * 20;
        ctx.moveTo(gx, 0);
        ctx.bezierCurveTo(gx + 6, h * 0.33, gx - 6, h * 0.66, gx + 3, h);
        ctx.stroke();
      }
    }
  }, { repeat: [3, 1] });
}

export function ironTex() {
  return canvasTex(64, 64, (ctx, w, h) => {
    ctx.fillStyle = '#2b2f36';
    ctx.fillRect(0, 0, w, h);
    const r = rng(3);
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = `rgba(255,255,255,${r() * 0.08})`;
      ctx.fillRect(r() * w, r() * h, 2, 2);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(0, 0, w, 4);
  });
}

export function mudTex() {
  return canvasTex(128, 128, (ctx, w, h) => {
    const r = rng(14);
    ctx.fillStyle = '#4a3826';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = `rgba(${40 + r() * 40},${30 + r() * 30},${18 + r() * 16},0.6)`;
      ctx.beginPath();
      ctx.ellipse(r() * w, r() * h, 3 + r() * 9, 2 + r() * 5, r() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }, { repeat: [3, 8] });
}

export function boardTex() {
  return canvasTex(128, 128, (ctx, w, h) => {
    const r = rng(31);
    ctx.fillStyle = '#6b4a2b';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) {
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(0, y + 30, w, 2);
      for (let i = 0; i < 5; i++) {
        ctx.strokeStyle = `rgba(0,0,0,${0.08 + r() * 0.1})`;
        ctx.beginPath();
        ctx.moveTo(0, y + r() * 28);
        ctx.bezierCurveTo(w * 0.3, y + r() * 28, w * 0.6, y + r() * 28, w, y + r() * 28);
        ctx.stroke();
      }
    }
  });
}

// ---------- sky / water ----------
export function skyTex() {
  return canvasTex(64, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#7fa8c9');
    g.addColorStop(0.45, '#b9cbd8');
    g.addColorStop(0.8, '#d9d3c4');
    g.addColorStop(1, '#cfc4ae');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // soft cloud bands
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let i = 0; i < 6; i++) {
      const y = 40 + i * 70;
      ctx.beginPath();
      ctx.ellipse((i * 53) % w, y, 30, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

export function beerTex() {
  return canvasTex(256, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#d98b1f');
    g.addColorStop(0.5, '#b56a12');
    g.addColorStop(1, '#8f4f0b');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const r = rng(11);
    for (let i = 0; i < 46; i++) {
      ctx.strokeStyle = `rgba(255,220,150,${0.12 + r() * 0.2})`;
      ctx.lineWidth = 1 + r() * 2;
      ctx.beginPath();
      ctx.arc(r() * w, r() * h, 2 + r() * 7, 0, Math.PI * 2);
      ctx.stroke();
    }
  }, { repeat: [3, 8] });
}

export function foamTex() {
  return canvasTex(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#f7efe0';
    ctx.fillRect(0, 0, w, h);
    const r = rng(17);
    for (let i = 0; i < 70; i++) {
      ctx.strokeStyle = `rgba(210,195,165,${0.3 + r() * 0.4})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(r() * w, r() * h, 3 + r() * 9, 0, Math.PI * 2);
      ctx.stroke();
    }
  }, { repeat: [4, 4] });
}

// ---------- signage ----------
export function signTex(text, { bg = '#17324e', fg = '#f2b138', sub = '' } = {}) {
  return canvasTex(512, 160, (ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 ${sub ? 54 : 64}px Georgia, serif`;
    ctx.fillText(text, w / 2, sub ? h * 0.4 : h / 2);
    if (sub) {
      ctx.font = '700 30px Georgia, serif';
      ctx.fillText(sub, w / 2, h * 0.74);
    }
  });
}

// ---------- faces (plane textures, transparent) ----------
export function faceTex(mood = 'calm') {
  return canvasTex(128, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const ink = '#2a2118';
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    const eye = (x, y, r = 9) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };
    const brow = (x, y, ang) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.quadraticCurveTo(0, -6, 12, 0);
      ctx.stroke();
      ctx.restore();
    };
    switch (mood) {
      case 'shock':
        eye(40, 50, 12); eye(88, 50, 12);
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(40, 50, 5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(88, 50, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = ink;
        ctx.beginPath(); ctx.ellipse(64, 92, 14, 18, 0, 0, Math.PI * 2); ctx.fill();
        brow(40, 30, -0.25); brow(88, 30, 0.25);
        break;
      case 'happy':
        ctx.beginPath(); ctx.arc(40, 54, 10, Math.PI, 0); ctx.stroke();
        ctx.beginPath(); ctx.arc(88, 54, 10, Math.PI, 0); ctx.stroke();
        ctx.beginPath(); ctx.arc(64, 78, 18, 0.2, Math.PI - 0.2); ctx.stroke();
        break;
      case 'worried':
        eye(40, 52, 8); eye(88, 52, 8);
        brow(38, 34, 0.4); brow(90, 34, -0.4);
        ctx.beginPath(); ctx.arc(64, 96, 12, Math.PI + 0.4, -0.4); ctx.stroke();
        break;
      case 'sideEye':
        eye(40, 52, 9); eye(88, 52, 9);
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(44, 53, 4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(92, 53, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = ink;
        ctx.beginPath(); ctx.arc(47, 53, 3.4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(95, 53, 3.4, 0, Math.PI * 2); ctx.fill();
        brow(40, 34, -0.35); brow(88, 34, 0.35);
        ctx.beginPath(); ctx.moveTo(50, 94); ctx.quadraticCurveTo(64, 88, 78, 94); ctx.stroke();
        break;
      case 'monocle':
        eye(40, 52, 8); eye(88, 52, 8);
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(88, 52, 16, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(102, 64); ctx.lineTo(108, 96); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(52, 90); ctx.quadraticCurveTo(64, 98, 76, 90); ctx.stroke();
        brow(40, 32, 0.15);
        break;
      case 'determined':
        eye(40, 54, 8); eye(88, 54, 8);
        brow(38, 36, 0.5); brow(90, 36, -0.5);
        ctx.beginPath(); ctx.moveTo(50, 92); ctx.lineTo(78, 92); ctx.stroke();
        break;
      default: // calm
        eye(40, 52, 8); eye(88, 52, 8);
        ctx.beginPath(); ctx.arc(64, 80, 14, 0.35, Math.PI - 0.35); ctx.stroke();
    }
  });
}

// ---------- props ----------
export function headlineTex() {
  return canvasTex(512, 680, (ctx, w, h) => {
    ctx.fillStyle = '#efe6d2';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#1c1a16';
    ctx.textAlign = 'center';
    ctx.font = '700 34px Georgia, serif';
    ctx.fillText('THE LONDON CHRONICLE', w / 2, 52);
    ctx.fillRect(30, 66, w - 60, 4);
    ctx.font = '900 62px Georgia, serif';
    ctx.fillText('THE LONDON', w / 2, 150);
    ctx.fillText('BEER FLOOD', w / 2, 218);
    ctx.font = 'italic 26px Georgia, serif';
    ctx.fillText('MEUX BREWERY VAT BURSTS — STREETS OVERWHELMED', w / 2, 262);
    ctx.fillRect(30, 280, w - 60, 3);
    // fake columns
    const r = rng(41);
    ctx.textAlign = 'left';
    for (let c = 0; c < 3; c++) {
      const x = 34 + c * 152;
      for (let y = 304; y < h - 40; y += 14) {
        ctx.fillStyle = `rgba(40,36,30,${0.55 + r() * 0.35})`;
        const ww = 96 + r() * 40;
        ctx.fillRect(x, y, Math.min(ww, 130), 6);
      }
      // column rule
      if (c < 2) {
        ctx.fillStyle = 'rgba(40,36,30,0.5)';
        ctx.fillRect(x + 142, 300, 2, h - 350);
      }
    }
    // photo block
    ctx.fillStyle = '#8d8677';
    ctx.fillRect(178, 306, 156, 110);
    ctx.fillStyle = '#efe6d2';
    ctx.font = 'italic 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('engraving: the burst vat', w / 2, 436);
  });
}

export function windowTex(lit = true) {
  return canvasTex(64, 96, (ctx, w, h) => {
    ctx.fillStyle = lit ? '#f4c464' : '#1b2433';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#2c241c';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, w - 6, h - 6);
    ctx.beginPath();
    ctx.moveTo(w / 2, 4); ctx.lineTo(w / 2, h - 4);
    ctx.moveTo(4, h / 2); ctx.lineTo(w - 4, h / 2);
    ctx.stroke();
    if (lit) {
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fillRect(8, 8, 18, 26);
    }
  });
}

export function doorTex(color = '#5e3b26') {
  return canvasTex(96, 192, (ctx, w, h) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 5;
    ctx.strokeRect(10, 12, w - 20, 70);
    ctx.strokeRect(10, 96, w - 20, 78);
    ctx.fillStyle = '#e8c766';
    ctx.beginPath();
    ctx.arc(w - 20, 92, 7, 0, Math.PI * 2);
    ctx.fill();
  });
}

export function ledgerTex() {
  return canvasTex(128, 96, (ctx, w, h) => {
    ctx.fillStyle = '#f3ecd9';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#9db2c8';
    ctx.lineWidth = 2;
    for (let y = 16; y < h; y += 14) {
      ctx.beginPath(); ctx.moveTo(8, y); ctx.lineTo(w - 8, y); ctx.stroke();
    }
    ctx.strokeStyle = '#c96a52';
    ctx.beginPath(); ctx.moveTo(w / 2, 6); ctx.lineTo(w / 2, h - 6); ctx.stroke();
    ctx.fillStyle = '#33415a';
    ctx.font = '700 14px Georgia, serif';
    ctx.fillText('ACTIONS', 14, 14);
    ctx.fillText('LEDGER', w / 2 + 8, 14);
  });
}

export function buntingColors() {
  return ['#e4572e', '#f2b138', '#fdf1d8', '#3f78a8', '#c94f4f'];
}

// blob shadow (radial gradient, transparent)
export function blobTex() {
  return canvasTex(128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(8,10,16,0.55)');
    g.addColorStop(1, 'rgba(8,10,16,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }, { srgb: false });
}

// ---------- pass-2 insert-shot textures ----------

/** Wall bill / poster (street dressing + damage scenes). */
export function posterTex(title, sub = '', { bg = '#d8c9a3', fg = '#3a2c1c' } = {}) {
  return canvasTex(256, 340, (ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.font = '700 40px Georgia, serif';
    const words = title.split(' ');
    let y = 78;
    for (const word of words) {
      ctx.fillText(word, w / 2, y);
      y += 46;
    }
    if (sub) {
      ctx.font = 'italic 22px Georgia, serif';
      ctx.fillText(sub, w / 2, y + 18);
    }
    ctx.fillRect(40, h - 66, w - 80, 4);
    ctx.font = '16px Georgia, serif';
    ctx.fillText('BY AUTHORITY', w / 2, h - 36);
  });
}

/** Hanging calendar page for the 1814 insert. */
export function yearTex() {
  return canvasTex(320, 400, (ctx, w, h) => {
    ctx.fillStyle = '#efe6d2';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#8a2f26';
    ctx.fillRect(0, 0, w, 84);
    ctx.fillStyle = '#f7efe0';
    ctx.font = '700 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('LONDON', w / 2, 58);
    ctx.fillStyle = '#1c1a16';
    ctx.font = '900 128px Georgia, serif';
    ctx.fillText('1814', w / 2, 240);
    ctx.font = 'italic 26px Georgia, serif';
    ctx.fillText('DECEMBER', w / 2, 300);
    // torn corner + rings
    ctx.fillStyle = '#d9cbae';
    ctx.beginPath();
    ctx.moveTo(w, h); ctx.lineTo(w - 60, h); ctx.lineTo(w, h - 60);
    ctx.fill();
    ctx.fillStyle = '#555';
    for (const x of [w * 0.25, w * 0.5, w * 0.75]) {
      ctx.beginPath(); ctx.arc(x, 14, 9, 0, Math.PI * 2); ctx.fill();
    }
  });
}

/** Pub hanging sign for the callback insert. */
export function pubSignTex() {
  return canvasTex(384, 300, (ctx, w, h) => {
    ctx.fillStyle = '#14304d';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f2b138';
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.fillStyle = '#f7efe0';
    ctx.textAlign = 'center';
    ctx.font = 'italic 46px Georgia, serif';
    ctx.fillText('The Drowned', w / 2, 96);
    ctx.fillText('Rat', w / 2, 152);
    // beer mug icon
    ctx.fillStyle = '#f2b138';
    ctx.fillRect(w / 2 - 34, 186, 56, 62);
    ctx.strokeStyle = '#f7efe0';
    ctx.lineWidth = 8;
    ctx.strokeRect(w / 2 - 34, 186, 56, 62);
    ctx.beginPath();
    ctx.arc(w / 2 + 30, 214, 18, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    ctx.fillStyle = '#f7efe0';
    ctx.font = '20px Georgia, serif';
    ctx.fillText('EST. 1780', w / 2, 276);
  });
}

/** Memorial plaque (plaque insert — respectful stone). */
export function plaqueTex() {
  return canvasTex(420, 320, (ctx, w, h) => {
    ctx.fillStyle = '#9a917f';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#87806f';
    ctx.fillRect(14, 14, w - 28, h - 28);
    ctx.strokeStyle = '#5d574a';
    ctx.lineWidth = 5;
    ctx.strokeRect(26, 26, w - 52, h - 52);
    ctx.fillStyle = '#3f3a30';
    ctx.textAlign = 'center';
    ctx.font = '700 54px Georgia, serif';
    ctx.fillText('1814', w / 2, 108);
    ctx.font = 'italic 26px Georgia, serif';
    ctx.fillText('THE LONDON', w / 2, 160);
    ctx.fillText('BEER FLOOD', w / 2, 196);
    ctx.font = '20px Georgia, serif';
    ctx.fillText('IN MEMORY OF THOSE LOST', w / 2, 250);
  });
}

/** Engraved map of Great Britain for the legacy insert. */
export function mapTex() {
  return canvasTex(440, 560, (ctx, w, h) => {
    ctx.fillStyle = '#e6d9b8';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#6b5b3e';
    ctx.lineWidth = 4;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    // crude GB silhouette
    ctx.fillStyle = '#b7a57c';
    ctx.strokeStyle = '#4a3f2a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(232, 60);
    ctx.bezierCurveTo(268, 88, 258, 130, 276, 158);
    ctx.bezierCurveTo(300, 190, 292, 226, 274, 252);
    ctx.bezierCurveTo(300, 290, 318, 340, 300, 396);
    ctx.bezierCurveTo(284, 448, 244, 470, 206, 456);
    ctx.bezierCurveTo(176, 446, 168, 412, 150, 392);
    ctx.bezierCurveTo(128, 366, 136, 330, 152, 308);
    ctx.bezierCurveTo(132, 286, 140, 252, 158, 236);
    ctx.bezierCurveTo(140, 210, 150, 176, 172, 164);
    ctx.bezierCurveTo(190, 148, 196, 116, 210, 92);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // London pin + ring
    const lx = 252, ly = 372;
    ctx.fillStyle = '#8a2f26';
    ctx.beginPath(); ctx.arc(lx, ly, 11, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a2f26';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(lx, ly, 22, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#3f3a30';
    ctx.font = '700 26px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('LONDON', lx + 30, ly + 8);
    ctx.font = 'italic 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('GREAT BRITAIN', w / 2, h - 44);
  });
}

/** VAT pressure gauge dial (vatGauge insert). */
export function gaugeTex() {
  return canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#2b2b2e';
    ctx.beginPath(); ctx.arc(w / 2, h / 2, 124, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8e0cf';
    ctx.beginPath(); ctx.arc(w / 2, h / 2, 106, 0, Math.PI * 2); ctx.fill();
    // ticks
    ctx.strokeStyle = '#1c1a16';
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * (0.75 + i * 0.15);
      ctx.lineWidth = i % 5 === 0 ? 7 : 3;
      const r0 = i % 5 === 0 ? 74 : 84;
      ctx.beginPath();
      ctx.moveTo(w / 2 + Math.cos(a) * r0, h / 2 + Math.sin(a) * r0);
      ctx.lineTo(w / 2 + Math.cos(a) * 98, h / 2 + Math.sin(a) * 98);
      ctx.stroke();
    }
    // red zone
    ctx.strokeStyle = '#8a2f26';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 92, Math.PI * 1.62, Math.PI * 1.75);
    ctx.stroke();
    ctx.fillStyle = '#1c1a16';
    ctx.font = '700 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('PSI', w / 2, h / 2 + 62);
  });
}

/** Soft radial sprite for smoke / glow / spray. */
export function radialTex(inner = 'rgba(255,255,255,0.9)', outer = 'rgba(255,255,255,0)') {
  return canvasTex(128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
    g.addColorStop(0, inner);
    g.addColorStop(1, outer);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

/** Striped market awning. */
export function awningTex() {
  return canvasTex(256, 128, (ctx, w, h) => {
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 ? '#b5432f' : '#efe0c4';
      ctx.fillRect((i * w) / 8, 0, w / 8 + 1, h);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(0, h - 18, w, 18);
  });
}
