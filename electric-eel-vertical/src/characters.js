// Expressive cartoon character rigs & comedic gag props for "How Can an Electric Eel Produce Electricity?"
import { clamp, lerp, roundRect, drawLightning, drawOutlinedText, drawStarburst } from "./helpers.js";

// =========================================================================
// 1. HERO CARTOON ELECTRIC EEL (expressive, sinuous, multi-costume!)
// =========================================================================
export function drawElectricEel(ctx, t, opts = {}) {
  const {
    cx = 540,
    cy = 820,
    scale = 1,
    flipX = false,
    length = 580,
    waveAmp = 34,
    waveSpeed = 4.2,
    mood = "smug", // smug | sneaky | happy | angry | hungry | shocked | wink | cool
    glow = 0,      // 0..1 internal electric cyan glow
    plugTail = false,
    chefHat = false,
    detectiveHat = false,
    mrSynGlasses = false,
    monocle = false,
    cape = false,
    utensils = false,
    rot = 0,
  } = opts;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(flipX ? -scale : scale, scale);

  // Build spine points from head (right, +x) to tail (left, -x)
  const segs = 26;
  const pts = [];
  for (let i = 0; i <= segs; i++) {
    const u = i / segs; // 0 = head, 1 = tail
    const x = lerp(length * 0.44, -length * 0.56, u);
    const y = Math.sin(u * 5.2 - t * waveSpeed) * waveAmp * (0.28 + 0.85 * u);
    const r =
      u < 0.14
        ? lerp(52, 62, u / 0.14)
        : lerp(62, 16, Math.pow((u - 0.14) / 0.86, 1.18));
    pts.push({ x, y, r, u });
  }

  // Optional superhero lightning cape behind body!
  if (cape) {
    ctx.save();
    const h = pts[3];
    const flap = Math.sin(t * 11) * 18;
    ctx.fillStyle = "#ff3b5c";
    ctx.strokeStyle = "#081226";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(h.x - 10, h.y - 44);
    ctx.quadraticCurveTo(h.x - 150, h.y - 135 + flap, h.x - 275, h.y - 75 + flap);
    ctx.lineTo(h.x - 220, h.y + 15 + flap * 0.6);
    ctx.lineTo(h.x - 290, h.y + 62 + flap * 0.8);
    ctx.quadraticCurveTo(h.x - 120, h.y + 40, h.x - 12, h.y + 18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Gold bolt emblem on cape
    ctx.fillStyle = "#ffe14d";
    ctx.beginPath();
    ctx.moveTo(h.x - 120, h.y - 52 + flap * 0.4);
    ctx.lineTo(h.x - 150, h.y - 8 + flap * 0.4);
    ctx.lineTo(h.x - 128, h.y - 8 + flap * 0.4);
    ctx.lineTo(h.x - 154, h.y + 34 + flap * 0.4);
    ctx.lineTo(h.x - 95, h.y - 20 + flap * 0.4);
    ctx.lineTo(h.x - 118, h.y - 20 + flap * 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Electric aura glow when discharging
  if (glow > 0.05) {
    ctx.save();
    ctx.shadowColor = "#00e5ff";
    ctx.shadowBlur = 45 * glow;
    ctx.strokeStyle = `rgba(77, 232, 255, ${0.55 * glow})`;
    ctx.lineWidth = 115;
    ctx.lineCap = "round";
    ctx.beginPath();
    pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.stroke();
    ctx.restore();
  }

  // Long rippling ventral anal fin (classic electric eel / knifefish signature!)
  ctx.save();
  ctx.beginPath();
  for (let i = 4; i <= segs; i++) {
    const p = pts[i];
    if (i === 4) ctx.moveTo(p.x, p.y + p.r * 0.6);
    else ctx.lineTo(p.x, p.y + p.r * 0.6);
  }
  for (let i = segs; i >= 4; i--) {
    const p = pts[i];
    const finDrop = (26 + Math.sin(i * 1.1 - t * 14) * 9) * (1 - p.u * 0.45);
    ctx.lineTo(p.x, p.y + p.r * 0.8 + finDrop);
  }
  ctx.closePath();
  ctx.fillStyle = "#16354d";
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#071024";
  ctx.stroke();
  ctx.restore();

  // Compute upper & lower silhouette contours
  const topPts = [];
  const botPts = [];
  for (let i = 0; i <= segs; i++) {
    const p = pts[i];
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(segs, i + 1)];
    const tx = next.x - prev.x;
    const ty = next.y - prev.y;
    const len = Math.hypot(tx, ty) || 1;
    // Normal pointing UP on screen (since spine goes right -> left, tx < 0)
    const nx = ty / len;
    const ny = -tx / len;
    topPts.push({ x: p.x + nx * p.r, y: p.y + ny * p.r });
    botPts.push({ x: p.x - nx * p.r, y: p.y - ny * p.r });
  }

  // Draw main body silhouette
  ctx.save();
  ctx.beginPath();
  // Rounded snout arc around head
  const head = pts[0];
  ctx.moveTo(topPts[0].x, topPts[0].y);
  for (let i = 1; i <= segs; i++) ctx.lineTo(topPts[i].x, topPts[i].y);
  ctx.arc(pts[segs].x, pts[segs].y, pts[segs].r, -Math.PI / 2, Math.PI / 2, true);
  for (let i = segs; i >= 0; i--) ctx.lineTo(botPts[i].x, botPts[i].y);
  ctx.quadraticCurveTo(head.x + 76, head.y, topPts[0].x, topPts[0].y);
  ctx.closePath();

  // Body gradient: rich cartoon slate-blue-olive top + warm orange belly
  const bg = ctx.createLinearGradient(0, -90, 0, 90);
  bg.addColorStop(0, "#244d6b");
  bg.addColorStop(0.55, "#1b3a54");
  bg.addColorStop(0.76, "#f28c28");
  bg.addColorStop(1, "#ffae42");
  ctx.fillStyle = bg;
  ctx.fill();

  // Clip interior details: glowing cyan electrocyte chevrons & belly highlight
  ctx.save();
  ctx.clip();
  // Orange-amber throat/belly stripe
  ctx.fillStyle = "#ff9d3b";
  ctx.beginPath();
  ctx.moveTo(head.x + 65, head.y + 8);
  for (let i = 0; i <= segs; i++) {
    ctx.lineTo(pts[i].x, pts[i].y + pts[i].r * 0.25);
  }
  for (let i = segs; i >= 0; i--) {
    ctx.lineTo(botPts[i].x, botPts[i].y + 12);
  }
  ctx.closePath();
  ctx.fill();

  // Specular glossy dorsal highlight
  ctx.strokeStyle = "rgba(140, 235, 255, 0.28)";
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let i = 1; i < segs - 2; i++) {
    const p = topPts[i];
    if (i === 1) ctx.moveTo(p.x, p.y + 12);
    else ctx.lineTo(p.x, p.y + 12);
  }
  ctx.stroke();

  // Glowing electric chevrons / lightning stripes along the flank!
  for (let i = 4; i < segs - 2; i += 3) {
    const p = pts[i];
    const pulse = 0.35 + 0.65 * Math.max(0, Math.sin(t * 10 - i * 0.7));
    const alpha = Math.max(0.28, glow * pulse);
    ctx.strokeStyle = `rgba(90, 240, 255, ${alpha})`;
    ctx.lineWidth = 7 + glow * 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(p.x + 12, p.y - p.r * 0.45);
    ctx.lineTo(p.x - 4, p.y);
    ctx.lineTo(p.x + 10, p.y + p.r * 0.35);
    ctx.stroke();
  }
  ctx.restore();

  // Bold cartoon ink outline
  ctx.lineWidth = 9;
  ctx.strokeStyle = "#071024";
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.restore();

  // Optional 3-prong wall power-plug tail!
  if (plugTail) {
    const tail = pts[segs];
    ctx.save();
    ctx.translate(tail.x - 8, tail.y);
    // Plug body
    ctx.fillStyle = "#2b354a";
    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 7;
    roundRect(ctx, -56, -26, 56, 52, 12);
    ctx.fill();
    ctx.stroke();
    // Yellow lightning badge on plug
    ctx.fillStyle = "#ffe14d";
    ctx.fillRect(-34, -8, 14, 16);
    // Metallic prongs sticking left
    ctx.fillStyle = "#d9e6f2";
    roundRect(ctx, -92, -18, 38, 12, 4);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, -92, 6, 38, 12, 4);
    ctx.fill();
    ctx.stroke();
    // Little spark between prongs
    if (Math.sin(t * 28) > -0.2) {
      drawLightning(ctx, -90, -12, -90, 12, Math.floor(t * 24), {
        segments: 4,
        jitter: 14,
        width: 4,
        color: "#ffe14d",
        glow: "#00e5ff",
        branches: 0,
      });
    }
    ctx.restore();
  }

  // Cute pectoral flipper fin near head
  ctx.save();
  const finBase = pts[4];
  ctx.translate(finBase.x, finBase.y + 24);
  ctx.rotate(Math.sin(t * 8) * 0.25 + 0.3);
  ctx.fillStyle = "#2b5e82";
  ctx.strokeStyle = "#071024";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(-10, 18, 28, 15, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Optional fork & knife in little cartoon hands (Dinner Mode!)
  if (utensils) {
    const fb = pts[3];
    // Fork
    ctx.save();
    ctx.translate(fb.x + 58, fb.y + 46);
    ctx.rotate(-0.35 + Math.sin(t * 10) * 0.12);
    ctx.strokeStyle = "#071024";
    ctx.fillStyle = "#e2edf7";
    ctx.lineWidth = 5;
    roundRect(ctx, -6, -42, 12, 74, 5);
    ctx.fill();
    ctx.stroke();
    for (const px of [-14, 0, 14]) {
      roundRect(ctx, px - 4, -74, 8, 36, 3);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---------- EXPRESSIVE CARTOON FACE ----------
  const hx = head.x + 6;
  const hy = head.y - 10;

  // Big white cartoon eyes (overlapping expressive pair)
  const eyes = [
    { x: hx - 8, y: hy - 14, r: 24 },
    { x: hx + 28, y: hy - 12, r: 22 },
  ];
  eyes.forEach((e, idx) => {
    ctx.save();
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 6;
    if (mood === "wink" && idx === 1) {
      ctx.beginPath();
      ctx.arc(e.x, e.y + 4, 16, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.ellipse(e.x, e.y, e.r * 0.9, e.r * (mood === "shocked" ? 1.18 : 1.0), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Pupils
      const pOffX = mood === "sneaky" ? 7 : mood === "hungry" ? 6 : 4;
      const pR = mood === "shocked" ? 5 : 9;
      ctx.fillStyle = "#071024";
      ctx.beginPath();
      ctx.arc(e.x + pOffX, e.y + 2, pR, 0, Math.PI * 2);
      ctx.fill();
      // Eye shine
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(e.x + pOffX - 3, e.y - 2, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Half-closed smug eyelids
      if (mood === "smug" || mood === "cool" || mood === "sneaky") {
        ctx.fillStyle = "#244d6b";
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, Math.PI * 1.02, Math.PI * 1.98);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
  });

  // Expressive eyebrows
  ctx.save();
  ctx.strokeStyle = "#071024";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  if (mood === "angry") {
    ctx.beginPath();
    ctx.moveTo(hx - 28, hy - 44);
    ctx.lineTo(hx + 6, hy - 30);
    ctx.moveTo(hx + 48, hy - 44);
    ctx.lineTo(hx + 16, hy - 28);
    ctx.stroke();
  } else if (mood === "shocked") {
    ctx.beginPath();
    ctx.arc(hx - 8, hy - 40, 18, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(hx + 28, hy - 38, 16, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(hx - 24, hy - 42);
    ctx.quadraticCurveTo(hx - 8, hy - 52, hx + 6, hy - 42);
    ctx.moveTo(hx + 16, hy - 40);
    ctx.quadraticCurveTo(hx + 30, hy - 48, hx + 44, hy - 38);
    ctx.stroke();
  }
  ctx.restore();

  // Optional Mr. Syn blue-framed glasses on the eel!
  if (mrSynGlasses) {
    ctx.save();
    ctx.strokeStyle = "#0a1c4d";
    ctx.lineWidth = 8;
    roundRect(ctx, hx - 34, hy - 36, 48, 42, 12);
    ctx.stroke();
    roundRect(ctx, hx + 18, hy - 34, 44, 40, 12);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(hx + 14, hy - 18);
    ctx.lineTo(hx + 19, hy - 18);
    ctx.stroke();
    ctx.restore();
  }

  // Optional detective monocle (LOW POWER: "Who's there?")
  if (monocle) {
    ctx.save();
    ctx.strokeStyle = "#ffd84d";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(hx + 28, hy - 12, 27, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(hx + 52, hy);
    ctx.quadraticCurveTo(hx + 66, hy + 42, hx + 42, hy + 72);
    ctx.stroke();
    ctx.restore();
  }

  // Expressive mouth
  ctx.save();
  ctx.strokeStyle = "#071024";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  if (mood === "angry") {
    ctx.fillStyle = "#5c0f1e";
    ctx.beginPath();
    ctx.moveTo(hx - 6, hy + 30);
    ctx.quadraticCurveTo(hx + 24, hy + 12, hx + 54, hy + 32);
    ctx.quadraticCurveTo(hx + 24, hy + 48, hx - 6, hy + 30);
    ctx.fill();
    ctx.stroke();
  } else if (mood === "shocked") {
    ctx.fillStyle = "#4d0f22";
    ctx.beginPath();
    ctx.ellipse(hx + 26, hy + 32, 15, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (mood === "hungry") {
    // Big grin + cheeky tongue licking lips!
    ctx.beginPath();
    ctx.moveTo(hx - 10, hy + 24);
    ctx.quadraticCurveTo(hx + 25, hy + 48, hx + 56, hy + 20);
    ctx.stroke();
    ctx.fillStyle = "#ff5e84";
    ctx.beginPath();
    ctx.ellipse(hx + 40, hy + 36, 15, 11, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Confident goofy cartoon grin!
    ctx.beginPath();
    ctx.moveTo(hx - 12, hy + 22);
    ctx.quadraticCurveTo(hx + 22, hy + 46, hx + 56, hy + 18);
    ctx.stroke();
    // Little cheeky cheek curve
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(hx - 14, hy + 20, 8, Math.PI * 0.5, Math.PI * 1.3);
    ctx.stroke();
  }
  ctx.restore();

  // Optional Chef Toque Hat ("Dinner is served!")
  if (chefHat) {
    ctx.save();
    ctx.translate(hx + 4, hy - 54);
    ctx.rotate(-0.12);
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(-26, -34, 28, 0, Math.PI * 2);
    ctx.arc(0, -48, 34, 0, Math.PI * 2);
    ctx.arc(28, -32, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, -38, -24, 76, 32, 8);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Optional Sherlock Holmes Detective Deerstalker Hat!
  if (detectiveHat) {
    ctx.save();
    ctx.translate(hx + 6, hy - 54);
    ctx.rotate(-0.08);
    // Front & back brims
    ctx.fillStyle = "#9c7849";
    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(0, 6, 72, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Rounded crown
    ctx.fillStyle = "#b8905c";
    ctx.beginPath();
    ctx.arc(0, 4, 46, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Plaid stripes on crown
    ctx.strokeStyle = "#5c3f1d";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-20, -34);
    ctx.lineTo(-20, 4);
    ctx.moveTo(20, -34);
    ctx.lineTo(20, 4);
    ctx.moveTo(-40, -14);
    ctx.lineTo(40, -14);
    ctx.stroke();
    // Top button
    ctx.fillStyle = "#5c3f1d";
    ctx.beginPath();
    ctx.arc(0, -43, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

// =========================================================================
// 2. GOOFY CARTOON SWIMMER (normal / X-ray skeleton / spiky hair / eyes pop / buffering!)
// =========================================================================
export function drawSwimmer(ctx, t, opts = {}) {
  const {
    cx = 540,
    cy = 780,
    scale = 1,
    skeleton = false,
    hairSpiked = 0, // 0..1
    eyesPop = 0,    // 0..1
    buffering = 0,  // 0..1
    shocked = false,
    swimKick = true,
  } = opts;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const bob = swimKick ? Math.sin(t * 4.5) * 14 : 0;
  const vibX = shocked ? Math.sin(t * 95) * 12 : 0;
  const vibY = shocked ? Math.cos(t * 82) * 10 : 0;
  ctx.translate(vibX, bob + vibY);

  if (skeleton) {
    // CLASSIC CARTOON X-RAY SKELETON FLASH!
    ctx.save();
    ctx.shadowColor = "#00f0ff";
    ctx.shadowBlur = 35;

    // Dark X-ray silhouette aura
    ctx.fillStyle = "#081226";
    ctx.beginPath();
    ctx.ellipse(0, -110, 92, 98, 0, 0, Math.PI * 2);
    ctx.fill();
    roundRect(ctx, -74, -22, 148, 225, 65);
    ctx.fill();

    // Glowing white cartoon skull
    ctx.fillStyle = "#f2fbff";
    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, -125, 72, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Jaw + rattling teeth
    roundRect(ctx, -40, -75, 80, 44, 14);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    for (let tx = -24; tx <= 24; tx += 16) {
      ctx.moveTo(tx, -72);
      ctx.lineTo(tx, -34);
    }
    ctx.moveTo(-36, -53);
    ctx.lineTo(36, -53);
    ctx.stroke();

    // Huge panicked dark skull eye sockets
    ctx.fillStyle = "#071024";
    ctx.beginPath();
    ctx.ellipse(-26, -124, 18, 24, -0.1, 0, Math.PI * 2);
    ctx.ellipse(26, -124, 18, 24, 0.1, 0, Math.PI * 2);
    ctx.fill();
    // Tiny frantic pupils inside sockets
    ctx.fillStyle = "#ffe14d";
    ctx.beginPath();
    ctx.arc(-26, -124, 5, 0, Math.PI * 2);
    ctx.arc(26, -124, 5, 0, Math.PI * 2);
    ctx.fill();

    // Spine + Ribcage bones!
    ctx.strokeStyle = "#f2fbff";
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.lineTo(0, 155);
    ctx.stroke();

    for (let r = 0; r < 5; r++) {
      const ry = 4 + r * 28;
      const rw = 52 - r * 4;
      ctx.beginPath();
      ctx.moveTo(-rw, ry);
      ctx.quadraticCurveTo(0, ry - 12, rw, ry);
      ctx.stroke();
    }
    // Pelvis
    ctx.beginPath();
    ctx.ellipse(0, 168, 46, 18, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#f2fbff";
    ctx.fill();
    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 5;
    ctx.stroke();

    // Flailing arm & leg bones
    ctx.strokeStyle = "#f2fbff";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(-58, 12);
    ctx.lineTo(-148, -45);
    ctx.lineTo(-185, -108);
    ctx.moveTo(58, 12);
    ctx.lineTo(148, -45);
    ctx.lineTo(185, -108);
    ctx.moveTo(-26, 182);
    ctx.lineTo(-74, 275);
    ctx.moveTo(26, 182);
    ctx.lineTo(74, 275);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    return;
  }

  // ---------- NORMAL / COMIC REACTION SWIMMER ----------
  const kick = swimKick ? Math.sin(t * 7.5) * 24 : 0;

  // Legs + swim trunks
  ctx.save();
  ctx.strokeStyle = "#071024";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  // Skin legs
  ctx.fillStyle = "#ffcaa0";
  roundRect(ctx, -56, 155, 36, 105 + kick * 0.4, 18);
  ctx.fill();
  ctx.stroke();
  roundRect(ctx, 20, 155, 36, 105 - kick * 0.4, 18);
  ctx.fill();
  ctx.stroke();

  // Bright red-coral swim trunks with yellow stripe
  ctx.fillStyle = "#ff5252";
  roundRect(ctx, -68, 112, 136, 70, 22);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#ffe14d";
  ctx.fillRect(-64, 126, 128, 12);

  // Arms (swimming stroke or raised in shock!)
  const armUp = shocked || hairSpiked > 0.2 || eyesPop > 0.2 || buffering > 0.2;
  ctx.fillStyle = "#ffcaa0";
  ctx.save();
  ctx.translate(-68, 22);
  ctx.rotate(armUp ? -2.35 : -0.45 + Math.sin(t * 5) * 0.45);
  roundRect(ctx, -18, 0, 34, 118, 17);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(68, 22);
  ctx.rotate(armUp ? 2.35 : 0.45 - Math.sin(t * 5) * 0.45);
  roundRect(ctx, -16, 0, 34, 118, 17);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Torso (fun cyan rash-guard shirt)
  ctx.fillStyle = "#1eb8ff";
  roundRect(ctx, -74, -18, 148, 144, 52);
  ctx.fill();
  ctx.stroke();
  // Yellow wave stripe on shirt
  ctx.fillStyle = "#ffe14d";
  ctx.fillRect(-68, 42, 136, 20);
  ctx.restore();

  // Spiky static-electricity hair (behind & above head!)
  ctx.save();
  const hairLen = lerp(42, 138, hairSpiked);
  const spikes = hairSpiked > 0.15 ? 11 : 5;
  ctx.fillStyle = "#2b1d14";
  ctx.strokeStyle = "#071024";
  ctx.lineWidth = 7;
  ctx.beginPath();
  for (let i = 0; i < spikes; i++) {
    const a = lerp(-Math.PI * 0.92, -Math.PI * 0.08, i / (spikes - 1));
    const bx = Math.cos(a) * 68;
    const by = -112 + Math.sin(a) * 64;
    const tipR = 72 + hairLen * (0.78 + 0.25 * (i % 2));
    const tx = Math.cos(a) * tipR + Math.sin(t * 24 + i) * 6 * hairSpiked;
    const ty = -112 + Math.sin(a) * tipR;
    if (i === 0) ctx.moveTo(bx, by);
    else ctx.lineTo(bx, by);
    ctx.lineTo(tx, ty);
  }
  ctx.lineTo(68, -112);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Little crackling sparks in spiked hair!
  if (hairSpiked > 0.4) {
    drawLightning(ctx, -95, -210, -25, -245, Math.floor(t * 20), {
      segments: 4, jitter: 16, width: 4, color: "#ffe14d", glow: "#00e5ff", branches: 0,
    });
    drawLightning(ctx, 25, -245, 95, -205, Math.floor(t * 20) + 7, {
      segments: 4, jitter: 16, width: 4, color: "#4de8ff", glow: "#00e5ff", branches: 0,
    });
  }
  ctx.restore();

  // Head
  ctx.save();
  ctx.fillStyle = "#ffcaa0";
  ctx.strokeStyle = "#071024";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(0, -106, 78, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Swim goggles pushed onto forehead
  ctx.fillStyle = "#ff3b5c";
  ctx.fillRect(-78, -162, 156, 16);
  ctx.fillStyle = "#62f0ff";
  roundRect(ctx, -54, -178, 46, 30, 12);
  ctx.fill();
  ctx.stroke();
  roundRect(ctx, 8, -178, 46, 30, 12);
  ctx.fill();
  ctx.stroke();

  // Translucent goofy cartoon brain when buffering!
  if (buffering > 0.05) {
    ctx.save();
    ctx.globalAlpha = buffering * 0.92;
    ctx.fillStyle = "#ff8fb1";
    ctx.strokeStyle = "#b83b66";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(-18, -138, 26, 20, -0.2, 0, Math.PI * 2);
    ctx.ellipse(18, -138, 26, 20, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Eyes (normal peaceful / panicked / SPRING-POPPED OUT!)
  const popScale = 1 + eyesPop * 1.45;
  const popOutY = -eyesPop * 18;
  [-28, 28].forEach((ex, i) => {
    const dir = i === 0 ? -1 : 1;
    const ox = ex + dir * eyesPop * 42;
    const oy = -104 + popOutY;
    // Cartoon spring coils when eyes pop!
    if (eyesPop > 0.15) {
      ctx.strokeStyle = "#d4e6f5";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(ex, -104);
      ctx.lineTo(ox, oy);
      ctx.stroke();
    }
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(ox, oy, 19 * popScale, 22 * popScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (buffering > 0.35) {
      // Dizzy spiral pupils when buffering
      ctx.strokeStyle = "#071024";
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 4; a += 0.3) {
        const rr = a * 1.2;
        const sx = ox + Math.cos(a + t * 8) * rr;
        const sy = oy + Math.sin(a + t * 8) * rr;
        if (a === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    } else {
      ctx.fillStyle = "#071024";
      ctx.beginPath();
      ctx.arc(ox, oy, shocked || eyesPop > 0.2 ? 6 : 8, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // Mouth
  ctx.fillStyle = "#6e1428";
  ctx.strokeStyle = "#071024";
  ctx.lineWidth = 6;
  if (shocked || eyesPop > 0.2 || hairSpiked > 0.2) {
    ctx.beginPath();
    ctx.ellipse(0, -56, 22, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (buffering > 0.2) {
    ctx.beginPath();
    ctx.moveTo(-24, -56);
    ctx.quadraticCurveTo(-8, -66, 0, -56);
    ctx.quadraticCurveTo(10, -46, 24, -56);
    ctx.stroke();
  } else {
    // Peaceful happy swim smile
    ctx.beginPath();
    ctx.arc(0, -64, 22, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  ctx.restore();

  // RESTARTING... buffering spinner above head!
  if (buffering > 0.05) {
    ctx.save();
    ctx.globalAlpha = buffering;
    ctx.translate(0, -315);
    // Dark pill card
    ctx.fillStyle = "rgba(8, 18, 42, 0.92)";
    ctx.strokeStyle = "#4de8ff";
    ctx.lineWidth = 6;
    roundRect(ctx, -205, -56, 410, 112, 24);
    ctx.fill();
    ctx.stroke();
    // Spinning segmented loading wheel
    const sx = -142;
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + t * 6.5;
      ctx.fillStyle = `rgba(77, 232, 255, ${0.22 + 0.78 * (k / 8)})`;
      ctx.beginPath();
      ctx.arc(sx + Math.cos(a) * 26, Math.sin(a) * 26, 6.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#ffe14d";
    ctx.font = '900 38px "Courier New", monospace';
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("RESTARTING...", -95, -6);
    // Stuck progress bar at 4%
    ctx.fillStyle = "#1b2e52";
    roundRect(ctx, -95, 22, 260, 14, 7);
    ctx.fill();
    ctx.fillStyle = "#4de8ff";
    roundRect(ctx, -95, 22, 28 + Math.sin(t * 5) * 6, 14, 7);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

// =========================================================================
// 3. COCKY LITTLE ORANGE CARTOON FISH (whistling / nerves X-ray / frozen!)
// =========================================================================
export function drawLittleFish(ctx, t, opts = {}) {
  const {
    cx = 640,
    cy = 820,
    scale = 1,
    flipX = false,
    stunned = false,
    nerveXray = false,
    umbrella = false,
    rot = 0,
  } = opts;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(flipX ? -scale : scale, scale);

  const wag = stunned ? 0 : Math.sin(t * 12) * 14;

  // Tail fin
  ctx.fillStyle = "#ff7a29";
  ctx.strokeStyle = "#071024";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-64, 0);
  ctx.lineTo(-116, -42 + wag);
  ctx.quadraticCurveTo(-96, 0, -116, 42 + wag);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dorsal fin
  ctx.beginPath();
  ctx.moveTo(-22, -46);
  ctx.quadraticCurveTo(10, -88, 36, -44);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Body oval
  const bg = ctx.createLinearGradient(0, -55, 0, 55);
  bg.addColorStop(0, "#ff9e3d");
  bg.addColorStop(1, "#ff5e2b");
  ctx.fillStyle = nerveXray ? "#11223f" : bg;
  ctx.beginPath();
  ctx.ellipse(0, 0, 74, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (nerveXray) {
    // Glowing cyan zigzag nerves jittering inside!
    drawLightning(ctx, -52, 0, 52, 0, Math.floor(t * 28), {
      segments: 7, jitter: 20, width: 5, color: "#ffe14d", glow: "#00e5ff", branches: 2,
    });
  } else {
    // Playful cream stripes
    ctx.fillStyle = "rgba(255, 245, 220, 0.85)";
    roundRect(ctx, -28, -44, 16, 88, 8);
    ctx.fill();
    roundRect(ctx, 2, -48, 14, 96, 7);
    ctx.fill();
  }

  // Big cartoon eye
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#071024";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(36, -10, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (stunned) {
    // Classic spiral dizzy eye!
    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 4.5; a += 0.35) {
      const rr = a * 1.1;
      const sx = 36 + Math.cos(a) * rr;
      const sy = -10 + Math.sin(a) * rr;
      if (a === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
    // Stunned wavy mouth + tongue out
    ctx.fillStyle = "#ff4f79";
    ctx.beginPath();
    ctx.ellipse(64, 24, 14, 9, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = "#071024";
    ctx.beginPath();
    ctx.arc(42, -10, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(40, -13, 3, 0, Math.PI * 2);
    ctx.fill();
    // Cocky whistling smile
    ctx.beginPath();
    ctx.arc(52, 16, 10, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Optional tiny rainy-day umbrella ("worst day of their lives!")
  if (umbrella) {
    ctx.save();
    ctx.translate(10, -76);
    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 20);
    ctx.lineTo(0, -45);
    ctx.stroke();
    ctx.fillStyle = "#ff4d6d";
    ctx.beginPath();
    ctx.arc(0, -42, 56, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

// =========================================================================
// 4. TINY CARTOON ELECTROCYTE BATTERY CELL (with Sunglasses / Marching Band / Conductor!)
// =========================================================================
export function drawBatteryCell(ctx, t, opts = {}) {
  const {
    cx = 540,
    cy = 820,
    scale = 1,
    charged = 0.5,       // 0..1 glow level
    sunglasses = false,
    sunglassesDrop = 1,  // 0..1 drop animation
    shakoHat = false,    // marching band hat!
    conductor = false,   // bow tie + baton!
    batonAngle = -0.6,
    marchPhase = 0,
    thumbsUp = false,
  } = opts;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Cute stubby marching legs
  const legL = Math.sin(marchPhase) * 16;
  const legR = -legL;
  ctx.strokeStyle = "#071024";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-22, 68);
  ctx.lineTo(-28, 102 + legL);
  ctx.moveTo(22, 68);
  ctx.lineTo(28, 102 + legR);
  ctx.stroke();

  // Arms
  ctx.beginPath();
  if (conductor) {
    // Left arm poised, right arm holding glowing conductor baton!
    ctx.moveTo(-54, 10);
    ctx.lineTo(-86, -10);
    ctx.moveTo(54, 6);
    ctx.lineTo(92, -24 + Math.sin(batonAngle) * 28);
  } else if (thumbsUp || sunglasses) {
    // Cool finger-guns / thumbs up!
    ctx.moveTo(-54, 12);
    ctx.lineTo(-92, -8);
    ctx.moveTo(54, 12);
    ctx.lineTo(94, -14);
  } else {
    ctx.moveTo(-54, 12);
    ctx.lineTo(-80, 34 - legL * 0.6);
    ctx.moveTo(54, 12);
    ctx.lineTo(80, 34 - legR * 0.6);
  }
  ctx.stroke();

  // Glowing conductor baton
  if (conductor) {
    ctx.save();
    ctx.translate(92, -24 + Math.sin(batonAngle) * 28);
    ctx.rotate(batonAngle);
    ctx.strokeStyle = "#ffffff";
    ctx.shadowColor = "#ffe14d";
    ctx.shadowBlur = 16;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(72, -32);
    ctx.stroke();
    ctx.fillStyle = "#ffe14d";
    ctx.beginPath();
    ctx.arc(74, -33, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Brass positive terminal cap on top
  ctx.fillStyle = "#ffd24c";
  ctx.strokeStyle = "#071024";
  ctx.lineWidth = 7;
  roundRect(ctx, -24, -92, 48, 22, 8);
  ctx.fill();
  ctx.stroke();

  // Battery cylinder body
  if (charged > 0.35) {
    ctx.save();
    ctx.shadowColor = charged > 0.8 ? "#ffe14d" : "#00e5ff";
    ctx.shadowBlur = 32 * charged;
    roundRect(ctx, -56, -72, 112, 144, 24);
    ctx.fillStyle = charged > 0.8 ? "#ffe14d" : "#2be3ff";
    ctx.fill();
    ctx.restore();
  }
  const cg = ctx.createLinearGradient(-56, 0, 56, 0);
  if (charged > 0.78) {
    cg.addColorStop(0, "#ffbe2e");
    cg.addColorStop(0.4, "#fff282");
    cg.addColorStop(1, "#ff9d1c");
  } else {
    cg.addColorStop(0, "#0b87c9");
    cg.addColorStop(0.4, "#4de8ff");
    cg.addColorStop(1, "#0059b3");
  }
  ctx.fillStyle = cg;
  roundRect(ctx, -56, -72, 112, 144, 24);
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = "#071024";
  ctx.stroke();

  // Metallic bottom base stripe
  ctx.fillStyle = "#1c2842";
  roundRect(ctx, -52, 40, 104, 28, 12);
  ctx.fill();

  // + and - charge markers
  ctx.fillStyle = "#071024";
  ctx.font = '900 28px "Arial Black", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("+", 0, -48);
  ctx.fillStyle = "#9ad8ff";
  ctx.fillText("−", 0, 54);

  // Cute cartoon eyes
  [-20, 20].forEach((ex) => {
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(ex, -8, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#071024";
    ctx.beginPath();
    ctx.arc(ex + 2, -8, 6, 0, Math.PI * 2);
    ctx.fill();
  });

  // Proud cartoon smile
  ctx.strokeStyle = "#071024";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 10, 17, 0.12 * Math.PI, 0.88 * Math.PI);
  ctx.stroke();

  // Conductor bow-tie!
  if (conductor) {
    ctx.fillStyle = "#ff3b5c";
    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 34);
    ctx.lineTo(-22, 22);
    ctx.lineTo(-22, 46);
    ctx.closePath();
    ctx.moveTo(0, 34);
    ctx.lineTo(22, 22);
    ctx.lineTo(22, 46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // COOL SUNGLASSES DROPPING ONTO THE PROUD BATTERY CELL! 😎
  if (sunglasses) {
    ctx.save();
    const dropY = lerp(-160, -8, clamp(sunglassesDrop));
    ctx.translate(0, dropY);
    ctx.fillStyle = "#0c101c";
    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 5;
    // Left & right cool shades
    roundRect(ctx, -48, -14, 42, 26, 6);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, 6, -14, 42, 26, 6);
    ctx.fill();
    ctx.stroke();
    // Bridge
    ctx.fillRect(-8, -10, 16, 8);
    // White diagonal shine glint!
    const glint = Math.sin(t * 7) * 6;
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.beginPath();
    ctx.moveTo(-38 + glint, -10);
    ctx.lineTo(-28 + glint, -10);
    ctx.lineTo(-36 + glint, 8);
    ctx.lineTo(-44 + glint, 8);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(16 + glint, -10);
    ctx.lineTo(26 + glint, -10);
    ctx.lineTo(18 + glint, 8);
    ctx.lineTo(10 + glint, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // MARCHING BAND RED SHAKO HAT WITH GOLD PLUME!
  if (shakoHat) {
    ctx.save();
    ctx.translate(0, -90);
    ctx.fillStyle = "#ff3b5c";
    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 6;
    roundRect(ctx, -34, -52, 68, 52, 10);
    ctx.fill();
    ctx.stroke();
    // Visor
    ctx.fillStyle = "#0a1020";
    roundRect(ctx, -42, -6, 84, 12, 6);
    ctx.fill();
    // Gold trim + plume!
    ctx.fillStyle = "#ffe14d";
    ctx.fillRect(-32, -20, 64, 10);
    ctx.beginPath();
    ctx.ellipse(0, -68, 12, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

// =========================================================================
// 5. SHINY CARTOON TOASTER FALLING INTO THE RIVER!
// =========================================================================
export function drawToaster(ctx, t, cx, cy, rot = 0, scale = 1, popToast = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(scale, scale);

  // Two flying slices of toast!
  [-34, 34].forEach((tx, idx) => {
    const ty = -70 - popToast * (90 + idx * 32);
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(popToast * (idx === 0 ? -0.35 : 0.42));
    ctx.fillStyle = "#d98c3a";
    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 7;
    roundRect(ctx, -36, -42, 72, 80, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffe0a3";
    roundRect(ctx, -26, -32, 52, 60, 12);
    ctx.fill();
    ctx.restore();
  });

  // Chrome toaster body
  const cg = ctx.createLinearGradient(-95, -55, 95, 65);
  cg.addColorStop(0, "#eef6ff");
  cg.addColorStop(0.45, "#a9bed4");
  cg.addColorStop(0.75, "#ffffff");
  cg.addColorStop(1, "#7289a3");
  ctx.fillStyle = cg;
  ctx.strokeStyle = "#071024";
  ctx.lineWidth = 9;
  roundRect(ctx, -104, -64, 208, 134, 36);
  ctx.fill();
  ctx.stroke();

  // Lever on side + glossy reflection
  ctx.fillStyle = "#ff3b5c";
  roundRect(ctx, 104, -18, 24, 24, 8);
  ctx.fill();
  ctx.stroke();

  // Goofy confused eyes on the toaster too!
  ctx.fillStyle = "#071024";
  ctx.beginPath();
  ctx.arc(-28, -4, 9, 0, Math.PI * 2);
  ctx.arc(28, -4, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 26, 12, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

// =========================================================================
// 6. RETRO OS CRASH DIALOG: "FISH.EXE HAS STOPPED WORKING"
// =========================================================================
export function drawWindowsError(ctx, t, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const w = 860;
  const h = 410;
  // Drop shadow
  ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
  roundRect(ctx, -w / 2 + 16, -h / 2 + 18, w, h, 22);
  ctx.fill();

  // Window body (retro cream-silver)
  ctx.fillStyle = "#e8eef7";
  ctx.strokeStyle = "#071024";
  ctx.lineWidth = 9;
  roundRect(ctx, -w / 2, -h / 2, w, h, 22);
  ctx.fill();
  ctx.stroke();

  // Title bar (classic electric blue -> red alert gradient)
  const tg = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
  tg.addColorStop(0, "#0055ff");
  tg.addColorStop(1, "#ff2a55");
  ctx.fillStyle = tg;
  roundRect(ctx, -w / 2 + 6, -h / 2 + 6, w - 12, 74, 16);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.font = '900 32px "Courier New", monospace';
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("⚠  RIVER_OS CRITICAL ERROR", -w / 2 + 30, -h / 2 + 44);

  // Close [X] button
  ctx.fillStyle = "#ff4455";
  roundRect(ctx, w / 2 - 66, -h / 2 + 18, 48, 48, 10);
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.fillText("X", w / 2 - 42, -h / 2 + 44);

  // Big Red Error Circle icon
  ctx.fillStyle = "#ff2a4b";
  ctx.strokeStyle = "#071024";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(-w / 2 + 94, 10, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 12;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-w / 2 + 74, -10);
  ctx.lineTo(-w / 2 + 114, 30);
  ctx.moveTo(-w / 2 + 114, -10);
  ctx.lineTo(-w / 2 + 74, 30);
  ctx.stroke();

  // GIANT ERROR TEXT
  ctx.fillStyle = "#0a1328";
  ctx.font = '900 46px "Arial Black", "Inter", sans-serif';
  ctx.textAlign = "left";
  ctx.fillText("FISH.EXE HAS", -w / 2 + 174, -18);
  ctx.fillStyle = "#e6193c";
  ctx.fillText("STOPPED WORKING", -w / 2 + 174, 42);

  // Comedic buttons at bottom
  const btns = [
    { x: -195, label: "Wait for swim", fill: "#d2dce8" },
    { x: 185, label: "Become dinner", fill: "#ffe14d" },
  ];
  btns.forEach((b) => {
    ctx.fillStyle = b.fill;
    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 6;
    roundRect(ctx, b.x - 160, 106, 320, 68, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#071024";
    ctx.font = '800 30px "Inter", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(b.label, b.x, 141);
  });

  ctx.restore();
}

// =========================================================================
// 7. CARTOON POWER SETTINGS CONTROL PANEL (Section 4)
// =========================================================================
export function drawControlPanel(ctx, t, opts = {}) {
  const { cx = 540, cy = 1105, activeMode = 0, stickyNote = 0, scale = 1 } = opts;
  // activeMode: 0=none, 1=LOW, 2=HIGH, 3=DINNER
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const w = 900;
  const h = 500;
  ctx.fillStyle = "rgba(4, 10, 24, 0.55)";
  roundRect(ctx, -w / 2 + 12, -h / 2 + 16, w, h, 34);
  ctx.fill();

  // Console chassis
  const bg = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  bg.addColorStop(0, "#243454");
  bg.addColorStop(1, "#121b30");
  ctx.fillStyle = bg;
  ctx.strokeStyle = "#071024";
  ctx.lineWidth = 10;
  roundRect(ctx, -w / 2, -h / 2, w, h, 34);
  ctx.fill();
  ctx.stroke();

  // Header strip + bouncing VU needle
  ctx.fillStyle = "#0a1122";
  roundRect(ctx, -w / 2 + 24, -h / 2 + 22, w - 48, 76, 18);
  ctx.fill();
  ctx.fillStyle = "#4de8ff";
  ctx.font = '900 34px "Courier New", monospace';
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("⚡ EEL POWER CONTROL v2.0", -w / 2 + 48, -h / 2 + 60);

  // LED indicator bar on right of header
  const bars = activeMode === 1 ? 3 : activeMode === 2 ? 7 : activeMode === 3 ? 10 : 1;
  for (let b = 0; b < 10; b++) {
    const on = b < bars;
    ctx.fillStyle = !on ? "#1d2942" : b < 4 ? "#2ee59d" : b < 7 ? "#ffad33" : "#ff3b5c";
    roundRect(ctx, w / 2 - 220 + b * 18, -h / 2 + 40, 13, 38, 4);
    ctx.fill();
  }

  // 3 big chunky arcade buttons!
  const modes = [
    { id: 1, tag: "LOW POWER", quote: '"Who\'s there?"', col: "#2ee59d", dark: "#0f5c41" },
    { id: 2, tag: "HIGH POWER", quote: '"BACK OFF!"', col: "#ff9f2e", dark: "#7a4408" },
    { id: 3, tag: "DINNER MODE", quote: '"You look delicious."', col: "#ff3b5c", dark: "#6b0e20" },
  ];

  modes.forEach((m, idx) => {
    const y = -h / 2 + 124 + idx * 116;
    const active = activeMode === m.id;
    const pulse = active ? 1 + 0.03 * Math.sin(t * 18) : 1;

    ctx.save();
    ctx.translate(0, y + 48);
    ctx.scale(pulse, pulse);

    if (active) {
      ctx.shadowColor = m.col;
      ctx.shadowBlur = 32;
    }
    ctx.fillStyle = active ? m.col : "#1c2844";
    ctx.strokeStyle = active ? "#ffffff" : "#071024";
    ctx.lineWidth = active ? 8 : 6;
    roundRect(ctx, -w / 2 + 34, -48, w - 68, 96, 22);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Glowing indicator lamp circle
    ctx.fillStyle = active ? "#ffffff" : m.dark;
    ctx.beginPath();
    ctx.arc(-w / 2 + 86, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 5;
    ctx.stroke();

    // Label + funny quote!
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = active ? "#071024" : "#9db3d1";
    ctx.font = '900 34px "Arial Black", sans-serif';
    ctx.fillText(m.tag + ":", -w / 2 + 128, 0);

    ctx.textAlign = "right";
    ctx.fillStyle = active ? "#071024" : "#eef6ff";
    ctx.font = '800 32px "Inter", sans-serif';
    ctx.fillText(m.quote, w / 2 - 58, 0);

    ctx.restore();
  });

  // Cheeky yellow sticky note ("*Not actual settings!")
  if (stickyNote > 0.05) {
    ctx.save();
    ctx.translate(275, -185);
    ctx.rotate(0.14);
    ctx.scale(stickyNote, stickyNote);
    ctx.fillStyle = "#fff176";
    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 6;
    roundRect(ctx, -145, -70, 290, 140, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#1b1d2a";
    ctx.font = '900 28px "Inter", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("*NOT ACTUAL", 0, -22);
    ctx.fillText("SCIENTIST", 0, 14);
    ctx.fillText("SETTINGS!", 0, 50);
    ctx.restore();
  }

  ctx.restore();
}

// =========================================================================
// 8. "NATURE NAMING DEPT." COMEDY OFFICE GAG (Section 5)
// =========================================================================
export function drawNamingDept(ctx, t, cx, cy, scale = 1, stampPhase = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Desk sign
  ctx.fillStyle = "#3a2414";
  ctx.strokeStyle = "#071024";
  ctx.lineWidth = 8;
  roundRect(ctx, -390, 75, 780, 190, 22);
  ctx.fill();
  ctx.stroke();

  // Goofy cartoon duck bureaucrat behind desk!
  ctx.save();
  ctx.translate(0, -55);
  // Suit shoulders
  ctx.fillStyle = "#2b426b";
  roundRect(ctx, -110, 45, 220, 95, 36);
  ctx.fill();
  ctx.stroke();
  // Red tie
  ctx.fillStyle = "#ff3b5c";
  ctx.beginPath();
  ctx.moveTo(0, 52);
  ctx.lineTo(-18, 128);
  ctx.lineTo(18, 128);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Duck head
  ctx.fillStyle = "#ffd952";
  ctx.beginPath();
  ctx.arc(0, -18, 72, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Office visor hat
  ctx.fillStyle = "#2ee59d";
  roundRect(ctx, -68, -78, 136, 26, 10);
  ctx.fill();
  ctx.stroke();
  // Clueless wide eyes + glasses
  [-24, 24].forEach((ex) => {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(ex, -24, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#071024";
    ctx.beginPath();
    ctx.arc(ex + 3, -24, 7, 0, Math.PI * 2);
    ctx.fill();
  });
  // Orange duck bill
  ctx.fillStyle = "#ff8524";
  ctx.beginPath();
  ctx.ellipse(0, 12, 34, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Animated giant red rubber stamp slamming down!
  const stampY = 20 - Math.abs(Math.sin(t * 7)) * 68;
  ctx.save();
  ctx.translate(210, stampY);
  ctx.fillStyle = "#c92a42";
  roundRect(ctx, -48, -14, 96, 36, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#7a4424";
  roundRect(ctx, -20, -68, 40, 56, 14);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Brass desk nameplate
  ctx.fillStyle = "#ffe14d";
  roundRect(ctx, -310, 118, 620, 86, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#071024";
  ctx.font = '900 38px "Arial Black", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("NATURE NAMING DEPT.", 0, 162);

  // Silly stamped papers on left of desk ("BANANA = EEL?", "KNIFEFISH = EEL!")
  ctx.save();
  ctx.translate(-235, 38);
  ctx.rotate(-0.12);
  ctx.fillStyle = "#fffaf0";
  roundRect(ctx, -95, -52, 190, 104, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#071024";
  ctx.font = '800 22px "Inter", sans-serif';
  ctx.fillText("KNIFEFISH", 0, -22);
  ctx.fillStyle = "#ff2a4b";
  ctx.font = '900 34px "Arial Black", sans-serif';
  ctx.fillText('"EEL" ✓', 0, 20);
  ctx.restore();

  ctx.restore();
}
