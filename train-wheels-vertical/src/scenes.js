// 6-Scene Precision Railway Engineering & Comedy Short for AnimationJsx (1080x1920, 30 fps)
// Zero top-left text pill, zero opening title popup, zero emoji tofu boxes!
import {
  W, H, clamp, lerp, invLerp, easeOut, easeInOut, easeOutBack, easeElastic,
  roundRect, drawOutlinedText, drawStamp, drawSparkle, drawCheckBadge, drawArrow,
  drawGear, drawBlueprintBG, drawScenicSkyBG, drawChannelHUD, drawCaptions,
} from "./helpers.js";
import {
  drawRailProfile, drawConicalWheelset, drawApproachingTrain,
  drawSuperglueProp, drawMagnetProp, drawYogaWheel, drawTableBumpGag, drawDrivingLicenceCard,
} from "./railway.js";
import { draw3DStraightSelfCentering, draw3DCurveViaduct } from "./railway3d.js";

// =========================================================================
// SCENE 1: THE IMPOSSIBLE BALANCING ACT
// =========================================================================
function renderScene1(ctx, t, B, logoImg) {
  // Phase 1A: Giant Express Train approaching -> Camera dives down to tiny rails + funny wobble
  if (t < B.welcome_jsx.t0 - 0.15) {
    const diveU = easeInOut(invLerp(B.skinny_tracks.t0 - 0.25, B.skinny_tracks.t0 + 0.75, t));

    if (diveU < 0.98) {
      drawScenicSkyBG(ctx, t, { golden: false });
      const approach = easeOut(invLerp(0, B.skinny_tracks.t0, t));
      const wobble = t >= B.skinny_tracks.t0 - 0.2 ? Math.sin(t * 14) * 0.065 : Math.sin(t * 6) * 0.008;
      ctx.save();
      ctx.globalAlpha = 1 - diveU;
      drawApproachingTrain(ctx, t, { zoom: lerp(0.58, 1.38, approach), wobble, speed: 1.25 });
      if (t >= B.giant_train.t0 + 0.5 && t < B.skinny_tracks.t0) {
        const p = easeOutBack(invLerp(B.giant_train.t0 + 0.5, B.giant_train.t0 + 0.9, t));
        ctx.save();
        ctx.translate(W / 2, 360);
        ctx.scale(p, p);
        // Sleek dark-glass live train telemetry card (420 TONNES | 180 KM/H)
        ctx.fillStyle = "rgba(6, 16, 36, 0.88)";
        ctx.strokeStyle = "#ffbe3b";
        ctx.lineWidth = 6;
        roundRect(ctx, -370, -70, 740, 140, 26);
        ctx.fill();
        ctx.stroke();
        drawOutlinedText(ctx, "420 TONNES  •  180 KM/H", 0, -18, {
          font: '900 44px "Inter", sans-serif', fill: "#ffbe3b", stroke: "#040a18", strokeWidth: 9,
        });
        ctx.fillStyle = "#9fe8ff";
        ctx.font = '800 26px "Courier New", monospace';
        ctx.textAlign = "center";
        ctx.fillText("STEEL ON STEEL • BALANCING AT HIGH SPEED", 0, 36);
        ctx.restore();
      }
      ctx.restore();
    }

    if (diveU > 0.02) {
      ctx.save();
      ctx.globalAlpha = diveU;
      drawBlueprintBG(ctx, t, { shiftX: t * 28, accent: "gold" });

      // Funny wobbling train bogie balancing on just two skinny metal tracks!
      const inGags = t >= B.superglue.t0 - 0.1;
      const wobbleShift = inGags ? 0 : Math.sin(t * 9.5) * 28 * clamp(1 - invLerp(B.no_training.t1, B.superglue.t0, t), 0.25, 1);

      drawConicalWheelset(ctx, t, {
        cx: 540,
        railTopY: inGags ? 1230 : 1080,
        gauge: 450,
        shiftPx: wobbleShift,
        scale: inGags ? 0.92 : 1.02,
        spinSpeed: 5.5,
        showContactGlow: true,
      });

      if (t < B.no_steering.t0) {
        drawOutlinedText(ctx, "JUST TWO SKINNY RAILS!", W / 2, 440, {
          font: '900 54px "Inter", sans-serif', fill: "#ffbe3b", stroke: "#040a18", strokeWidth: 12,
        });
        // Live Wobble Balance Gauge arc swaying with the bogie!
        ctx.save();
        ctx.translate(W / 2, 665);
        ctx.strokeStyle = "rgba(77, 232, 255, 0.35)";
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(0, 0, 125, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
        ctx.rotate((wobbleShift / 32) * 0.72);
        ctx.strokeStyle = "#ffbe3b";
        ctx.lineWidth = 8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -112);
        ctx.stroke();
        ctx.fillStyle = "#ffbe3b";
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3 Reject Badges: No steering wheel / No driver turning / No training wheels!
      if (t >= B.no_steering.t0 && t < B.superglue.t0) {
        const items = [
          { t0: B.no_steering.t0, y: 340, label: "STEERING WHEEL" },
          { t0: B.no_driver.t0, y: 495, label: "DRIVER TURNING" },
          { t0: B.no_training.t0, y: 650, label: "TRAINING WHEELS" },
        ];
        items.forEach((it) => {
          if (t < it.t0) return;
          const p = easeOutBack(invLerp(it.t0, it.t0 + 0.28, t));
          ctx.save();
          ctx.translate(W / 2, it.y);
          ctx.scale(p, p);
          ctx.fillStyle = "rgba(8, 20, 44, 0.92)";
          ctx.strokeStyle = "#ff3b5c";
          ctx.lineWidth = 7;
          roundRect(ctx, -370, -58, 740, 116, 26);
          ctx.fill();
          ctx.stroke();
          drawCheckBadge(ctx, -305, 0, false, 32);
          ctx.fillStyle = "#ffffff";
          ctx.font = '900 44px "Inter", sans-serif';
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          ctx.fillText(it.label, -248, 3);
          ctx.restore();
        });
      }

      // Funny 3-Gag Comedy Trio: Superglue -> Magnets -> Zen Yoga Wheel!
      if (t >= B.superglue.t0 - 0.05 && t < B.magnets.t0) {
        const p = easeOutBack(invLerp(B.superglue.t0, B.superglue.t0 + 0.3, t));
        drawSuperglueProp(ctx, t, 540, 560, p * 1.35);
        if (t > B.superglue.t0 + 0.45) {
          drawStamp(ctx, "NOPE!", 540, 815, -0.14, "#ff3b5c", easeOutBack(invLerp(B.superglue.t0 + 0.45, B.superglue.t0 + 0.7, t)));
        }
      } else if (t >= B.magnets.t0 && t < B.yoga.t0) {
        const p = easeOutBack(invLerp(B.magnets.t0, B.magnets.t0 + 0.28, t));
        drawMagnetProp(ctx, t, 540, 585, p * 1.35);
        if (t > B.magnets.t0 + 0.45) {
          drawStamp(ctx, "NOT MAGNETS!", 540, 835, 0.1, "#ff3b5c", easeOutBack(invLerp(B.magnets.t0 + 0.45, B.magnets.t0 + 0.7, t)) * 0.9);
        }
      } else if (t >= B.yoga.t0) {
        const p = easeOutBack(invLerp(B.yoga.t0, B.yoga.t0 + 0.35, t));
        drawYogaWheel(ctx, t, 540, 610, p * 1.35);
      }

      ctx.restore();
    }
  }
  // Phase 1B: Welcome Back to AnimationJsx Hero Badge Reveal!
  else {
    drawBlueprintBG(ctx, t, { shiftX: t * 40, accent: "gold" });
    const pop = easeElastic(invLerp(B.welcome_jsx.t0 - 0.1, B.welcome_jsx.t0 + 0.65, t));
    // Sweeping gold sunbeam burst behind badge
    ctx.save();
    ctx.translate(W / 2, 760);
    ctx.rotate(t * 0.35);
    for (let i = 0; i < 14; i++) {
      ctx.rotate(Math.PI / 7);
      ctx.fillStyle = i % 2 === 0 ? "rgba(255, 190, 59, 0.11)" : "rgba(77, 232, 255, 0.06)";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-36, -860);
      ctx.lineTo(36, -860);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    drawGear(ctx, W / 2 - 260, 760, 120, 10, t * 1.1, "rgba(255,190,59,0.12)", "rgba(255,190,59,0.45)");
    drawGear(ctx, W / 2 + 260, 760, 120, 10, -t * 1.1, "rgba(255,190,59,0.12)", "rgba(255,190,59,0.45)");

    if (logoImg && logoImg.complete) {
      ctx.save();
      ctx.translate(W / 2, 760);
      ctx.scale(pop, pop);
      ctx.shadowColor = "#ffbe3b";
      ctx.shadowBlur = 46;
      ctx.beginPath();
      ctx.arc(0, 0, 236, 0, Math.PI * 2);
      ctx.fillStyle = "#ffbe3b";
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.drawImage(logoImg, -230, -230, 460, 460);
      ctx.restore();
    }
    drawOutlinedText(ctx, "WELCOME BACK TO", W / 2, 395, {
      font: '900 50px "Inter", sans-serif', fill: "#ffffff", stroke: "#040a18", strokeWidth: 11,
    });
    drawOutlinedText(ctx, "ANIMATIONJSX!", W / 2, 468, {
      font: '900 76px "Inter", sans-serif', fill: "#ffbe3b", stroke: "#040a18", strokeWidth: 13,
    });
    if (t >= B.smarter_look.t0) {
      const sp = easeOutBack(invLerp(B.smarter_look.t0, B.smarter_look.t0 + 0.35, t));
      ctx.save();
      ctx.translate(W / 2, 1140);
      ctx.scale(sp, sp);
      drawOutlinedText(ctx, "SMARTER THAN THEY LOOK!", 0, 0, {
        font: '900 46px "Inter", sans-serif', fill: "#4de8ff", stroke: "#040a18", strokeWidth: 10,
      });
      ctx.restore();
    }
  }
}

// =========================================================================
// SCENE 2: WHEEL ANATOMY (Rotating Wheel -> Split-Screen Cylinder vs Cone)
// =========================================================================
function renderScene2(ctx, t, B) {
  drawBlueprintBG(ctx, t, { shiftX: t * 22, accent: "cyan" });

  // Phase 2A: Precision 3D-feel railway wheel rotating in midair
  if (t < B.not_flat.t0 - 0.1) {
    const cx = W / 2, cy = 830;
    const rot = t * 2.2;

    // Outer technical calibration ring
    ctx.save();
    ctx.strokeStyle = "rgba(255, 190, 59, 0.35)";
    ctx.lineWidth = 4;
    ctx.setLineDash([16, 12]);
    ctx.beginPath();
    ctx.arc(cx, cy, 355, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Rotating 3D-shaded forged steel railway wheel
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    // Flange outer rim
    const fg = ctx.createRadialGradient(-60, -60, 40, 0, 0, 305);
    fg.addColorStop(0, "#eef6ff");
    fg.addColorStop(0.6, "#8fa8c7");
    fg.addColorStop(1, "#3b4e68");
    ctx.fillStyle = fg;
    ctx.strokeStyle = "#040a18";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, 295, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Main tread disk
    ctx.fillStyle = "#5f7896";
    ctx.beginPath();
    ctx.arc(0, 0, 248, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Recessed web + cooling holes
    ctx.fillStyle = "#223654";
    ctx.beginPath();
    ctx.arc(0, 0, 190, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (let h = 0; h < 6; h++) {
      const a = (h * Math.PI) / 3;
      ctx.fillStyle = "#09152b";
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 124, Math.sin(a) * 124, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Solid center axle hub
    ctx.fillStyle = "#ffbe3b";
    ctx.beginPath();
    ctx.arc(0, 0, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#0d2042";
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Sweeping Cyan CAD Laser Profile Scanner passing across the rotating steel wheel!
    const scanY = cy - 290 + ((t * 280) % 580);
    ctx.save();
    ctx.strokeStyle = "rgba(77, 232, 255, 0.85)";
    ctx.shadowColor = "#4de8ff";
    ctx.shadowBlur = 18;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 340, scanY);
    ctx.lineTo(cx + 340, scanY);
    ctx.stroke();
    ctx.restore();

    // Technical CAD callout tags flanking the rotating wheel!
    [
      { x: 165, y: 550, tx: 315, ty: 645, lbl: "FORGED STEEL" },
      { x: 910, y: 1120, tx: 750, ty: 1015, lbl: "Ø 920 MM" },
    ].forEach((tag) => {
      ctx.save();
      ctx.strokeStyle = "#4de8ff";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(tag.x, tag.y + 22);
      ctx.lineTo(tag.tx, tag.ty);
      ctx.stroke();
      ctx.fillStyle = "rgba(6, 16, 36, 0.9)";
      roundRect(ctx, tag.x - 120, tag.y - 24, 240, 48, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#4de8ff";
      ctx.font = '800 24px "Courier New", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(tag.lbl, tag.x, tag.y);
      ctx.restore();
    });

    drawOutlinedText(ctx, "RAILWAY WHEEL ANATOMY", W / 2, 355, {
      font: '900 54px "Inter", sans-serif', fill: "#ffbe3b", stroke: "#040a18", strokeWidth: 12,
    });
    if (t >= B.surprise.t0 - 0.05) {
      const sp = easeOutBack(invLerp(B.surprise.t0 - 0.05, B.surprise.t0 + 0.25, t));
      drawStamp(ctx, "SURPRISE!", W / 2, 1275, -0.06, "#ffbe3b", sp * 1.1);
    }
  }
  // Phase 2B: Split-Screen — Flat Cylinder (X) vs Slightly Conical Wheel (CHECK + Flange!)
  else {
    const splitPop = easeOutBack(invLerp(B.not_flat.t0 - 0.05, B.not_flat.t0 + 0.45, t));
    const coneFocus = easeOut(invLerp(B.cone_shaped.t0 - 0.1, B.cone_shaped.t0 + 0.4, t));
    const widerFocus = t >= B.wider_narrower.t0;

    // TOP PANEL: FLAT CYLINDER (NOT THIS!)
    ctx.save();
    ctx.translate(W / 2, 485);
    ctx.scale(clamp(splitPop, 0, 1.05), clamp(splitPop, 0, 1.05));
    ctx.fillStyle = "rgba(8, 18, 40, 0.88)";
    ctx.strokeStyle = "#ff3b5c";
    ctx.lineWidth = 7;
    roundRect(ctx, -445, -210, 890, 420, 32);
    ctx.fill();
    ctx.stroke();

    drawCheckBadge(ctx, -370, -142, false, 30);
    ctx.fillStyle = "#ff7c94";
    ctx.font = '900 38px "Inter", sans-serif';
    ctx.textAlign = "left";
    ctx.fillText("FLAT CYLINDER", -320, -130);

    // Perfectly flat cylindrical wheel cross-section
    const cg = ctx.createLinearGradient(0, -100, 0, 120);
    cg.addColorStop(0, "#758ca8");
    cg.addColorStop(0.4, "#dce9f7");
    cg.addColorStop(1, "#445770");
    ctx.fillStyle = cg;
    ctx.strokeStyle = "#040a18";
    ctx.lineWidth = 7;
    roundRect(ctx, -180, -82, 360, 196, 12);
    ctx.fill();
    ctx.stroke();
    // Flat horizontal line callout
    ctx.strokeStyle = "#ff3b5c";
    ctx.lineWidth = 7;
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.moveTo(-210, 114);
    ctx.lineTo(210, 114);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#ffb8c6";
    ctx.font = '800 30px "Inter", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("SAME DIAMETER EVERYWHERE (NO SELF-STEERING)", 0, 165);
    ctx.restore();

    // BOTTOM PANEL: SLIGHTLY CONICAL RAILWAY WHEEL (THE SECRET!)
    ctx.save();
    ctx.translate(W / 2, 1085);
    const sc = lerp(0.92, 1.03, coneFocus);
    ctx.scale(sc, sc);
    ctx.fillStyle = "rgba(8, 22, 48, 0.94)";
    ctx.strokeStyle = "#ffbe3b";
    ctx.lineWidth = 8;
    roundRect(ctx, -445, -280, 890, 560, 32);
    ctx.fill();
    ctx.stroke();

    drawCheckBadge(ctx, -370, -210, true, 32);
    ctx.fillStyle = "#ffbe3b";
    ctx.font = '900 40px "Inter", sans-serif';
    ctx.textAlign = "left";
    ctx.fillText("CONICAL RAILWAY WHEEL", -318, -198);

    // Exaggerated conical wheel cross-section (LEFT = inner wider side + FLANGE, RIGHT = outer narrower side!)
    const wg = ctx.createLinearGradient(0, -140, 0, 140);
    wg.addColorStop(0, "#7c96b8");
    wg.addColorStop(0.35, "#f2f8ff");
    wg.addColorStop(0.75, "#8da6c7");
    wg.addColorStop(1, "#3f536e");

    // Inner FLANGE lip on left side
    ctx.fillStyle = "#ffbe3b";
    ctx.strokeStyle = "#040a18";
    ctx.lineWidth = 7;
    roundRect(ctx, -238, -162, 44, 338, 14);
    ctx.fill();
    ctx.stroke();

    // Conical wheel tread (wider on left R=128, narrower on right R=72!)
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.moveTo(-194, -124);
    ctx.lineTo(205, -68);
    ctx.lineTo(205, 86);
    ctx.lineTo(-194, 142);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing gold conical slope line + glowing 1:20 CONE ANGLE protractor arc!
    ctx.strokeStyle = "#ffbe3b";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-194, 142);
    ctx.lineTo(205, 86);
    ctx.stroke();
    // Reference horizontal dashed line showing the exact taper angle!
    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.moveTo(-194, 142);
    ctx.lineTo(215, 142);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = "#2ee59d";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-194, 142, 135, -0.14, 0);
    ctx.stroke();

    // Flange callout arrow
    ctx.fillStyle = "#ffbe3b";
    ctx.font = '900 28px "Inter", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("FLANGE", -325, -52);
    drawArrow(ctx, -295, -24, -242, 0, { color: "#ffbe3b", width: 6, head: 18 });

    // WIDER vs NARROWER caliper arrows!
    if (widerFocus) {
      drawArrow(ctx, -145, -135, -145, 140, { color: "#2ee59d", width: 6, head: 18 });
      drawArrow(ctx, -145, 140, -145, -135, { color: "#2ee59d", width: 6, head: 18 });
      ctx.fillStyle = "#2ee59d";
      ctx.font = '900 32px "Inter", sans-serif';
      ctx.fillText("WIDER", -145, 200);

      drawArrow(ctx, 165, -68, 165, 86, { color: "#4de8ff", width: 6, head: 18 });
      drawArrow(ctx, 165, 86, 165, -68, { color: "#4de8ff", width: 6, head: 18 });
      ctx.fillStyle = "#4de8ff";
      ctx.fillText("NARROWER", 165, 148);

      ctx.fillStyle = "#2ee59d";
      ctx.font = '900 24px "Courier New", monospace';
      ctx.fillText("1:20 TAPER ANGLE", 35, 224);
    } else {
      ctx.fillStyle = "#9fe8ff";
      ctx.font = '800 25px "Inter", sans-serif';
      ctx.fillText("SLIGHT CONE ANGLE (EXAGGERATED FOR CLARITY)", 0, 226);
    }
    ctx.restore();
  }
}

// =========================================================================
// SCENE 3: SELF-CENTERING MECHANISM (Straight Track + Table Bump Comedy!)
// =========================================================================
function renderScene3(ctx, t, B) {
  drawBlueprintBG(ctx, t, { shiftX: t * 25, accent: "gold" });

  // Comedy Gag Beat at end of Scene 3: Bumping into a coffee table!
  if (t >= B.bump_table.t0 - 0.1) {
    const u = invLerp(B.bump_table.t0 - 0.05, B.bump_table.t1 - 0.3, t);
    drawOutlinedText(ctx, "MEANWHILE, HUMANS:", W / 2, 415, {
      font: '900 54px "Inter", sans-serif', fill: "#4de8ff", stroke: "#040a18", strokeWidth: 12,
    });
    drawTableBumpGag(ctx, t, W / 2, 920, u);
    return;
  }

  // Compute realistic exaggerated sideways shift -> smooth self-centering back to 0!
  let shiftPx = 0;
  if (t < B.guide_centre.t0) {
    shiftPx = lerp(0, -34, easeInOut(invLerp(B.shift_side.t0 + 0.3, B.shift_side.t1, t)));
  } else {
    // Steers smoothly back to dead center!
    const retU = easeInOut(invLerp(B.guide_centre.t0 + 0.3, B.correct_self.t0 + 0.6, t));
    shiftPx = lerp(-34, 0, retU) + Math.sin(retU * Math.PI * 2) * 5 * (1 - retU);
  }

  const showDiam = t >= B.larger_diam.t0;
  const showAxle = t >= B.same_axle.t0 && t < B.greater_dist.t0 + 0.8;
  const showPath = t >= B.greater_dist.t0 - 0.1;

  const title =
    t >= B.correct_self.t0 ? "SELF-CENTERED AUTOMATICALLY! ✓" :
    t >= B.guide_centre.t0 ? "3D VIEW: STEERS BACK TO CENTER!" :
    t >= B.greater_dist.t0 ? "3D VIEW: LARGER D TRAVELS FARTHER" :
    t >= B.same_axle.t0 ? "ONE RIGID AXLE = SAME ROTATION" :
    "STRAIGHT TRACK SELF-CENTERING";

  // 3D / 2.5D ANIMATED SELF-CENTERING SHOWCASE (1:02 – 1:13: greater_dist -> guide_centre -> correct_self!)
  if (showPath) {
    const progress = clamp(invLerp(B.greater_dist.t0, B.correct_self.t1 - 0.15, t), 0, 1);

    // Full-screen 3D Perspective Chase View showing the rigid 3D conical wheelset physically steering back to center!
    draw3DStraightSelfCentering(ctx, t, { progress, showLabels: true });

    // Header badge cleanly at top (generously clear of top-right AnimationJsx badge!)
    drawOutlinedText(ctx, title, W / 2, 182, {
      font: '900 40px "Inter", sans-serif',
      fill: t >= B.correct_self.t0 ? "#2ee59d" : "#ffbe3b",
      stroke: "#040a18", strokeWidth: 10,
    });

    // Synchronized Front Cross-Section Mini Cutaway right at top showing the exact conical diameter shift!
    ctx.save();
    ctx.fillStyle = "rgba(6, 16, 36, 0.92)";
    ctx.strokeStyle = "#4de8ff";
    ctx.lineWidth = 6;
    roundRect(ctx, 110, 220, 860, 275, 26);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    drawConicalWheelset(ctx, t, {
      cx: 540,
      railTopY: 422,
      gauge: 420,
      shiftPx: lerp(-34, 0, easeInOut(progress)),
      scale: 0.54,
      spinSpeed: 5.5,
      showContactGlow: true,
      showDiameterCallouts: true,
      leftLabel: progress < 0.85 ? { text: "LARGER D", color: "#ffbe3b" } : null,
      rightLabel: progress < 0.85 ? { text: "SMALLER D", color: "#4de8ff" } : null,
    });

    // Crisp bottom live status bar inside safe area above captions
    ctx.save();
    ctx.fillStyle = "rgba(6, 16, 36, 0.90)";
    ctx.strokeStyle = progress > 0.82 ? "#2ee59d" : "#ffbe3b";
    ctx.lineWidth = 6;
    roundRect(ctx, 115, 1385, 850, 108, 24);
    ctx.fill();
    ctx.stroke();
    drawOutlinedText(
      ctx,
      progress > 0.82 ? "SELF-CENTERED ON TRACK AUTOMATICALLY! ✓" : "SAME AXLE RPM  •  LARGER D STEERS BACK RIGHT",
      W / 2,
      1439,
      {
        font: '900 32px "Inter", sans-serif',
        fill: progress > 0.82 ? "#2ee59d" : "#ffbe3b",
        stroke: "#040a18", strokeWidth: 8,
      }
    );
    ctx.restore();
    return;
  }

  // Header status badge (for 2D shift setup prior to 1:02!)
  drawOutlinedText(ctx, title, W / 2, 275, {
    font: '900 44px "Inter", sans-serif',
    fill: t >= B.correct_self.t0 ? "#2ee59d" : "#ffbe3b",
    stroke: "#040a18", strokeWidth: 10,
  });

  // Main Rigid-Axle Conical Wheelset Diagram + Centerline Deviation Laser
  {
    const railY = 940;
    ctx.save();
    ctx.strokeStyle = Math.abs(shiftPx) < 4 ? "rgba(46, 229, 157, 0.5)" : "rgba(255, 190, 59, 0.35)";
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(540, railY - 295);
    ctx.lineTo(540, railY + 135);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
  drawConicalWheelset(ctx, t, {
    cx: 540,
    railTopY: 940,
    gauge: 460,
    shiftPx,
    scale: 1.05,
    spinSpeed: 5.0,
    showContactGlow: true,
    showDiameterCallouts: showDiam,
    showAxlePulse: showAxle,
    leftLabel: showDiam && shiftPx < -6 ? { text: "LARGER D", color: "#ffbe3b" } : null,
    rightLabel: showDiam && shiftPx < -6 ? { text: "SMALLER D", color: "#4de8ff" } : null,
  });

  // Live Rolling Circumference / Distance-Per-Revolution Telemetry Pills (while comparing diameters!)
  if (showDiam && !showAxle) {
    const leftDist = (3.00 - shiftPx * 0.0055).toFixed(2);
    const rightDist = (3.00 + shiftPx * 0.0055).toFixed(2);
    [
      { x: 255, lbl: "LEFT / REV", val: `${leftDist} m`, col: "#ffbe3b" },
      { x: 825, lbl: "RIGHT / REV", val: `${rightDist} m`, col: "#4de8ff" },
    ].forEach((m) => {
      ctx.save();
      ctx.fillStyle = "rgba(6, 16, 36, 0.92)";
      ctx.strokeStyle = m.col;
      ctx.lineWidth = 5;
      roundRect(ctx, m.x - 165, 1130, 330, 104, 20);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#b8d6f5";
      ctx.font = '800 22px "Courier New", monospace';
      ctx.textAlign = "center";
      ctx.fillText(m.lbl, m.x, 1164);
      ctx.fillStyle = m.col;
      ctx.font = '900 38px "Inter", sans-serif';
      ctx.fillText(m.val, m.x, 1208);
      ctx.restore();
    });
  }

  // Animated shift arrow during initial sideways drift
  if (t >= B.shift_side.t0 + 0.3 && t < B.larger_diam.t0 + 0.5) {
    drawArrow(ctx, 645, 560, 435, 560, { color: "#ffbe3b", width: 12, head: 30, glow: "#ffbe3b" });
    drawOutlinedText(ctx, "SLIGHT SIDEWAYS SHIFT", W / 2, 505, {
      font: '900 36px "Inter", sans-serif', fill: "#ffffff", stroke: "#040a18", strokeWidth: 9,
    });
  }

  // Solid Axle Lock Callout Pill
  if (showAxle) {
    ctx.save();
    ctx.fillStyle = "rgba(8, 22, 48, 0.94)";
    ctx.strokeStyle = "#ffbe3b";
    ctx.lineWidth = 6;
    roundRect(ctx, 210, 1130, 660, 96, 24);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffbe3b";
    ctx.font = '900 36px "Inter", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("RIGID SOLID AXLE  •  SAME RPM", W / 2, 1178);
    ctx.restore();
  }
}

// =========================================================================
// SCENE 4: GOING AROUND A CURVE (1:18 – 1:48 — 3D / 2.5D ELEVATED VIADUCT FLYOVER!)
// =========================================================================
function renderScene4(ctx, t, B) {
  // Deep alpine canyon sky-to-forest gradient backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#081930");
  bg.addColorStop(0.45, "#0d2b3e");
  bg.addColorStop(1, "#05121f");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle glowing canyon river & forest silhouettes deep beneath the 3D viaduct
  ctx.save();
  ctx.strokeStyle = "rgba(38, 152, 205, 0.28)";
  ctx.lineWidth = 115;
  ctx.beginPath();
  ctx.moveTo(-60, 1560);
  ctx.quadraticCurveTo(540, 1280, 1140, 1600);
  ctx.stroke();
  for (let p = 0; p < 16; p++) {
    const px = ((p * 227 + 60) % 1020) + 30;
    const py = ((p * 289 + 460) % 1040) + 460;
    const rad = 32 + (p % 3) * 14;
    ctx.fillStyle = p % 2 === 0 ? "rgba(18, 86, 68, 0.42)" : "rgba(12, 62, 52, 0.42)";
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  const showOuter = t >= B.outer_longer.t0 - 0.1;
  const shifted = t >= B.curve_shift.t0;
  const shiftAnim = easeInOut(invLerp(B.curve_shift.t0, B.curve_shift.t1, t));
  const showRibbons = t >= B.curve_outer_d.t0 - 0.1;

  // TRUE 3D / 2.5D ELEVATED CURVED MOUNTAIN VIADUCT + 3D CONICAL WHEELSET!
  draw3DCurveViaduct(ctx, t, {
    shiftOut: shifted ? shiftAnim : 0,
    showArcColors: showOuter,
    showRibbons,
  });

  // Outer vs Inner Rail Callout Pills flanking the 3D curved rails cleanly!
  if (showOuter) {
    ctx.save();
    ctx.fillStyle = "rgba(6, 16, 36, 0.92)";
    ctx.strokeStyle = "#ffbe3b";
    ctx.lineWidth = 6;
    roundRect(ctx, 36, 520, 345, 112, 22);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffbe3b";
    ctx.font = '900 32px "Inter", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("OUTER RAIL", 208, 560);
    ctx.fillStyle = "#ffffff";
    ctx.font = '800 26px "Inter", sans-serif';
    ctx.fillText("LONGER ARC (108m)", 208, 602);

    ctx.fillStyle = "rgba(6, 16, 36, 0.92)";
    ctx.strokeStyle = "#4de8ff";
    roundRect(ctx, 695, 520, 348, 112, 22);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#4de8ff";
    ctx.font = '900 32px "Inter", sans-serif';
    ctx.fillText("INNER RAIL", 869, 560);
    ctx.fillStyle = "#ffffff";
    ctx.font = '800 26px "Inter", sans-serif';
    ctx.fillText("SHORTER ARC (100m)", 869, 602);
    ctx.restore();
  }

  // Synchronized Top Front-Cross-Section Inset showing the slight outward shift onto Outer Larger D / Inner Smaller D!
  if (shifted) {
    const p = easeOutBack(invLerp(B.curve_shift.t0, B.curve_shift.t0 + 0.4, t));
    ctx.save();
    ctx.translate(W / 2, 330);
    ctx.scale(clamp(p, 0, 1.04), clamp(p, 0, 1.04));
    ctx.fillStyle = "rgba(6, 16, 36, 0.94)";
    ctx.strokeStyle = "#ffbe3b";
    ctx.lineWidth = 7;
    roundRect(ctx, -445, -162, 890, 324, 28);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    drawConicalWheelset(ctx, t, {
      cx: 540,
      railTopY: 400,
      gauge: 420,
      shiftPx: -34 * shiftAnim,
      scale: 0.60,
      spinSpeed: 5.5,
      showContactGlow: true,
      showDiameterCallouts: true,
      leftLabel: { text: "OUTER: LARGER D", color: "#ffbe3b" },
      rightLabel: { text: "INNER: SMALLER D", color: "#4de8ff" },
    });
  } else {
    drawOutlinedText(ctx, "NEGOTIATING A CURVE (3D VIEW)", W / 2, 265, {
      font: '900 46px "Inter", sans-serif', fill: "#ffbe3b", stroke: "#040a18", strokeWidth: 11,
    });
  }

  // Bottom Summary Stamp: Same Rotation, Different Distance, No Steering Wheel!
  if (t >= B.curve_same_rot.t0) {
    const p = easeOutBack(invLerp(B.curve_same_rot.t0, B.curve_same_rot.t0 + 0.3, t));
    ctx.save();
    ctx.translate(W / 2, 1385);
    ctx.scale(clamp(p, 0, 1.05), clamp(p, 0, 1.05));
    ctx.fillStyle = "rgba(6, 16, 36, 0.94)";
    ctx.strokeStyle = "#2ee59d";
    ctx.lineWidth = 7;
    roundRect(ctx, -445, -88, 890, 176, 28);
    ctx.fill();
    ctx.stroke();
    drawOutlinedText(ctx, "SAME AXLE RPM  •  DIFFERENT DISTANCES", 0, -28, {
      font: '900 35px "Inter", sans-serif', fill: "#ffbe3b", stroke: "#040a18", strokeWidth: 8,
    });
    drawOutlinedText(ctx, "NO STEERING WHEEL REQUIRED! ✓", 0, 34, {
      font: '900 42px "Inter", sans-serif', fill: "#2ee59d", stroke: "#040a18", strokeWidth: 9,
    });
    ctx.restore();
  }
}

// =========================================================================
// SCENE 5: THE FLANGE REVEAL (Macro Close-Up — Emergency Guard, NOT Constant Rubbing!)
// =========================================================================
function renderScene5(ctx, t, B) {
  drawBlueprintBG(ctx, t, { shiftX: t * 18, accent: "gold" });

  // Physically exact rail-flange clearance math:
  // Rail inner edge is at +28px from rail center; flange face is at +64px + shiftPx.
  // So at shiftPx = 0 -> crisp 36px clearance gap!
  // At shiftPx = -36 -> flange kisses the EXACT rail gauge corner with ZERO overlap!
  let shiftPx = 0;
  let caught = false;
  if (t >= B.prevent_excess.t0 && t < B.no_rub.t0) {
    const u = invLerp(B.prevent_excess.t0, B.prevent_excess.t1, t);
    shiftPx = -36 * Math.sin(u * Math.PI);
    caught = shiftPx <= -30;
  } else if (t >= B.no_rub.t0) {
    shiftPx = Math.sin(t * 2.4) * 4;
  }

  // Dramatic Macro Close-Up centered right on the LEFT wheel + inner FLANGE + steel rail!
  // Left rail world pos inside drawConicalWheelset(cx=540, railTopY=940, gauge=460): x = 310, y = 940
  ctx.save();
  ctx.translate(W / 2 - 40, 885);
  ctx.scale(2.15, 2.15);
  ctx.translate(-345, -860);
  drawConicalWheelset(ctx, t, {
    cx: 540,
    railTopY: 940,
    gauge: 460,
    shiftPx,
    scale: 1.0,
    spinSpeed: 4.5,
    showContactGlow: true,
    showFlangeHighlight: true,
    showGapCallout: t >= B.no_rub.t0,
  });
  ctx.restore();

  // Header Badge
  drawOutlinedText(ctx, "THE INNER METAL LIP: FLANGE", W / 2, 265, {
    font: '900 48px "Inter", sans-serif', fill: "#ffbe3b", stroke: "#040a18", strokeWidth: 11,
  });

  // Flange callout arrow pointing directly to the zoomed glowing golden inner flange!
  if (t >= B.called_flanges.t0 - 0.1 && t < B.no_rub.t0) {
    drawArrow(ctx, 795, 538, 566, 650, { color: "#ffbe3b", width: 12, head: 30, glow: "#ffbe3b" });
    ctx.save();
    ctx.fillStyle = "rgba(8, 20, 44, 0.94)";
    ctx.strokeStyle = "#ffbe3b";
    ctx.lineWidth = 6;
    roundRect(ctx, 615, 420, 410, 118, 22);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffbe3b";
    ctx.font = '900 36px "Inter", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("FLANGE", 820, 463);
    ctx.fillStyle = "#ffffff";
    ctx.font = '800 26px "Inter", sans-serif';
    ctx.fillText("EMERGENCY GUARD", 820, 507);
    ctx.restore();
  }

  // Emergency Safety Catch Banner + Animated Lateral Force Gust Arrows + Metallic Impact Sparks!
  if (t >= B.prevent_excess.t0 && t < B.no_rub.t0 - 0.35) {
    // Red lateral push arrows showing external sideways gust force!
    for (let g = 0; g < 2; g++) {
      const gx = 965 - ((t * 240 + g * 110) % 180);
      drawArrow(ctx, gx, 995 + g * 58, gx - 110, 995 + g * 58, { color: "#ff5c7a", width: 8, head: 20 });
    }
    ctx.fillStyle = "#ff7c94";
    ctx.font = '900 24px "Courier New", monospace';
    ctx.textAlign = "center";
    ctx.fillText("EXCESSIVE SHIFT", 865, 955);
  }
  if (caught) {
    // Bright golden contact sparks at exact flange-rail gauge corner!
    for (let s = 0; s < 7; s++) {
      const ang = -Math.PI * 0.8 + (s / 6) * Math.PI * 1.4;
      const dist = ((t * 260 + s * 29) % 75) + 12;
      drawSparkle(ctx, 488 + Math.cos(ang) * dist, 1085 + Math.sin(ang) * dist, 8, s % 2 === 0 ? "#ffe880" : "#ff9f1c");
    }
    drawStamp(ctx, "SAFETY GUARD ENGAGED! ✓", W / 2, 1388, -0.03, "#ffbe3b", 0.90);
  }

  // Normal Straight Track Air-Gap Proof (NO CONSTANT RUBBING!)
  if (t >= B.no_rub.t0 - 0.05) {
    const p = easeOutBack(invLerp(B.no_rub.t0, B.no_rub.t0 + 0.35, t));
    // Live FLANGE FRICTION: 0% emerald pill top-right!
    ctx.save();
    ctx.translate(820, 485);
    ctx.scale(clamp(p, 0, 1.04), clamp(p, 0, 1.04));
    ctx.fillStyle = "rgba(6, 22, 42, 0.94)";
    ctx.strokeStyle = "#2ee59d";
    ctx.lineWidth = 5;
    roundRect(ctx, -185, -48, 370, 96, 20);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#b5f5d8";
    ctx.font = '800 22px "Courier New", monospace';
    ctx.textAlign = "center";
    ctx.fillText("FLANGE FRICTION", 0, -14);
    ctx.fillStyle = "#2ee59d";
    ctx.font = '900 34px "Inter", sans-serif';
    ctx.fillText("0%  (AIR GAP)", 0, 24);
    ctx.restore();
    // Magnified green arrow pointing directly into the visible clearance gap!
    drawArrow(ctx, 735, 1190, 514, 1082, { color: "#2ee59d", width: 10, head: 26, glow: "#2ee59d" });
    ctx.save();
    ctx.translate(W / 2, 1345);
    ctx.scale(clamp(p, 0, 1.04), clamp(p, 0, 1.04));
    ctx.fillStyle = "rgba(6, 20, 44, 0.94)";
    ctx.strokeStyle = "#2ee59d";
    ctx.lineWidth = 7;
    roundRect(ctx, -455, -108, 910, 216, 28);
    ctx.fill();
    ctx.stroke();
    drawCheckBadge(ctx, -385, 0, true, 36);
    ctx.textAlign = "left";
    ctx.fillStyle = "#2ee59d";
    ctx.font = '900 40px "Inter", sans-serif';
    ctx.fillText("NORMAL CLEARANCE GAP", -325, -34);
    ctx.fillStyle = "#ffffff";
    ctx.font = '800 31px "Inter", sans-serif';
    ctx.fillText("Flanges don't rub on straight track —", -325, 22);
    ctx.fillStyle = "#ffbe3b";
    ctx.fillText("the conical wheel shape guides the train!", -325, 64);
    ctx.restore();
  }
}

// =========================================================================
// SCENE 6: ENDING — FUNNY PAYOFF + ANIMATIONJSX FINALE
// =========================================================================
function renderScene6(ctx, t, B, logoImg) {
  // Phase 6A: Golden-hour Express Train + 3 Pillars + No Driving Licence Gag
  if (t < B.solved_jsx.t0 - 0.15) {
    drawScenicSkyBG(ctx, t, { golden: true });
    drawApproachingTrain(ctx, t, { zoom: 0.92, wobble: 0, speed: 1.0 });

    // 3 Engineering Pillar Badges
    if (t >= B.geo_phys_eng.t0 && t < B.no_licence.t0) {
      const pills = [
        { t0: B.geo_phys_eng.t0 + 0.3, x: 215, label: "GEOMETRY" },
        { t0: B.geo_phys_eng.t0 + 1.2, x: 540, label: "PHYSICS" },
        { t0: B.geo_phys_eng.t0 + 2.2, x: 865, label: "ENGINEERING" },
      ];
      pills.forEach((pl) => {
        if (t < pl.t0) return;
        const p = easeOutBack(invLerp(pl.t0, pl.t0 + 0.3, t));
        ctx.save();
        ctx.translate(pl.x, 385);
        ctx.scale(p, p);
        ctx.fillStyle = "rgba(8, 20, 44, 0.94)";
        ctx.strokeStyle = "#ffbe3b";
        ctx.lineWidth = 6;
        roundRect(ctx, -148, -58, 296, 116, 22);
        ctx.fill();
        ctx.stroke();
        drawCheckBadge(ctx, 0, -48, true, 24);
        ctx.fillStyle = "#ffbe3b";
        ctx.font = '900 32px "Inter", sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(pl.label, 0, 14);
        ctx.restore();
      });
    }

    // Hilarious "TRAIN DRIVING LICENCE: NOT REQUIRED!" Card!
    if (t >= B.no_licence.t0 - 0.1) {
      const cardPop = easeOutBack(invLerp(B.no_licence.t0 - 0.05, B.no_licence.t0 + 0.35, t));
      const stampPop = easeOutBack(invLerp(B.no_licence.t0 + 1.1, B.no_licence.t0 + 1.45, t));
      drawDrivingLicenceCard(ctx, t, W / 2, 760, cardPop, stampPop);
    }
  }
  // Phase 6B: Grand AnimationJsx Cinematic Finale Outro!
  else {
    drawBlueprintBG(ctx, t, { shiftX: t * 30, accent: "gold" });
    const pop = easeElastic(invLerp(B.solved_jsx.t0 - 0.1, B.solved_jsx.t0 + 0.65, t));

    ctx.save();
    ctx.translate(W / 2, 755);
    ctx.rotate(t * 0.4);
    for (let i = 0; i < 16; i++) {
      ctx.rotate(Math.PI / 8);
      ctx.fillStyle = i % 2 === 0 ? "rgba(255, 190, 59, 0.13)" : "rgba(77, 232, 255, 0.06)";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-42, -920);
      ctx.lineTo(42, -920);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    for (let s = 0; s < 10; s++) {
      const ang = t * 1.15 + s * ((Math.PI * 2) / 10);
      const rad = 325 + Math.sin(t * 3 + s) * 26;
      drawSparkle(ctx, W / 2 + Math.cos(ang) * rad, 755 + Math.sin(ang) * rad * 0.88, 15 + (s % 3) * 5, s % 2 === 0 ? "#ffbe3b" : "#4de8ff");
    }

    if (logoImg && logoImg.complete) {
      ctx.save();
      ctx.translate(W / 2, 755);
      ctx.scale(pop, pop);
      ctx.shadowColor = "#ffbe3b";
      ctx.shadowBlur = 50;
      ctx.beginPath();
      ctx.arc(0, 0, 260, 0, Math.PI * 2);
      ctx.fillStyle = "#ffbe3b";
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.drawImage(logoImg, -254, -254, 508, 508);
      ctx.restore();
    }

    drawOutlinedText(ctx, "MYSTERY SOLVED BY", W / 2, 350, {
      font: '900 46px "Inter", sans-serif', fill: "#ffffff", stroke: "#040a18", strokeWidth: 11,
    });
    drawOutlinedText(ctx, "ANIMATIONJSX", W / 2, 428, {
      font: '900 80px "Inter", sans-serif', fill: "#ffbe3b", stroke: "#040a18", strokeWidth: 14,
    });

    if (t >= B.subscribe_cta.t0) {
      const cp = easeOutBack(invLerp(B.subscribe_cta.t0, B.subscribe_cta.t0 + 0.35, t));
      ctx.save();
      ctx.translate(W / 2, 1140);
      ctx.scale(cp, cp);
      ctx.fillStyle = "#ff3b5c";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 6;
      roundRect(ctx, -280, -48, 560, 96, 48);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = '900 40px "Inter", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("SUBSCRIBE FOR MORE!", 0, 3);
      ctx.restore();
    }

    if (t >= B.look_inside.t0 - 0.1) {
      const lp = easeOutBack(invLerp(B.look_inside.t0 - 0.05, B.look_inside.t0 + 0.35, t));
      ctx.save();
      ctx.translate(W / 2, 1275);
      ctx.scale(lp, lp);
      drawOutlinedText(ctx, "UNTIL YOU LOOK INSIDE!", 0, 0, {
        font: '900 54px "Inter", sans-serif', fill: "#4de8ff", stroke: "#040a18", strokeWidth: 12,
      });
      ctx.restore();
    }
  }
}

// =========================================================================
// MASTER FRAME ENTRYPOINT
// =========================================================================
export function renderFrame(ctx, t, timeline, captionChunks, logoImg) {
  const B = timeline.beats;

  if (t < B.close_look.t0 - 0.15) {
    renderScene1(ctx, t, B, logoImg);
  } else if (t < B.shift_side.t0 - 0.15) {
    renderScene2(ctx, t, B);
  } else if (t < B.but_wait.t0 - 0.15) {
    renderScene3(ctx, t, B);
  } else if (t < B.metal_lips.t0 - 0.15) {
    renderScene4(ctx, t, B);
  } else if (t < B.next_time.t0 - 0.15) {
    renderScene5(ctx, t, B);
  } else {
    renderScene6(ctx, t, B, logoImg);
  }

  // Sleek top-right AnimationJsx circular watermark ONLY (hidden when full hero badge is center-screen!)
  const heroLogoShowing =
    (t >= B.welcome_jsx.t0 - 0.15 && t < B.close_look.t0 - 0.15) ||
    t >= B.solved_jsx.t0 - 0.15;
  drawChannelHUD(ctx, t, logoImg, { showWatermark: !heroLogoShowing });

  // Crisp Inter 900 lower-third karaoke captions
  if (t <= B.look_inside.t1 + 0.3) {
    drawCaptions(ctx, t, captionChunks);
  }
}
