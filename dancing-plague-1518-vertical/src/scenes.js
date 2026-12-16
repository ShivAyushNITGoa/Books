// 42-Shot Turbo-Paced, Ultra-Detailed 2.5D Medieval Strasbourg (1518) Scene Engine
import {
  W, H, clamp, lerp, invLerp, smooth, easeOutCubic, easeOutBack,
  rrPath, drawParchmentCard, drawText, drawSpeechBubble, drawStamp,
  drawComicBurst, drawLightRay, drawSpeedLines, drawDustMotes, drawCinemaVignette,
  drawStrasbourgStreet, drawCobblestones, drawStainedGlassSaintVitus,
  drawClockTower, drawMedievalMapStrasbourg, drawHeatShimmer, drawFlyingPapers,
} from "./utils.js";
import {
  drawMedievalDancer, drawMedievalHat, drawLuteMusician, drawTownOfficial,
} from "./characters.js";

function drawShotFlash(ctx, cutDist) {
  if (Math.abs(cutDist) < 0.075) {
    const a = (1 - Math.abs(cutDist) / 0.075) * 0.30;
    ctx.fillStyle = `rgba(255, 245, 215, ${a.toFixed(4)})`;
    ctx.fillRect(0, 0, W, H);
  }
}

// Helper: Draw a small festive musical note vector (NO Unicode emoji!)
function drawMusicNote(ctx, x, y, scale = 1, col = "#FFD166") {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = col; ctx.strokeStyle = "#1E130B"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(-8, 12, 8, 6, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(10, 8, 8, 6, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 4; ctx.strokeStyle = col;
  ctx.beginPath(); ctx.moveTo(-2, 10); ctx.lineTo(-2, -16); ctx.lineTo(16, -20); ctx.lineTo(16, 6); ctx.stroke();
  ctx.restore();
}

// =========================================================================
// CHAPTER 1 (0.28s – 13.64s): 7 TURBO-PACED SHOTS — THE ENDLESS PARTY!
//   1A (0.00–1.95s): Festive Day 1 Strasbourg Square — Hans Jumps In!
//   1B (1.95–3.25s): Hyper-Fast Clock Tower + Sun/Moon 3-Day Timelapse!
//   1C (3.25–4.45s): Whip-Zoom Close-Up into Exhausted Day-3 Face!
//   1D (4.45–6.00s): GAG #5 — Exhausted Lute Bard on Tavern Barrel ("NO DJ BREAK!")
//   1E (6.00–7.55s): GAG #1 — Hans Trapped at Tavern Table ("NO SNACK BREAK!")
//   1F (7.55–9.40s): Spinning Medieval Signpost Chaos ("NO ONE CAN FIND THE EXIT!")
//   1G (9.40–13.36s): Illuminated 1518 Rhine Map Zoom -> Gothic Title Crest!
// =========================================================================
export function renderScene1(ctx, t, localT) {
  // --- SHOT 1A: FESTIVE DAY 1 STRASBOURG SQUARE (0.00 – 1.95s) ---
  if (localT < 1.95) {
    const sky = ctx.createLinearGradient(0, 0, 0, 800);
    sky.addColorStop(0, "#2E73A8"); sky.addColorStop(1, "#F7D392");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    const orbit = Math.sin(localT * 2.4) * 55;
    drawStrasbourgStreet(ctx, 90 + orbit, 790, 0, 1.02 + localT * 0.04, { t, banners: true, lanterns: true, barrels: true });
    drawCobblestones(ctx, 790, 90 + orbit, "#72675C");

    // Background cheering medieval partygoers!
    drawMedievalDancer(ctx, 145, 760, { scale: 0.92, t, phase: 0.8, danceSpeed: 11, tunicColor: "#7D3024", skirt: true, expr: "happy" });
    drawMedievalDancer(ctx, 575, 760, { scale: 0.92, t, phase: 2.2, danceSpeed: 11, tunicColor: "#2B4C7E", expr: "happy" });
    // Hero Hans bouncing joyfully on Day 1!
    drawMedievalDancer(ctx, W / 2, 748, { scale: 1.48, t, danceSpeed: 12.5, tunicColor: "#2F5D50", hatColor: "#B83B2A", expr: "happy" });

    drawMusicNote(ctx, 210, 560 + Math.sin(t * 7) * 18, 1.2, "#FFD166");
    drawMusicNote(ctx, 520, 535 + Math.cos(t * 7) * 18, 1.1, "#FF6B6B");

    drawParchmentCard(ctx, 150, 155, 420, 96, { bg: "#FFF7E5", bg2: "#E6CFA7", border: "#2E1C11", accent: "#2A7B50", radius: 18 });
    drawText(ctx, "DAY 1 • DANCE PARTY!", W / 2, 192, { size: 29, weight: 900, color: "#1E130B" });
    drawText(ctx, "EVERYBODY LOVES A MEDIEVAL GROOVE", W / 2, 226, { size: 14.5, weight: 900, color: "#2A7B50" });
  }

  // --- SHOT 1B: HYPER-FAST CLOCK TOWER + 3-DAY SUN/MOON TIMELAPSE (1.95 – 3.25s) ---
  else if (localT < 3.25) {
    const dt = localT - 1.95;
    const p = clamp(dt / 1.25);
    const dayPhase = p * 3;
    const cycle = dayPhase % 1;
    const nightAmt = 0.5 - 0.5 * Math.cos(cycle * Math.PI * 2);

    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, nightAmt > 0.5 ? "#0E1530" : "#3A7CA5");
    sky.addColorStop(1, nightAmt > 0.5 ? "#26254A" : "#F4C983");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

    // Sun & Moon whipping rapidly around the Strasbourg Astronomical Clock Tower!
    const a = cycle * Math.PI * 2 - Math.PI / 2;
    ctx.fillStyle = "#FFD166"; ctx.beginPath(); ctx.arc(W / 2 + Math.cos(a) * 265, 510 + Math.sin(a) * 265, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#FFF5D6"; ctx.beginPath(); ctx.arc(W / 2 + Math.cos(a + Math.PI) * 265, 510 + Math.sin(a + Math.PI) * 265, 34, 0, Math.PI * 2); ctx.fill();

    drawSpeedLines(ctx, W / 2, 510, t, { color: "255, 220, 120", alpha: 0.25, innerR: 165 });
    drawClockTower(ctx, W / 2, 510, 138, t, 14);

    const dayNum = Math.min(3, Math.floor(dayPhase) + 1);
    drawStamp(ctx, W / 2, 850, `DAY ${dayNum} — STILL GOING!!`, { color: "#B82222", angle: -0.04 + Math.sin(t * 14) * 0.03, scale: 1.05, size: 32 });
  }

  // --- SHOT 1C: DRAMATIC WHIP-ZOOM INTO EXHAUSTED DAY-3 FACE! (3.25 – 4.45s) ---
  else if (localT < 4.45) {
    const dt = localT - 3.25;
    const zp = easeOutCubic(invLerp(0.0, 0.7, dt));
    const bg = ctx.createRadialGradient(W / 2, 540, 40, W / 2, 540, 740);
    bg.addColorStop(0, "#4B2218"); bg.addColorStop(1, "#180C0E");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(W / 2, H / 2 - zp * 135);
    ctx.scale(1.15 + zp * 0.65, 1.15 + zp * 0.65);
    ctx.translate(-W / 2, -H / 2);
    drawStrasbourgStreet(ctx, 180, 790, 0.65, 1.0, { t, banners: true, lanterns: true });
    drawCobblestones(ctx, 790, 180, "#433C42");
    drawSpeedLines(ctx, W / 2, 700, t, { color: "255, 110, 80", alpha: 0.30, innerR: 120 });
    drawMedievalDancer(ctx, W / 2, 735, {
      scale: 1.52, t, danceSpeed: 15, tunicColor: "#2F5D50", hatColor: "#B83B2A", expr: "tired", exhausted: 1.0,
    });
    ctx.restore();

    drawComicBurst(ctx, W / 2, 200, 175, 138, 16, "#FFD166", "#24120A");
    drawText(ctx, "72 HOURS!!", W / 2, 186, { size: 38, weight: 900, color: "#B82222" });
    drawText(ctx, "HE CAN'T STOP!", W / 2, 224, { size: 17, weight: 900, color: "#1E130B" });
  }

  // --- SHOT 1D (GAG #5): TINY EXHAUSTED LUTE BARD ON BARREL ("NO DJ BREAK!") (4.45 – 6.00s) ---
  else if (localT < 6.00) {
    const dt = localT - 4.45;
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#2B1810"); bg.addColorStop(1, "#120A07");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    drawStrasbourgStreet(ctx, 250, 820, 0.85, 1.15, { t, banners: true, lanterns: true, barrels: false });
    drawCobblestones(ctx, 820, 250, "#3E3632");
    drawLightRay(ctx, W / 2, 40, 0, 920, 280, "255, 210, 120", 0.24);

    // Big oak tavern barrel stage!
    ctx.save(); ctx.translate(230, 800);
    rrPath(ctx, -68, -60, 136, 130, 22); ctx.fillStyle = "#7D4822"; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = "#24120A"; ctx.stroke();
    ctx.strokeStyle = "#2F3542"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-66, -24); ctx.lineTo(66, -24); ctx.moveTo(-66, 26); ctx.lineTo(66, 26); ctx.stroke();
    ctx.restore();

    drawLuteMusician(ctx, 230, 610, t, 2.05);
    // Snapping lute string sparks!
    ctx.strokeStyle = "#FFD166"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(295, 670); ctx.lineTo(345 + Math.sin(t * 40) * 14, 625); ctx.stroke();

    const p = easeOutBack(invLerp(0.0, 0.35, dt), 1.4);
    ctx.save(); ctx.translate(465, 350); ctx.scale(p, p);
    drawSpeechBubble(ctx, -210, -100, 420, 200, -175, 195, { bg: "#FFF8EA" });
    drawText(ctx, "NO DJ BREAK!!", 0, -48, { size: 36, weight: 900, color: "#B82222" });
    drawText(ctx, "“My fingers are smoking...", 0, 6, { size: 20, weight: 800, color: "#2E1C11", italic: true });
    drawText(ctx, "I regret taking this gig!!”", 0, 38, { size: 20, weight: 800, color: "#2E1C11", italic: true });
    ctx.restore();
  }

  // --- SHOT 1E (GAG #1): TAVERN INTERIOR — FEET TAPPING UNDER OAK TABLE! (6.00 – 7.55s) ---
  else if (localT < 7.55) {
    // Cozy medieval timber tavern interior with hearth fire & hanging tankards!
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#3A2214"); bg.addColorStop(1, "#180D07");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    // Timber wall beams + warm arched tavern window
    ctx.strokeStyle = "#241309"; ctx.lineWidth = 14;
    ctx.strokeRect(30, 120, W - 60, 740);
    ctx.fillStyle = "#5C351E"; ctx.fillRect(0, 860, W, 420);
    // Cozy brick tavern fireplace glow on left
    rrPath(ctx, 56, 360, 145, 220, 72); ctx.fillStyle = "#24130B"; ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#FF7B00"; ctx.beginPath(); ctx.arc(128, 550, 38 + Math.sin(t * 16) * 4, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#FFD166"; ctx.beginPath(); ctx.arc(128, 555, 20, Math.PI, 0); ctx.fill();

    // Hans seated at oak tavern table trying desperately to rest!
    drawMedievalDancer(ctx, 360, 625, {
      scale: 1.65, t, danceSpeed: 22, tunicColor: "#2F5D50", expr: "tired", exhausted: 0.95, sitting: true,
    });
    // Heavy oak tavern table at waist height so tapping boots shine below!
    rrPath(ctx, 88, 650, 544, 36, 10); ctx.fillStyle = "#8C542B"; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = "#241208"; ctx.stroke();
    ctx.fillStyle = "#5C3418"; ctx.fillRect(122, 686, 32, 235); ctx.fillRect(566, 686, 32, 235);

    // Hot golden pretzel + foaming wooden ale mug on table!
    ctx.strokeStyle = "#E09132"; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.arc(478, 626, 22, 0, Math.PI * 2); ctx.stroke();
    rrPath(ctx, 185, 594, 44, 56, 8); ctx.fillStyle = "#6B3E1E"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "#241208"; ctx.stroke();
    ctx.fillStyle = "#FFF8EA"; ctx.beginPath(); ctx.ellipse(207, 594, 24, 10, 0, 0, Math.PI * 2); ctx.fill();

    // Wild comic tap-tap arcs around his unstoppable boots under the table!
    ctx.strokeStyle = "#FFD166"; ctx.lineWidth = 5;
    for (const sx of [-1, 1]) {
      ctx.beginPath(); ctx.arc(360 + sx * 68, 845, 24, sx > 0 ? -0.65 : Math.PI - 0.65, sx > 0 ? 0.65 : Math.PI + 0.65); ctx.stroke();
    }

    drawParchmentCard(ctx, 118, 165, 484, 104, { bg: "#FFF7E5", bg2: "#E6CFA7", border: "#2E1C11", accent: "#B82222", radius: 18 });
    drawText(ctx, "NO SNACK BREAK!!", W / 2, 206, { size: 36, weight: 900, color: "#B82222" });
    drawText(ctx, "FEET REFUSE TO STOP UNDER THE TABLE", W / 2, 244, { size: 15.5, weight: 900, color: "#3A2212" });
    drawText(ctx, "TAP!   TAP!   TAP!", W / 2, 955, { size: 34, weight: 900, color: "#FFD166", stroke: "#180C06", strokeW: 6 });
  }

  // --- SHOT 1F: "NO ONE CAN FIND THE EXIT!" SPINNING SIGNPOST CHAOS (7.55 – 9.40s) ---
  else if (localT < 9.40) {
    const dt = localT - 7.55;
    ctx.fillStyle = "#1E2238"; ctx.fillRect(0, 0, W, H);
    drawStrasbourgStreet(ctx, dt * 115, 795, 0.35, 1.04, { t, banners: true, lanterns: true });
    drawCobblestones(ctx, 795, dt * 115, "#564E46");

    // Spinning Wooden Crossroads Signpost
    ctx.save(); ctx.translate(W / 2, 540);
    ctx.fillStyle = "#4A2B18"; ctx.strokeStyle = "#1E1008"; ctx.lineWidth = 4;
    ctx.fillRect(-12, -195, 24, 485); ctx.strokeRect(-12, -195, 24, 485);
    for (const [ay, rot, txt, col] of [
      [-145, Math.sin(t * 9) * 0.24, "← EXIT?", "#1E130B"],
      [-70, -Math.sin(t * 8) * 0.24, "EXIT? →", "#1E130B"],
      [5, Math.cos(t * 10) * 0.22, "NO EXIT!!", "#B82222"],
    ]) {
      ctx.save(); ctx.translate(0, ay); ctx.rotate(rot);
      rrPath(ctx, -155, -26, 310, 52, 10); ctx.fillStyle = "#F5E6C8"; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = "#2E1C11"; ctx.stroke();
      drawText(ctx, txt, 0, 1, { size: 26, weight: 900, color: col });
      ctx.restore();
    }
    ctx.restore();

    // 3 panicked dancers spinning around the post!
    drawMedievalDancer(ctx, 140 + Math.sin(t * 5) * 28, 790, { scale: 1.15, t, phase: 0, danceSpeed: 15, tunicColor: "#7D3024", expr: "shock" });
    drawMedievalDancer(ctx, 580 - Math.sin(t * 5) * 28, 790, { scale: 1.15, t, phase: 2, danceSpeed: 15, tunicColor: "#2B4C7E", expr: "tired", exhausted: 0.8 });
  }

  // --- SHOT 1G: 1518 RHINE MAP ZOOM -> ILLUMINATED GOTHIC TITLE CREST! (9.40 – 13.36s) ---
  else {
    const dt = localT - 9.40;
    if (dt < 1.55) {
      drawMedievalMapStrasbourg(ctx, t, smooth(invLerp(0.0, 1.55, dt)));
    } else {
      const tt = dt - 1.55;
      const bg = ctx.createRadialGradient(W / 2, H * 0.46, 40, W / 2, H * 0.46, 740);
      bg.addColorStop(0, "#541E24"); bg.addColorStop(0.55, "#1E0F16"); bg.addColorStop(1, "#0B070B");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      ctx.save(); ctx.translate(W / 2, 540); ctx.rotate(t * 0.25);
      for (let i = 0; i < 18; i++) {
        ctx.rotate((Math.PI * 2) / 18);
        ctx.fillStyle = "rgba(255, 209, 102, 0.09)";
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-40, 680); ctx.lineTo(40, 680); ctx.closePath(); ctx.fill();
      }
      ctx.restore();

      const p = easeOutBack(invLerp(0.0, 0.42, tt), 1.48);
      ctx.save(); ctx.translate(W / 2, 540); ctx.scale(p, p);
      drawParchmentCard(ctx, -315, -215, 630, 430, { bg: "#1B1214", bg2: "#0F090B", border: "#FFD166", accent: "#D97706", radius: 24, bw: 5 });
      drawText(ctx, "★  STRASBOURG • JULY 1518  ★", 0, -142, { size: 22, weight: 900, color: "#FFD166" });
      drawText(ctx, "THE DANCING", 0, -52, { size: 66, weight: 900, color: "#FFF8EA", stroke: "#B82222", strokeW: 6 });
      drawText(ctx, "PLAGUE", 0, 26, { size: 78, weight: 900, color: "#FFD166", stroke: "#5C1414", strokeW: 6 });
      drawText(ctx, "HISTORY'S STRANGEST UNSOLVED OUTBREAK", 0, 122, { size: 18, weight: 900, color: "#E8D4B4" });
      ctx.restore();
    }
    drawShotFlash(ctx, dt - 1.55);
  }

  for (const cut of [1.95, 3.25, 4.45, 6.00, 7.55, 9.40]) drawShotFlash(ctx, localT - cut);
  drawDustMotes(ctx, t, 22, "255, 220, 150", 0.34);
  drawCinemaVignette(ctx, 0.40);
}

