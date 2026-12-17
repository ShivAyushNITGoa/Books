// Shared 16:9 2.5D + 3D Cinema Engine for "Rise of Dr. Doom: The Bridge to Doomsday"
// Logical resolution: 1920x1080 (scales crisply to 2560x1440 native 2K)

export const W = 1920;
export const H = 1080;

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const invLerp = (a, b, v) => clamp((v - a) / (b - a || 1e-6), 0, 1);
export const smoothstep = (t) => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};
export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
export const easeInCubic = (t) => Math.pow(clamp(t, 0, 1), 3);
export const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(t, 0, 1)));
export const easeInOutQuart = (t) => {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
};

export function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export function rotY(p, ang) {
  const c = Math.cos(ang), s = Math.sin(ang);
  return { x: p.x * c + p.z * s, y: p.y, z: -p.x * s + p.z * c };
}
export function rotX(p, ang) {
  const c = Math.cos(ang), s = Math.sin(ang);
  return { x: p.x, y: p.y * c - p.z * s, z: p.y * s + p.z * c };
}
export function rotZ(p, ang) {
  const c = Math.cos(ang), s = Math.sin(ang);
  return { x: p.x * c - p.y * s, y: p.x * s + p.y * c, z: p.z };
}
export function project3D(p, cam = { x: 0, y: 0, z: -900, fov: 920, cx: W / 2, cy: H / 2 }) {
  const dx = p.x - cam.x;
  const dy = p.y - cam.y;
  const dz = p.z - cam.z;
  if (dz <= 18) return null;
  const scale = cam.fov / dz;
  return { x: cam.cx + dx * scale, y: cam.cy + dy * scale, scale, z: dz };
}

export function drawAnamorphicFlare(ctx, x, y, radius, colorCore, colorStreak, alpha = 0.85) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha = clamp(alpha, 0, 1);

  const streakW = radius * 6.5;
  const sg = ctx.createLinearGradient(x - streakW, y, x + streakW, y);
  sg.addColorStop(0, "rgba(0,0,0,0)");
  sg.addColorStop(0.32, colorStreak);
  sg.addColorStop(0.5, colorCore);
  sg.addColorStop(0.68, colorStreak);
  sg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = sg;
  ctx.fillRect(x - streakW, y - radius * 0.10, streakW * 2, radius * 0.20);

  ctx.globalAlpha = clamp(alpha * 0.7, 0, 1);
  ctx.fillRect(x - streakW * 1.2, y - 1.8, streakW * 2.4, 3.6);

  const rg = ctx.createRadialGradient(x, y, 0, x, y, radius * 1.35);
  rg.addColorStop(0, colorCore);
  rg.addColorStop(0.34, colorStreak);
  rg.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.arc(x, y, radius * 1.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawCosmicStars(ctx, camZ, time, tint = "#c8ffe8", count = 260, seedOffset = 1) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const id = i + seedOffset * 1000;
    const x = (hash(id * 1.13) - 0.5) * 4400;
    const y = (hash(id * 2.31) - 0.5) * 2600;
    const baseZ = hash(id * 3.71) * 2600;
    const z = ((baseZ - camZ * 0.55) % 2600 + 2600) % 2600 + 80;
    const scale = 920 / z;
    const sx = W * 0.5 + x * scale;
    const sy = H * 0.5 + y * scale;
    if (sx < -20 || sx > W + 20 || sy < -20 || sy > H + 20) continue;
    const twinkle = 0.55 + 0.45 * Math.sin(time * (1.8 + hash(id * 4.1) * 3.5) + id);
    const r = clamp((0.7 + hash(id * 5.7) * 2.1) * scale * 0.65, 0.5, 4.0);
    const depthFade = clamp(1 - z / 2600, 0.08, 1);
    ctx.globalAlpha = depthFade * twinkle * 0.85;
    ctx.fillStyle = i % 7 === 0 ? "#ffe394" : i % 5 === 0 ? tint : "#eef7ff";
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawBolt(ctx, x1, y1, x2, y2, disp, segs, seed, color, width = 3, glow = 16) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  for (let i = 1; i < segs; i++) {
    const t = i / segs;
    const nx = -(y2 - y1);
    const ny = x2 - x1;
    const len = Math.hypot(nx, ny) || 1;
    const jitter = (hash(seed + i * 19.3) - 0.5) * 2 * disp * Math.sin(t * Math.PI);
    ctx.lineTo(lerp(x1, x2, t) + (nx / len) * jitter, lerp(y1, y2, t) + (ny / len) * jitter);
  }
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.shadowColor = color;
  ctx.shadowBlur = glow;
  ctx.stroke();
  ctx.restore();
}

