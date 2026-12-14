// Upgraded rich 2.5D/3D characters, props, animated waiter, cash register, payment terminal & comedic gags
import {
  W, H, clamp, lerp, easeOut, easeOutBack,
  roundRect, drawOutlinedText, drawSparkle, drawSpeechBubble, drawArrow,
} from "./helpers.js";

// =========================================================================
// 1. EXPRESSIVE 1949 BUSINESSMAN (Frank McNamara) — With Animated Hands!
//    mood: "smug" | "panic" | "sweat" | "reach" | "phone" | "idea" | "proud"
// =========================================================================
export function drawBusinessman(ctx, x, y, mood = "smug", t = 0, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const bob = Math.sin(t * (mood === "panic" || mood === "sweat" ? 18 : 3.2)) * (mood === "panic" ? 5 : 4);
  const shiverX = mood === "panic" || mood === "sweat" || mood === "reach" ? Math.sin(t * 42) * 3.5 : 0;
  ctx.translate(shiverX, bob);

  // Pinstripe 1949 double-breasted suit torso
  const suitG = ctx.createLinearGradient(-135, 70, 135, 320);
  suitG.addColorStop(0, "#213557");
  suitG.addColorStop(1, "#0d1729");
  ctx.fillStyle = suitG;
  ctx.strokeStyle = "#060c18";
  ctx.lineWidth = 7;
  roundRect(ctx, -142, 82, 284, 240, 58);
  ctx.fill();
  ctx.stroke();

  // Pinstripes
  ctx.save();
  roundRect(ctx, -142, 82, 284, 240, 58);
  ctx.clip();
  ctx.strokeStyle = "rgba(255,255,255,0.13)";
  ctx.lineWidth = 2.5;
  for (let px = -120; px <= 120; px += 22) {
    ctx.beginPath(); ctx.moveTo(px, 80); ctx.lineTo(px, 330); ctx.stroke();
  }
  ctx.restore();

  // Crisp white collar + crimson & gold silk tie
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(-48, 84); ctx.lineTo(0, 192); ctx.lineTo(48, 84);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#060c18";
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.fillStyle = "#e63946";
  ctx.beginPath();
  ctx.moveTo(-14, 96); ctx.lineTo(14, 96); ctx.lineTo(22, 225); ctx.lineTo(0, 256); ctx.lineTo(-22, 225);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#ffbe3b";
  ctx.beginPath(); ctx.arc(0, 108, 12, 0, Math.PI * 2); ctx.fill();

  // Suit lapels + gold pocket square
  ctx.fillStyle = "#2b426b";
  ctx.beginPath();
  ctx.moveTo(-50, 84); ctx.lineTo(-94, 130); ctx.lineTo(-65, 165); ctx.lineTo(-82, 178); ctx.lineTo(-10, 222);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(50, 84); ctx.lineTo(94, 130); ctx.lineTo(65, 165); ctx.lineTo(82, 178); ctx.lineTo(10, 222);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  ctx.fillStyle = "#ffdf6b";
  ctx.beginPath(); ctx.moveTo(55, 168); ctx.lineTo(76, 145); ctx.lineTo(98, 168); ctx.closePath(); ctx.fill();

  // Animated expressive hands by mood!
  if (mood === "reach") {
    // Hand frantically patting inside suit jacket pocket with "PAT! PAT!" comic lines!
    const pat = Math.sin(t * 26) * 14;
    ctx.save();
    ctx.translate(45 + pat * 0.4, 210 + pat);
    ctx.fillStyle = "#f2bc94";
    ctx.strokeStyle = "#060c18";
    ctx.lineWidth = 6;
    roundRect(ctx, -32, -22, 64, 46, 18);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = "#ffdf6b";
    ctx.lineWidth = 5;
    for (let k = 0; k < 3; k++) {
      const a = -0.5 + k * 0.5;
      ctx.beginPath();
      ctx.moveTo(96 + Math.cos(a) * 16, 195 + Math.sin(a) * 16);
      ctx.lineTo(96 + Math.cos(a) * 38, 195 + Math.sin(a) * 38);
      ctx.stroke();
    }
  } else if (mood === "proud") {
    // Confident thumbs-up hand!
    ctx.save();
    ctx.translate(148, 175 + Math.sin(t * 6) * 8);
    ctx.fillStyle = "#f2bc94";
    ctx.strokeStyle = "#060c18";
    ctx.lineWidth = 6;
    roundRect(ctx, -26, -12, 54, 48, 16);
    ctx.fill();
    ctx.stroke();
    // Raised thumb
    roundRect(ctx, -18, -52, 22, 46, 10);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (mood === "phone") {
    // White handkerchief nervously dabbing forehead sweat!
    const dab = Math.sin(t * 14) * 12;
    ctx.save();
    ctx.translate(-108 + dab * 0.5, -52 + dab);
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#060c18";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-26, -18); ctx.lineTo(24, -12); ctx.lineTo(18, 32); ctx.lineTo(-30, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#f2bc94";
    ctx.beginPath(); ctx.arc(-6, 18, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // Neck & 2.5D radial-shaded head
  ctx.fillStyle = "#e8b48e";
  roundRect(ctx, -28, 42, 56, 56, 16);
  ctx.fill();

  const headG = ctx.createRadialGradient(-25, -45, 15, 0, -20, 118);
  headG.addColorStop(0, "#ffe4c8");
  headG.addColorStop(0.75, "#f2bc94");
  headG.addColorStop(1, "#d9986c");
  ctx.fillStyle = headG;
  ctx.strokeStyle = "#060c18";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.ellipse(0, -28, 92, 102, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  [-92, 92].forEach((ex) => {
    ctx.fillStyle = "#f2bc94";
    ctx.beginPath(); ctx.ellipse(ex, -22, 18, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  });

  // Slick 1949 pompadour hair + glossy sheen
  ctx.fillStyle = "#2b1d14";
  ctx.beginPath();
  ctx.moveTo(-92, -45);
  ctx.quadraticCurveTo(-98, -138, -10, -142);
  ctx.quadraticCurveTo(85, -144, 96, -55);
  ctx.quadraticCurveTo(60, -94, -18, -86);
  ctx.quadraticCurveTo(-68, -80, -92, -45);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = "rgba(255, 224, 178, 0.36)";
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(-8, -94, 52, Math.PI * 1.12, Math.PI * 1.65); ctx.stroke();

  // Warm blushing cheeks when sweating/embarrassed!
  if (mood === "sweat" || mood === "phone" || mood === "panic") {
    ctx.fillStyle = "rgba(255, 92, 118, 0.34)";
    ctx.beginPath(); ctx.ellipse(-52, 4, 22, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(52, 4, 22, 13, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Expressive Eyes & Eyebrows
  const eyeScale = mood === "panic" ? 1.4 : mood === "idea" ? 1.18 : 1.0;
  [-34, 34].forEach((ex, i) => {
    ctx.save();
    ctx.translate(ex, -34);
    ctx.scale(eyeScale, eyeScale);
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#060c18";
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(0, 0, 19, 22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    const px = (mood === "sweat" || mood === "reach") ? Math.sin(t * 6) * 7 : mood === "panic" ? 0 : 3;
    const py = mood === "idea" ? -6 : 1;
    const pr = mood === "panic" ? 4.5 : 8.5;
    ctx.fillStyle = "#081020";
    ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(px - 3, py - 3, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    ctx.strokeStyle = "#2b1d14";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    if (mood === "panic" || mood === "sweat" || mood === "phone" || mood === "reach") {
      const tilt = i === 0 ? -13 : 13;
      ctx.moveTo(ex - 20, -68 + tilt * 0.45);
      ctx.lineTo(ex + 20, -68 - tilt * 0.45);
    } else if (mood === "idea" || mood === "proud") {
      ctx.moveTo(ex - 20, -68);
      ctx.quadraticCurveTo(ex, -84, ex + 20, -68);
    } else {
      ctx.moveTo(ex - 20, -62);
      ctx.lineTo(ex + 20, -64);
    }
    ctx.stroke();
  });

  // Nose + 1949 mustache + animated mouth
  ctx.fillStyle = "#e0a177";
  ctx.beginPath(); ctx.ellipse(0, -6, 11, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2b1d14";
  ctx.beginPath();
  ctx.moveTo(-28, 12); ctx.quadraticCurveTo(0, 2, 28, 12); ctx.quadraticCurveTo(0, 18, -28, 12);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#060c18";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  if (mood === "smug" || mood === "proud" || mood === "idea") {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(0, 22, 28, 0.08 * Math.PI, 0.92 * Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (mood === "panic") {
    ctx.fillStyle = "#5c0f1e";
    ctx.beginPath(); ctx.ellipse(0, 34, 24, 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#ff6b81";
    ctx.beginPath(); ctx.ellipse(0, 50, 14, 9, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = "#ffffff";
    roundRect(ctx, -30, 22, 60, 20, 10);
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-28, 32); ctx.lineTo(28, 32); ctx.stroke();
  }

  // Flying cartoon sweat drops!
  if (mood === "panic" || mood === "sweat" || mood === "phone" || mood === "reach") {
    for (let s = 0; s < 4; s++) {
      const cyc = (t * 2.4 + s * 0.27) % 1;
      const sx = (s % 2 === 0 ? -96 : 96) + (s % 2 === 0 ? -1 : 1) * cyc * 28;
      const sy = -82 + cyc * 105;
      ctx.save();
      ctx.globalAlpha = 1 - cyc * 0.85;
      ctx.fillStyle = "#4de8ff";
      ctx.strokeStyle = "#082b47";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 16);
      ctx.quadraticCurveTo(sx + 13, sy + 6, sx, sy + 14);
      ctx.quadraticCurveTo(sx - 13, sy + 6, sx, sy - 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  // Glowing golden invention lightbulb right above his head!
  if (mood === "idea") {
    const pulse = 1 + 0.09 * Math.sin(t * 11);
    ctx.save();
    ctx.translate(0, -225);
    ctx.scale(pulse, pulse);
    const halo = ctx.createRadialGradient(0, 0, 10, 0, 0, 130);
    halo.addColorStop(0, "rgba(255, 224, 92, 0.92)");
    halo.addColorStop(0.55, "rgba(255, 190, 59, 0.28)");
    halo.addColorStop(1, "rgba(255, 190, 59, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(0, 0, 130, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = "#ffdf6b";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    for (let r = 0; r < 10; r++) {
      const a = (r * Math.PI * 2) / 10 + t * 0.9;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 58, Math.sin(a) * 58);
      ctx.lineTo(Math.cos(a) * 88, Math.sin(a) * 88);
      ctx.stroke();
    }
    ctx.fillStyle = "#fff4a3";
    ctx.strokeStyle = "#060c18";
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, -6, 44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#8a96a8";
    roundRect(ctx, -20, 32, 40, 26, 8);
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#ff7b00";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-12, 26); ctx.lineTo(-8, -6); ctx.lineTo(0, 6); ctx.lineTo(8, -6); ctx.lineTo(12, 26);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

// =========================================================================
// 2. NEW: FANCY NYC TUXEDO WAITER SLIDING IN WITH SILVER TRAY + GIANT BILL!
// =========================================================================
export function drawWaiter(ctx, x, y, slideU, t) {
  if (slideU <= 0) return;
  const u = easeOutBack(slideU);
  ctx.save();
  ctx.translate(lerp(W + 240, x, u), y + Math.sin(t * 4) * 4);

  // White tuxedo jacket + black vest + red bow tie
  ctx.fillStyle = "#f8fafc";
  ctx.strokeStyle = "#060c18";
  ctx.lineWidth = 6;
  roundRect(ctx, -88, 62, 176, 200, 42);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#0f172a";
  ctx.beginPath(); ctx.moveTo(-36, 64); ctx.lineTo(0, 152); ctx.lineTo(36, 64); ctx.closePath(); ctx.fill();
  // Red bow tie!
  ctx.fillStyle = "#dc2626";
  ctx.beginPath();
  ctx.moveTo(0, 74); ctx.lineTo(-24, 62); ctx.lineTo(-24, 86); ctx.closePath();
  ctx.moveTo(0, 74); ctx.lineTo(24, 62); ctx.lineTo(24, 86); ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Head + curly French-NYC waiter mustache!
  ctx.fillStyle = "#f6c9a5";
  ctx.beginPath(); ctx.ellipse(0, -14, 60, 68, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#1e1b18";
  ctx.beginPath(); ctx.arc(0, -48, 60, Math.PI * 0.95, Math.PI * 2.05); ctx.fill(); ctx.stroke();

  // Smug half-lidded eyes
  [-22, 18].forEach((ex) => {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.ellipse(ex, -18, 12, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#081020";
    ctx.beginPath(); ctx.arc(ex - 3, -18, 5, 0, Math.PI * 2); ctx.fill();
  });
  // Fancy curled handlebar mustache!
  ctx.strokeStyle = "#1e1b18";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-42, 6); ctx.quadraticCurveTo(-18, 22, 0, 8); ctx.quadraticCurveTo(18, 22, 42, 6);
  ctx.stroke();

  // Gleaming Silver Serving Tray held high on left arm!
  ctx.fillStyle = "#cbd5e1";
  ctx.strokeStyle = "#060c18";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(-118, 42, 74, 16, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // White waiter towel draped over arm
  ctx.fillStyle = "#ffffff";
  roundRect(ctx, -112, 54, 44, 72, 10);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawGiantBill(ctx, x, y, dropU, t) {
  if (dropU <= 0) return;
  const u = easeOutBack(dropU);
  ctx.save();
  ctx.translate(x, lerp(-280, y, u));
  ctx.rotate(Math.sin(t * 2.6) * 0.025 - 0.04);

  ctx.fillStyle = "rgba(0,0,0,0.38)";
  roundRect(ctx, -182, -230, 384, 520, 14);
  ctx.fill();

  const bw = 376, bh = 510;
  ctx.fillStyle = "#fff9ec";
  ctx.strokeStyle = "#061024";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-bw / 2, -bh / 2);
  ctx.lineTo(bw / 2, -bh / 2);
  ctx.lineTo(bw / 2, bh / 2);
  for (let i = 10; i >= 0; i--) {
    const zx = -bw / 2 + (i / 10) * bw;
    const zy = bh / 2 + (i % 2 === 0 ? 0 : 18);
    ctx.lineTo(zx, zy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#b81d38";
  ctx.font = '900 34px "Inter", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText("NYC STEAKHOUSE", 0, -195);
  ctx.fillStyle = "#4b5563";
  ctx.font = '800 22px "Inter", sans-serif';
  ctx.fillText("MANHATTAN • 1949", 0, -162);

  ctx.strokeStyle = "#9ca3af";
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 8]);
  ctx.beginPath(); ctx.moveTo(-155, -135); ctx.lineTo(155, -135); ctx.stroke();
  ctx.setLineDash([]);

  const items = [
    ["FILET MIGNON x4", "$48.00"],
    ["LOBSTER TAIL x4", "$44.00"],
    ["CHAMPAGNE VINT.", "$36.00"],
    ["FANCY ICE WATER", "$14.80"],
  ];
  ctx.font = '800 23px "Inter", sans-serif';
  items.forEach(([nm, pr], idx) => {
    const ly = -88 + idx * 52;
    ctx.fillStyle = "#111827";
    ctx.textAlign = "left";
    ctx.fillText(nm, -155, ly);
    ctx.textAlign = "right";
    ctx.fillText(pr, 155, ly);
  });

  ctx.strokeStyle = "#111827";
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-155, 118); ctx.lineTo(155, 118); ctx.stroke();

  ctx.fillStyle = "#d91636";
  ctx.font = '900 41px "Inter", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText("TOTAL: $142.80", 0, 178);
  ctx.fillStyle = "#4b5563";
  ctx.font = '800 21px "Inter", sans-serif';
  ctx.fillText("(CASH ONLY • NO IOUs!)", 0, 222);

  ctx.restore();
}

// =========================================================================
// 3. ENHANCED 3D EMPTY WALLET + DUST LINT + CRACKED HEART + MOTH + TUMBLEWEED!
// =========================================================================
export function draw3DEmptyWallet(ctx, cx, cy, openU, tumbleU, t) {
  ctx.save();
  ctx.translate(cx, cy);
  const open = easeOutBack(openU);
  const w = 510, h = 300;

  const glow = ctx.createRadialGradient(0, 0, 30, 0, 0, 420);
  glow.addColorStop(0, "rgba(255, 72, 102, 0.38)");
  glow.addColorStop(1, "rgba(255, 72, 102, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 0, 420, 0, Math.PI * 2); ctx.fill();

  // Back leather wall
  const backGrad = ctx.createLinearGradient(0, -h * 0.85, 0, h * 0.5);
  backGrad.addColorStop(0, "#542a14");
  backGrad.addColorStop(1, "#1e0d05");
  ctx.fillStyle = backGrad;
  ctx.strokeStyle = "#060c18";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-w * 0.48, -h * 0.2);
  ctx.lineTo(-w * 0.42, -h * 0.2 - open * 225);
  ctx.lineTo(w * 0.42, -h * 0.2 - open * 225);
  ctx.lineTo(w * 0.48, -h * 0.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dark hollow interior chasm
  ctx.fillStyle = "#080302";
  ctx.beginPath();
  ctx.moveTo(-w * 0.44, -h * 0.14);
  ctx.lineTo(-w * 0.36, -h * 0.14 - open * 168);
  ctx.lineTo(w * 0.36, -h * 0.14 - open * 168);
  ctx.lineTo(w * 0.44, -h * 0.14);
  ctx.closePath();
  ctx.fill();

  // Cobweb + floating fuzzy LINT puff + cracking broken heart inside empty chasm!
  if (open > 0.35) {
    ctx.save();
    ctx.strokeStyle = "rgba(220, 232, 255, 0.62)";
    ctx.lineWidth = 3;
    const wx = -w * 0.34, wy = -h * 0.14 - open * 148;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + 95 * Math.cos(i * 0.42), wy + 95 * Math.sin(i * 0.42));
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(wx, wy, 38, 0, 1.3); ctx.stroke();
    ctx.beginPath(); ctx.arc(wx, wy, 68, 0, 1.3); ctx.stroke();

    // Cute fuzzy grey dust-bunny LINT floating up!
    const ly = -95 - Math.sin(t * 3.5) * 18;
    ctx.fillStyle = "#94a3b8";
    ctx.beginPath();
    ctx.arc(-20, ly, 16, 0, Math.PI * 2);
    ctx.arc(-4, ly - 10, 14, 0, Math.PI * 2);
    ctx.arc(10, ly, 13, 0, Math.PI * 2);
    ctx.fill();

    // Cracking glowing red broken heart ("BROKEN DREAMS")!
    if (tumbleU > 0.05) {
      const hy = -125 - Math.cos(t * 3) * 14;
      ctx.save();
      ctx.translate(92, hy);
      ctx.fillStyle = "#ff477e";
      ctx.strokeStyle = "#060c18";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 22);
      ctx.bezierCurveTo(-36, -4, -32, -32, 0, -14);
      ctx.bezierCurveTo(32, -32, 36, -4, 0, 22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Zig-zag crack down the middle!
      ctx.strokeStyle = "#080302";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -14); ctx.lineTo(-6, -2); ctx.lineTo(6, 8); ctx.lineTo(0, 22);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // Front stitched leather body + subtle embossed brass corner clasp!
  const fg = ctx.createLinearGradient(-w / 2, -60, w / 2, h / 2);
  fg.addColorStop(0, "#995324");
  fg.addColorStop(0.55, "#6f3613");
  fg.addColorStop(1, "#451f0a");
  ctx.fillStyle = fg;
  roundRect(ctx, -w / 2, -h * 0.22, w, h * 0.92, 36);
  ctx.fill();
  ctx.stroke();

  // Brass leather fold clasp
  ctx.fillStyle = "#d99b38";
  roundRect(ctx, -46, -h * 0.22 - 8, 92, 30, 10);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "#e8b478";
  ctx.lineWidth = 4;
  ctx.setLineDash([12, 10]);
  roundRect(ctx, -w / 2 + 20, -h * 0.22 + 20, w - 40, h * 0.92 - 40, 24);
  ctx.stroke();
  ctx.setLineDash([]);

  // Flying MOTH with dotted cartoon loop-de-loop flight trail!
  if (open > 0.4) {
    const mu = clamp((open - 0.4) / 0.6, 0, 1);
    const mx = Math.sin(t * 5.2) * 85 + mu * 145;
    const my = -175 - mu * 120 + Math.cos(t * 7.8) * 26;

    // Dotted trail
    ctx.save();
    ctx.strokeStyle = "rgba(255, 244, 210, 0.45)";
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 10]);
    ctx.beginPath();
    ctx.moveTo(20, -145);
    ctx.quadraticCurveTo(mx * 0.5, my + 70, mx, my);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    const flap = Math.sin(t * 28) * 0.55;
    ctx.save();
    ctx.translate(mx, my);
    ctx.fillStyle = "#efe5d1";
    ctx.strokeStyle = "#261a10";
    ctx.lineWidth = 4;
    ctx.save(); ctx.rotate(-0.4 + flap);
    ctx.beginPath(); ctx.ellipse(-22, 0, 25, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.rotate(0.4 - flap);
    ctx.beginPath(); ctx.ellipse(22, 0, 25, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = "#3b2c20";
    ctx.beginPath(); ctx.ellipse(0, 0, 7, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Rolling desert TUMBLEWEED + wind streaks + chirping green cricket!
  if (tumbleU > 0) {
    const tx = lerp(-620, 620, tumbleU);
    const ty = 235 - Math.abs(Math.sin(tumbleU * Math.PI * 5)) * 46;

    // Desert wind streaks trailing tumbleweed!
    ctx.strokeStyle = "rgba(255, 232, 185, 0.35)";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    [-22, 8, 32].forEach((dy, k) => {
      ctx.beginPath();
      ctx.moveTo(tx - 68 - k * 24, ty + dy);
      ctx.lineTo(tx - 155 - k * 30, ty + dy);
      ctx.stroke();
    });

    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(tumbleU * Math.PI * 8);
    ctx.strokeStyle = "#c28f48";
    ctx.lineWidth = 6;
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 18, Math.sin(a) * 18, 44, a, a + 2.4);
      ctx.stroke();
    }
    ctx.restore();

    const crx = 285, cry = 258 - Math.abs(Math.sin(t * 9)) * 16;
    ctx.save();
    ctx.translate(crx, cry);
    ctx.fillStyle = "#48d969";
    ctx.strokeStyle = "#082912";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(0, 0, 26, 13, -0.15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-22, -8, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    drawOutlinedText(ctx, "♪ chirp!", 14, -48, {
      font: '900 30px "Inter", sans-serif',
      fill: "#9dffb0",
      strokeWidth: 6,
    });
    ctx.restore();
  }
  ctx.restore();
}

// =========================================================================
// 4. SUPERHERO WIFE + FLYING CASH PARTICLES + VINTAGE BRASS CASH REGISTER!
// =========================================================================
export function drawSuperheroWife(ctx, cx, cy, swoopU, t) {
  if (swoopU <= 0) return;
  const u = easeOutBack(swoopU);
  const x = lerp(W + 320, cx, u);
  const y = lerp(cy - 220, cy, u) + Math.sin(t * 7) * 14;

  ctx.save();
  ctx.translate(x, y);

  // Comic golden action starburst!
  ctx.save();
  ctx.rotate(t * 0.8);
  ctx.fillStyle = "rgba(255, 206, 68, 0.30)";
  ctx.beginPath();
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI * 2) / 24;
    const r = i % 2 === 0 ? 310 : 185;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Floating green $ bills trailing behind her flight!
  for (let b = 0; b < 5; b++) {
    const bx = 135 + b * 48 + Math.sin(t * 8 + b) * 14;
    const by = -90 + (b % 3) * 75 + Math.cos(t * 7 + b) * 14;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(Math.sin(t * 5 + b) * 0.45);
    ctx.fillStyle = "#22c55e";
    ctx.strokeStyle = "#064e3b";
    ctx.lineWidth = 3;
    roundRect(ctx, -24, -12, 48, 24, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#d1fae5";
    ctx.font = '900 14px "Inter", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("$", 0, 1);
    ctx.restore();
  }

  // Billowing crimson cape
  const wave = Math.sin(t * 14) * 24;
  ctx.fillStyle = "#e62447";
  ctx.strokeStyle = "#060c18";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(20, -30);
  ctx.quadraticCurveTo(195, -85 + wave, 275, 10 + wave * 0.8);
  ctx.quadraticCurveTo(180, 138 - wave * 0.5, 45, 122);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Retro teal hero dress + gold belt
  ctx.fillStyle = "#16a3b8";
  roundRect(ctx, -68, -22, 136, 175, 42);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ffbe3b";
  ctx.fillRect(-68, 52, 136, 22);
  ctx.strokeRect(-68, 52, 136, 22);
  ctx.beginPath(); ctx.arc(0, 14, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#060c18";
  ctx.font = '900 28px "Inter", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("$", 0, 15);

  // Head + curly 1949 hair + hero mask
  ctx.fillStyle = "#5c2c16";
  ctx.beginPath(); ctx.arc(12, -98, 76, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ffd9bc";
  ctx.beginPath(); ctx.ellipse(-6, -92, 62, 68, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#e62447";
  ctx.beginPath();
  ctx.moveTo(-64, -104);
  ctx.quadraticCurveTo(-30, -124, -6, -106);
  ctx.quadraticCurveTo(22, -124, 52, -104);
  ctx.quadraticCurveTo(24, -80, -6, -90);
  ctx.quadraticCurveTo(-34, -80, -64, -104);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  [-28, 16].forEach((ex) => {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.ellipse(ex, -100, 12, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#081020";
    ctx.beginPath(); ctx.arc(ex - 2, -100, 5, 0, Math.PI * 2); ctx.fill();
  });
  ctx.strokeStyle = "#b81d38";
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(-6, -64, 18, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();

  // Glowing fan of $100 bills!
  ctx.save();
  ctx.translate(-148, -18);
  ctx.shadowColor = "#38e878";
  ctx.shadowBlur = 32;
  [-0.38, -0.13, 0.13, 0.38].forEach((ang) => {
    ctx.save();
    ctx.rotate(ang);
    ctx.fillStyle = "#2ecc71";
    ctx.strokeStyle = "#0a361d";
    ctx.lineWidth = 5;
    roundRect(ctx, -68, -34, 136, 68, 10);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#d4ffe3";
    ctx.font = '900 30px "Inter", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("$100", 0, 2);
    ctx.restore();
  });
  ctx.restore();

  drawSparkle(ctx, -220, -90, 32, "#ffdf6b");
  drawSparkle(ctx, -105, -140, 26, "#5bff9a");
  ctx.restore();
}

export function drawCashRegister(ctx, cx, cy, popU) {
  if (popU <= 0) return;
  const s = easeOutBack(popU);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);

  // Brass flag popping up at top: "PAID!"
  ctx.fillStyle = "#16a34a";
  ctx.strokeStyle = "#060c18";
  ctx.lineWidth = 5;
  roundRect(ctx, -74, -124, 148, 48, 12);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = '900 26px "Inter", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("PAID! $142", 0, -100);

  // Vintage gleaming brass register body
  const bg = ctx.createLinearGradient(-90, -70, 90, 80);
  bg.addColorStop(0, "#ffd966");
  bg.addColorStop(0.55, "#d99b38");
  bg.addColorStop(1, "#9a6314");
  ctx.fillStyle = bg;
  roundRect(ctx, -86, -68, 172, 126, 20);
  ctx.fill(); ctx.stroke();

  // Open cash drawer!
  ctx.fillStyle = "#78490b";
  roundRect(ctx, -98, 46, 196, 38, 10);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ffdf6b";
  ctx.beginPath(); ctx.arc(0, 65, 8, 0, Math.PI * 2); ctx.fill();

  // Register keys
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 4; c++) {
      ctx.fillStyle = "#fff8eb";
      ctx.beginPath();
      ctx.arc(-48 + c * 32, -26 + r * 30, 10, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }
  }
  ctx.restore();
}

// =========================================================================
// 5. TRUE 3D PERSPECTIVE ROTATING CARD ENGINE + NFC PAYMENT TERMINAL!
// =========================================================================
export function draw3DCard(ctx, cx, cy, era = "cardboard", opts = {}) {
  const { yaw = 0.25, pitch = 0.08, scale = 1.0, t = 0, showTag = false } = opts;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const glowCol =
    era === "cardboard" ? "rgba(255, 198, 92, 0.34)"
      : era === "plastic" ? "rgba(77, 186, 255, 0.38)"
        : era === "contactless" ? "rgba(77, 232, 255, 0.44)"
          : "rgba(56, 232, 120, 0.45)";
  const fl = ctx.createRadialGradient(0, 215, 10, 0, 215, 290);
  fl.addColorStop(0, glowCol);
  fl.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = fl;
  ctx.beginPath(); ctx.ellipse(0, 215, 290, 56, 0, 0, Math.PI * 2); ctx.fill();

  if (era === "phone") {
    // Sleek 3D Contactless Payment Terminal cleanly visible to the right of the tapping Smartphone!
    ctx.save();
    ctx.translate(185, 85);
    ctx.rotate(0.06);
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#040812";
    ctx.lineWidth = 6;
    roundRect(ctx, -108, -145, 216, 290, 28);
    ctx.fill(); ctx.stroke();
    // Glowing reader screen
    ctx.fillStyle = "#062b1c";
    roundRect(ctx, -84, -118, 168, 126, 16);
    ctx.fill();
    ctx.strokeStyle = "#22c55e";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#4ade80";
    ctx.font = '900 21px "Inter", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("APPROVED ✓", 0, -68);
    ctx.fillStyle = "#ffffff";
    ctx.font = '900 28px "Inter", sans-serif';
    ctx.fillText("$142.80", 0, -28);
    // Terminal keypad dots
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.fillStyle = "#475569";
        roundRect(ctx, -64 + c * 48, 30 + r * 30, 32, 20, 6);
        ctx.fill();
      }
    }
    ctx.restore();

    // Tapping 3D Smartphone cleanly positioned on left!
    const tilt = Math.sin(t * 2.4) * 0.06 - 0.10;
    ctx.save();
    ctx.translate(-125, -18 + Math.sin(t * 3.5) * 10);
    ctx.rotate(tilt);

    for (let k = 0; k < 3; k++) {
      const cyc = (t * 1.5 + k * 0.33) % 1;
      ctx.save();
      ctx.strokeStyle = `rgba(77, 255, 178, ${1 - cyc})`;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(40, -155, 42 + cyc * 140, Math.PI * 1.15, Math.PI * 1.95);
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = "#3a4559";
    ctx.strokeStyle = "#050914";
    ctx.lineWidth = 7;
    roundRect(ctx, -138 + 16, -235 + 10, 276, 470, 44);
    ctx.fill(); ctx.stroke();

    const phG = ctx.createLinearGradient(-138, -235, 138, 235);
    phG.addColorStop(0, "#101c33");
    phG.addColorStop(1, "#070e1c");
    ctx.fillStyle = phG;
    roundRect(ctx, -138, -235, 276, 470, 44);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = "#03060d";
    roundRect(ctx, -44, -214, 88, 22, 11);
    ctx.fill();

    const mcG = ctx.createLinearGradient(-110, -155, 110, -15);
    mcG.addColorStop(0, "#1d4ed8");
    mcG.addColorStop(0.55, "#0f172a");
    mcG.addColorStop(1, "#d99b38");
    ctx.fillStyle = mcG;
    roundRect(ctx, -110, -158, 220, 138, 18);
    ctx.fill();
    ctx.strokeStyle = "#ffdf6b";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#ffdf6b";
    ctx.font = '900 22px "Inter", sans-serif';
    ctx.textAlign = "left";
    ctx.fillText("TAP PAY", -90, -124);
    ctx.fillStyle = "#ffffff";
    ctx.font = '800 19px "Inter", sans-serif';
    ctx.fillText("•••• 1950", -90, -42);

    const chkPulse = 1 + 0.09 * Math.sin(t * 7);
    ctx.save();
    ctx.translate(0, 72);
    ctx.scale(chkPulse, chkPulse);
    ctx.fillStyle = "#16c768";
    ctx.shadowColor = "#16c768";
    ctx.shadowBlur = 28;
    ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(-20, 2); ctx.lineTo(-4, 18); ctx.lineTo(24, -16); ctx.stroke();
    ctx.restore();

    drawOutlinedText(ctx, "PAID IN 0.3s!", 0, 172, {
      font: '900 30px "Inter", sans-serif',
      fill: "#6bffad",
      strokeWidth: 6,
    });
    ctx.restore();
    ctx.restore();
    return;
  }

  // Genuine 3D foreshortened card slab!
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const w = 550, h = 342;
  const thick = era === "cardboard" ? 24 : 16;
  const sideDx = -sinY * thick * 1.45;
  const sideDy = pitch * 18;

  ctx.save();
  ctx.rotate(Math.sin(t * 1.7) * 0.035);
  ctx.transform(Math.max(0.28, Math.abs(cosY)), pitch * 0.35, -sinY * 0.14, 1, 0, 0);

  // Extruded 3D thickness edge (with corrugated grooves for 1950 cardboard!)
  ctx.fillStyle = era === "cardboard" ? "#8a6234" : era === "plastic" ? "#0f3566" : "#b88224";
  ctx.strokeStyle = "#050914";
  ctx.lineWidth = 7;
  roundRect(ctx, -w / 2 + sideDx, -h / 2 + sideDy, w, h, 24);
  ctx.fill(); ctx.stroke();

  if (era === "cardboard") {
    const cg = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
    cg.addColorStop(0, "#f0d7ac");
    cg.addColorStop(0.55, "#dbb77e");
    cg.addColorStop(1, "#bd9156");
    ctx.fillStyle = cg;
    roundRect(ctx, -w / 2, -h / 2, w, h, 18);
    ctx.fill(); ctx.stroke();

    // Kraft fibers
    ctx.fillStyle = "rgba(84, 52, 22, 0.15)";
    for (let i = 0; i < 48; i++) {
      const fx = -w / 2 + 24 + ((i * 89) % (w - 48));
      const fy = -h / 2 + 20 + ((i * 53) % (h - 40));
      ctx.fillRect(fx, fy, 11 + (i % 8), 3);
    }

    ctx.strokeStyle = "#7a1c28";
    ctx.lineWidth = 5;
    roundRect(ctx, -w / 2 + 18, -h / 2 + 18, w - 36, h - 36, 10);
    ctx.stroke();

    // Embossed Vintage Gold Founding Member Seal cleanly tucked in top-right corner!
    ctx.save();
    ctx.translate(210, -100);
    ctx.fillStyle = "#d99b38";
    ctx.strokeStyle = "#7a1c28";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 33, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fff8dc";
    ctx.font = '900 16px "Inter", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("#001", 0, 5);
    ctx.restore();

    ctx.fillStyle = "#162a4a";
    ctx.font = '900 46px "Inter", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("DINERS' CLUB", -32, -84);

    ctx.fillStyle = "#8c1d2e";
    ctx.font = '900 21px "Inter", sans-serif';
    ctx.fillText("EST. 1950 • NEW YORK CHARGE CARD", -36, -40);

    ctx.strokeStyle = "#45301c";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-215, 26); ctx.lineTo(215, 26); ctx.stroke();
    ctx.fillStyle = "#2b1c0e";
    ctx.font = 'italic 800 32px "Inter", sans-serif';
    ctx.fillText("Frank McNamara", -40, 14);

    ctx.fillStyle = "#162a4a";
    ctx.font = '900 22px "Inter", sans-serif';
    ctx.fillText("MATERIAL: 100% CARDBOARD", 0, 86);
    ctx.fillStyle = "#7a1c28";
    ctx.font = '800 19px "Inter", sans-serif';
    ctx.fillText("PAY IN FULL AT MONTH END", 0, 118);

  } else if (era === "plastic") {
    const pg = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
    pg.addColorStop(0, "#1d63c4");
    pg.addColorStop(0.5, "#113f87");
    pg.addColorStop(1, "#0a214d");
    ctx.fillStyle = pg;
    roundRect(ctx, -w / 2, -h / 2, w, h, 24);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = "#ffbe3b";
    ctx.fillRect(-w / 2 + 4, -h / 2 + 42, w - 8, 52);
    ctx.fillStyle = "#08142b";
    ctx.font = '900 34px "Inter", sans-serif';
    ctx.textAlign = "left";
    ctx.fillText("PLASTIC CREDIT ERA", -w / 2 + 32, -h / 2 + 78);

    // Shimmering holographic foil badge!
    const hg = ctx.createLinearGradient(155, 78, 235, 132);
    hg.addColorStop(0, "#67e8f9");
    hg.addColorStop(0.5, "#f472b6");
    hg.addColorStop(1, "#fde047");
    ctx.fillStyle = hg;
    roundRect(ctx, 162, 86, 74, 46, 8);
    ctx.fill();

    drawOutlinedText(ctx, "4532  1958  8842  9001", 0, 28, {
      font: '900 34px "Inter", sans-serif',
      fill: "#f0f5ff",
      stroke: "#071838",
      strokeWidth: 5,
    });
    ctx.fillStyle = "#b8d4ff";
    ctx.font = '800 20px "Inter", sans-serif';
    ctx.textAlign = "left";
    ctx.fillText("EMBOSSED PLASTIC • REVOLVING", -w / 2 + 32, 118);

  } else {
    const mg = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
    mg.addColorStop(0, "#18284a");
    mg.addColorStop(0.5, "#091124");
    mg.addColorStop(1, "#1e3059");
    ctx.fillStyle = mg;
    roundRect(ctx, -w / 2, -h / 2, w, h, 26);
    ctx.fill();
    ctx.strokeStyle = "#ffbe3b";
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.fillStyle = "#ffcf5c";
    ctx.strokeStyle = "#8a5a12";
    ctx.lineWidth = 3;
    roundRect(ctx, -w / 2 + 44, -44, 86, 66, 12);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 44, -12); ctx.lineTo(-w / 2 + 130, -12);
    ctx.moveTo(-w / 2 + 87, -44); ctx.lineTo(-w / 2 + 87, 22);
    ctx.stroke();

    ctx.save();
    ctx.translate(w / 2 - 90, -14);
    ctx.strokeStyle = "#4de8ff";
    ctx.shadowColor = "#4de8ff";
    ctx.shadowBlur = 18;
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    for (let r = 0; r < 3; r++) {
      ctx.beginPath();
      ctx.arc(-16, 0, 22 + r * 18, -0.75, 0.75);
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = "#ffdf6b";
    ctx.font = '900 32px "Inter", sans-serif';
    ctx.textAlign = "left";
    ctx.fillText("TAP & GO", -w / 2 + 44, -98);
    ctx.fillStyle = "#e2ecff";
    ctx.font = '800 30px "Inter", sans-serif';
    ctx.fillText("••••  ••••  ••••  2026", -w / 2 + 44, 96);
  }

  // Animated diagonal specular gloss sheen
  ctx.save();
  roundRect(ctx, -w / 2, -h / 2, w, h, 22);
  ctx.clip();
  const gx = -w + ((t * 290) % (w * 2.4));
  const sg = ctx.createLinearGradient(gx - 80, -h, gx + 80, h);
  sg.addColorStop(0, "rgba(255,255,255,0)");
  sg.addColorStop(0.5, era === "cardboard" ? "rgba(255,244,210,0.22)" : "rgba(255,255,255,0.32)");
  sg.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = sg;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.restore();
  ctx.restore();

  if (showTag) {
    const tagBounce = Math.sin(t * 6) * 6;
    drawSpeechBubble(
      ctx,
      ['"Trust me, bro.', 'I\'ll pay later."'],
      0,
      -268 + tagBounce,
      455,
      132,
      0,
      "down",
      { bg: "#fff9dc", border: "#061024", textCol: "#08142b", font: '900 36px "Inter", sans-serif' }
    );
  }
  ctx.restore();
}

// =========================================================================
// 6. RETRO CRIMSON & BRASS 1949 ROTARY PHONE + COILED CORD + "BRRRING!"
// =========================================================================
export function drawRotaryPhone(ctx, cx, cy, t, ringing = true) {
  ctx.save();
  ctx.translate(cx, cy);
  const vibX = ringing ? Math.sin(t * 58) * 8 : 0;
  const vibR = ringing ? Math.sin(t * 48) * 0.09 : 0;

  // Coiled retro telephone cord stretching left toward Frank!
  ctx.save();
  ctx.strokeStyle = "#111827";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-115, 76);
  for (let i = 0; i < 6; i++) {
    ctx.quadraticCurveTo(-145 - i * 32, 112, -162 - i * 32, 74);
  }
  ctx.stroke();
  ctx.restore();

  const glow = ctx.createRadialGradient(0, 0, 20, 0, 0, 205);
  glow.addColorStop(0, "rgba(255, 220, 130, 0.36)");
  glow.addColorStop(1, "rgba(255, 220, 130, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 0, 205, 0, Math.PI * 2); ctx.fill();

  const bG = ctx.createLinearGradient(-120, -35, 120, 115);
  bG.addColorStop(0, "#dc2626");
  bG.addColorStop(1, "#7f1d1d");
  ctx.fillStyle = bG;
  ctx.strokeStyle = "#040812";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-125, 110); ctx.lineTo(-92, -32); ctx.lineTo(92, -32); ctx.lineTo(125, 110);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  ctx.fillStyle = "#ffdf6b";
  ctx.beginPath(); ctx.arc(0, 38, 56, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#fff9eb";
  ctx.beginPath(); ctx.arc(0, 38, 46, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#1c2436";
  for (let i = 0; i < 8; i++) {
    const a = -0.3 + i * 0.56;
    ctx.beginPath(); ctx.arc(Math.cos(a) * 32, 38 + Math.sin(a) * 32, 7.5, 0, Math.PI * 2); ctx.fill();
  }

  ctx.save();
  ctx.translate(vibX, ringing ? -56 - Math.abs(Math.sin(t * 28)) * 20 : -48);
  ctx.rotate(vibR);
  ctx.fillStyle = "#ef4444";
  roundRect(ctx, -155, -24, 310, 44, 22);
  ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.arc(-132, 16, 36, 0, Math.PI * 2);
  ctx.arc(132, 16, 36, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.restore();

  if (ringing) {
    ctx.strokeStyle = "#ffbe3b";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    [-1, 1].forEach((dir) => {
      for (let r = 0; r < 2; r++) {
        ctx.beginPath();
        ctx.arc(dir * 165, -70, 32 + r * 24, dir > 0 ? -0.9 : Math.PI - 0.9, dir > 0 ? 0.9 : Math.PI + 0.9);
        ctx.stroke();
      }
    });
    drawOutlinedText(ctx, "BRRRING!", 0, -148, {
      font: '900 34px "Inter", sans-serif',
      fill: "#ffdf6b",
      strokeWidth: 7,
    });
  }
  ctx.restore();
}

// =========================================================================
// 7. NEW: SPINNING VINYL RECORD SCRATCHING TO A HALT (SCENE 5 OPENING!)
// =========================================================================
export function drawVinylRecordScratch(ctx, cx, cy, scratchU) {
  ctx.save();
  ctx.translate(cx, cy);
  const spin = scratchU < 0.4 ? scratchU * 14 : 5.6 - (scratchU - 0.4) * 1.4;
  ctx.rotate(spin);

  ctx.fillStyle = "#0b0d14";
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(0, 0, 128, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Vinyl grooves
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 2.5;
  [66, 86, 106].forEach((r) => {
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  });

  // Crimson center label
  ctx.fillStyle = "#e11d48";
  ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Tonearm needle scratching across!
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(135, -110); ctx.lineTo(64, 34); ctx.stroke();
  // Lightning scratch sparks at needle tip!
  drawSparkle(ctx, 64, 34, 24, "#ffdf6b");
  ctx.restore();
}

// =========================================================================
// 8. ENHANCED VINTAGE TYPEWRITER + MATTY SIMMONS HAMMERING THE KEYS!
// =========================================================================
export function drawVintageTypewriter(ctx, cx, cy, typeU, t) {
  ctx.save();
  ctx.translate(cx, cy);

  // Expressive PR Man Matty Simmons in 1950s Press Fedora right behind the desk!
  ctx.save();
  ctx.translate(0, -345 + Math.sin(t * 14) * 5);
  // Rolled-sleeve white dress shirt + dark suspenders + red tie!
  ctx.fillStyle = "#f1f5f9";
  ctx.strokeStyle = "#060c18";
  ctx.lineWidth = 6;
  roundRect(ctx, -118, 56, 236, 165, 48);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(-68, 56, 20, 160);
  ctx.fillRect(48, 56, 20, 160);
  ctx.fillStyle = "#b91c1c";
  ctx.beginPath(); ctx.moveTo(-12, 62); ctx.lineTo(12, 62); ctx.lineTo(18, 175); ctx.lineTo(0, 195); ctx.lineTo(-18, 175); ctx.closePath(); ctx.fill();

  // Head
  ctx.fillStyle = "#f2bc94";
  ctx.beginPath(); ctx.ellipse(0, 0, 62, 68, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Press Fedora + "PRESS" card
  ctx.fillStyle = "#475569";
  ctx.beginPath(); ctx.ellipse(0, -48, 92, 20, -0.05, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  roundRect(ctx, -56, -108, 112, 64, 18);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#b91c1c";
  ctx.fillRect(-56, -60, 112, 13);
  ctx.save();
  ctx.translate(42, -80);
  ctx.rotate(0.22);
  ctx.fillStyle = "#fffbeb";
  roundRect(ctx, -32, -18, 64, 36, 5);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#b91c1c";
  ctx.font = '900 16px "Inter", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("PRESS", 0, 1);
  ctx.restore();

  // Mischievous grinning eyes & smile!
  [-20, 20].forEach((ex) => {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(ex, -4, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#081020";
    ctx.beginPath(); ctx.arc(ex, 0, 5.5, 0, Math.PI * 2); ctx.fill();
  });
  ctx.strokeStyle = "#081020";
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, 18, 22, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
  ctx.restore();

  // Scrolling paper sheet & carriage!
  const paperRise = lerp(0, 115, clamp(typeU, 0, 1));
  const carriageX = Math.sin(t * 9) * (typeU > 0.02 ? 34 : 0);

  ctx.save();
  ctx.translate(carriageX, 0);
  ctx.fillStyle = "#fff9eb";
  ctx.strokeStyle = "#060c18";
  ctx.lineWidth = 6;
  roundRect(ctx, -195, -265 - paperRise * 0.4, 390, 295, 8);
  ctx.fill(); ctx.stroke();

  // Always-visible vintage PR Department letterhead so paper is NEVER blank white!
  ctx.textAlign = "center";
  ctx.fillStyle = "#b81d38";
  ctx.font = '900 22px "Inter", sans-serif';
  ctx.fillText("DINERS' CLUB • PR DEPT.", 0, -230 - paperRise * 0.4);
  ctx.strokeStyle = "#d99b38";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-165, -214 - paperRise * 0.4);
  ctx.lineTo(165, -214 - paperRise * 0.4);
  ctx.stroke();

  const lines = [
    "THE FORGOTTEN WALLET!",
    "\"Frank forgot cash at",
    "a fancy NYC dinner...",
    "and invented a card!\"",
    "  — PURE PR GOLD! ★",
  ];
  const fullChars = Math.floor(clamp(typeU * 1.18, 0, 1) * 120);
  let rem = fullChars;
  ctx.textAlign = "left";
  lines.forEach((ln, i) => {
    if (rem <= 0) return;
    const shown = ln.slice(0, rem);
    rem -= ln.length;
    ctx.fillStyle = i === 0 ? "#b81d38" : i === 4 ? "#15803d" : "#111827";
    ctx.font = i === 0 ? '900 24px "Inter", sans-serif' : '800 22px "Inter", sans-serif';
    ctx.fillText(shown, -168, -182 - paperRise * 0.4 + i * 40);
  });

  // Platen roller
  ctx.fillStyle = "#182030";
  roundRect(ctx, -245, -24, 490, 46, 18);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#cbd5e1";
  ctx.fillRect(-274, -10, 30, 16);
  ctx.fillRect(244, -10, 30, 16);
  ctx.restore();

  // Swinging metal typebars striking the ribbon!
  if (typeU > 0.02 && typeU < 0.98) {
    const barAng = Math.sin(t * 36) * 0.42;
    ctx.save();
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(barAng * 85, 45);
    ctx.lineTo(0, -10);
    ctx.stroke();
    ctx.restore();
  }

  // Heavy olive-mint 1950s metal typewriter chassis!
  const bodyG = ctx.createLinearGradient(-250, 10, 250, 240);
  bodyG.addColorStop(0, "#41635d");
  bodyG.addColorStop(0.5, "#27403c");
  bodyG.addColorStop(1, "#142422");
  ctx.fillStyle = bodyG;
  ctx.strokeStyle = "#050914";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-235, 22); ctx.lineTo(235, 22); ctx.lineTo(275, 232); ctx.lineTo(-275, 232);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  ctx.fillStyle = "#ffdf6b";
  ctx.font = '900 20px "Inter", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText("PR-O-MATIC 1950", 0, 62);

  // Clacking keys!
  const activeKey = Math.floor(t * 18) % 21;
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 7; col++) {
      const idx = row * 7 + col;
      const pressed = idx === activeKey && typeU > 0.02 && typeU < 0.98;
      const kx = -174 + col * 58 + (row === 1 ? 14 : 0);
      const ky = 98 + row * 40 + (pressed ? 6 : 0);
      ctx.fillStyle = pressed ? "#ffbe3b" : "#f1f5f9";
      ctx.strokeStyle = "#081020";
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(kx, ky, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  }

  // Matty's animated typing hands hammering left & right keys!
  const lTap = Math.sin(t * 28) * 14;
  const rTap = Math.cos(t * 28) * 14;
  [[-125, 195 + lTap], [125, 195 + rTap]].forEach(([hx, hy]) => {
    ctx.fillStyle = "#f2bc94";
    ctx.strokeStyle = "#060c18";
    ctx.lineWidth = 5;
    roundRect(ctx, hx - 36, hy - 22, 72, 46, 18);
    ctx.fill(); ctx.stroke();
  });

  if (typeU > 0.05 && typeU < 0.95) {
    if (Math.sin(t * 22) > 0) {
      drawOutlinedText(ctx, "CLACK!", -290, -65, { font: '900 36px "Inter", sans-serif', fill: "#ffdf6b", strokeWidth: 7 });
    } else {
      drawOutlinedText(ctx, "DING!", 295, -90, { font: '900 36px "Inter", sans-serif', fill: "#4de8ff", strokeWidth: 7 });
    }
  }
  ctx.restore();
}

// =========================================================================
// 9. ENHANCED 1949 COMMUTER TRAIN INTERIOR (Swaying Straps + Sunset Bridge!)
// =========================================================================
export function drawCommuterTrainReveal(ctx, cx, cy, t) {
  ctx.save();
  ctx.translate(cx, cy);
  const rattleY = Math.sin(t * 24) * 3.8;
  ctx.translate(0, rattleY);

  // Overhead stainless luggage rack & swaying commuter hand-straps!
  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(-420, -345); ctx.lineTo(420, -345); ctx.stroke();
  [-260, 0, 260].forEach((sx, k) => {
    ctx.save();
    ctx.translate(sx, -345);
    ctx.rotate(Math.sin(t * 5.2 + k * 0.7) * 0.16);
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 56); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 74, 20, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  });

  const ww = 920, wh = 610;
  ctx.fillStyle = "#1d2d44";
  ctx.strokeStyle = "#060c18";
  ctx.lineWidth = 8;
  roundRect(ctx, -ww / 2, -wh / 2, ww, wh, 40);
  ctx.fill(); ctx.stroke();

  // Panoramic window clipped interior!
  ctx.save();
  roundRect(ctx, -ww / 2 + 34, -wh / 2 + 34, ww - 68, wh - 135, 28);
  ctx.clip();

  const sky = ctx.createLinearGradient(0, -wh / 2, 0, wh / 2);
  sky.addColorStop(0, "#0d224a");
  sky.addColorStop(0.55, "#2b528c");
  sky.addColorStop(0.85, "#e88f54");
  sky.addColorStop(1, "#ffbe66");
  ctx.fillStyle = sky;
  ctx.fillRect(-ww / 2, -wh / 2, ww, wh);

  // Speeding NYC commuter skyline + steel bridge trusses rushing past!
  const speed = t * 440;
  for (let i = 0; i < 8; i++) {
    const bx = ((i * 210 - speed * 0.45) % 1680 + 1680) % 1680 - 650;
    const bh = 140 + (i % 4) * 52;
    ctx.fillStyle = "#0d1b36";
    ctx.fillRect(bx, 195 - bh, 114, bh);
    ctx.fillStyle = "rgba(255, 214, 118, 0.58)";
    ctx.fillRect(bx + 20, 195 - bh + 22, 18, 18);
    ctx.fillRect(bx + 64, 195 - bh + 22, 18, 18);
  }
  for (let p = 0; p < 5; p++) {
    const px = ((p * 340 - speed) % 1700 + 1700) % 1700 - 650;
    ctx.fillStyle = "#070f1f";
    ctx.fillRect(px, -310, 20, 520);
  }

  // Frank McNamara sitting cleanly inside the train car with glowing lightbulb!
  drawBusinessman(ctx, -195, 76, "idea", t, 0.68);

  // Real business blueprint sketchpad on right!
  ctx.save();
  ctx.translate(198, 16);
  ctx.rotate(0.035);
  ctx.fillStyle = "#fff9e6";
  ctx.strokeStyle = "#060c18";
  ctx.lineWidth = 6;
  roundRect(ctx, -168, -144, 336, 282, 18);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#162a4a";
  ctx.font = '900 30px "Inter", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText("★ REAL IDEA ★", 0, -88);
  ctx.fillStyle = "#b81d38";
  ctx.font = '900 26px "Inter", sans-serif';
  ctx.fillText("1 CARD", 0, -28);
  ctx.fillStyle = "#0f172a";
  ctx.font = '800 23px "Inter", sans-serif';
  ctx.fillText("ALL RESTAURANTS", 0, 16);
  ctx.fillText("+ MONTHLY BILL", 0, 58);
  ctx.fillStyle = "#15803d";
  ctx.font = '900 26px "Inter", sans-serif';
  ctx.fillText("= $$$ BUSINESS!", 0, 106);
  ctx.restore();
  ctx.restore();

  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 8;
  roundRect(ctx, -ww / 2 + 34, -wh / 2 + 34, ww - 68, wh - 135, 28);
  ctx.stroke();

  drawOutlinedText(ctx, "1949 NEW YORK COMMUTER TRAIN", 0, 255, {
    font: '900 32px "Inter", sans-serif',
    fill: "#ffdf6b",
    strokeWidth: 6,
  });
  ctx.restore();
}

// =========================================================================
// 10. ENHANCED SCENE 4: 3 NYC RESTAURANTS + SPARKLING CARD + LIVE BILL COUNTER!
// =========================================================================
export function drawHowItWorkedStage(ctx, t, hopU, signU, billU, moodU) {
  const rests = [
    { x: 205, y: 390, name: "MAJOR'S", sub: "CABIN GRILL", col: "#e63946" },
    { x: 540, y: 285, name: "LE BISTRO", sub: "5TH AVE", col: "#f59e0b" },
    { x: 875, y: 390, name: "MANHATTAN", sub: "STEAKHOUSE", col: "#22c55e" },
  ];

  // Glowing animated route arcs between participating restaurants!
  ctx.save();
  ctx.strokeStyle = "rgba(255, 223, 107, 0.65)";
  ctx.lineWidth = 7;
  ctx.setLineDash([16, 12]);
  ctx.lineDashOffset = -t * 60;
  ctx.beginPath();
  ctx.moveTo(rests[0].x, rests[0].y);
  ctx.quadraticCurveTo(370, 215, rests[1].x, rests[1].y);
  ctx.quadraticCurveTo(710, 215, rests[2].x, rests[2].y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  rests.forEach((r, idx) => {
    const active = hopU > idx * 0.28;
    const pop = active ? easeOutBack(clamp((hopU - idx * 0.28) / 0.24, 0, 1)) : 0.86;
    ctx.save();
    ctx.translate(r.x, r.y);
    ctx.scale(pop, pop);

    ctx.fillStyle = "#12213d";
    ctx.strokeStyle = active ? "#ffbe3b" : "#334155";
    ctx.lineWidth = 6;
    roundRect(ctx, -124, -80, 248, 166, 22);
    ctx.fill(); ctx.stroke();

    // Striped bistro awning
    for (let s = 0; s < 6; s++) {
      ctx.fillStyle = s % 2 === 0 ? r.col : "#fff8eb";
      ctx.fillRect(-120 + s * 40, -76, 40, 38);
    }

    ctx.fillStyle = "#ffffff";
    ctx.font = '900 26px "Inter", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText(r.name, 0, 8);
    ctx.fillStyle = "#94a3b8";
    ctx.font = '800 18px "Inter", sans-serif';
    ctx.fillText(r.sub, 0, 38);
    if (active) {
      ctx.fillStyle = "#4ade80";
      ctx.font = '900 19px "Inter", sans-serif';
      ctx.fillText("✓ ACCEPTED", 0, 68);
      drawSparkle(ctx, 108, -88, 18, "#ffdf6b");
    }
    ctx.restore();
  });

  // Spinning mini Diners Club cardboard card arcing CLEANLY ABOVE the restaurants (never covering storefront text!)
  const seg = hopU < 0.5 ? 0 : 1;
  const su = seg === 0 ? hopU * 2 : (hopU - 0.5) * 2;
  const p0 = rests[seg], p1 = rests[seg + 1];
  const cardX = lerp(p0.x, p1.x, easeOut(su));
  const cardY = lerp(p0.y, p1.y, easeOut(su)) - 130 - Math.sin(su * Math.PI) * 55;
  draw3DCard(ctx, cardX, cardY, "cardboard", { yaw: Math.sin(t * 4.5) * 0.28, scale: 0.30, t });

  // Before the signing slip pops in, keep the middle stage rich & alive with a hero 3D card showcase!
  if (signU <= 0.05) {
    const introPop = easeOutBack(clamp(hopU * 3.5, 0, 1));
    draw3DCard(ctx, W / 2, 920, "cardboard", { yaw: Math.sin(t * 2.2) * 0.35, scale: introPop * 1.08, t });
    drawOutlinedText(ctx, "ONE CARD • PARTICIPATING RESTAURANTS", W / 2, 1215, {
      font: '900 34px "Inter", sans-serif',
      fill: "#ffdf6b",
      strokeWidth: 7,
    });
  }

  // Center-Left: Live Signing Paper Receipt with animated Fountain Pen + green "SIGNED ✓" stamp!
  if (signU > 0) {
    const sPop = easeOutBack(clamp(signU * 2.2, 0, 1));
    ctx.save();
    ctx.translate(300, 960);
    ctx.scale(sPop, sPop);

    ctx.fillStyle = "#fff9eb";
    ctx.strokeStyle = "#060c18";
    ctx.lineWidth = 7;
    roundRect(ctx, -210, -205, 420, 410, 20);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = "#162a4a";
    ctx.font = '900 32px "Inter", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("DINERS' SLIP", 0, -150);
    ctx.fillStyle = "#475569";
    ctx.font = '800 22px "Inter", sans-serif';
    ctx.fillText("DINNER + TIP ....... $42.50", 0, -88);
    ctx.fillText("NO CASH NEEDED TODAY!", 0, -42);

    ctx.strokeStyle = "#1d4ed8";
    ctx.lineWidth = 6.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    const prog = clamp((signU - 0.08) / 0.72, 0, 1);
    const pts = [
      [-148, 62], [-110, 20], [-86, 74], [-44, 28], [-10, 70],
      [28, 26], [66, 68], [112, 34], [148, 58],
    ];
    const maxP = Math.max(1, Math.floor(prog * (pts.length - 1)));
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i <= maxP; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();

    const tip = pts[Math.min(pts.length - 1, maxP)];
    if (prog > 0.04 && prog < 0.98) {
      ctx.save();
      ctx.translate(tip[0], tip[1]);
      ctx.rotate(-0.65);
      ctx.fillStyle = "#d99b38";
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(14, -34); ctx.lineTo(-14, -34); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#0f172a";
      roundRect(ctx, -14, -155, 28, 125, 10);
      ctx.fill();
      ctx.restore();
    }

    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-162, 94); ctx.lineTo(162, 94); ctx.stroke();
    ctx.fillStyle = "#15803d";
    ctx.font = '900 24px "Inter", sans-serif';
    ctx.fillText("✓ SIGN & WALK OUT!", 0, 146);
    ctx.restore();
  }

  // Center-Right: Stomping Angry Monthly Bill with ticking dollar counter + raincloud!
  if (billU > 0) {
    const bPop = easeOutBack(clamp(billU, 0, 1));
    const dropY = lerp(520, 960, bPop);
    const shake = moodU > 0 ? Math.sin(t * 32) * 7 : 0;
    ctx.save();
    ctx.translate(780 + shake, dropY);

    if (moodU > 0) {
      // Storm cloud + animated rain streaks + flashing lightning!
      ctx.save();
      ctx.translate(0, -278);
      ctx.fillStyle = "#475569";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(-58, 10, 46, 0, Math.PI * 2);
      ctx.arc(0, -12, 58, 0, Math.PI * 2);
      ctx.arc(60, 12, 44, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Pouring cartoon blue rain drops!
      ctx.strokeStyle = "#60a5fa";
      ctx.lineWidth = 4;
      for (let rd = 0; rd < 5; rd++) {
        const ry = 35 + ((t * 140 + rd * 22) % 45);
        const rx = -65 + rd * 32;
        ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 14); ctx.stroke();
      }

      ctx.fillStyle = "#ffdf6b";
      ctx.beginPath();
      ctx.moveTo(0, 26); ctx.lineTo(-18, 62); ctx.lineTo(2, 62); ctx.lineTo(-10, 96); ctx.lineTo(24, 52); ctx.lineTo(4, 52);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = "#fff5f5";
    ctx.strokeStyle = "#e11d48";
    ctx.lineWidth = 8;
    roundRect(ctx, -205, -205, 410, 410, 22);
    ctx.fill(); ctx.stroke();

    // Red Notification Badge!
    ctx.fillStyle = "#e11d48";
    ctx.beginPath(); ctx.arc(188, -188, 40, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = '900 36px "Inter", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("1!", 188, -186);

    ctx.fillStyle = "#be123c";
    ctx.font = '900 34px "Inter", sans-serif';
    ctx.fillText("MONTHLY BILL", 0, -135);
    ctx.fillStyle = "#334155";
    ctx.font = '800 22px "Inter", sans-serif';
    ctx.fillText("ALL 3 RESTAURANTS", 0, -84);
    ctx.fillText("DUE IN FULL TODAY", 0, -46);

    // Live rapidly ticking dollar counter!
    const amt = lerp(42.5, 248.5, easeOut(clamp(billU, 0, 1)));
    drawOutlinedText(ctx, `$${amt.toFixed(2)}`, 0, 42, {
      font: '900 68px "Inter", sans-serif',
      fill: "#e11d48",
      stroke: "#ffffff",
      strokeWidth: 4,
    });

    ctx.fillStyle = moodU > 0 ? "#0f172a" : "#1e293b";
    ctx.font = '900 26px "Inter", sans-serif';
    ctx.fillText(moodU > 0 ? "MOOD: OFFICIALLY RUINED!" : "ONE SIMPLE STATEMENT", 0, 144);
    ctx.restore();

    drawArrow(ctx, 520, 960, 565, 960, { color: "#ffbe3b", width: 10, head: 24, glow: "#ffbe3b" });
  }
}