// =========================================================================
// CHAPTER 2 (13.84s – 17.14s): 3 HYPER-FAST SHOTS — ONE WOMAN STEPS OUT!
//   2A (0.00–1.05s): Low-Angle Cobblestone Footsteps Close-Up (Dust Puffs!)
//   2B (1.05–2.05s): Medium Tracking Shot — Frau Troffea Dancing Alone!
//   2C (2.05–3.31s): GAG #2 — Neighbor Peeks, Slams Shutters, Peeks Again!
// =========================================================================
export function renderScene2(ctx, t, localT) {
  // --- SHOT 2A: LOW-ANGLE COBBLESTONE BOOT CLOSE-UP (0.00 – 1.05s) ---
  if (localT < 1.05) {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#4B86B4"); bg.addColorStop(0.4, "#E9CFA0"); bg.addColorStop(0.41, "#6E6358"); bg.addColorStop(1, "#2A2420");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    drawCobblestones(ctx, 510, localT * 140, "#6E6358");

    // Draw stepping leather boots FIRST so they emerge cleanly from UNDER the swaying red skirt!
    const stepL = Math.max(0, Math.sin(t * 14)) * 55;
    const stepR = Math.max(0, -Math.sin(t * 14)) * 55;
    for (const [bx, lift] of [[255, stepL], [465, stepR]]) {
      if (lift < 8) {
        ctx.fillStyle = "rgba(235, 220, 195, 0.55)";
        ctx.beginPath(); ctx.arc(bx - 42, 770, 22, 0, Math.PI * 2); ctx.arc(bx + 48, 765, 18, 0, Math.PI * 2); ctx.fill();
      }
      ctx.save(); ctx.translate(bx, 745 - lift); ctx.rotate(lift > 10 ? -0.16 : 0);
      ctx.fillStyle = "#3E2313"; ctx.strokeStyle = "#140B06"; ctx.lineWidth = 5;
      rrPath(ctx, -38, -145, 62, 155, 16); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(18, 12, 62, 28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    // Swaying Medieval Red Skirt + Linen Apron Hem drawn ON TOP of upper boot shafts!
    ctx.fillStyle = "#9E3B2B"; ctx.strokeStyle = "#1E110A"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(190, 290); ctx.lineTo(530, 290); ctx.lineTo(595, 635); ctx.lineTo(125, 635); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#FFF4DC";
    ctx.beginPath(); ctx.moveTo(250, 290); ctx.lineTo(470, 290); ctx.lineTo(495, 600); ctx.lineTo(225, 600); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#FFD166"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(136, 616); ctx.lineTo(584, 616); ctx.stroke();

    drawParchmentCard(ctx, 145, 155, 430, 88, { bg: "#FFF7E5", bg2: "#E6CFA7", border: "#2E1C11", accent: "#B82222", radius: 16 });
    drawText(ctx, "JULY 1518 • STRASBOURG", W / 2, 185, { size: 17, weight: 900, color: "#B82222" });
    drawText(ctx, "NO MUSIC. JUST FOOTSTEPS.", W / 2, 218, { size: 22, weight: 900, color: "#1E130B" });
    drawText(ctx, "CLACK!   TAP!   SPIN!", W / 2, 920, { size: 32, weight: 900, color: "#FFD166", stroke: "#180E08", strokeW: 5 });
  }

  // --- SHOT 2B: MEDIUM TRACKING SHOT — FRAU TROFFEA DANCING ALONE (1.05 – 2.05s) ---
  else if (localT < 2.05) {
    const dt = localT - 1.05;
    const sky = ctx.createLinearGradient(0, 0, 0, 780);
    sky.addColorStop(0, "#4B86B4"); sky.addColorStop(1, "#F4D5A0");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    drawStrasbourgStreet(ctx, dt * 110, 780, 0, 1.06, { t, banners: false, lanterns: true, barrels: true });
    drawCobblestones(ctx, 780, dt * 110, "#6E6358");

    // Two startled onlookers peeking from corners of the street!
    drawMedievalDancer(ctx, 92, 765, { scale: 0.9, t, danceSpeed: 0, tunicColor: "#3B4A6B", expr: "shock" });
    drawMedievalDancer(ctx, 632, 765, { scale: 0.9, t, danceSpeed: 0, tunicColor: "#5C4033", expr: "shock" });

    // Frau Troffea spinning solo down center street!
    const fx = lerp(255, 415, smooth(dt));
    drawMedievalDancer(ctx, fx, 738, {
      scale: 1.52, t, danceSpeed: 12, tunicColor: "#9E3B2B", skirt: true, expr: "deadpan",
    });

    drawParchmentCard(ctx, 130, 160, 460, 88, { bg: "#FFF7E5", bg2: "#E6CFA7", border: "#2E1C11", radius: 16 });
    drawText(ctx, "ONE WOMAN STEPS INTO THE STREET", W / 2, 204, { size: 22, weight: 900, color: "#1E130B" });
  }

  // --- SHOT 2C (GAG #2): NEIGHBOR SLAMS SHUTTERS & PEEKS AGAIN! (2.05 – 3.31s) ---
  else {
    const dt = localT - 2.05; // 0 -> 1.26s
    // Richly detailed Alsatian half-timbered wall + window flowerbox!
    ctx.fillStyle = "#EAD6B2"; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#4A2B18"; ctx.lineWidth = 20;
    ctx.strokeRect(36, 150, W - 72, 790);
    ctx.beginPath(); ctx.moveTo(36, 560); ctx.lineTo(W - 36, 560);
    ctx.moveTo(36, 150); ctx.lineTo(175, 280); ctx.moveTo(W - 36, 150); ctx.lineTo(W - 175, 280); ctx.stroke();

    const wx = 175, wy = 265, ww = 370, wh = 385;
    ctx.fillStyle = "#1E1512"; ctx.fillRect(wx, wy, ww, wh);
    ctx.strokeStyle = "#3A2112"; ctx.lineWidth = 14; ctx.strokeRect(wx, wy, ww, wh);

    // Suspicious squinting neighbor inside window
    ctx.save(); ctx.translate(W / 2, 500);
    ctx.fillStyle = "#3B4A6B"; ctx.strokeStyle = "#1A120C"; ctx.lineWidth = 4;
    rrPath(ctx, -64, 30, 128, 125, 28); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#F5CCA6"; ctx.beginPath(); ctx.arc(0, -18, 52, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    for (const ex of [-18, 18]) {
      ctx.fillStyle = "#FFFFFF"; ctx.beginPath(); ctx.ellipse(ex, -20, 13, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#140E0A"; ctx.beginPath(); ctx.arc(ex, -16, 4.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.beginPath(); ctx.moveTo(-14, 10); ctx.lineTo(14, 10); ctx.stroke();
    drawMedievalHat(ctx, 0, -64, "#5C4033", 1.25);
    ctx.restore();

    // Shutters: OPEN -> SLAM SHUT -> PEEK CRACK OPEN!
    let closeAmt = 0.05;
    if (dt >= 0.30 && dt < 0.78) closeAmt = smooth(invLerp(0.30, 0.50, dt));
    else if (dt >= 0.78) closeAmt = lerp(1.0, 0.50, smooth(invLerp(0.78, 1.08, dt)));

    const shW = (ww / 2) * closeAmt;
    ctx.fillStyle = "#6B3D1E"; ctx.strokeStyle = "#241308"; ctx.lineWidth = 6;
    ctx.fillRect(wx, wy, shW, wh); ctx.strokeRect(wx, wy, shW, wh);
    ctx.fillRect(wx + ww - shW, wy, shW, wh); ctx.strokeRect(wx + ww - shW, wy, shW, wh);

    // Geranium window flower box below sill!
    rrPath(ctx, wx - 18, wy + wh - 6, ww + 36, 42, 8); ctx.fillStyle = "#5C3218"; ctx.fill(); ctx.stroke();
    for (let fx = wx + 15; fx < wx + ww - 10; fx += 38) {
      ctx.fillStyle = "#2A7B50"; ctx.beginPath(); ctx.arc(fx, wy + wh - 10, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#D62828"; ctx.beginPath(); ctx.arc(fx, wy + wh - 16, 9, 0, Math.PI * 2); ctx.fill();
    }

    const msg = dt < 0.35 ? "“WHAT IS SHE DOING?!”" : (dt < 0.80 ? "*SLAMS SHUTTERS!!*" : "“...STILL DANCING?!”");
    drawParchmentCard(ctx, 88, 738, W - 176, 114, { bg: "#FFF8EA", bg2: "#E8D4AF", border: "#2E1C11", accent: "#B82222", radius: 18 });
    drawText(ctx, "CONFUSED NEIGHBOR:", W / 2, 770, { size: 15, weight: 900, color: "#7A4B26" });
    drawText(ctx, msg, W / 2, 810, { size: 28, weight: 900, color: "#B82222" });
  }

  drawShotFlash(ctx, localT - 1.05);
  drawShotFlash(ctx, localT - 2.05);
  drawCinemaVignette(ctx, 0.36);
}

// =========================================================================
// CHAPTER 3 (17.32s – 25.32s): 5 RAPID-FIRE SHOTS — THE CROWD EXPLODES!
//   3A (0.00–1.75s): Contagion Chain — Villagers Pour Out of Doors!
//   3B (1.75–3.15s): GAG #4 — Flying Hat Mid-Spin Catch!
//   3C (3.15–4.75s): Street-Level Chaos — Carts Rolling & Hired Musicians!
//   3D (4.75–6.30s): Bird's-Eye Aerial Pullback — 250+ Sea of Dancers!
//   3E (6.30–8.00s): GAG #3 — Town Official Tossing Rulebook & Giving Up!
// =========================================================================
export function renderScene3(ctx, t, localT) {
  // --- SHOT 3A: CONTAGION CHAIN — DOZENS POUR INTO STREET! (0.00 – 1.75s) ---
  if (localT < 1.75) {
    const sky = ctx.createLinearGradient(0, 0, 0, 780);
    sky.addColorStop(0, "#4B86B4"); sky.addColorStop(1, "#F5CE93");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    drawStrasbourgStreet(ctx, localT * 50, 780, 0, 1.0, { t, banners: true, lanterns: true });
    drawCobblestones(ctx, 780, localT * 50, "#6E6358");

    const colors = ["#9E3B2B", "#2F5D50", "#2B4C7E", "#D97706", "#7A3B69"];
    for (let i = 0; i < 5; i++) {
      const enter = smooth(invLerp(i * 0.22, i * 0.22 + 0.35, localT));
      if (enter <= 0.01) continue;
      const px = 115 + i * 122;
      drawMedievalDancer(ctx, px, lerp(690, 770 + (i % 2) * 28, enter), {
        scale: lerp(0.65, 1.12, enter), t, phase: i * 1.3, danceSpeed: 13.5,
        tunicColor: colors[i], skirt: i % 2 === 0, expr: i % 2 ? "shock" : "happy",
      });
    }
    const cnt = Math.round(lerp(1, 34, smooth(invLerp(0, 1.65, localT))));
    drawParchmentCard(ctx, 130, 158, 460, 102, { bg: "#FFF7E5", bg2: "#E6CFA7", border: "#2E1C11", accent: "#B82222", radius: 18 });
    drawText(ctx, `DOZENS JOIN IN: ${cnt}+`, W / 2, 196, { size: 32, weight: 900, color: "#B82222" });
    drawText(ctx, "THE CONTAGIOUS DANCE SPREADS FAST!", W / 2, 234, { size: 15.5, weight: 900, color: "#2E1C11" });
  }

  // --- SHOT 3B (GAG #4): DYNAMIC FLYING HAT MID-SPIN CATCH! (1.75 – 3.15s) ---
  else if (localT < 3.15) {
    const dt = localT - 1.75;
    const sky = ctx.createLinearGradient(0, 0, 0, 760);
    sky.addColorStop(0, "#3D7BA8"); sky.addColorStop(1, "#F6CF92");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    drawStrasbourgStreet(ctx, 140 + dt * 40, 765, 0, 1.05, { t, banners: true });
    drawCobblestones(ctx, 765, 140 + dt * 40, "#6E6358");

    const flyP = clamp(invLerp(0.18, 0.92, dt));
    const leftHat = dt < 0.18;
    const rightHat = dt >= 0.92;

    drawMedievalDancer(ctx, 168, 765, { scale: 1.38, t, phase: 0, danceSpeed: 16, tunicColor: "#2F5D50", hasHat: leftHat, hatColor: "#D97706", expr: "shock" });
    drawMedievalDancer(ctx, 552, 765, { scale: 1.38, t, phase: 2.5, danceSpeed: 15, tunicColor: "#2B4C7E", hasHat: rightHat, hatColor: "#D97706", expr: rightHat ? "happy" : "shock" });

    // Dotted arc trajectory + spinning feathered cap in midair!
    if (flyP > 0 && flyP < 1) {
      ctx.strokeStyle = "rgba(255, 225, 130, 0.72)"; ctx.lineWidth = 4; ctx.setLineDash([10, 10]);
      ctx.beginPath(); ctx.moveTo(168, 660); ctx.quadraticCurveTo(360, 320, 552, 660); ctx.stroke(); ctx.setLineDash([]);
      const hx = lerp(168, 552, flyP);
      const hy = 660 - Math.sin(flyP * Math.PI) * 265;
      drawMedievalHat(ctx, hx, hy, "#D97706", 1.45, flyP * Math.PI * 5);
    }
    if (rightHat) {
      drawComicBurst(ctx, 552, 545, 76, 54, 12, "#FFD166", "#1E130B");
      drawText(ctx, "NICE!!", 552, 545, { size: 22, weight: 900, color: "#B82222" });
    }
    drawParchmentCard(ctx, 135, 158, 450, 94, { bg: "#FFF7E5", bg2: "#E6CFA7", border: "#2E1C11", accent: "#D97706", radius: 18 });
    drawText(ctx, rightHat ? "PERFECT HAT LANDING!" : "MID-SPIN HAT LAUNCH!!", W / 2, 205, { size: 28, weight: 900, color: "#B82222" });
  }

  // --- SHOT 3C: STREET-LEVEL CHAOS — OVERFLOWING MARKET SQUARE! (3.15 – 4.75s) ---
  else if (localT < 4.75) {
    const dt = localT - 3.15;
    const sky = ctx.createLinearGradient(0, 0, 0, 760);
    sky.addColorStop(0, "#3D6C99"); sky.addColorStop(1, "#F4BE7E");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    drawStrasbourgStreet(ctx, 220 + dt * 160, 770, 0.1, 1.04, { t, banners: true, barrels: true });
    drawCobblestones(ctx, 770, 220 + dt * 160, "#665B52");

    // Wooden street cart tipped over with rolling red apples!
    ctx.save(); ctx.translate(155, 815); ctx.rotate(-0.22);
    rrPath(ctx, -65, -35, 130, 50, 8); ctx.fillStyle = "#7D4822"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "#24120A"; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 18, 28, 0, Math.PI * 2); ctx.fillStyle = "#4A2B18"; ctx.fill(); ctx.stroke();
    ctx.restore();
    for (let a = 0; a < 5; a++) {
      ctx.fillStyle = "#D62828"; ctx.beginPath(); ctx.arc(210 + a * 34 + dt * 45, 868 + (a % 2) * 14, 9, 0, Math.PI * 2); ctx.fill();
    }

    // 7 packed villagers dancing wildly across 2 depth rows!
    const cols = ["#B83B2A", "#2F5D50", "#2B4C7E", "#D97706", "#7A3B69", "#3B6B47", "#9E3B2B"];
    for (let i = 0; i < 4; i++) {
      drawMedievalDancer(ctx, 115 + i * 165, 725, { scale: 0.92, t, phase: i, danceSpeed: 15, tunicColor: cols[i], expr: "shock" });
    }
    for (let i = 0; i < 3; i++) {
      drawMedievalDancer(ctx, 175 + i * 185, 805, { scale: 1.24, t, phase: i + 1.5, danceSpeed: 16, tunicColor: cols[i + 4], skirt: i === 1, expr: "tired", exhausted: 0.45 });
    }
    drawParchmentCard(ctx, 96, 155, W - 192, 92, { bg: "#1B1214", bg2: "#100A0C", border: "#FFD166", radius: 16, bw: 4 });
    drawText(ctx, "CHAOS ACROSS STRASBOURG!", W / 2, 201, { size: 28, weight: 900, color: "#FFD166" });
  }

  // --- SHOT 3D: BIRD'S-EYE AERIAL PULLBACK — 250+ SEA OF DANCERS! (4.75 – 6.30s) ---
  else if (localT < 6.30) {
    const dt = localT - 4.75;
    const pull = smooth(invLerp(0.0, 1.45, dt));
    ctx.fillStyle = "#6B6157"; ctx.fillRect(0, 0, W, H);

    // Ornate medieval stone plaza fountain right in center of square!
    ctx.fillStyle = "#9A9188"; ctx.strokeStyle = "#2E2620"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(W / 2, 620, lerp(68, 48, pull), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#5B9BD5";
    ctx.beginPath(); ctx.arc(W / 2, 620, lerp(52, 36, pull), 0, Math.PI * 2); ctx.fill();

    // Terracotta roofs framing left & right edges with chimney dots!
    const rw = lerp(55, 138, pull);
    ctx.fillStyle = "#8C3224"; ctx.strokeStyle = "#2E1510"; ctx.lineWidth = 5;
    ctx.fillRect(0, 0, rw, H); ctx.strokeRect(0, 0, rw, H);
    ctx.fillRect(W - rw, 0, rw, H); ctx.strokeRect(W - rw, 0, rw, H);
    for (let y = 120; y < H; y += 190) {
      ctx.strokeStyle = "#3E1B12"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(rw, y); ctx.moveTo(W - rw, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Swirling Human Whirlpool of 260+ Colorful Top-Down Dancers!
    const cols = ["#B83B2A", "#2F5D50", "#2B4C7E", "#D97706", "#7A3B69", "#4A6B3B", "#C05621"];
    const count = Math.round(lerp(100, 260, pull));
    for (let i = 0; i < count; i++) {
      const ang = i * 0.48 + t * 0.7;
      const rad = 68 + (i / count) * 320;
      const gx = clamp(W / 2 + Math.cos(ang) * rad * 0.85, rw + 20, W - rw - 20);
      const gy = clamp(620 + Math.sin(ang) * rad * 1.15, 275, 1020);
      const jx = Math.sin(t * 14 + i) * 7;
      const jy = Math.cos(t * 13 + i) * 7;
      ctx.fillStyle = cols[i % cols.length]; ctx.strokeStyle = "#1E130B"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(gx + jx, gy + jy, 14, 10, ang, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#F5CCA6";
      ctx.beginPath(); ctx.arc(gx + jx, gy + jy, 6.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    drawParchmentCard(ctx, 80, 146, W - 160, 114, { bg: "#1B1214", bg2: "#100A0C", border: "#FFD166", radius: 18, bw: 4.5 });
    drawText(ctx, "WITHIN WEEKS: HUNDREDS!", W / 2, 186, { size: 30, weight: 900, color: "#FFD166" });
    drawText(ctx, "THE ENTIRE CITY SQUARE BECOMES A SEA OF DANCERS", W / 2, 228, { size: 14.5, weight: 800, color: "#FFF8EA" });
  }

  // --- SHOT 3E (GAG #3): TOWN OFFICIAL TOSSES RULEBOOK & GIVES UP! (6.30 – 8.00s) ---
  else {
    const dt = localT - 6.30;
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#241916"); bg.addColorStop(1, "#120C0A");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    drawStrasbourgStreet(ctx, 45, 795, 0.25, 1.0, { t, banners: true, lanterns: true });
    drawCobblestones(ctx, 795, 45, "#5B534B");
    drawFlyingPapers(ctx, t, 10);

    drawMedievalDancer(ctx, 118, 765, { scale: 0.96, t, phase: 0, danceSpeed: 15, tunicColor: "#B83B2A" });
    drawMedievalDancer(ctx, 602, 765, { scale: 0.96, t, phase: 1.8, danceSpeed: 15, tunicColor: "#2F5D50", skirt: true });

    const giveUp = smooth(invLerp(0.35, 0.95, dt));
    drawTownOfficial(ctx, W / 2, 745, { scale: 1.56, giveUp, t });

    drawParchmentCard(ctx, 84, 162, W - 168, 110, { bg: "#FFF7E5", bg2: "#E6CFA7", border: "#2E1C11", accent: "#B82222", radius: 18 });
    drawText(ctx, "STRASBOURG TOWN OFFICIAL:", W / 2, 196, { size: 16, weight: 900, color: "#7A4B26" });
    drawText(ctx, giveUp > 0.3 ? "“WE HAVE NO RULE FOR THIS!”" : "CHECKING CITY ORDINANCES...", W / 2, 234, { size: 25, weight: 900, color: "#B82222" });
  }

  for (const cut of [1.75, 3.15, 4.75, 6.30]) drawShotFlash(ctx, localT - cut);
  drawCinemaVignette(ctx, 0.38);
}

// =========================================================================
// CHAPTER 4 (25.54s – 37.78s): 5 RESPECTFUL CINEMATIC SHOTS — SERIOUS REALITY!
//   4A (0.00–2.30s): Twilight Mood Shift ("NOT A FUN MEDIEVAL FLASH MOB")
//   4B (2.30–4.95s): Respectful Exhaustion on Carved Bench + Compassionate Aid
//   4C (4.95–7.55s): Candlelight Vigil & Subtle Heartbeat Chronicle
//   4D (7.55–9.90s): Archival 1518 Ledger Magnifier ("EXACT NUMBER UNCERTAIN")
//   4E (9.90–12.24s): Modern Sensationalist Claims Fact-Check Stamp!
// =========================================================================
export function renderScene4(ctx, t, localT) {
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#121622"); bg.addColorStop(0.6, "#1E2232"); bg.addColorStop(1, "#0B0D14");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  // --- SHOT 4A: TWILIGHT MOOD SHIFT (0.00 – 2.30s) ---
  if (localT < 2.30) {
    drawStrasbourgStreet(ctx, 0, 810, 0.9, 1.0, { t, banners: false, lanterns: true, birds: false });
    drawCobblestones(ctx, 810, 0, "#31323D");
    const p = easeOutBack(invLerp(0.0, 0.42, localT), 1.35);
    ctx.save(); ctx.translate(W / 2, 470); ctx.scale(p, p);
    drawParchmentCard(ctx, -300, -135, 600, 270, { bg: "#1B1E2B", bg2: "#10121B", border: "#94A3B8", accent: "#E63946", radius: 22 });
    drawText(ctx, "THIS WAS NOT A FUN", 0, -56, { size: 30, weight: 900, color: "#CBD5E1" });
    drawText(ctx, "MEDIEVAL FLASH MOB.", 0, 6, { size: 42, weight: 900, color: "#FF6B6B" });
    drawText(ctx, "DANGER & EXHAUSTION QUICKLY FOLLOWED...", 0, 76, { size: 17, weight: 800, color: "#FFD166" });
    ctx.restore();
  }

  // --- SHOT 4B: RESPECTFUL EXHAUSTION ON WOODEN BENCH + AID (2.30 – 4.95s) ---
  else if (localT < 4.95) {
    drawStrasbourgStreet(ctx, 70, 795, 0.92, 1.05, { t, banners: false, lanterns: true, birds: false });
    drawCobblestones(ctx, 795, 70, "#34333C");
    drawLightRay(ctx, W / 2, 100, 0, 840, 290, "255, 210, 145", 0.16);

    // Carved Wooden Bench
    rrPath(ctx, 118, 785, 325, 28, 6); ctx.fillStyle = "#5C3922"; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = "#1E1109"; ctx.stroke();
    ctx.fillStyle = "#3E2414"; ctx.fillRect(142, 813, 24, 96); ctx.fillRect(396, 813, 24, 96);
    // Ceramic water pitcher placed kindly on the bench
    ctx.fillStyle = "#B88456"; ctx.strokeStyle = "#24140A"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(166, 765, 14, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Respectfully resting exhausted dancer + supportive helper
    drawMedievalDancer(ctx, 275, 708, { scale: 1.26, t: t * 0.2, danceSpeed: 0, tunicColor: "#3A4F5C", expr: "tired", exhausted: 1.0, sitting: true });
    drawMedievalDancer(ctx, 495, 740, { scale: 1.26, t, danceSpeed: 3.5, tunicColor: "#6B3A42", skirt: true, expr: "tired", exhausted: 0.7 });

    drawParchmentCard(ctx, 72, 160, W - 144, 114, { bg: "#1B1E2B", bg2: "#10121B", border: "#94A3B8", radius: 18 });
    drawText(ctx, "SEVERE EXHAUSTION", W / 2, 198, { size: 28, weight: 900, color: "#FFD166" });
    drawText(ctx, "DANCERS COLLAPSED FROM NON-STOP FATIGUE", W / 2, 238, { size: 16, weight: 800, color: "#E2E8F0" });
  }

  // --- SHOT 4C: CANDLELIGHT VIGIL & HEARTBEAT CHRONICLE (4.95 – 7.55s) ---
  else if (localT < 7.55) {
    const dt = localT - 4.95;
    // Glowing candlelit cathedral stone ledge + respectful heartbeat line
    drawLightRay(ctx, W / 2, 460, 0, 480, 320, "255, 185, 95", 0.14);
    const hb = Math.pow(Math.max(0, Math.sin(dt * 5.2)), 6);

    // Subtle glowing crimson pulse wave across center
    ctx.strokeStyle = `rgba(230, 57, 70, ${(0.55 + hb * 0.4).toFixed(3)})`;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    for (let x = 60; x <= W - 60; x += 12) {
      const dist = Math.abs(x - W / 2);
      const spike = dist < 60 ? Math.sin((x - W / 2) * 0.15) * (60 - dist) * (0.6 + hb * 1.1) : 0;
      const y = 510 + spike;
      if (x === 60) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // 5 Flickering Tall Wax Vigil Candles on stone sill
    ctx.fillStyle = "#2A2B36"; ctx.fillRect(0, 795, W, 485);
    for (const [cx, ch] of [[150, 120], [255, 155], [360, 175], [465, 150], [570, 118]]) {
      rrPath(ctx, cx - 22, 795 - ch, 44, ch, 6); ctx.fillStyle = "#F5E9D0"; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = "#3A2C1E"; ctx.stroke();
      const fl = Math.sin(t * 14 + cx) * 3;
      const cg = ctx.createRadialGradient(cx, 795 - ch - 24, 4, cx, 795 - ch - 24, 72);
      cg.addColorStop(0, "rgba(255, 210, 100, 0.52)"); cg.addColorStop(1, "rgba(255, 150, 40, 0)");
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(cx, 795 - ch - 24, 72, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#FFB703"; ctx.beginPath(); ctx.ellipse(cx + fl * 0.4, 795 - ch - 22, 10, 20, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#FFF8EA"; ctx.beginPath(); ctx.ellipse(cx, 795 - ch - 18, 5, 10, 0, 0, Math.PI * 2); ctx.fill();
    }

    drawParchmentCard(ctx, 72, 170, W - 144, 155, { bg: "#1B1E2B", bg2: "#10121B", border: "#E63946", radius: 20 });
    drawText(ctx, "HISTORICAL ACCOUNTS REPORT", W / 2, 218, { size: 22, weight: 900, color: "#CBD5E1" });
    drawText(ctx, "THAT SOME PEOPLE DIED.", W / 2, 268, { size: 36, weight: 900, color: "#FF6B6B" });
  }

  // --- SHOT 4D: 1518 ARCHIVAL LEDGER MAGNIFIER ("EXACT NUMBER UNCERTAIN") (7.55 – 9.90s) ---
  else if (localT < 9.90) {
    const dt = localT - 7.55;
    drawParchmentCard(ctx, 56, 175, W - 112, 700, { bg: "#F4E5C6", bg2: "#DFC597", border: "#2B1B10", accent: "#8C542B", radius: 22 });
    drawText(ctx, "STRASBOURG CHRONICLE • 1518", W / 2, 232, { size: 22, weight: 900, color: "#5C3A20" });
    // Aged medieval ink lines
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = "rgba(70, 42, 22, 0.22)";
      rrPath(ctx, 110, 285 + i * 54, 495 - (i % 2) * 85, 14, 6); ctx.fill();
    }
    drawText(ctx, "TOTAL CASUALTIES:  ???", W / 2, 475, { size: 34, weight: 900, color: "#B82222" });

    // Sweeping Brass Magnifying Glass gliding over "???"!
    const mx = W / 2 + Math.sin(dt * 2.2) * 110;
    const my = 475 + Math.cos(dt * 2.2) * 28;
    ctx.save(); ctx.translate(mx, my);
    ctx.strokeStyle = "#4A2B18"; ctx.lineWidth = 18; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(64, 64); ctx.lineTo(148, 148); ctx.stroke();
    ctx.fillStyle = "rgba(180, 225, 255, 0.22)"; ctx.strokeStyle = "#D49B2A"; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.arc(0, 0, 92, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    drawStamp(ctx, W / 2, 745, "EXACT NUMBER UNCERTAIN", { color: "#B82222", angle: -0.04, scale: 0.92, size: 28 });
  }

  // --- SHOT 4E: ONLINE CLICKBAIT VS HISTORY FACT-CHECK (9.90 – 12.24s) ---
  else {
    const dt = localT - 9.90;
    drawParchmentCard(ctx, 56, 200, W - 112, 650, { bg: "#1B1E2B", bg2: "#10121B", border: "#FFD166", accent: "#38BDF8", radius: 22 });
    drawText(ctx, "FACT-CHECK WARNING!", W / 2, 260, { size: 32, weight: 900, color: "#FFD166" });

    // Exaggerated internet claim card crossed out cleanly over top line only!
    rrPath(ctx, 100, 325, W - 200, 152, 16); ctx.fillStyle = "#2A1B22"; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = "#E63946"; ctx.stroke();
    drawText(ctx, "“15 PEOPLE DIED EVERY SINGLE DAY!!”", W / 2, 376, { size: 22, weight: 900, color: "#FCA5A5", italic: true });
    ctx.strokeStyle = "#E63946"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(126, 376); ctx.lineTo(W - 126, 376); ctx.stroke();
    drawText(ctx, "— UNVERIFIED DRAMATIC CLAIM ONLINE", W / 2, 434, { size: 15.5, weight: 800, color: "#CBD5E1" });

    const sp = easeOutBack(invLerp(0.25, 0.72, dt), 1.4);
    if (sp > 0.01) {
      drawStamp(ctx, W / 2, 600, "BE CAREFUL ONLINE!", { color: "#1E3A8A", angle: -0.05, scale: sp * 1.05, size: 32 });
    }
    drawText(ctx, "CONTEMPORARY RECORDS DO NOT CONFIRM AN EXACT COUNT.", W / 2, 745, { size: 15.5, weight: 800, color: "#E2E8F0" });
  }

  for (const cut of [2.30, 4.95, 7.55, 9.90]) drawShotFlash(ctx, localT - cut);
  drawCinemaVignette(ctx, 0.48);
}

// =========================================================================
// CHAPTER 5 (38.01s – 47.25s): 4 GOTHIC CATHEDRAL SHOTS — SAINT VITUS CURSE!
//   5A (0.00–1.90s): Candlelit Strasbourg Council Surrounded by Flying Scrolls!
//   5B (1.90–4.40s): Cathedral Interior — Frightened Crowd Under Gothic Arches!
//   5C (4.40–7.45s): Majestic Tilt Up to Towering Saint Vitus Stained Glass!
//   5D (7.45–9.24s): Dramatic Mystery Slash ("SO WHAT REALLY CAUSED IT?!")
// =========================================================================
export function renderScene5(ctx, t, localT) {
  // --- SHOT 5A: CANDLELIT COUNCIL IN CHAOS (0.00 – 1.90s) ---
  if (localT < 1.90) {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#1D1322"); bg.addColorStop(1, "#0B0710");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    drawLightRay(ctx, W / 2, 0, 0, 920, 340, "255, 200, 120", 0.18);
    drawFlyingPapers(ctx, t, 14);

    drawTownOfficial(ctx, 132, 680, { scale: 1.15, giveUp: 0.15, t });
    drawTownOfficial(ctx, 565, 680, { scale: 1.15, giveUp: 0.15, t: t + 1 });
    drawTownOfficial(ctx, 352, 745, { scale: 1.48, giveUp: 0.65, t: t + 2 });

    drawParchmentCard(ctx, 74, 162, W - 148, 118, { bg: "#FFF7E5", bg2: "#E6CFA7", border: "#2E1C11", accent: "#B82222", radius: 18 });
    drawText(ctx, "THE AUTHORITIES WERE BAFFLED!", W / 2, 204, { size: 28, weight: 900, color: "#B82222" });
    drawText(ctx, "NOBODY IN STRASBOURG HAD AN ANSWER", W / 2, 246, { size: 17, weight: 900, color: "#1E130B" });
  }

  // --- SHOT 5B: GOTHIC CATHEDRAL INTERIOR — FRIGHTENED CROWD (1.90 – 4.40s) ---
  else if (localT < 4.40) {
    const dt = localT - 1.90;
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#161128"); bg.addColorStop(1, "#0A0712");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    // Towering Pointed Gothic Stone Arches!
    ctx.strokeStyle = "#2E2642"; ctx.lineWidth = 22;
    for (let i = 0; i < 3; i++) {
      const s = 1 - i * 0.22;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 330 * s, 950);
      ctx.lineTo(W / 2 - 330 * s, 430);
      ctx.quadraticCurveTo(W / 2 - 330 * s, 120, W / 2, 95 + i * 75);
      ctx.quadraticCurveTo(W / 2 + 330 * s, 120, W / 2 + 330 * s, 430);
      ctx.lineTo(W / 2 + 330 * s, 950);
      ctx.stroke();
    }
    drawLightRay(ctx, W / 2, 120, 0, 820, 340, "180, 120, 255", 0.16);

    // Frightened villagers looking up in awe & pointing!
    for (const [px, col] of [[145, "#2F5D50"], [290, "#9E3B2B"], [435, "#2B4C7E"], [575, "#7A3B69"]]) {
      drawMedievalDancer(ctx, px, 785, { scale: 1.05, t, danceSpeed: 0, tunicColor: col, expr: "shock" });
    }
    drawParchmentCard(ctx, 84, 175, W - 168, 114, { bg: "#1B1326", bg2: "#100A18", border: "#FFD166", radius: 18, bw: 4.5 });
    drawText(ctx, "“IT MUST BE A CURSE!!”", W / 2, 214, { size: 30, weight: 900, color: "#FFD166" });
    drawText(ctx, "FEAR SPREADS THROUGH THE CATHEDRAL", W / 2, 254, { size: 16, weight: 800, color: "#E8D4F5" });
  }

  // --- SHOT 5C: MAJESTIC TILT UP TO SAINT VITUS STAINED GLASS + LIGHTNING! (4.40 – 7.45s) ---
  else if (localT < 7.45) {
    const dt = localT - 4.40;
    const tilt = smooth(invLerp(0.0, 1.8, dt));
    const thunder = dt > 0.8 && dt < 1.15 ? Math.sin((dt - 0.8) * 32) * 0.28 : 0;

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#141024"); bg.addColorStop(1, "#0B0812");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    if (thunder > 0) { ctx.fillStyle = `rgba(220, 235, 255, ${thunder.toFixed(4)})`; ctx.fillRect(0, 0, W, H); }

    ctx.fillStyle = "#221D2E"; ctx.fillRect(0, 0, 74, H); ctx.fillRect(W - 74, 0, 74, H);
    const winY = lerp(285, 420, tilt);
    drawLightRay(ctx, W / 2, winY, 0, 760, 360, "255, 200, 100", 0.20);
    drawLightRay(ctx, W / 2, winY, -0.25, 740, 190, "155, 93, 229", 0.14);
    drawLightRay(ctx, W / 2, winY, 0.25, 740, 190, "58, 134, 255", 0.14);
    drawStainedGlassSaintVitus(ctx, W / 2, winY, 186, t);

    drawParchmentCard(ctx, 76, 685, W - 152, 122, { bg: "#1B1326", bg2: "#100A18", border: "#FFD166", accent: "#E63946", radius: 18, bw: 4.5 });
    drawText(ctx, "SAINT VITUS", W / 2, 728, { size: 36, weight: 900, color: "#FFD166" });
    drawText(ctx, "LINKED IN FOLKLORE TO DANCING ILLNESSES", W / 2, 770, { size: 16, weight: 800, color: "#F6EAD2" });
  }

  // --- SHOT 5D: DRAMATIC QUESTION SLASH — "SO WHAT CAUSED IT?!" (7.45 – 9.24s) ---
  else {
    const dt = localT - 7.45;
    const bg = ctx.createRadialGradient(W / 2, 540, 40, W / 2, 540, 700);
    bg.addColorStop(0, "#4A1538"); bg.addColorStop(1, "#0B0712");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    drawSpeedLines(ctx, W / 2, 540, t, { color: "255, 209, 102", alpha: 0.24, innerR: 160 });

    const p = easeOutBack(invLerp(0.0, 0.35, dt), 1.5);
    ctx.save(); ctx.translate(W / 2, 535); ctx.scale(p, p);
    drawComicBurst(ctx, 0, 0, 265, 215, 18, "#1B1326", "#FFD166");
    drawText(ctx, "SO WHAT", 0, -56, { size: 48, weight: 900, color: "#FFF8EA" });
    drawText(ctx, "REALLY", 0, 2, { size: 54, weight: 900, color: "#FFD166" });
    drawText(ctx, "CAUSED IT?!", 0, 62, { size: 48, weight: 900, color: "#FF6B6B" });
    ctx.restore();
  }

  for (const cut of [1.90, 4.40, 7.45]) drawShotFlash(ctx, localT - cut);
  drawDustMotes(ctx, t, 26, "255, 220, 155", 0.42);
  drawCinemaVignette(ctx, 0.46);
}

// =========================================================================
// CHAPTER 6 (47.47s – 59.20s): 5 LAYERED PARALLAX SHOTS — EXACT AUDIO SYNC!
//   6A (0.00–3.50s): Mass Psychogenic Illness Glowing Mind-Web Diagram
//   6B (3.50–6.90s): Shared Beliefs & Fear Feedback Loop ("severe stress & shared beliefs...")
//   6C (6.90–9.20s): Parched Alsace Farmland — Famine & Empty Baskets ("famine, hardship...")
//   6D (9.20–10.70s): Scorching 1518 Summer Heatwave ("...an unusually hot summer.")
//   6E (10.70–11.73s): Sunset Parallax Shadows Morphing Into Dancing Crowd!
// =========================================================================
export function renderScene6(ctx, t, localT) {
  // --- SHOT 6A: MASS PSYCHOGENIC ILLNESS MIND-WEB (0.00 – 3.50s) ---
  if (localT < 3.50) {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#1C1426"); bg.addColorStop(1, "#0D0A14");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 5; i++) {
      const p = (t * 0.8 + i * 0.2) % 1;
      ctx.strokeStyle = `rgba(255, 180, 70, ${(0.48 * (1 - p)).toFixed(4)})`;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(W / 2, 570, 55 + p * 320, 0, Math.PI * 2); ctx.stroke();
    }

    drawParchmentCard(ctx, 58, 160, W - 116, 130, { bg: "#FFF7E5", bg2: "#E6CFA7", border: "#2E1C11", accent: "#B82222", radius: 20 });
    drawText(ctx, "LEADING MODERN EXPLANATION:", W / 2, 198, { size: 17, weight: 900, color: "#7A4B26" });
    drawText(ctx, "MASS PSYCHOGENIC ILLNESS", W / 2, 244, { size: 32, weight: 900, color: "#B82222" });

    const nodes = [[360, 470], [170, 610], [550, 610], [230, 790], [490, 790]];
    ctx.strokeStyle = "#FFD166"; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.lineDashOffset = -t * 50;
    for (let i = 1; i < nodes.length; i++) {
      ctx.beginPath(); ctx.moveTo(nodes[0][0], nodes[0][1]); ctx.lineTo(nodes[i][0], nodes[i][1]); ctx.stroke();
    }
    ctx.setLineDash([]);
    nodes.forEach(([nx, ny], idx) => {
      ctx.fillStyle = idx === 0 ? "#E63946" : "#3A506B"; ctx.strokeStyle = "#FFD166"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(nx, ny, idx === 0 ? 52 : 38, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      drawText(ctx, idx === 0 ? "STRESS" : "BELIEF", nx, ny + 1, { size: idx === 0 ? 16 : 13, weight: 900, color: "#FFF8EA" });
    });
  }

  // --- SHOT 6B: SHARED BELIEF & FEAR FEEDBACK LOOP (3.50 – 6.90s) ---
  else if (localT < 6.90) {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#24172E"); bg.addColorStop(1, "#100A16");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    // Glowing circular feedback loop!
    ctx.save(); ctx.translate(W / 2, 540); ctx.rotate(t * 0.7);
    ctx.strokeStyle = "rgba(255, 209, 102, 0.75)"; ctx.lineWidth = 8; ctx.setLineDash([55, 30]);
    ctx.beginPath(); ctx.arc(0, 0, 195, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();

    for (const [bx, by, lbl, col] of [
      [W / 2, 325, "EXTREME STRESS", "#E63946"],
      [535, 625, "SHARED BELIEF", "#9B5DE5"],
      [185, 625, "REAL SYMPTOMS", "#F59E0B"],
    ]) {
      drawParchmentCard(ctx, bx - 122, by - 44, 244, 88, { bg: "#1B1226", bg2: "#110B18", border: col, radius: 18, bw: 4.5 });
      drawText(ctx, lbl, bx, by, { size: 20, weight: 900, color: "#FFF8EA" });
    }
    drawText(ctx, "THE MIND-BODY TRIGGER LOOP", W / 2, 185, { size: 28, weight: 900, color: "#FFD166" });
    drawText(ctx, "STRONG CULTURAL BELIEFS SHAPED HOW STRESS APPEARED", W / 2, 855, { size: 16.5, weight: 800, color: "#E8D4F5" });
  }

  // --- SHOT 6C: FAMINE & RUINED CROPS — CRACKED ALSACE FARMLAND! (6.90 – 9.20s) ---
  else if (localT < 9.20) {
    const sky = ctx.createLinearGradient(0, 0, 0, 740);
    sky.addColorStop(0, "#8C4A27"); sky.addColorStop(1, "#E8B06A");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#6B4423"; ctx.fillRect(0, 680, W, 600);
    ctx.strokeStyle = "#3E2410"; ctx.lineWidth = 3;
    for (let i = 0; i < 12; i++) {
      const cx = i * 68;
      ctx.beginPath(); ctx.moveTo(cx, 690); ctx.lineTo(cx + 25, 780); ctx.lineTo(cx - 10, 890); ctx.stroke();
    }

    ctx.strokeStyle = "#A37A3A"; ctx.lineWidth = 6; ctx.lineCap = "round";
    for (let x = 70; x < W - 50; x += 62) {
      const sw = Math.sin(t * 4 + x) * 10;
      ctx.beginPath(); ctx.moveTo(x, 695); ctx.quadraticCurveTo(x + 14, 575, x + 48 + sw, 610); ctx.stroke();
    }

    ctx.save(); ctx.translate(W / 2, 825);
    ctx.fillStyle = "#B87A3B"; ctx.strokeStyle = "#2E170B"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 12, 128, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 12, 128, 32, 0, 0, Math.PI * 2); ctx.fillStyle = "#5C3818"; ctx.fill(); ctx.stroke();
    drawText(ctx, "EMPTY!", 0, 74, { size: 34, weight: 900, color: "#FFF8EA" });
    ctx.restore();

    drawParchmentCard(ctx, 84, 165, W - 168, 114, { bg: "#FFF7E5", bg2: "#E6CFA7", border: "#2E170B", accent: "#B83B2A", radius: 18 });
    drawText(ctx, "1518: FAMINE & HARDSHIP", W / 2, 204, { size: 30, weight: 900, color: "#B83B2A" });
    drawText(ctx, "EMPTY FOOD BASKETS • RUINED HARVESTS", W / 2, 244, { size: 16.5, weight: 900, color: "#3A2212" });
  }

  // --- SHOT 6D: SCORCHING 1518 SUMMER HEATWAVE! (9.20 – 10.70s) ---
  else if (localT < 10.70) {
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#B8220A"); sky.addColorStop(0.55, "#F47B16"); sky.addColorStop(1, "#3A1008");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

    const sr = 140 + Math.sin(t * 7) * 8;
    const sg = ctx.createRadialGradient(W / 2, 410, 40, W / 2, 410, 310);
    sg.addColorStop(0, "rgba(255, 240, 140, 0.95)"); sg.addColorStop(0.5, "rgba(255, 110, 20, 0.5)"); sg.addColorStop(1, "rgba(255, 80, 0, 0)");
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(W / 2, 410, 310, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#FFF1A8"; ctx.beginPath(); ctx.arc(W / 2, 410, sr * 0.72, 0, Math.PI * 2); ctx.fill();

    drawStrasbourgStreet(ctx, 20, 825, 0.1, 1.0, { t, banners: false, lanterns: false, birds: false });
    drawCobblestones(ctx, 825, 20, "#6E3A24");
    drawHeatShimmer(ctx, t, 0.28);

    drawParchmentCard(ctx, 84, 155, W - 168, 108, { bg: "#1B0B09", bg2: "#100605", border: "#FFD166", accent: "#FF5400", radius: 18 });
    drawText(ctx, "UNUSUALLY HOT SUMMER", W / 2, 194, { size: 30, weight: 900, color: "#FFD166" });
    drawText(ctx, "SCORCHING 1518 HEAT PUSHED PEOPLE TO THE EDGE", W / 2, 232, { size: 15, weight: 800, color: "#FFF8EA" });
  }

  // --- SHOT 6E: SUNSET SHADOWS MORPHING INTO DANCING SILHOUETTES! (10.70 – 11.73s) ---
  else {
    const dt = localT - 10.70;
    const morph = smooth(invLerp(0.05, 0.85, dt));
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#6E1814"); sky.addColorStop(0.52, "#E86A17"); sky.addColorStop(1, "#2A0E0A");
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#FFD166"; ctx.beginPath(); ctx.arc(W / 2, 345, 118, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2E120C"; ctx.fillRect(0, 695, W, 590);

    const xs = [105, 232, 360, 488, 615];
    xs.forEach((px, idx) => {
      const sway = Math.sin(t * 12 + idx * 1.1) * morph * 0.28;
      const hop = Math.abs(Math.sin(t * 12 + idx)) * morph * 28;
      ctx.fillStyle = "rgba(15, 5, 4, 0.45)";
      ctx.beginPath(); ctx.ellipse(px + sway * 50, 745, 36, 120, sway * 0.4, 0, Math.PI * 2); ctx.fill();

      ctx.save(); ctx.translate(px, 685 - hop); ctx.rotate(sway);
      ctx.fillStyle = "#160807";
      rrPath(ctx, -28, -95, 56, 108, 18); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -124, 24, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#160807"; ctx.lineWidth = 12; ctx.lineCap = "round";
      const armY = lerp(-40, -160, morph) + Math.sin(t * 15 + idx) * morph * 24;
      ctx.beginPath(); ctx.moveTo(-22, -78); ctx.lineTo(-56, armY); ctx.moveTo(22, -78); ctx.lineTo(56, armY); ctx.stroke();
      ctx.restore();
    });

    drawParchmentCard(ctx, 64, 152, W - 128, 110, { bg: "#1B0B09", bg2: "#100605", border: "#FFD166", radius: 18, bw: 4 });
    drawText(ctx, "CRUSHING STRESS → OUTBREAK", W / 2, 192, { size: 28, weight: 900, color: "#FFD166" });
    drawText(ctx, "WHEN FEAR, HUNGER & HEAT COLLIDED", W / 2, 232, { size: 16.5, weight: 800, color: "#FFF8EA" });
  }

  for (const cut of [3.50, 6.90, 9.20, 10.70]) drawShotFlash(ctx, localT - cut);
  drawCinemaVignette(ctx, 0.44);
}

// =========================================================================
// CHAPTER 7 (59.40s – 71.25s): 5 SCIENTIFIC MYSTERY SHOTS — ERGOT FUNGUS!
//   7A (0.00–1.95s): Medieval Baker's Table — Rye Bread & Contaminated Grain!
//   7B (1.95–3.95s): 400× Brass Microscope Zoom — Purple Ergot Monster!
//   7C (3.95–6.30s): Scientific Evidence Board #1 — Symptom Mismatch Check!
//   7D (6.30–8.50s): Evidence Board #2 — European Outbreaks ("NOT PROVEN!")
//   7E (8.50–11.85s): Giant Glowing Mystery "?" Vault ("NO ONE CAN PROVE IT!")
// =========================================================================
export function renderScene7(ctx, t, localT) {
  // --- SHOT 7A: MEDIEVAL BAKER'S TABLE — CONTAMINATED RYE GRAIN! (0.00 – 1.95s) ---
  if (localT < 1.95) {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#2A1F18"); bg.addColorStop(1, "#120D0A");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    // Wooden baker's table
    ctx.fillStyle = "#6B4224"; ctx.fillRect(0, 680, W, 600);
    ctx.strokeStyle = "#2E1A0C"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 680); ctx.lineTo(W, 680); ctx.stroke();

    // Rustic medieval rye loaf
    ctx.fillStyle = "#B87A3B"; ctx.strokeStyle = "#3A200E"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(240, 710, 125, 76, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Golden rye wheat stalks + creeping eerie purple Ergot spur!
    ctx.save(); ctx.translate(480, 680);
    for (let s = -1; s <= 1; s++) {
      ctx.strokeStyle = "#D4A036"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(s * 24, 60); ctx.quadraticCurveTo(s * 42, -90, s * 68, -220); ctx.stroke();
      for (let k = 0; k < 5; k++) {
        ctx.fillStyle = (s === 0 && k === 2) ? "#581C87" : "#E6B44C";
        ctx.beginPath(); ctx.ellipse(s * 48 + (k % 2 ? 12 : -12), -90 - k * 28, 16, 8, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    }
    // Eerie purple spore glow around the contaminated rye kernel!
    const pg = ctx.createRadialGradient(12, -146, 8, 12, -146, 85 + Math.sin(t * 10) * 10);
    pg.addColorStop(0, "rgba(168, 85, 247, 0.65)"); pg.addColorStop(1, "rgba(168, 85, 247, 0)");
    ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(12, -146, 95, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    drawParchmentCard(ctx, 76, 155, W - 152, 114, { bg: "#1B1222", bg2: "#100A14", border: "#A855F7", radius: 18 });
    drawText(ctx, "THEORY #2: ERGOT FUNGUS", W / 2, 196, { size: 28, weight: 900, color: "#FFD166" });
    drawText(ctx, "A TOXIC FUNGUS CONTAMINATING RYE GRAIN", W / 2, 236, { size: 15.5, weight: 800, color: "#E8D4F5" });
  }

  // --- SHOT 7B: 400× BRASS MICROSCOPE ZOOM — ERGOT MONSTER! (1.95 – 3.95s) ---
  else if (localT < 3.95) {
    const dt = localT - 1.95;
    const zoom = smooth(invLerp(0.0, 1.5, dt));
    const bg = ctx.createRadialGradient(W / 2, 540, 40, W / 2, 540, 620);
    bg.addColorStop(0, "#24382A"); bg.addColorStop(1, "#0B140E");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.beginPath(); ctx.arc(W / 2, 545, 258, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = "#E8DCB8"; ctx.fillRect(0, 250, W, 620);

    // Floating microscopic spore bubbles!
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = "rgba(120, 60, 160, 0.22)";
      ctx.beginPath(); ctx.arc(140 + ((i * 83 + t * 25) % 440), 320 + ((i * 67) % 440), 8 + (i % 4) * 5, 0, Math.PI * 2); ctx.fill();
    }

    ctx.save(); ctx.translate(W / 2, 555); ctx.scale(lerp(0.78, 1.65, zoom), lerp(0.78, 1.65, zoom));
    for (let i = -3; i <= 3; i++) {
      ctx.fillStyle = "#D4A036"; ctx.strokeStyle = "#5C3D10"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(i * 22, i * 18, 28, 13, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.save(); ctx.translate(22, -16); ctx.rotate(-0.35 + Math.sin(t * 7) * 0.1);
    ctx.fillStyle = "#3C1642"; ctx.strokeStyle = "#160718"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-58, 22); ctx.quadraticCurveTo(0, -48, 70, -8); ctx.quadraticCurveTo(18, 40, -58, 22); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#FFD166"; ctx.beginPath(); ctx.arc(14, -8, 8.5, 0, Math.PI * 2); ctx.arc(36, -4, 7.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#160718"; ctx.beginPath(); ctx.arc(16, -8, 3.8, 0, Math.PI * 2); ctx.arc(38, -4, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.restore();

    ctx.strokeStyle = "rgba(30, 50, 40, 0.35)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(W / 2, 287); ctx.lineTo(W / 2, 803); ctx.moveTo(102, 545); ctx.lineTo(618, 545); ctx.stroke();
    ctx.restore();

    ctx.strokeStyle = "#D49B2A"; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(W / 2, 545, 258, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#2A1B0C"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(W / 2, 545, 266, 0, Math.PI * 2); ctx.stroke();

    drawText(ctx, "ERGOT • CLAVICEPS PURPUREA", W / 2, 212, { size: 24, weight: 900, color: "#FFD166" });
    drawStamp(ctx, W / 2, 875, "MAGNIFICATION 400x", { scale: 0.92, angle: -0.02, color: "#3C1642", size: 22 });
  }

  // --- SHOT 7C: SCIENTIFIC SYMPTOM MISMATCH COMPARISON (3.95 – 6.30s) ---
  else if (localT < 6.30) {
    const dt = localT - 3.95;
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#1A222E"); bg.addColorStop(1, "#0E131A");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    drawParchmentCard(ctx, 50, 185, W - 100, 675, { bg: "#F7ECD4", bg2: "#E4CFA9", border: "#241710", accent: "#B82222", radius: 22 });
    rrPath(ctx, 88, 216, W - 176, 54, 10); ctx.fillStyle = "#1E140E"; ctx.fill();
    drawText(ctx, "ERGOT VS. 1518 SYMPTOMS", W / 2, 243, { size: 22, weight: 900, color: "#FFD166" });

    // Side-by-side comparison cards
    rrPath(ctx, 84, 305, 260, 290, 16); ctx.fillStyle = "#2E1638"; ctx.fill();
    drawText(ctx, "ERGOT POISON", 214, 345, { size: 20, weight: 900, color: "#E9D5FF" });
    drawText(ctx, "• SPASMS", 214, 415, { size: 19, weight: 800, color: "#FFF8EA" });
    drawText(ctx, "• GANGRENE", 214, 465, { size: 19, weight: 800, color: "#FFF8EA" });
    drawText(ctx, "• DELIRIUM", 214, 515, { size: 19, weight: 800, color: "#FFF8EA" });

    rrPath(ctx, 376, 305, 260, 290, 16); ctx.fillStyle = "#1B3A4B"; ctx.fill();
    drawText(ctx, "1518 RECORDS", 506, 345, { size: 20, weight: 900, color: "#FFD166" });
    drawText(ctx, "• DAYS OF", 506, 415, { size: 19, weight: 800, color: "#FFF8EA" });
    drawText(ctx, "  COORDINATED", 506, 455, { size: 19, weight: 800, color: "#FFF8EA" });
    drawText(ctx, "  DANCING", 506, 495, { size: 19, weight: 800, color: "#FFF8EA" });

    const p = easeOutBack(invLerp(0.45, 0.95, dt), 1.45);
    if (p > 0.01) {
      drawStamp(ctx, W / 2, 725, "DOESN'T NEATLY FIT!", { color: "#B82222", angle: -0.04, scale: p * 0.95, size: 30 });
    }
  }

  // --- SHOT 7D: SIMILAR OUTBREAKS CHECKLIST ("NOT PROVEN!") (6.30 – 8.50s) ---
  else if (localT < 8.50) {
    const dt = localT - 6.30;
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#1A222E"); bg.addColorStop(1, "#0E131A");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    drawParchmentCard(ctx, 56, 200, W - 112, 645, { bg: "#F7ECD4", bg2: "#E4CFA9", border: "#241710", accent: "#B82222", radius: 22 });
    drawText(ctx, "OTHER EUROPEAN DANCING MANIAS?", W / 2, 260, { size: 24, weight: 900, color: "#1E140E" });
    for (const [y, city] of [[355, "1374 • AACHEN — NO CLEAR ERGOT LINK"], [465, "1418 • ZURICH — UNEXPLAINED BY RYE"], [575, "1518 • STRASBOURG — MAJOR GAPS"]]) {
      rrPath(ctx, 96, y - 34, W - 192, 68, 12); ctx.fillStyle = "#FFF8EA"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = "#C9A56B"; ctx.stroke();
      drawText(ctx, `✕  ${city}`, W / 2, y, { size: 19, weight: 900, color: "#B82222" });
    }
    const sp = easeOutBack(invLerp(0.45, 0.95, dt), 1.5);
    if (sp > 0.01) {
      drawStamp(ctx, W / 2, 735, "NOT PROVEN!", { scale: sp * 1.18, angle: -0.06, color: "#B82222", size: 36 });
    }
  }

  // --- SHOT 7E: GIANT GLOWING MYSTERY QUESTION MARK VAULT (8.50 – 11.85s) ---
  else {
    const dt = localT - 8.50;
    const bg = ctx.createRadialGradient(W / 2, 500, 40, W / 2, 500, 680);
    bg.addColorStop(0, "#381D52"); bg.addColorStop(1, "#0A0712");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    // Swirling mystery rings behind the giant ?
    ctx.save(); ctx.translate(W / 2, 470); ctx.rotate(t * 0.6);
    ctx.strokeStyle = "rgba(255, 209, 102, 0.25)"; ctx.lineWidth = 5; ctx.setLineDash([28, 22]);
    ctx.beginPath(); ctx.arc(0, 0, 220, 0, Math.PI * 2); ctx.stroke();
    ctx.rotate(-t * 1.1);
    ctx.beginPath(); ctx.arc(0, 0, 275, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();

    const pulse = 1 + Math.sin(t * 6) * 0.06;
    const enter = easeOutBack(invLerp(0.0, 0.45, dt), 1.5);
    ctx.save(); ctx.translate(W / 2, 475); ctx.scale(enter * pulse, enter * pulse);
    drawText(ctx, "?", 0, 0, { size: 380, weight: 900, color: "#FFD166", stroke: "#180B24", strokeW: 16, shadow: "rgba(255, 200, 60, 0.60)" });
    ctx.restore();

    drawParchmentCard(ctx, 64, 745, W - 128, 138, { bg: "#1B1226", bg2: "#100A18", border: "#FFD166", radius: 20, bw: 4.5 });
    drawText(ctx, "THE MADDENING PART:", W / 2, 790, { size: 22, weight: 900, color: "#E8D4F5" });
    drawText(ctx, "NO ONE CAN PROVE THE CAUSE!", W / 2, 840, { size: 30, weight: 900, color: "#FFD166" });
  }

  for (const cut of [1.95, 3.95, 6.30, 8.50]) drawShotFlash(ctx, localT - cut);
  drawCinemaVignette(ctx, 0.44);
}

// =========================================================================
// CHAPTER 8 (71.47s – 77.59s): 3 SERENE CINEMATIC SHOTS — SHRINE & CALM!
//   8A (0.00–2.15s): September Procession Leaving Strasbourg Stone City Gate
//   8B (2.15–4.15s): Hilltop Shrine of Saint Vitus With Ringing Chapel Bell
//   8C (4.15–6.12s): Wide Peaceful Street Pullback as Dancing Fades Away!
// =========================================================================
export function renderScene8(ctx, t, localT) {
  const sky = ctx.createLinearGradient(0, 0, 0, 820);
  sky.addColorStop(0, "#2B598A"); sky.addColorStop(0.6, "#8BB8D6"); sky.addColorStop(1, "#F7E2B8");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  drawLightRay(ctx, W * 0.5, 40, 0, 920, 380, "255, 240, 195", 0.24);

  // --- SHOT 8A: SEPTEMBER ESCORT LEAVING CITY GATE (0.00 – 2.15s) ---
  if (localT < 2.15) {
    // Distant Vosges green hills + Strasbourg medieval stone arch gate!
    ctx.fillStyle = "#3E6B48"; ctx.beginPath(); ctx.ellipse(W * 0.7, 890, 520, 320, 0, 0, Math.PI * 2); ctx.fill();
    drawCobblestones(ctx, 790, localT * 75, "#72675B");

    // Medieval stone city archway on left
    ctx.fillStyle = "#8C8278"; ctx.strokeStyle = "#2E2620"; ctx.lineWidth = 5;
    ctx.fillRect(0, 340, 210, 460); ctx.strokeRect(0, 340, 210, 460);
    ctx.fillStyle = "#1E1815"; ctx.beginPath(); ctx.arc(95, 620, 72, Math.PI, 0); ctx.lineTo(167, 800); ctx.lineTo(23, 800); ctx.closePath(); ctx.fill();

    // Escorted villagers walking calmly eastward out of the city!
    const walkX = lerp(220, 490, smooth(invLerp(0, 2.1, localT)));
    drawMedievalDancer(ctx, walkX - 95, 765, { scale: 1.05, t, danceSpeed: 0, tunicColor: "#7D1E28", expr: "calm" });
    drawMedievalDancer(ctx, walkX + 20, 775, { scale: 1.12, t, danceSpeed: 0, tunicColor: "#2F5D50", expr: "calm" });
    drawMedievalDancer(ctx, walkX + 125, 765, { scale: 1.05, t, danceSpeed: 0, tunicColor: "#9E3B2B", skirt: true, expr: "calm" });

    drawParchmentCard(ctx, 88, 152, W - 176, 108, { bg: "#FFF8EA", bg2: "#E8D4B0", border: "#2E1C11", accent: "#2A7B50", radius: 18 });
    drawText(ctx, "BY SEPTEMBER 1518", W / 2, 186, { size: 19, weight: 900, color: "#2A7B50" });
    drawText(ctx, "ESCORTED OUT OF STRASBOURG", W / 2, 224, { size: 25, weight: 900, color: "#1E130B" });
  }

  // --- SHOT 8B: HILLTOP SHRINE OF SAINT VITUS + RINGING BELL! (2.15 – 4.15s) ---
  else if (localT < 4.15) {
    const dt = localT - 2.15;
    ctx.fillStyle = "#3E6B48"; ctx.beginPath(); ctx.ellipse(W * 0.5, 920, 560, 370, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2E5238"; ctx.beginPath(); ctx.ellipse(W * 0.2, 1020, 440, 260, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#D6C5A3"; ctx.lineWidth = 44; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(140, 1080); ctx.bezierCurveTo(220, 860, 480, 760, 360, 580); ctx.stroke();

    // Stone Hilltop Chapel + Golden Sound Waves Ringing From Bell Tower!
    ctx.save(); ctx.translate(W / 2, 485);
    for (let r = 0; r < 3; r++) {
      const rp = (t * 0.9 + r * 0.33) % 1;
      ctx.strokeStyle = `rgba(255, 225, 130, ${(0.55 * (1 - rp)).toFixed(3)})`; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(0, -135, 30 + rp * 115, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = "#EFE4CC"; ctx.strokeStyle = "#3A2C22"; ctx.lineWidth = 4;
    ctx.fillRect(-98, -20, 196, 122); ctx.strokeRect(-98, -20, 196, 122);
    ctx.fillStyle = "#8C3B2B"; ctx.beginPath(); ctx.moveTo(-116, -16); ctx.lineTo(0, -110); ctx.lineTo(116, -16); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#EFE4CC"; ctx.fillRect(-28, -155, 56, 64); ctx.strokeRect(-28, -155, 56, 64);
    // Swinging Golden Chapel Bell!
    ctx.fillStyle = "#FFD166"; ctx.beginPath(); ctx.arc(Math.sin(t * 7) * 6, -124, 13, Math.PI, 0); ctx.lineTo(13, -112); ctx.lineTo(-13, -112); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#8C3B2B"; ctx.beginPath(); ctx.moveTo(-36, -152); ctx.lineTo(0, -218); ctx.lineTo(36, -152); ctx.closePath(); ctx.fill(); ctx.stroke();
    rrPath(ctx, -24, 34, 48, 68, 22); ctx.fillStyle = "#5C351A"; ctx.fill(); ctx.stroke();
    ctx.restore();

    for (let i = 0; i < 4; i++) {
      const p = clamp(dt * 0.25 + i * 0.16);
      drawMedievalDancer(ctx, lerp(195, 355, p) + (i % 2 ? 18 : -18), lerp(935, 650, p), { scale: lerp(0.82, 0.48, p), t, danceSpeed: 0, tunicColor: i % 2 ? "#2B4C7E" : "#5C4033", expr: "calm" });
    }
    drawParchmentCard(ctx, 88, 152, W - 176, 108, { bg: "#FFF8EA", bg2: "#E8D4B0", border: "#2E1C11", accent: "#2A7B50", radius: 18 });
    drawText(ctx, "SHRINE OF SAINT VITUS", W / 2, 206, { size: 28, weight: 900, color: "#1E130B" });
  }

  // --- SHOT 8C: WIDE CALM PULLBACK + AUTUMN LEAVES AS OUTBREAK FADES (4.15 – 6.12s) ---
  else {
    const dt = localT - 4.15;
    const fadeOut = 1 - smooth(invLerp(0.1, 1.5, dt));
    const pull = smooth(invLerp(0.0, 1.9, dt));

    drawStrasbourgStreet(ctx, 80, 795, 0, lerp(1.06, 0.86, pull), { t, banners: false, lanterns: true, birds: true });
    drawCobblestones(ctx, 795, 80, "#6E6358");

    if (fadeOut > 0.01) {
      ctx.save(); ctx.globalAlpha = fadeOut;
      drawMedievalDancer(ctx, 185, 775, { scale: 1.0, t, danceSpeed: 5 * fadeOut, tunicColor: "#9E3B2B", skirt: true, expr: "calm" });
      drawMedievalDancer(ctx, 360, 785, { scale: 1.05, t, phase: 1.2, danceSpeed: 5 * fadeOut, tunicColor: "#2F5D50", expr: "calm" });
      drawMedievalDancer(ctx, 535, 775, { scale: 1.0, t, phase: 2.4, danceSpeed: 5 * fadeOut, tunicColor: "#2B4C7E", expr: "calm" });
      ctx.restore();
    }

    // Peaceful drifting golden September autumn leaves!
    for (let l = 0; l < 12; l++) {
      const lx = ((l * 95 + t * 48) % (W + 60)) - 30;
      const ly = ((l * 130 + t * 55) % H);
      ctx.save(); ctx.translate(lx, ly); ctx.rotate(t * 2 + l);
      ctx.fillStyle = l % 2 ? "#E07A2F" : "#FFD166";
      ctx.beginPath(); ctx.ellipse(0, 0, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    drawParchmentCard(ctx, 96, 175, W - 192, 114, { bg: "#FFF8EA", bg2: "#E8D4B0", border: "#2E1C11", accent: "#2A7B50", radius: 18 });
    drawText(ctx, "AT LAST: CALM RETURNS", W / 2, 212, { size: 22, weight: 900, color: "#2A7B50" });
    drawText(ctx, "THE OUTBREAK FADED AWAY.", W / 2, 252, { size: 27, weight: 900, color: "#1E130B" });
  }

  drawShotFlash(ctx, localT - 2.15);
  drawShotFlash(ctx, localT - 4.15);
  drawDustMotes(ctx, t, 22, "255, 245, 200", 0.36);
  drawCinemaVignette(ctx, 0.32);
}

// =========================================================================
// CHAPTER 9 (77.83s – 94.22s): 5 PUNCHY FINALE SHOTS — EXACT AUDIO SYNC!
//   9A (0.00–4.62s): Rapid-Fire 4-Suspect Slam Board (STRESS/BELIEF/ILLNESS/?)
//   9B (4.62–6.10s): Giant Stamp Slam ("WE STILL DON'T KNOW!") + Flying Scrolls!
//   9C (6.10–8.85s): Modern Viral Social-Media Trending Rocket Explosion!
//   9D (8.85–11.95s): GAG #6 — Hans Tired Thumbs-Up + Tapping Foot + Final Text!
//   9E (11.95–16.39s): Radiant Circular AnimationJsx Outro!
// =========================================================================
export function renderScene9(ctx, t, localT, logoImg) {
  // --- SHOT 9A: RAPID-FIRE 4-SUSPECT MYSTERY BOARD (0.00 – 4.62s) ---
  if (localT < 4.62) {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#14182B"); bg.addColorStop(1, "#0B0D18");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    drawText(ctx, "SO WHAT CAUSED 1518?", W / 2, 165, { size: 32, weight: 900, color: "#FFD166" });

    const boxes = [
      { x: 195, y: 380, lbl: "STRESS?",        t0: 0.45, col: "#E63946" },
      { x: 525, y: 380, lbl: "BELIEF?",        t0: 1.40, col: "#7209B7" },
      { x: 195, y: 610, lbl: "ILLNESS?",       t0: 2.25, col: "#2A9D8F" },
      { x: 525, y: 610, lbl: "SOMETHING ELSE?",t0: 3.05, col: "#D97706" },
    ];
    for (const b of boxes) {
      const p = easeOutBack(invLerp(b.t0, b.t0 + 0.35, localT), 1.5);
      if (p <= 0.01) continue;
      ctx.save(); ctx.translate(b.x, b.y); ctx.scale(p, p);
      drawParchmentCard(ctx, -146, -86, 292, 172, { bg: "#1E243B", bg2: "#131729", border: b.col, accent: "#FFD166", radius: 18, bw: 4.5 });
      drawText(ctx, "?", 0, -28, { size: 52, weight: 900, color: b.col });
      drawText(ctx, b.lbl, 0, 38, { size: 22, weight: 900, color: "#FFF8EA" });
      ctx.restore();
    }
  }

  // --- SHOT 9B: GIANT STAMP SLAM — "WE STILL DON'T KNOW!" (4.62 – 6.10s) ---
  else if (localT < 6.10) {
    const dt = localT - 4.62;
    const shake = dt < 0.35 ? Math.sin(dt * 70) * (1 - dt / 0.35) * 14 : 0;
    ctx.save(); ctx.translate(shake, shake * 0.6);
    const bg = ctx.createRadialGradient(W / 2, 540, 40, W / 2, 540, 720);
    bg.addColorStop(0, "#3A1822"); bg.addColorStop(1, "#0B0D18");
    ctx.fillStyle = bg; ctx.fillRect(-30, -30, W + 60, H + 60);
    drawSpeedLines(ctx, W / 2, 540, t, { color: "255, 110, 90", alpha: 0.25, innerR: 150 });
    drawFlyingPapers(ctx, t, 14);

    const p = easeOutBack(invLerp(0.0, 0.35, dt), 1.55);
    drawStamp(ctx, W / 2, 535, "WE STILL DON'T KNOW!", { color: "#B82222", angle: -0.05, scale: p * 1.15, size: 36 });
    rrPath(ctx, 130, 650, W - 260, 56, 28); ctx.fillStyle = "rgba(14, 10, 20, 0.92)"; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = "#FFD166"; ctx.stroke();
    drawText(ctx, "500+ YEARS LATER • STILL UNSOLVED", W / 2, 678, { size: 20, weight: 900, color: "#FFD166" });
    ctx.restore();
  }

  // --- SHOT 9C: MODERN VIRAL SOCIAL-MEDIA TRENDING ROCKET EXPLOSION! (6.10 – 8.85s) ---
  else if (localT < 8.85) {
    const dt = localT - 6.10;
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#0D1528"); bg.addColorStop(1, "#070A14");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    drawParchmentCard(ctx, 48, 165, W - 96, 685, { bg: "#131C33", bg2: "#0B1020", border: "#06D6A0", accent: "#FFD166", radius: 26, bw: 4.5 });
    rrPath(ctx, 84, 200, 310, 44, 12); ctx.fillStyle = "#E63946"; ctx.fill();
    drawText(ctx, "TRENDING #1 • STRASBOURG", 239, 222, { size: 16.5, weight: 900, color: "#FFF8EA" });
    drawText(ctx, "#DANCINGPLAGUE", 522, 222, { size: 19, weight: 900, color: "#06D6A0" });

    ctx.strokeStyle = "rgba(255, 255, 255, 0.08)"; ctx.lineWidth = 2;
    for (let gy = 300; gy <= 610; gy += 75) { ctx.beginPath(); ctx.moveTo(86, gy); ctx.lineTo(W - 86, gy); ctx.stroke(); }

    const cp = smooth(invLerp(0.1, 1.9, dt));
    ctx.strokeStyle = "#06D6A0"; ctx.lineWidth = 11; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(96, 600);
    ctx.lineTo(lerp(96, 255, clamp(cp * 3)), lerp(600, 560, clamp(cp * 3)));
    ctx.lineTo(lerp(255, 415, clamp(cp * 3 - 0.7)), lerp(560, 465, clamp(cp * 3 - 0.7)));
    ctx.lineTo(lerp(415, 610, clamp(cp * 3 - 1.3)), lerp(465, 295, clamp(cp * 3 - 1.3)));
    ctx.stroke();

    const views = Math.round(lerp(1, 1518, cp));
    drawText(ctx, `${views}K VIEWS • GOING VIRAL!`, W / 2, 680, { size: 28, weight: 900, color: "#06D6A0" });
    drawText(ctx, "THE DANCE TREND NOBODY WANTED!", W / 2, 755, { size: 27, weight: 900, color: "#FFD166" });
  }

  // --- SHOT 9D (GAG #6): EXHAUSTED THUMBS-UP + ONE TAPPING FOOT + FINAL PUNCHLINE TEXT! (8.85 – 11.95s) ---
  else if (localT < 11.95) {
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#12182B"); bg.addColorStop(0.6, "#1E223B"); bg.addColorStop(1, "#0E101B");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    drawStrasbourgStreet(ctx, 20, 815, 0.75, 1.0, { t, banners: true, lanterns: true });
    drawCobblestones(ctx, 815, 20, "#38343E");
    drawLightRay(ctx, W / 2, 0, 0, 960, 320, "255, 215, 120", 0.18);

    drawParchmentCard(ctx, 48, 150, W - 96, 156, { bg: "#141A2E", bg2: "#0B0F1C", border: "#FFD166", accent: "#E63946", radius: 22, bw: 5 });
    drawText(ctx, "THE WORST VIRAL DANCE", W / 2, 204, { size: 34, weight: 900, color: "#FFF8EA" });
    drawText(ctx, "CHALLENGE IN HISTORY?", W / 2, 254, { size: 36, weight: 900, color: "#FFD166" });

    drawMedievalDancer(ctx, W / 2, 715, {
      scale: 1.72, t, danceSpeed: 0, tunicColor: "#2F5D50", hatColor: "#B83B2A",
      expr: "deadpan", exhausted: 0.98, thumbsUp: true, oneFootTap: true,
    });
    drawText(ctx, "TAP!  TAP!", 512, 955, { size: 28, weight: 900, color: "#FFD166", stroke: "#14100C", strokeW: 5 });
  }

  // --- SHOT 9E: RADIANT CIRCULAR ANIMATIONJSX OUTRO! (11.95 – 16.39s) ---
  else {
    const dt = localT - 11.95;
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#12182B"); bg.addColorStop(0.55, "#24223B"); bg.addColorStop(1, "#0E0D18");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    ctx.save(); ctx.translate(W / 2, 535); ctx.rotate(t * 0.16);
    for (let i = 0; i < 16; i++) {
      ctx.rotate((Math.PI * 2) / 16);
      const rg = ctx.createLinearGradient(0, 0, 0, 620);
      rg.addColorStop(0, "rgba(255, 210, 105, 0.18)");
      rg.addColorStop(1, "rgba(255, 210, 105, 0)");
      ctx.fillStyle = rg;
      ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-52, 620); ctx.lineTo(52, 620); ctx.lineTo(14, 0); ctx.closePath(); ctx.fill();
    }
    ctx.restore();

    drawText(ctx, "THE WORST VIRAL DANCE", W / 2, 224, { size: 36, weight: 900, color: "#FFF8EA" });
    drawText(ctx, "CHALLENGE IN HISTORY?", W / 2, 274, { size: 38, weight: 900, color: "#FFD166", shadow: "rgba(255,190,45,0.5)" });

    const badgeP = easeOutBack(invLerp(0.0, 0.65, dt), 1.45);
    const R = 132;
    ctx.save(); ctx.translate(W / 2, 535); ctx.scale(badgeP, badgeP);
    const halo = ctx.createRadialGradient(0, 0, R * 0.72, 0, 0, R * 1.68);
    halo.addColorStop(0, "rgba(255, 200, 65, 0.58)");
    halo.addColorStop(1, "rgba(255, 200, 65, 0)");
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, R * 1.68, 0, Math.PI * 2); ctx.fill();

    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.closePath(); ctx.clip();
    if (logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
      ctx.drawImage(logoImg, -R, -R, R * 2, R * 2);
    } else {
      ctx.fillStyle = "#161B2E"; ctx.fillRect(-R, -R, R * 2, R * 2);
    }
    ctx.restore();
    ctx.strokeStyle = "#FFD166"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, 0, R + 3, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    drawText(ctx, "AnimationJsx", W / 2, 730, { size: 46, weight: 900, color: "#FFF8EA", shadow: "rgba(0,0,0,0.65)" });
    drawText(ctx, "STRASBOURG • JULY 1518 • THE DANCING PLAGUE", W / 2, 780, { size: 17, weight: 800, color: "#FFD166" });
  }

  for (const cut of [4.62, 6.10, 8.85, 11.95]) drawShotFlash(ctx, localT - cut);
  drawDustMotes(ctx, t, 28, "255, 220, 140", 0.42);
  drawCinemaVignette(ctx, 0.38);
}