let cachedLogo = null;
export function setLogoImage(img) {
  cachedLogo = img;
}

// Balanced 2-line wrap for acoustic word-timed tokens (preserves exact per-word {text,start,end}!)
function joinWordTokens(wordSlice) {
  let s = "";
  for (let i = 0; i < wordSlice.length; i++) {
    const t = wordSlice[i].text;
    if (i === 0) s = t;
    else if (wordSlice[i - 1].text.endsWith("—")) s += t;
    else s += " " + t;
  }
  return s;
}

function balancedWrapWords(ctx, words, maxW) {
  if (ctx.measureText(joinWordTokens(words)).width <= maxW) return [words];
  let bestSplit = Math.ceil(words.length / 2);
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const l1 = words.slice(0, i);
    const l2 = words.slice(i);
    const w1 = ctx.measureText(joinWordTokens(l1)).width;
    const w2 = ctx.measureText(joinWordTokens(l2)).width;
    if (w1 <= maxW && w2 <= maxW) {
      const diff = Math.abs(w1 - w2);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestSplit = i;
      }
    }
  }
  return [words.slice(0, bestSplit), words.slice(bestSplit)];
}

// Balanced 2-line wrap fallback for plain strings
function balancedWrap(ctx, text, maxW) {
  if (ctx.measureText(text).width <= maxW) return [text];
  const words = text.split(" ");
  let bestSplit = Math.ceil(words.length / 2);
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const l1 = words.slice(0, i).join(" ");
    const l2 = words.slice(i).join(" ");
    const w1 = ctx.measureText(l1).width;
    const w2 = ctx.measureText(l2).width;
    if (w1 <= maxW && w2 <= maxW) {
      const diff = Math.abs(w1 - w2);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestSplit = i;
      }
    }
  }
  return [words.slice(0, bestSplit).join(" "), words.slice(bestSplit).join(" ")];
}

export function drawCinemaPost(ctx, t, timeline, opts = {}) {
  const { letterbox = 86, showWatermark = true, locator = null } = opts;

  // 1. Atmospheric cinema vignette
  ctx.save();
  const vg = ctx.createRadialGradient(W * 0.5, H * 0.5, H * 0.34, W * 0.5, H * 0.5, W * 0.68);
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(0.75, "rgba(0,0,0,0.20)");
  vg.addColorStop(1, "rgba(0,0,0,0.70)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  // 2. Subtle organic film grain motes
  ctx.save();
  ctx.globalAlpha = 0.04;
  const frameIdx = Math.floor(t * 30);
  for (let i = 0; i < 40; i++) {
    const gx = hash(frameIdx * 31.7 + i * 13.1) * W;
    const gy = hash(frameIdx * 17.3 + i * 29.9) * H;
    ctx.fillStyle = i % 2 ? "#ffffff" : "#9dffcb";
    ctx.fillRect(gx, gy, 2, 2);
  }
  ctx.restore();

  // 3. 2.35:1 Theatrical Letterbox Bars
  if (letterbox > 0) {
    ctx.fillStyle = "#030506";
    ctx.fillRect(0, 0, W, letterbox);
    ctx.fillRect(0, H - letterbox, W, letterbox);
    ctx.fillStyle = "rgba(120, 235, 175, 0.12)";
    ctx.fillRect(0, letterbox, W, 1);
    ctx.fillRect(0, H - letterbox - 1, W, 1);
  }

  // 4. (Top-left location stamp intentionally removed for clean unobstructed cinema framing)

  // 5. Circular-ONLY AnimationJsx Watermark
  if (showWatermark && cachedLogo && cachedLogo.complete && cachedLogo.naturalWidth > 0) {
    const r = 24;
    const cx = W - 64;
    const cy = letterbox + 42;
    ctx.save();
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    const s = Math.min(cachedLogo.naturalWidth, cachedLogo.naturalHeight) * 0.86;
    const sx = (cachedLogo.naturalWidth - s) * 0.5;
    const sy = (cachedLogo.naturalHeight - s) * 0.5;
    ctx.drawImage(cachedLogo, sx, sy, s, s, cx - r, cy - r, r * 2, r * 2);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = 0.45;
    ctx.strokeStyle = "#8df0be";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 1, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 6. Acoustic Word-Synced Theatrical Cinema Subtitles (transparent background, enlarged speaker tag, exact voice-matched word highlight!)
  if (timeline && timeline.cues) {
    const active = timeline.cues.find((c) => t >= c.start - 0.10 && t <= c.end + 0.25);
    if (active) {
      const fadeIn = smoothstep(invLerp(active.start - 0.10, active.start + 0.12, t));
      const fadeOut = 1 - smoothstep(invLerp(active.end - 0.04, active.end + 0.25, t));

      let wordObjs = null;
      let chunkElapsed = 0;
      let chunkDurSec = 1;

      if (active.chunks && active.chunks.length) {
        // Exact acoustically aligned chunk & word timestamps from narration audio!
        let curChunk = active.chunks[0];
        for (const ch of active.chunks) {
          if (t >= ch.displayStart && t < ch.displayEnd) { curChunk = ch; break; }
          if (t >= ch.displayEnd) curChunk = ch;
        }
        wordObjs = curChunk.words;
        chunkElapsed = Math.max(0, t - curChunk.displayStart);
        chunkDurSec = Math.max(0.25, curChunk.displayEnd - curChunk.displayStart);
      } else {
        // Fallback proportional chunking if a cue has no acoustic word timestamps yet
        const chunks = splitSubtitleChunks(active.text, 72);
        const totalChars = chunks.reduce((acc, s) => acc + s.length, 0) || 1;
        const cueDur = Math.max(0.25, active.end - active.start);
        const uCue = clamp((t - active.start) / cueDur, 0, 0.9999);
        let accPrev = 0, displayText = chunks[0], c0 = 0, c1 = 1;
        for (const ch of chunks) {
          const nextAcc = accPrev + ch.length / totalChars;
          if (uCue <= nextAcc || ch === chunks[chunks.length - 1]) {
            displayText = ch; c0 = accPrev; c1 = nextAcc; break;
          }
          accPrev = nextAcc;
        }
        const cs = active.start + c0 * cueDur;
        const ce = active.start + c1 * cueDur;
        chunkDurSec = Math.max(0.2, ce - cs);
        chunkElapsed = Math.max(0, t - cs);
        const toks = displayText.split(/\s+/).filter(Boolean);
        wordObjs = toks.map((w, idx) => ({
          text: w,
          start: cs + (idx / toks.length) * chunkDurSec,
          end: cs + ((idx + 1) / toks.length) * chunkDurSec
        }));
      }

      const chunkFade = smoothstep(invLerp(0, Math.min(0.11, chunkDurSec * 0.22), chunkElapsed));
      const riseY = (1 - chunkFade) * 5;
      const alpha = fadeIn * fadeOut * chunkFade;

      if (alpha > 0.01 && wordObjs && wordObjs.length) {
        const accent = active.color || "#94f5c8";
        ctx.save();
        ctx.globalAlpha = alpha;

        // Soft bottom cinematic gradient scrim (transparent caption layout — no opaque box!)
        const scrim = ctx.createLinearGradient(0, H - letterbox - 175, 0, H - letterbox);
        scrim.addColorStop(0, "rgba(0,0,0,0)");
        scrim.addColorStop(1, "rgba(0,0,0,0.52)");
        ctx.fillStyle = scrim;
        ctx.fillRect(0, H - letterbox - 175, W, 175);

        ctx.font = '600 32px "Inter", "Helvetica Neue", Arial, sans-serif';
        const wordLines = balancedWrapWords(ctx, wordObjs, 1240);
        const lineH = 44;

        // Clean short speaker display label (e.g., "THE CHRONICLER", "O.B.", "LOKI")
        const shortSpeaker = (active.speaker || "").split("·")[0].trim().toUpperCase();
        const topY = H - letterbox - 24 - wordLines.length * lineH - 38 + riseY;

        // Larger, Crisp Stroked Speaker Tag with Optically Centered Accent Dot (transparent background!)
        const spY = topY + 10;
        ctx.font = '800 19px "Inter", system-ui, sans-serif';
        ctx.textBaseline = "middle";
        const spTextW = ctx.measureText(shortSpeaker).width;
        const dotR = 4.6;
        const dotGap = 11;
        const groupW = dotR * 2 + dotGap + spTextW;
        const groupLeft = W * 0.5 - groupW * 0.5;

        // Glowing speaker accent dot with dark halo for contrast over any frame
        ctx.save();
        ctx.fillStyle = "rgba(2, 6, 8, 0.85)";
        ctx.beginPath();
        ctx.arc(groupLeft + dotR, spY, dotR + 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = accent;
        ctx.shadowColor = accent;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(groupLeft + dotR, spY, dotR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Speaker label text (outlined + shadowed for 100% transparent legibility)
        ctx.textAlign = "left";
        ctx.lineJoin = "round";
        ctx.lineWidth = 4.5;
        ctx.strokeStyle = "rgba(2, 6, 8, 0.94)";
        ctx.shadowColor = "rgba(0, 0, 0, 0.95)";
        ctx.shadowBlur = 10;
        ctx.strokeText(shortSpeaker, groupLeft + dotR * 2 + dotGap, spY);
        ctx.fillStyle = accent;
        ctx.fillText(shortSpeaker, groupLeft + dotR * 2 + dotGap, spY);

        // Crisp Stroked Cinema Dialogue Lines synced to EXACT acoustic word timestamps!
        ctx.font = '600 32px "Inter", "Helvetica Neue", Arial, sans-serif';
        ctx.textBaseline = "alphabetic";

        wordLines.forEach((lineWords, idx) => {
          const ly = topY + 60 + idx * lineH;
          const lineStr = joinWordTokens(lineWords);
          const fullW = ctx.measureText(lineStr).width;
          let wx = W * 0.5 - fullW * 0.5;
          ctx.textAlign = "left";

          for (let wi = 0; wi < lineWords.length; wi++) {
            const wObj = lineWords[wi];
            const needsSpace = wi < lineWords.length - 1 && !wObj.text.endsWith("—");
            const tok = wObj.text + (needsSpace ? " " : "");
            const isCurrent = t >= wObj.start - 0.02 && t <= wObj.end + 0.03;
            const isSpoken = t >= wObj.start - 0.02;

            // Strong dark outline pass for 100% legibility on transparent background over any bright frame
            ctx.lineJoin = "round";
            ctx.lineWidth = 5.4;
            ctx.strokeStyle = "rgba(2, 6, 8, 0.96)";
            ctx.shadowColor = "rgba(0, 0, 0, 0.98)";
            ctx.shadowBlur = 12;
            ctx.strokeText(tok, wx, ly);

            // Bright crisp highlight on the exact word being spoken right now, clean white on already-spoken words, soft silver on upcoming words
            ctx.fillStyle = isCurrent ? "#ffffff" : (isSpoken ? "#f4faf7" : "rgba(214, 230, 226, 0.72)");
            if (isCurrent) {
              ctx.shadowColor = accent;
              ctx.shadowBlur = 16;
            }
            ctx.fillText(tok, wx, ly);

            wx += ctx.measureText(tok).width;
          }
        });
        ctx.restore();
      }
    }
  }
}

function splitSubtitleChunks(text, maxChars = 72) {
  if (text.length <= maxChars) return [text];
  // Split at sentence boundaries first
  const sentences = text.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g) || [text];
  const chunks = [];
  let buf = "";
  for (const raw of sentences) {
    const s = raw.trim();
    if (!s) continue;
    if ((buf + " " + s).trim().length <= maxChars) {
      buf = (buf ? buf + " " : "") + s;
    } else {
      if (buf) chunks.push(buf);
      if (s.length <= maxChars) {
        buf = s;
      } else {
        // Split long sentence cleanly at clause punctuation or midpoint
        const words = s.split(" ");
        const mid = Math.ceil(words.length / 2);
        chunks.push(words.slice(0, mid).join(" "));
        buf = words.slice(mid).join(" ");
      }
    }
  }
  if (buf) chunks.push(buf);
  return chunks.length ? chunks : [text];
}
