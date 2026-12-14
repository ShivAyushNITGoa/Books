// CONTINUOUS SINGLE-WORLD AMAZON RIVER CARTOON (1080x1920, 30 fps)
// Spacious 17,000px continuous parallax river — zero hard cuts, zero top-left text pill, zero prop bleed!
import {
  W, H, clamp, lerp, invLerp, easeOut, easeInOut, easeOutBack, easeElastic,
  roundRect, drawLightning, drawStarburst, drawComicStamp, drawOutlinedText,
  drawContinuousRiverWorld, drawForegroundParallax, drawChannelHUD, drawCaptions, drawBoltIcon, drawSparkleStar,
} from "./helpers.js";
import {
  drawElectricEel, drawSwimmer, drawLittleFish, drawBatteryCell,
  drawToaster, drawWindowsError, drawControlPanel, drawNamingDept,
} from "./characters.js";

// Landmark X coordinates spaced cleanly ~1350-1500px apart along ONE unbroken Amazon River
const X = {
  SWIM: 540,
  TOASTER: 1850,
  OUTLET: 3250,
  WIFI: 4550,
  HUNT: 5900,
  CORD: 7450,
  SONAR: 8800,
  CHAT: 10150,
  PANEL: 11500,
  MIRROR: 12950,
  CHECKLIST: 14300,
  NAMING: 15650,
  RECAP: 17000,
  HERO: 18350,
  HAND: 19700,
  FINALE: 21100,
};

function evalTrack(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i];
    const [t1, v1] = keys[i + 1];
    if (t <= t1) {
      return lerp(v0, v1, easeInOut(invLerp(t0, t1, t)));
    }
  }
  return keys[keys.length - 1][1];
}

function evalWorldState(t, B) {
  const camX = evalTrack(t, [
    [0.0, X.SWIM],
    [B.what_happened.t1, X.SWIM],
    [B.toaster.t0 + 0.55, X.TOASTER],
    [B.nope.t1 + 0.08, X.TOASTER],
    [B.meet_eel.t0 + 0.65, X.OUTLET],
    [B.marching_boom.t1 + 0.15, X.OUTLET],     // camera dives seamlessly INSIDE eel & zooms back out!
    [B.power_supply.t0 + 0.85, X.WIFI],
    [B.wifi_joke.t1, X.WIFI],
    [B.organs_on.t0 + 0.85, X.HUNT],
    [B.dinner_served.t1, X.HUNT + 40],
    [B.extension_cord.t0 + 0.8, X.CORD],
    [B.extension_cord.t1, X.CORD],
    [B.interesting.t0 + 0.9, X.SONAR],
    [B.sonar_sense.t1, X.SONAR + 40],
    [B.eel_chat.t0 + 0.75, X.CHAT],
    [B.eel_chat.t1, X.CHAT],
    [B.panel_enter.t0 + 0.8, X.PANEL],
    [B.get_idea.t1, X.PANEL],
    [B.surprising_fact.t0 + 0.9, X.MIRROR],
    [B.knifefish.t1, X.MIRROR],
    [B.so_electric.t0 + 0.7, X.CHECKLIST],
    [B.misleading.t1, X.CHECKLIST],
    [B.naming_dept.t0 + 0.75, X.NAMING],
    [B.naming_dept.t1, X.NAMING],
    [B.recap_q.t0 + 0.9, X.RECAP],
    [B.recap_combine.t1, X.RECAP + 40],
    [B.living_station.t0 + 0.75, X.HERO],
    [B.worst_day.t1, X.HERO + 40],
    [B.handshake.t0 + 0.65, X.HAND],
    [B.handshake.t1, X.HAND],
    [B.mr_syn_outro.t0 + 0.6, X.FINALE],
  ]);

  const camY = evalTrack(t, [
    [0.0, 960],
    [B.hair_up.t0, 960],
    [B.buffering.t0 + 0.35, 900],
    [B.toaster.t0 + 0.4, 940],
    [B.meet_eel.t0 + 0.5, 960],
    [B.mr_syn_outro.t0 + 0.6, 910],
  ]);

  const camZoom = evalTrack(t, [
    [0.0, 1.0],
    [B.hair_up.t0, 1.0],
    [B.buffering.t0 + 0.35, 1.12],
    [B.toaster.t0 + 0.3, 1.0],
    [B.zoom_inside.t0, 1.0],
    [B.electrocytes.t0 + 0.65, 2.45],
    [B.marching_boom.t1, 2.45],
    [B.power_supply.t0 + 0.55, 1.0],
    [B.mr_syn_outro.t0 + 0.5, 1.0],
  ]);

  const microIn = easeInOut(invLerp(B.zoom_inside.t0 + 0.35, B.electrocytes.t0 + 0.55, t));
  const microOut = 1 - easeInOut(invLerp(B.marching_boom.t1 - 0.05, B.power_supply.t0 + 0.45, t));
  const microBlend = clamp(Math.min(microIn, microOut), 0, 1);

  const eelX = evalTrack(t, [
    [0.0, -480],                               // completely hidden off-left until "Suddenly..."
    [B.suddenly.t0 - 0.25, -420],
    [B.shock_build.t0 + 0.25, X.SWIM - 230],   // sneaks up behind swimmer!
    [B.buffering.t0, X.SWIM - 250],
    [B.toaster.t0 + 0.6, X.TOASTER - 420],
    [B.meet_eel.t0 + 0.65, X.OUTLET],
    [B.marching_boom.t1 + 0.15, X.OUTLET],
    [B.power_supply.t0 + 0.85, X.WIFI],
    [B.wifi_joke.t1, X.WIFI + 20],
    [B.organs_on.t0 + 0.85, X.HUNT - 240],
    [B.fish_exe.t1, X.HUNT - 240],
    [B.dinner_served.t0 + 0.25, X.HUNT + 40],  // casually glides over to frozen fish!
    [B.dinner_served.t1, X.HUNT + 60],
    [B.extension_cord.t0 + 0.8, X.CORD],
    [B.extension_cord.t1, X.CORD],
    [B.interesting.t0 + 0.9, X.SONAR - 90],
    [B.sonar_sense.t1, X.SONAR - 60],
    [B.eel_chat.t0 + 0.75, X.CHAT - 210],
    [B.eel_chat.t1, X.CHAT - 210],
    [B.panel_enter.t0 + 0.8, X.PANEL],
    [B.get_idea.t1, X.PANEL],
    [B.surprising_fact.t0 + 0.9, X.MIRROR],
    [B.knifefish.t1, X.MIRROR],
    [B.so_electric.t0 + 0.7, X.CHECKLIST],
    [B.misleading.t1, X.CHECKLIST],
    [B.naming_dept.t0 + 0.75, X.NAMING - 120],
    [B.naming_dept.t1, X.NAMING - 100],
    [B.recap_q.t0 + 0.9, X.RECAP],
    [B.recap_combine.t1, X.RECAP + 20],
    [B.living_station.t0 + 0.75, X.HERO],
    [B.worst_day.t1, X.HERO + 30],
    [B.handshake.t0 + 0.65, X.HAND - 150],
    [B.handshake.t1, X.HAND - 150],
    [B.mr_syn_outro.t0 + 0.6, X.FINALE],
  ]);

  const eelY = evalTrack(t, [
    [0.0, 1140],
    [B.shock_build.t0 + 0.3, 1090],
    [B.what_happened.t1, 1090],
    [B.meet_eel.t0 + 0.65, 840],
    [B.power_outlet.t1, 840],
    [B.no_charger.t0 + 0.3, 660],
    [B.is_charger.t1, 660],
    [B.zoom_inside.t0 + 0.3, 840],
    [B.marching_boom.t1 + 0.15, 840],
    [B.power_supply.t0 + 0.85, 680],
    [B.wifi_joke.t1, 680],
    [B.organs_on.t0 + 0.85, 760],
    [B.dinner_served.t1, 760],
    [B.extension_cord.t0 + 0.8, 630],
    [B.extension_cord.t1, 630],
    [B.interesting.t0 + 0.9, 820],
    [B.sonar_sense.t1, 820],
    [B.eel_chat.t0 + 0.75, 740],
    [B.eel_chat.t1, 740],
    [B.panel_enter.t0 + 0.8, 540],
    [B.get_idea.t1, 540],
    [B.surprising_fact.t0 + 0.9, 1235],        // holds cleanly below vanity mirror!
    [B.knifefish.t1, 1235],
    [B.so_electric.t0 + 0.7, 480],
    [B.misleading.t1, 480],
    [B.naming_dept.t0 + 0.75, 470],
    [B.naming_dept.t1, 470],
    [B.recap_q.t0 + 0.9, 455],
    [B.recap_combine.t1, 455],
    [B.living_station.t0 + 0.75, 650],
    [B.worst_day.t1, 650],
    [B.handshake.t0 + 0.65, 860],
    [B.handshake.t1, 860],
    [B.mr_syn_outro.t0 + 0.6, 1165],
  ]) + Math.sin(t * 2.8) * 14;

  const driftX = Math.sin(t * 0.75) * 10 * (1 - microBlend);
  const driftY = Math.cos(t * 0.95) * 8 * (1 - microBlend);

  return {
    cam: { x: camX + driftX, y: camY + driftY, zoom: camZoom },
    eel: { x: eelX, y: eelY },
    microBlend,
  };
}

// =========================================================================
// MICROSCOPIC ORGAN OVERLAY (Renders seamlessly inside the eel while microBlend > 0!)
// =========================================================================
function renderInsideEel(ctx, t, B, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;

  if (t < B.small_diff.t0) {
    ctx.save();
    ctx.translate(W / 2, 920);
    ctx.fillStyle = "rgba(11, 26, 58, 0.82)";
    ctx.strokeStyle = "#4de8ff";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, 425, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, 417, 0, Math.PI * 2);
    ctx.clip();

    if (t >= B.sunglasses_cell.t0 - 0.15) {
      const z = easeOutBack(invLerp(B.sunglasses_cell.t0 - 0.15, B.sunglasses_cell.t0 + 0.45, t));
      for (let r = -1; r <= 1; r++) {
        for (let c = -2; c <= 2; c++) {
          if (r === 0 && c === 0) continue;
          ctx.save();
          ctx.globalAlpha = 0.28 * alpha;
          drawBatteryCell(ctx, t, { cx: c * 175, cy: r * 215, scale: 0.72, charged: 0.45, marchPhase: t * 3 + c });
          ctx.restore();
        }
      }
      const drop = easeOutBack(invLerp(B.sunglasses_cell.t0 + 0.55, B.sunglasses_cell.t0 + 1.05, t));
      drawBatteryCell(ctx, t, {
        cx: 0, cy: 15, scale: lerp(0.95, 2.15, clamp(z, 0, 1.15)),
        charged: 0.92, sunglasses: true, sunglassesDrop: drop, thumbsUp: true,
      });
      if (drop > 0.7) {
        drawSparkleStar(ctx, -225, -295, 22, "#ffe14d");
        drawSparkleStar(ctx, 225, -295, 22, "#ffe14d");
        drawOutlinedText(ctx, "ELECTROCYTE", 0, -295, {
          font: '900 46px "Inter", sans-serif',
          fill: "#ffe14d", stroke: "#071024", strokeWidth: 10,
        });
      }
    } else {
      for (let r = -1; r <= 1; r++) {
        for (let c = -2; c <= 2; c++) {
          const p = 0.4 + 0.6 * Math.max(0, Math.sin(t * 5 - c * 0.7 - r));
          drawBatteryCell(ctx, t, {
            cx: c * 155, cy: r * 205 + Math.sin(t * 4 + c) * 8,
            scale: 0.75, charged: p, marchPhase: t * 4 + c + r,
          });
        }
      }
    }
    ctx.restore();
    ctx.restore();

    if (t < B.sunglasses_cell.t0) {
      drawOutlinedText(ctx, "THOUSANDS OF ELECTROCYTES", W / 2, 1410, {
        font: '900 44px "Inter", sans-serif',
        fill: "#4de8ff", stroke: "#071024", strokeWidth: 10,
      });
    }
  } else if (t < B.marching_band.t0 - 0.1) {
    const signalU = invLerp(B.brain_signal.t0, B.activate_together.t0 + 0.5, t);
    ctx.save();
    ctx.fillStyle = "rgba(12, 24, 54, 0.88)";
    ctx.strokeStyle = "#4de8ff";
    ctx.lineWidth = 7;
    roundRect(ctx, 84, 215, 912, 250, 32);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ff8fb1";
    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(215, 340, 68, 52, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#071024";
    ctx.font = '900 28px "Inter", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("BRAIN", 215, 345);

    ctx.strokeStyle = "#264875";
    ctx.lineWidth = 18;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(295, 340);
    ctx.lineTo(920, 340);
    ctx.stroke();

    if (signalU > 0) {
      const sx = lerp(295, 920, easeOut(signalU));
      drawLightning(ctx, 295, 340, sx, 340, Math.floor(t * 24), {
        width: 10, jitter: 22, color: "#ffe14d", glow: "#00e5ff", branches: 1,
      });
      ctx.fillStyle = "#ffe14d";
      ctx.shadowColor = "#00e5ff";
      ctx.shadowBlur = 24;
      ctx.beginPath();
      ctx.arc(sx, 340, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    ctx.restore();

    const actU = invLerp(B.activate_together.t0, B.combine_discharge.t0 + 1.2, t);
    const volt = actU <= 0 ? 0.15 : lerp(0.15, 650, Math.pow(actU, 1.5));

    for (let i = 0; i < 5; i++) {
      const bx = 175 + i * 182;
      const on = actU > i * 0.16;
      const ch = t < B.activate_together.t0 ? (i === 2 ? 0.65 : 0.2) : on ? 0.96 : 0.25;
      drawBatteryCell(ctx, t, {
        cx: bx, cy: 810 + (on ? Math.sin(t * 18 + i) * 10 : 0),
        scale: t < B.brain_signal.t0 && i === 2 ? 1.25 : 0.92,
        charged: ch, sunglasses: i === 2, sunglassesDrop: 1,
        marchPhase: on ? t * 14 + i : 0,
      });
      if (on && i > 0) {
        drawLightning(ctx, bx - 120, 800, bx - 55, 800, Math.floor(t * 24) + i * 7, {
          segments: 4, jitter: 14, width: 6, color: "#ffe14d", glow: "#00e5ff", branches: 0,
        });
        // Zipping Na+ / K+ ion badges between cells!
        const ionX = lerp(bx - 125, bx - 48, (t * 2.8 + i * 0.25) % 1);
        ctx.fillStyle = "#4de8ff";
        ctx.font = '900 22px "Inter", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText(i % 2 === 0 ? "Na+" : "K+", ionX, 745);
      }
    }

    ctx.save();
    ctx.fillStyle = "rgba(8, 16, 38, 0.92)";
    ctx.strokeStyle = volt > 100 ? "#ffe14d" : "#4de8ff";
    ctx.lineWidth = 8;
    roundRect(ctx, 210, 1085, 660, 185, 28);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#9dd8ff";
    ctx.font = '800 30px "Courier New", monospace';
    ctx.textAlign = "center";
    ctx.fillText(volt < 1 ? "SINGLE CELL OUTPUT" : "COMBINED SERIES DISCHARGE", 540, 1134);
    const vText = volt < 1 ? "0.15 VOLTS" : `${Math.round(volt)} VOLTS ⚡`;
    drawOutlinedText(ctx, vText, 540, 1212, {
      font: '900 76px "Inter", sans-serif',
      fill: volt > 100 ? "#ffe14d" : "#4de8ff",
      stroke: "#071024", strokeWidth: 12,
    });
    ctx.restore();
  } else {
    const boomed = t >= B.marching_boom.t0;
    const boomFade = boomed ? clamp(1 - (t - B.marching_boom.t0) / 0.95, 0, 1) : 0;
    const marchT = boomed ? 0 : t * 14;

    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < 5; i++) {
        const bx = 170 + i * 185;
        const by = 460 + row * 255 + (boomed ? 0 : Math.abs(Math.sin(marchT + i * 0.6)) * -18);
        drawBatteryCell(ctx, t, {
          cx: bx, cy: by, scale: 0.82,
          charged: boomed ? 1.0 : 0.45, shakoHat: true,
          marchPhase: marchT + i * 0.8,
        });
        if (!boomed && row === 0 && i % 2 === 0) {
          ctx.fillStyle = "#ffe14d";
          ctx.font = '900 34px "Inter", sans-serif';
          ctx.textAlign = "center";
          ctx.fillText(i === 2 ? "♫" : "♪", bx + 42, by - 96 - Math.abs(Math.sin(marchT + i)) * 18);
        }
      }
    }

    ctx.save();
    ctx.fillStyle = "#8c1d32";
    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 8;
    roundRect(ctx, 370, 1185, 340, 115, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffe14d";
    ctx.fillRect(390, 1205, 300, 16);
    ctx.restore();

    const batonLift = invLerp(B.marching_band.t0 + 1.4, B.marching_boom.t0 - 0.12, t);
    const batonAngle = boomed ? 0.65 : lerp(-0.2, -1.25, easeOut(batonLift));
    drawBatteryCell(ctx, t, {
      cx: 540, cy: 1095, scale: 1.15,
      charged: boomed ? 1.0 : 0.6, conductor: true, batonAngle,
    });

    if (boomed) {
      const fSeed = Math.floor(t * 28);
      ctx.fillStyle = `rgba(255, 245, 180, ${boomFade * 0.52})`;
      ctx.fillRect(0, 0, W, H);
      drawLightning(ctx, -20, 620, W + 20, 920, fSeed, {
        segments: 12, jitter: 95, width: 22, color: "#ffe14d", glow: "#00e5ff", branches: 3,
      });
      drawLightning(ctx, -20, 960, W + 20, 560, fSeed + 19, {
        segments: 11, jitter: 85, width: 16, color: "#4de8ff", glow: "#0088ff", branches: 2,
      });
      const bp = easeOutBack(invLerp(B.marching_boom.t0, B.marching_boom.t0 + 0.22, t));
      ctx.save();
      ctx.translate(540, 770);
      ctx.scale(bp, bp);
      drawStarburst(ctx, 0, 0, 275, 185, 14, "#ffe14d", "#071024", 12);
      drawOutlinedText(ctx, "BOOM! ⚡", 0, 8, {
        font: '900 104px "Inter", sans-serif',
        fill: "#ff2a4b", stroke: "#071024", strokeWidth: 14,
      });
      ctx.restore();
    }
  }
  ctx.restore();
}

// =========================================================================
// MASTER CONTINUOUS-WORLD FRAME ENTRYPOINT
// =========================================================================
export function renderFrame(ctx, t, timeline, captionChunks, logoImg) {
  const B = timeline.beats;
  const { cam, eel, microBlend } = evalWorldState(t, B);

  const inZap = t >= B.zap.t0 - 0.05 && t < B.hair_up.t0 + 0.15;
  const shakeZap = inZap ? Math.max(0, 1 - (t - B.zap.t0) / 0.65) * 26 : 0;
  const shakeNope = t >= B.nope.t0 && t < B.nope.t0 + 0.3 ? (1 - (t - B.nope.t0) / 0.3) * 18 : 0;
  const shakeBoom = t >= B.marching_boom.t0 && t < B.marching_boom.t1 + 0.2 ? Math.max(0, 1 - (t - B.marching_boom.t0) / 0.85) * 34 : 0;
  const shakeExe = t >= B.fish_exe.t0 && t < B.fish_exe.t0 + 0.35 ? (1 - (t - B.fish_exe.t0) / 0.35) * 20 : 0;
  const shakeHand = t >= B.handshake.t1 - 0.5 && t < B.handshake.t1 + 0.1 ? Math.max(0, 1 - (t - (B.handshake.t1 - 0.5)) / 0.5) * 22 : 0;
  const sh = shakeZap + shakeNope + shakeBoom + shakeExe + shakeHand;

  const electricFlash =
    (inZap ? clamp(1 - (t - B.zap.t0) / 0.65, 0, 1) * 0.55 : 0) +
    (t >= B.handshake.t1 - 0.5 && t < B.mr_syn_outro.t0 ? 0.3 : 0);

  ctx.save();
  if (sh > 0.5) ctx.translate(Math.sin(t * 102) * sh, Math.cos(t * 94) * sh);

  // 1. CONTINUOUS PARALLAX AMAZON RIVER WORLD
  drawContinuousRiverWorld(ctx, t, cam, { electricTint: electricFlash, microBlend });

  // 2. WORLD-SPACE ACTORS & PROPS
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -cam.y);

  const visible = (wx, pad = 620) => Math.abs(wx - cam.x) < (W / cam.zoom) * 0.5 + pad;

  // --- ZONE 1A: Swimmer + ZAP! + Buffering (X.SWIM) ---
  if (visible(X.SWIM)) {
    const skelFlash =
      t >= B.zap.t0 - 0.02 && t < B.hair_up.t0 + 0.05 &&
      (t < B.zap.t0 + 0.34 || Math.floor((t - B.zap.t0) * 16) % 2 === 0);
    const hairSpiked = easeOutBack(invLerp(B.hair_up.t0, B.hair_up.t0 + 0.45, t));
    const eyesPop = easeOutBack(invLerp(B.eyes_pop.t0 + 0.15, B.eyes_pop.t0 + 0.55, t));
    const buffering = easeOut(invLerp(B.buffering.t0 + 0.15, B.buffering.t0 + 0.55, t));
    const shocked = t >= B.shock_build.t0 + 0.6 && t < B.buffering.t0 + 0.1;

    drawSwimmer(ctx, t, {
      cx: X.SWIM + 20, cy: 860, scale: 1.05,
      skeleton: skelFlash, hairSpiked,
      eyesPop: t >= B.buffering.t0 + 0.3 ? Math.max(0.25, eyesPop * 0.5) : eyesPop,
      buffering: t < B.toaster.t0 + 0.6 ? buffering : 0,
      shocked, swimKick: t < B.zap.t0,
    });

    // Yellow Rubber Ducky bobbing near surface — flips shocked when ZAP hits!
    {
      const duckZapped = t >= B.zap.t0 - 0.02;
      ctx.save();
      ctx.translate(X.SWIM + 310, 470 + Math.sin(t * 3.4) * 14 + (duckZapped ? Math.sin(t * 40) * 6 : 0));
      ctx.rotate(duckZapped ? Math.PI * 0.85 : Math.sin(t * 2.5) * 0.1);
      ctx.fillStyle = "#ffe14d";
      ctx.strokeStyle = "#071024";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(0, 12, 42, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-22, -16, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ff7a1a";
      ctx.beginPath();
      ctx.ellipse(-44, -14, 14, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(-26, -20, duckZapped ? 8 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#071024";
      ctx.beginPath();
      ctx.arc(-26, -20, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Floating red flip-flops popping off swimmer on shock!
    if (t >= B.zap.t0) {
      const fU = clamp((t - B.zap.t0) / 1.2, 0, 1);
      [-1, 1].forEach((side) => {
        ctx.save();
        ctx.translate(X.SWIM + side * lerp(55, 210, easeOut(fU)), lerp(1030, 1180, easeOut(fU)) + Math.sin(t * 3 + side) * 10);
        ctx.rotate(side * (0.4 + fU * 0.8));
        ctx.fillStyle = "#ff4b5c";
        ctx.strokeStyle = "#071024";
        ctx.lineWidth = 5;
        roundRect(ctx, -28, -14, 56, 28, 12);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
    }

    if (inZap) {
      const fSeed = Math.floor(t * 24);
      drawLightning(ctx, eel.x + 120, eel.y - 20, X.SWIM + 20, 820, fSeed, { width: 12, jitter: 55, color: "#ffe14d", glow: "#00e5ff", branches: 2 });
      drawLightning(ctx, X.SWIM - 360, 640, X.SWIM + 10, 840, fSeed + 11, { width: 9, jitter: 46, color: "#4de8ff", glow: "#0088ff", branches: 1 });
      drawLightning(ctx, X.SWIM + 380, 660, X.SWIM + 30, 860, fSeed + 23, { width: 9, jitter: 46, color: "#4de8ff", glow: "#0088ff", branches: 1 });

      const pop = easeOutBack(invLerp(B.zap.t0 - 0.04, B.zap.t0 + 0.2, t));
      ctx.save();
      ctx.translate(X.SWIM, 445);
      ctx.scale(pop, pop);
      ctx.rotate(-0.08);
      drawStarburst(ctx, 0, 0, 195, 130, 12, "#ffe14d", "#071024", 10);
      drawOutlinedText(ctx, "ZAP!", 0, 6, { font: '900 104px "Inter", sans-serif', fill: "#ff2a4b", stroke: "#071024", strokeWidth: 14 });
      ctx.restore();
    }

    if (t >= B.what_happened.t0 && t < B.toaster.t0 + 0.4) {
      const p = easeOutBack(invLerp(B.what_happened.t0, B.what_happened.t0 + 0.35, t));
      [{ x: X.SWIM - 290, y: 580, r: -0.22 }, { x: X.SWIM + 300, y: 560, r: 0.24 }].forEach((q, idx) => {
        ctx.save();
        ctx.translate(q.x, q.y + Math.sin(t * 5 + idx) * 14);
        ctx.rotate(q.r);
        ctx.scale(p, p);
        drawOutlinedText(ctx, "?", 0, 0, { font: '900 126px "Inter", sans-serif', fill: "#ffe14d", stroke: "#071024", strokeWidth: 14 });
        ctx.restore();
      });
    }
  }

  // --- ZONE 1B: Toaster Splash + NOPE! (X.TOASTER) ---
  if (t >= B.toaster.t0 - 0.2 && visible(X.TOASTER)) {
    const drop = easeOut(invLerp(B.toaster.t0, B.toaster.t0 + 1.0, t));
    const ty = lerp(80, 860, drop) + Math.sin(t * 4.5) * 14 * drop;
    const popToast = easeOutBack(invLerp(B.toaster.t0 + 0.85, B.toaster.t0 + 1.4, t));
    drawToaster(ctx, t, X.TOASTER, ty, Math.sin(t * 4) * 0.14, 1.38, popToast);
    if (drop > 0.72) {
      const sp = invLerp(0.72, 1.0, drop);
      ctx.strokeStyle = `rgba(215, 248, 255, ${0.8 * (1 - sp * 0.5)})`;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.ellipse(X.TOASTER, 955, 110 + sp * 200, 30 + sp * 40, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (t >= B.nope.t0 - 0.04) {
      const st = easeOutBack(invLerp(B.nope.t0 - 0.04, B.nope.t0 + 0.22, t));
      drawComicStamp(ctx, "NOPE!", X.TOASTER, 825, -0.15, "#ff2a4b", st * 1.38);
    }
  }

  // --- ZONE 1C: Power Outlet + Live Voltage Gauge + Rejected Gadgets + 1000% Phone (X.OUTLET) ---
  if (visible(X.OUTLET) && microBlend < 0.85) {
    if (t >= B.power_outlet.t0 && t < B.no_charger.t0) {
      const bp = easeOutBack(invLerp(B.power_outlet.t0, B.power_outlet.t0 + 0.35, t));
      ctx.save();
      ctx.translate(X.OUTLET, 480);
      ctx.scale(bp, bp);
      drawOutlinedText(ctx, "⚡ SWIMMING POWER OUTLET ⚡", 0, 0, {
        font: '900 46px "Inter", sans-serif', fill: "#ffe14d", stroke: "#071024", strokeWidth: 12,
      });
      ctx.restore();
      // Live glowing 600V river battery meter right under eel!
      ctx.save();
      ctx.translate(X.OUTLET, 1145);
      ctx.scale(bp, bp);
      ctx.fillStyle = "rgba(8, 18, 42, 0.9)";
      ctx.strokeStyle = "#4de8ff";
      ctx.lineWidth = 7;
      roundRect(ctx, -295, -58, 590, 116, 24);
      ctx.fill();
      ctx.stroke();
      const fillU = clamp(invLerp(B.power_outlet.t0, B.power_outlet.t1, t), 0.15, 1);
      ctx.fillStyle = "#162d54";
      roundRect(ctx, -260, -20, 380, 40, 14);
      ctx.fill();
      ctx.fillStyle = "#ffe14d";
      roundRect(ctx, -260, -20, 380 * fillU, 40, 14);
      ctx.fill();
      ctx.fillStyle = "#4de8ff";
      ctx.font = '900 36px "Inter", sans-serif';
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(`${Math.round(600 * fillU)}V`, 142, 2);
      ctx.restore();
    }
    if (t >= B.no_charger.t0 && t < B.is_charger.t0) {
      const items = [
        { t0: B.no_charger.t0 + 0.3, x: X.OUTLET - 315, kind: "charger", label: "CHARGER" },
        { t0: B.no_powerbank.t0, x: X.OUTLET, kind: "bank", label: "POWER BANK" },
        { t0: B.no_cable.t0, x: X.OUTLET + 315, kind: "cable", label: "CABLE" },
      ];
      items.forEach((it) => {
        if (t < it.t0) return;
        const p = easeOutBack(invLerp(it.t0, it.t0 + 0.25, t));
        ctx.save();
        ctx.translate(it.x, 1135);
        ctx.scale(p, p);
        ctx.fillStyle = "rgba(10, 20, 44, 0.88)";
        ctx.strokeStyle = "#4de8ff";
        ctx.lineWidth = 6;
        roundRect(ctx, -130, -110, 260, 220, 26);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "#071024";
        ctx.lineWidth = 5;
        if (it.kind === "charger") {
          ctx.fillStyle = "#e8f2ff";
          roundRect(ctx, -36, -54, 72, 62, 12);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#b8cce0";
          roundRect(ctx, -20, -80, 12, 28, 3);
          ctx.fill();
          roundRect(ctx, 8, -80, 12, 28, 3);
          ctx.fill();
        } else if (it.kind === "bank") {
          ctx.fillStyle = "#2b426b";
          roundRect(ctx, -56, -58, 112, 74, 14);
          ctx.fill();
          ctx.stroke();
          drawBoltIcon(ctx, 0, -21, 18, "#ffe14d", "#071024");
        } else {
          ctx.strokeStyle = "#9fe8ff";
          ctx.lineWidth = 10;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(-58, -10);
          ctx.bezierCurveTo(-24, -68, 24, 24, 58, -36);
          ctx.stroke();
        }
        ctx.fillStyle = "#ffffff";
        ctx.font = '900 28px "Inter", sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(it.label, 0, 66);
        ctx.strokeStyle = "#ff2a4b";
        ctx.lineWidth = 16;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-78, -74);
        ctx.lineTo(78, 74);
        ctx.moveTo(78, -74);
        ctx.lineTo(-78, 74);
        ctx.stroke();
        ctx.restore();
      });
    }
    if (t >= B.is_charger.t0 && t < B.zoom_inside.t0 + 0.5) {
      const p = easeOutBack(invLerp(B.is_charger.t0, B.is_charger.t0 + 0.35, t));
      drawLightning(ctx, eel.x - 320, eel.y + 10, X.OUTLET - 100, 1080, Math.floor(t * 22), {
        width: 9, jitter: 35, color: "#ffe14d", glow: "#00e5ff", branches: 1,
      });
      ctx.save();
      ctx.translate(X.OUTLET, 1140);
      ctx.scale(p, p);
      ctx.fillStyle = "#0e172a";
      ctx.strokeStyle = "#4de8ff";
      ctx.lineWidth = 9;
      roundRect(ctx, -195, -130, 390, 260, 32);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#2ee59d";
      roundRect(ctx, -155, -70, 310, 100, 18);
      ctx.fill();
      drawOutlinedText(ctx, "⚡ 1000%", 0, -20, { font: '900 66px "Inter", sans-serif', fill: "#ffe14d", stroke: "#071024", strokeWidth: 10 });
      ctx.fillStyle = "#9fe8ff";
      ctx.font = '900 32px "Inter", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("TURBO EEL CHARGING!", 0, 78);
      ctx.restore();
    }
  }

  // --- ZONE 2D: Wi-Fi Password Joke + Confused Tourist Fish with Smartphone (X.WIFI) ---
  if (t >= B.wifi_joke.t0 - 0.3 && visible(X.WIFI)) {
    // Confused little tourist fish trying to connect its phone!
    drawLittleFish(ctx, t, { cx: X.WIFI + 310, cy: 905 + Math.sin(t * 4) * 10, scale: 0.92, flipX: true });
    ctx.save();
    ctx.translate(X.WIFI + 215, 920 + Math.sin(t * 4) * 10);
    ctx.fillStyle = "#162442";
    ctx.strokeStyle = "#4de8ff";
    ctx.lineWidth = 5;
    roundRect(ctx, -26, -42, 52, 84, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ff4d6d";
    ctx.font = '900 22px "Inter", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("???", 0, 8);
    ctx.restore();

    const wp = easeOutBack(invLerp(B.wifi_joke.t0 - 0.1, B.wifi_joke.t0 + 0.35, t));
    ctx.save();
    ctx.translate(X.WIFI, 1130);
    ctx.scale(wp, wp);
    ctx.fillStyle = "rgba(10, 18, 40, 0.92)";
    ctx.strokeStyle = "#4de8ff";
    ctx.lineWidth = 8;
    roundRect(ctx, -370, -150, 740, 300, 32);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#4de8ff";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    for (let r = 1; r <= 3; r++) {
      ctx.beginPath();
      ctx.arc(-235, 15, r * 26, Math.PI * 1.2, Math.PI * 1.8);
      ctx.stroke();
    }
    ctx.fillStyle = "#ffe14d";
    ctx.beginPath();
    ctx.arc(-235, 22, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = "left";
    ctx.fillStyle = "#ffffff";
    ctx.font = '900 42px "Inter", sans-serif';
    ctx.fillText("EEL_5G_FREE", -130, -52);
    ctx.strokeStyle = "#ff4d6d";
    ctx.fillStyle = "#ff4d6d";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-116, -2, 8, Math.PI, 0);
    ctx.stroke();
    roundRect(ctx, -128, -2, 24, 18, 4);
    ctx.fill();
    ctx.font = '800 30px "Courier New", monospace';
    ctx.fillText("PASSWORD REQUIRED", -92, 8);
    ctx.fillStyle = "#ffe14d";
    ctx.font = '800 30px "Inter", sans-serif';
    ctx.fillText("Status: Eel says NOPE.", -130, 68);
    ctx.restore();
  }

  // --- ZONE 3A: Hunting + Little Fish + FISH.EXE + Chef Dinner (X.HUNT) ---
  if (visible(X.HUNT)) {
    const dischargeOn = t >= B.organs_on.t0 + 0.5 && t < B.eel_casually.t0;
    const fishStunned = t >= B.fish_stun.t0 + 0.35;
    const nerveXray = t >= B.nerves_muscles.t0 + 0.4 && !fishStunned;

    if (dischargeOn) {
      for (let k = 0; k < 4; k++) {
        const r = ((t * 320 + k * 190) % 760) + 90;
        const a = clamp(1 - r / 840, 0, 1) * 0.65;
        ctx.save();
        ctx.strokeStyle = `rgba(77, 232, 255, ${a})`;
        ctx.lineWidth = 8;
        ctx.setLineDash([28, 18]);
        ctx.beginPath();
        ctx.arc(eel.x + 40, eel.y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      if (t >= B.nerves_muscles.t0 && t < B.fish_exe.t0) {
        drawLightning(ctx, eel.x + 170, eel.y, X.HUNT + 260, 895, Math.floor(t * 24), {
          width: 9, jitter: 42, color: "#4de8ff", glow: "#00aaff", branches: 1,
        });
      }
    }

    const swimU = clamp(invLerp(B.little_fish.t0 - 0.6, B.fish_stun.t0 + 0.35, t), 0, 1);
    const fx = lerp(X.HUNT + 620, X.HUNT + 265, easeOut(swimU));
    const fy = 895 + (fishStunned ? 0 : Math.sin(t * 6) * 20);
    drawLittleFish(ctx, t, {
      cx: fx, cy: fy, scale: 1.22, flipX: true,
      stunned: fishStunned, nerveXray, rot: fishStunned ? 0.3 : 0,
    });

    if (t >= B.little_fish.t0 && t < B.nerves_muscles.t0 + 0.4) {
      ["♪", "♫"].forEach((sym, i) => {
        ctx.fillStyle = "#ffe14d";
        ctx.font = '900 54px "Inter", sans-serif';
        ctx.fillText(sym, fx - 120 - i * 48, fy - 75 - Math.sin(t * 6 + i) * 18);
      });
    }

    if (fishStunned && t < B.extension_cord.t0) {
      ctx.save();
      ctx.fillStyle = "rgba(8, 16, 36, 0.92)";
      ctx.strokeStyle = "#ffe14d";
      ctx.lineWidth = 5;
      roundRect(ctx, fx - 115, fy - 150, 230, 62, 16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffe14d";
      roundRect(ctx, fx - 88, fy - 133, 10, 28, 3);
      ctx.fill();
      roundRect(ctx, fx - 72, fy - 133, 10, 28, 3);
      ctx.fill();
      ctx.font = '900 32px "Inter", sans-serif';
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("PAUSED", fx - 48, fy - 118);
      ctx.restore();
    }

    if (t >= B.fish_exe.t0 - 0.04 && t < B.eel_casually.t0 + 0.15) {
      const ep = easeOutBack(invLerp(B.fish_exe.t0 - 0.04, B.fish_exe.t0 + 0.22, t));
      drawWindowsError(ctx, t, X.HUNT, 1205, ep * 1.04);
    }

    if (t >= B.dinner_served.t0 - 0.05 && t < B.extension_cord.t0 + 0.2) {
      const dp = easeOutBack(invLerp(B.dinner_served.t0 - 0.05, B.dinner_served.t0 + 0.28, t));
      ctx.save();
      ctx.translate(X.HUNT + 20, 420);
      ctx.scale(dp, dp);
      drawStarburst(ctx, 0, 0, 235, 170, 14, "#ffe14d", "#071024", 10);
      drawOutlinedText(ctx, "DINNER IS", 0, -34, { font: '900 56px "Inter", sans-serif', fill: "#ff2a4b", stroke: "#071024", strokeWidth: 11 });
      drawOutlinedText(ctx, "SERVED!", 0, 38, { font: '900 60px "Inter", sans-serif', fill: "#071024", stroke: "#ffffff", strokeWidth: 8 });
      ctx.restore();
      // Shiny silver dining cloche + plate popping under frozen fish!
      ctx.save();
      ctx.translate(X.HUNT - 240, 1185);
      ctx.scale(dp, dp);
      ctx.fillStyle = "#dce8f5";
      ctx.strokeStyle = "#071024";
      ctx.lineWidth = 7;
      roundRect(ctx, -115, 22, 230, 24, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#b8cee3";
      ctx.beginPath();
      ctx.arc(0, 22, 86, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffe14d";
      ctx.beginPath();
      ctx.arc(0, -70, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Mini Live Swim-Heartbeat ECG Monitor in top-left of hunting zone!
    if (t >= B.little_fish.t0 - 0.1 && t < B.eel_casually.t0) {
      ctx.save();
      ctx.translate(X.HUNT - 265, 425);
      ctx.fillStyle = "rgba(8, 18, 38, 0.88)";
      ctx.strokeStyle = fishStunned ? "#ff3b5c" : "#2ee59d";
      ctx.lineWidth = 5;
      roundRect(ctx, -160, -54, 320, 108, 18);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = fishStunned ? "#ff3b5c" : "#2ee59d";
      ctx.font = '800 22px "Courier New", monospace';
      ctx.textAlign = "left";
      ctx.fillText(fishStunned ? "SWIM.EXE: FROZEN" : "SWIM.EXE: ACTIVE", -140, -24);
      ctx.strokeStyle = fishStunned ? "#ff3b5c" : "#2ee59d";
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (let x = -140; x <= 140; x += 8) {
        const y = fishStunned ? 18 : 18 + Math.sin(x * 0.14 - t * 14) * (Math.abs(x % 56) < 16 ? 24 : 5);
        if (x === -140) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }
  }

  // --- ZONE 3B: Wet Extension Cord on Mossy Boulder (X.CORD) ---
  if (visible(X.CORD)) {
    ctx.save();
    ctx.translate(X.CORD, 1130);
    if (t >= B.extension_cord.t0 - 0.2 && t < B.interesting.t0 + 0.2) {
      drawOutlinedText(ctx, "SPOT THE DIFFERENCE?", 0, -780, {
        font: '900 54px "Inter", sans-serif', fill: "#ffe14d", stroke: "#071024", strokeWidth: 12,
      });
    }
    ctx.fillStyle = "rgba(10, 24, 52, 0.80)";
    ctx.strokeStyle = "#ff9f2e";
    ctx.lineWidth = 7;
    roundRect(ctx, -410, -180, 820, 360, 30);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 44;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-280, 15);
    ctx.bezierCurveTo(-135, -105, -20, 105, 155, -20);
    ctx.lineTo(240, -20);
    ctx.stroke();
    ctx.strokeStyle = "#ff6b1a";
    ctx.lineWidth = 28;
    ctx.stroke();
    ctx.fillStyle = "#ff8524";
    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 7;
    roundRect(ctx, 200, -64, 115, 88, 18);
    ctx.fill();
    ctx.stroke();
    [235, 280].forEach((gx) => {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(gx, -22, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#071024";
      ctx.beginPath();
      ctx.arc(gx + Math.sin(t * 8) * 5, -22, 7, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = "#62f0ff";
    for (let d = 0; d < 4; d++) {
      const dy = (t * 140 + d * 45) % 115;
      ctx.beginPath();
      ctx.arc(-155 + d * 115, 35 + dy, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#ff9f2e";
    ctx.font = '900 32px "Inter", sans-serif';
    ctx.textAlign = "center";
    ctx.fillText("WET EXTENSION CORD (0% DIFFERENCE)", 0, 128);
    ctx.restore();
  }

  // --- ZONE 4A: Twilight Sonar Reef (X.SONAR) ---
  if (visible(X.SONAR) && t >= B.sonar_sense.t0 - 0.5 && t < B.eel_chat.t0 + 0.4) {
    for (let k = 0; k < 4; k++) {
      const r = ((t * 240 + k * 170) % 660) + 60;
      const a = clamp(1 - r / 720, 0, 1) * 0.72;
      ctx.strokeStyle = `rgba(46, 229, 157, ${a})`;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(eel.x + 20, eel.y, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Multiple glowing sonar-detected objects lighting up as green rings sweep!
    [
      { dx: 300, y: 580, lbl: "ROCK", shape: "rock" },
      { dx: -290, y: 1160, lbl: "OLD BOOT", shape: "boot" },
      { dx: 290, y: 1170, lbl: "SNACK?", shape: "fish" },
    ].forEach((obj) => {
      ctx.save();
      ctx.translate(X.SONAR + obj.dx, obj.y);
      ctx.fillStyle = "rgba(46, 229, 157, 0.22)";
      ctx.strokeStyle = "#2ee59d";
      ctx.lineWidth = 5;
      if (obj.shape === "rock") {
        ctx.beginPath();
        ctx.arc(0, 0, 68, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (obj.shape === "boot") {
        roundRect(ctx, -38, -58, 48, 86, 10);
        ctx.fill();
        ctx.stroke();
        roundRect(ctx, -38, 4, 92, 34, 12);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.ellipse(0, 0, 48, 26, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = "#2ee59d";
      ctx.font = '800 26px "Courier New", monospace';
      ctx.textAlign = "center";
      ctx.fillText(obj.lbl, 0, 64);
      ctx.restore();
    });
  }

  // --- ZONE 4B: Buddy Electric Eel Chat + Tiny Wide-Eyed Baby Eel (X.CHAT) ---
  if (visible(X.CHAT)) {
    drawElectricEel(ctx, t, {
      cx: X.CHAT + 210, cy: 960 + Math.sin(t * 2.5 + 1) * 14,
      scale: 0.88, flipX: true, mood: "smug", glow: 0.42,
    });
    // Tiny baby eel watching in awe!
    drawElectricEel(ctx, t, {
      cx: X.CHAT - 250, cy: 1185 + Math.sin(t * 3.8) * 12,
      scale: 0.46, mood: "happy", glow: 0.35,
    });
    if (t >= B.eel_chat.t0 - 0.1 && t < B.panel_enter.t0 + 0.2) {
      const talk1 = Math.sin(t * 7) > -0.2;
      ctx.save();
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#071024";
      ctx.lineWidth = 7;
      roundRect(ctx, X.CHAT - 330, 460, 310, 110, 28);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#0066ff";
      ctx.font = '900 42px "Inter", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText(talk1 ? "⚡ BZZ-BZZ?" : "⚡ ...!", X.CHAT - 175, 528);
      roundRect(ctx, X.CHAT + 20, 665, 330, 110, 28);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ff7a29";
      ctx.fillText(talk1 ? "⚡ ZZT-LOL!" : "⚡ SUP BRO!", X.CHAT + 185, 732);
      ctx.restore();
    }
  }

  // --- ZONE 4C: Holographic Power Control Panel (X.PANEL) ---
  let activeMode = 0;
  if (t >= B.mode_low.t0 && t < B.mode_high.t0) activeMode = 1;
  else if (t >= B.mode_high.t0 && t < B.mode_dinner.t0) activeMode = 2;
  else if (t >= B.mode_dinner.t0 && t < B.not_actual.t0) activeMode = 3;

  if (visible(X.PANEL) && t >= B.panel_enter.t0 + 0.1) {
    if (activeMode === 1) {
      for (let k = 0; k < 3; k++) {
        const r = ((t * 210 + k * 140) % 420) + 60;
        ctx.strokeStyle = `rgba(46, 229, 157, ${clamp(1 - r / 480, 0, 1) * 0.7})`;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(eel.x, eel.y, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (activeMode === 2) {
      drawLightning(ctx, eel.x - 360, eel.y - 90, eel.x + 360, eel.y + 80, Math.floor(t * 24), {
        width: 11, jitter: 52, color: "#ff9f2e", glow: "#ff3b5c", branches: 2,
      });
    } else if (activeMode === 3) {
      drawLightning(ctx, eel.x - 330, eel.y + 60, eel.x + 350, eel.y - 70, Math.floor(t * 24) + 5, {
        width: 11, jitter: 46, color: "#ffe14d", glow: "#ff2a4b", branches: 2,
      });
    }
    const panelPop = easeOutBack(invLerp(B.panel_enter.t0 + 0.25, B.panel_enter.t0 + 0.85, t));
    const sticky = easeOutBack(invLerp(B.not_actual.t0 + 0.25, B.not_actual.t0 + 0.7, t));
    drawControlPanel(ctx, t, {
      cx: X.PANEL, cy: lerp(1580, 1110, clamp(panelPop, 0, 1.1)),
      activeMode, stickyNote: sticky,
    });
    // Live Analog Voltage Speedometer Gauge floating top-left of Control Panel!
    {
      const targetAng = activeMode === 1 ? -0.9 : activeMode === 2 ? 0.45 : activeMode === 3 ? 1.15 : -1.25;
      const col = activeMode === 1 ? "#2ee59d" : activeMode === 2 ? "#ff9f2e" : activeMode === 3 ? "#ff3b5c" : "#4de8ff";
      ctx.save();
      ctx.translate(X.PANEL - 335, 315);
      ctx.scale(clamp(panelPop, 0, 1), clamp(panelPop, 0, 1));
      ctx.fillStyle = "rgba(10, 18, 42, 0.92)";
      ctx.strokeStyle = col;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, 82, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = col;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(0, 0, 58, Math.PI * 0.85, Math.PI * 2.15);
      ctx.stroke();
      ctx.save();
      ctx.rotate(targetAng + Math.sin(t * 18) * (activeMode >= 2 ? 0.08 : 0.01));
      ctx.strokeStyle = "#ffe14d";
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.lineTo(0, -54);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = "#fff";
      ctx.font = '900 22px "Inter", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText(activeMode === 3 ? "650V!" : activeMode === 2 ? "450V" : activeMode === 1 ? "10V" : "IDLE", 0, 48);
      ctx.restore();
    }
  }

  // --- ZONE 5A: Sunken Ornate Vanity Mirror + Hanging Underwater Lantern (X.MIRROR) ---
  if (visible(X.MIRROR)) {
    // Swaying vintage lantern hanging from top-left grotto arch
    ctx.save();
    ctx.translate(X.MIRROR - 395, 195);
    ctx.rotate(Math.sin(t * 2.1) * 0.08);
    ctx.strokeStyle = "#4d5d75";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, -80);
    ctx.lineTo(0, 75);
    ctx.stroke();
    ctx.fillStyle = "rgba(255, 225, 110, 0.25)";
    ctx.beginPath();
    ctx.arc(0, 110, 74, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffe14d";
    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 6;
    roundRect(ctx, -26, 76, 52, 68, 14);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    const twist = t >= B.not_true_eel.t0;
    ctx.save();
    ctx.translate(X.MIRROR, 630);
    // Stone pedestal resting on riverbed
    ctx.fillStyle = "#22344d";
    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 8;
    roundRect(ctx, -110, 290, 220, 620, 20);
    ctx.fill();
    ctx.stroke();

    // Ornate Gold Mirror Frame
    ctx.fillStyle = "#e8b948";
    ctx.lineWidth = 10;
    roundRect(ctx, -360, -310, 720, 620, 200);
    ctx.fill();
    ctx.stroke();

    const mg = ctx.createLinearGradient(-320, -270, 320, 270);
    mg.addColorStop(0, "#87e4ff");
    mg.addColorStop(0.45, "#2b6b99");
    mg.addColorStop(1, "#123456");
    ctx.fillStyle = mg;
    roundRect(ctx, -322, -272, 644, 544, 175);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    roundRect(ctx, -318, -268, 636, 536, 170);
    ctx.clip();
    drawElectricEel(ctx, t, {
      cx: 15, cy: -42, scale: 0.88,
      mood: twist ? "shocked" : "smug",
      detectiveHat: twist, glow: 0.3,
    });
    if (twist) {
      ctx.save();
      ctx.translate(-165, -135);
      ctx.rotate(-0.25 + Math.sin(t * 4) * 0.12);
      ctx.strokeStyle = "#071024";
      ctx.lineWidth = 10;
      ctx.fillStyle = "rgba(210, 250, 255, 0.5)";
      ctx.beginPath();
      ctx.arc(0, 0, 50, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#7a4424";
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.moveTo(35, 35);
      ctx.lineTo(90, 90);
      ctx.stroke();
      ctx.restore();

      const cp = easeOutBack(invLerp(B.not_true_eel.t0 + 0.1, B.not_true_eel.t0 + 0.45, t));
      ctx.save();
      ctx.translate(0, 155);
      ctx.scale(cp, cp);
      ctx.fillStyle = "#fffaf0";
      ctx.strokeStyle = "#071024";
      ctx.lineWidth = 8;
      roundRect(ctx, -265, -66, 530, 132, 16);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ff2a4b";
      ctx.font = '900 42px "Inter", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("IDENTITY", 0, -22);
      ctx.fillStyle = "#071024";
      ctx.fillText("CONFUSION", 0, 28);
      ctx.restore();
    }
    ctx.restore();
    ctx.restore();

    if (t >= B.knifefish.t0 - 0.05 && t < B.so_electric.t0 + 0.4) {
      const kp = easeOutBack(invLerp(B.knifefish.t0 - 0.05, B.knifefish.t0 + 0.28, t));
      drawComicStamp(ctx, "ACTUALLY A KNIFEFISH!", X.MIRROR, 245, -0.05, "#00c2ff", kp * 0.85);
    } else if (twist && t < B.knifefish.t0) {
      const tp = easeOutBack(invLerp(B.not_true_eel.t0, B.not_true_eel.t0 + 0.25, t));
      drawComicStamp(ctx, "PLOT TWIST!", X.MIRROR, 245, -0.1, "#ff2a4b", tp * 1.1);
    }
  }

  // --- ZONE 5B: Floating Checklist Stamps (X.CHECKLIST) ---
  if (visible(X.CHECKLIST) && t >= B.so_electric.t0 - 0.1) {
    const checks = [
      { t0: B.so_electric.t0, label: "ELECTRIC", ok: true, y: 810 },
      { t0: B.fish_shaped.t0, label: "FISH-SHAPED", ok: true, y: 980 },
      { t0: B.misleading.t0, label: "ACTUALLY AN EEL", ok: false, y: 1150 },
    ];
    checks.forEach((c) => {
      if (t < c.t0) return;
      const p = easeOutBack(invLerp(c.t0, c.t0 + 0.26, t));
      ctx.save();
      ctx.translate(X.CHECKLIST, c.y);
      ctx.scale(p, p);
      ctx.fillStyle = "rgba(12, 22, 48, 0.92)";
      ctx.strokeStyle = c.ok ? "#2ee59d" : "#ff3b5c";
      ctx.lineWidth = 8;
      roundRect(ctx, -390, -64, 780, 128, 26);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = c.ok ? "#2ee59d" : "#ff3b5c";
      ctx.beginPath();
      ctx.arc(-320, 0, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#071024";
      ctx.lineWidth = 9;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      if (c.ok) {
        ctx.moveTo(-337, 0);
        ctx.lineTo(-324, 14);
        ctx.lineTo(-301, -14);
      } else {
        ctx.moveTo(-335, -15);
        ctx.lineTo(-305, 15);
        ctx.moveTo(-305, -15);
        ctx.lineTo(-335, 15);
      }
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.font = '900 46px "Inter", sans-serif';
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(c.label, -260, 2);
      ctx.restore();
    });
  }

  // --- ZONE 5C: Underwater Nature Naming Dept. Desk + Exhausted Snail Intern & Flying Papers (X.NAMING) ---
  if (visible(X.NAMING)) {
    drawNamingDept(ctx, t, X.NAMING, 1080, 1.12);
    // Flying stamped "EEL ✓" paperwork drifting up from desk!
    for (let p = 0; p < 3; p++) {
      const py = 860 - ((t * 58 + p * 95) % 250);
      const px = X.NAMING - 310 + p * 110 + Math.sin(t * 3 + p) * 26;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(Math.sin(t * 2.5 + p) * 0.28);
      ctx.fillStyle = "#fffaf0";
      ctx.strokeStyle = "#071024";
      ctx.lineWidth = 4;
      roundRect(ctx, -38, -26, 76, 52, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ff3b5c";
      ctx.font = '900 18px "Inter", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("EEL ✓", 0, 6);
      ctx.restore();
    }
    // Exhausted Snail Intern on far-left carrying giant misnamed animal file stack!
    ctx.save();
    ctx.translate(X.NAMING - 420, 1365);
    ctx.scale(0.84, 0.84);
    // Teetering misnamed files
    ["JELLYFISH?", "STARFISH?", "SEAHORSE?"].forEach((lbl, idx) => {
      ctx.save();
      ctx.translate(Math.sin(t * 4 + idx) * 6, -98 - idx * 44);
      ctx.rotate(Math.sin(t * 3 + idx) * 0.06);
      ctx.fillStyle = idx % 2 === 0 ? "#f5e6c4" : "#e3effa";
      ctx.strokeStyle = "#071024";
      ctx.lineWidth = 5;
      roundRect(ctx, -78, -20, 156, 38, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#071024";
      ctx.font = '900 19px "Inter", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText(lbl, 0, 6);
      ctx.restore();
    });
    // Cute snail body + spiral shell
    ctx.fillStyle = "#c98b5b";
    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(-18, -32, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#95d6a4";
    roundRect(ctx, -45, -10, 108, 28, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(48, -22, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#071024";
    ctx.beginPath();
    ctx.arc(49, -22, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (t >= B.naming_dept.t0) {
      const sp = easeOutBack(invLerp(B.naming_dept.t0, B.naming_dept.t0 + 0.35, t));
      drawComicStamp(ctx, '"EEL"??', X.NAMING + 210, 725, 0.08, "#ff3b5c", sp * 1.05);
    }
  }

  // --- ZONE 6A: Open River Recap (X.RECAP) ---
  if (visible(X.RECAP) && t >= B.recap_cells.t0 - 0.1) {
    const p1 = easeOutBack(invLerp(B.recap_cells.t0, B.recap_cells.t0 + 0.35, t));
    const p2 = easeOutBack(invLerp(B.recap_nerves.t0, B.recap_nerves.t0 + 0.35, t));
    const p3 = easeOutBack(invLerp(B.recap_combine.t0 + 0.4, B.recap_combine.t0 + 0.85, t));
    const cards = [
      { p: p1, y: 785, title: "1. ELECTROCYTES", sub: "Thousands of microscopic batteries", col: "#4de8ff" },
      { p: p2, y: 1000, title: "2. NERVOUS SYSTEM", sub: "Fires them all together in sync", col: "#ffe14d" },
      { p: p3, y: 1215, title: "3. COMBINED DISCHARGE", sub: "High-voltage shock on demand! ⚡", col: "#2ee59d" },
    ];
    cards.forEach((c) => {
      if (c.p <= 0.02) return;
      ctx.save();
      ctx.translate(X.RECAP, c.y);
      ctx.scale(c.p, c.p);
      ctx.fillStyle = "rgba(8, 18, 42, 0.9)";
      ctx.strokeStyle = c.col;
      ctx.lineWidth = 7;
      roundRect(ctx, -420, -80, 840, 160, 28);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = "left";
      ctx.fillStyle = c.col;
      ctx.font = '900 38px "Inter", sans-serif';
      ctx.fillText(c.title, -370, -22);
      ctx.fillStyle = "#e8f6ff";
      ctx.font = '700 31px "Inter", sans-serif';
      ctx.fillText(c.sub, -370, 34);
      ctx.restore();
    });
    if (p1 > 0.2) {
      drawBatteryCell(ctx, t, { cx: X.RECAP + 330, cy: 785, scale: 0.6 * p1, charged: 0.9, sunglasses: true, thumbsUp: true });
    }
  }

  // --- ZONE 6B: Superhero Lightning Sprint + Speed Wake + Cheering Battery Fans + Umbrella Fish (X.HERO) ---
  if (visible(X.HERO) && t >= B.living_station.t0 - 0.1) {
    if (t < B.handshake.t0) {
      // Dynamic anime speed wake streaks behind superhero eel!
      ctx.save();
      ctx.strokeStyle = "rgba(130, 240, 255, 0.35)";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      for (let s = 0; s < 6; s++) {
        const sy = 520 + s * 62;
        const sx = X.HERO - 480 + ((t * 540 + s * 170) % 620);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - 135, sy);
        ctx.stroke();
      }
      ctx.restore();
      drawLightning(ctx, X.HERO - 400, 440, eel.x - 120, eel.y - 20, Math.floor(t * 20), { width: 9, jitter: 38, color: "#ffe14d", glow: "#00e5ff", branches: 1 });
      drawLightning(ctx, X.HERO + 400, 460, eel.x + 150, eel.y - 20, Math.floor(t * 20) + 9, { width: 9, jitter: 38, color: "#4de8ff", glow: "#0088ff", branches: 1 });
      drawOutlinedText(ctx, "⚡ LIVING POWER STATION ⚡", X.HERO, 355, {
        font: '900 50px "Inter", sans-serif', fill: "#ffe14d", stroke: "#071024", strokeWidth: 12,
      });
      // Cheering mini electrocyte fans bouncing on left!
      drawBatteryCell(ctx, t, { cx: X.HERO - 310, cy: 1185 + Math.abs(Math.sin(t * 10)) * -24, scale: 0.56, charged: 0.95, sunglasses: true, thumbsUp: true });
      drawBatteryCell(ctx, t, { cx: X.HERO - 205, cy: 1215 + Math.abs(Math.sin(t * 10 + 1.4)) * -22, scale: 0.50, charged: 0.95, thumbsUp: true });
    }
    drawLittleFish(ctx, t, { cx: X.HERO + 160, cy: 1185, scale: 1.15, flipX: true, stunned: true, umbrella: true });
  }

  // --- ZONE 6C: Handshake Gag (X.HAND) ---
  if (visible(X.HAND) && t >= B.handshake.t0 - 0.3) {
    const zapped = t >= B.handshake.t1 - 0.5;
    const reach = easeOut(invLerp(B.handshake.t0, B.handshake.t1 - 0.5, t));
    const hx = lerp(X.HAND + 560, X.HAND + 230, reach);
    ctx.save();
    ctx.translate(hx, 875);
    ctx.fillStyle = "#ffcaa0";
    ctx.strokeStyle = "#071024";
    ctx.lineWidth = 8;
    roundRect(ctx, -100, -44, 340, 88, 38);
    ctx.fill();
    ctx.stroke();
    for (let f = 0; f < 3; f++) {
      roundRect(ctx, -145, -36 + f * 26, 64, 24, 10);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
    if (zapped) {
      drawLightning(ctx, eel.x + 160, eel.y, hx - 110, 875, Math.floor(t * 28), {
        segments: 6, jitter: 35, width: 12, color: "#ffe14d", glow: "#00e5ff", branches: 2,
      });
      drawComicStamp(ctx, "BAD IDEA! ⚡", X.HAND, 455, -0.09, "#ff2a4b", 1.25);
    } else {
      drawOutlinedText(ctx, "NICE TO MEET YOU!", X.HAND, 445, {
        font: '900 52px "Inter", sans-serif', fill: "#ffffff", stroke: "#071024", strokeWidth: 12,
      });
    }
  }

  // --- ZONE 6D: Mr. Syn Finale Cove (X.FINALE) ---
  if (visible(X.FINALE) && t >= B.mr_syn_outro.t0 - 0.35) {
    const u = invLerp(B.mr_syn_outro.t0 - 0.12, B.mr_syn_outro.t0 + 0.55, t);
    const pop = easeElastic(u);

    ctx.save();
    ctx.translate(X.FINALE, 725);
    ctx.rotate(t * 0.45);
    for (let i = 0; i < 16; i++) {
      ctx.rotate(Math.PI / 8);
      ctx.fillStyle = i % 2 === 0 ? "rgba(0, 212, 255, 0.14)" : "rgba(0, 102, 255, 0.08)";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-42, -900);
      ctx.lineTo(42, -900);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    for (let k = 0; k < 4; k++) {
      const a1 = t * 2.4 + k * (Math.PI / 2);
      const a2 = a1 + 0.9;
      drawLightning(
        ctx,
        X.FINALE + Math.cos(a1) * 290, 725 + Math.sin(a1) * 290,
        X.FINALE + Math.cos(a2) * 290, 725 + Math.sin(a2) * 290,
        Math.floor(t * 18) + k * 13,
        { segments: 6, jitter: 24, width: 7, color: "#4de8ff", glow: "#0088ff", branches: 0 }
      );
    }

    if (logoImg && logoImg.complete) {
      ctx.save();
      ctx.translate(X.FINALE, 725);
      ctx.scale(pop, pop);
      ctx.shadowColor = "#00d4ff";
      ctx.shadowBlur = 46;
      ctx.beginPath();
      ctx.arc(0, 0, 252, 0, Math.PI * 2);
      ctx.fillStyle = "#00d4ff";
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.drawImage(logoImg, -246, -246, 492, 492);
      ctx.restore();
    }

    const txtPop = easeOutBack(invLerp(B.mr_syn_outro.t0 + 0.12, B.mr_syn_outro.t0 + 0.55, t));
    // Celebratory floating electric sparkles & confetti around Mr. Syn logo!
    for (let sp = 0; sp < 10; sp++) {
      const ang = t * 1.1 + sp * ((Math.PI * 2) / 10);
      const rad = 335 + Math.sin(t * 3 + sp) * 28;
      drawSparkleStar(ctx, X.FINALE + Math.cos(ang) * rad, 725 + Math.sin(ang) * rad * 0.85, 16 + (sp % 3) * 5, sp % 2 === 0 ? "#ffe14d" : "#4de8ff");
    }
    ctx.save();
    ctx.translate(X.FINALE, 325);
    ctx.scale(txtPop, txtPop);
    drawOutlinedText(ctx, "STAY CURIOUS WITH", 0, -44, { font: '900 52px "Inter", sans-serif', fill: "#ffffff", stroke: "#071024", strokeWidth: 12 });
    drawOutlinedText(ctx, "MR. SYN! ⚡", 0, 40, { font: '900 82px "Inter", sans-serif', fill: "#4de8ff", stroke: "#071024", strokeWidth: 14 });
    ctx.restore();
  }

  // --- CONTINUOUS HERO ELECTRIC EEL ---
  if (microBlend < 0.96) {
    let mood = "smug";
    if (t < B.zap.t0) mood = "sneaky";
    else if (t >= B.is_charger.t0 && t < B.zoom_inside.t0) mood = "cool";
    else if (t >= B.organs_on.t0 && t < B.eel_casually.t0) mood = "sneaky";
    else if (t >= B.eel_casually.t0 && t < B.extension_cord.t0) mood = "hungry";
    else if (t >= B.interesting.t0 && t < B.panel_enter.t0) mood = "happy";
    else if (activeMode === 1) mood = "sneaky";
    else if (activeMode === 2) mood = "angry";
    else if (activeMode === 3) mood = "hungry";
    else if (t >= B.get_idea.t0 && t < B.surprising_fact.t0) mood = "wink";
    else if (t >= B.not_true_eel.t0 && t < B.recap_q.t0) mood = "shocked";
    else if (t >= B.recap_q.t0 && t < B.handshake.t0) mood = "cool";
    else if (t >= B.handshake.t1 - 0.5) mood = "wink";

    const eelGlow =
      inZap || activeMode >= 2 || (t >= B.living_station.t0 && t < B.handshake.t0) || (t >= B.handshake.t1 - 0.5 && t < B.mr_syn_outro.t0)
        ? 0.95
        : t >= B.organs_on.t0 && t < B.eel_casually.t0
        ? 0.85
        : 0.45;

    ctx.save();
    ctx.globalAlpha = 1 - microBlend;
    drawElectricEel(ctx, t, {
      cx: eel.x,
      cy: eel.y,
      scale: t >= B.living_station.t0 && t < B.handshake.t0 ? 1.15 : 1.02,
      flipX: t >= B.surprising_fact.t0 && t < B.so_electric.t0,
      mood,
      glow: eelGlow,
      plugTail: t >= B.meet_eel.t0 && (t < B.organs_on.t0 || (t >= B.extension_cord.t0 && t < B.interesting.t0) || t >= B.recap_q.t0),
      chefHat: t >= B.eel_casually.t0 && t < B.extension_cord.t0,
      utensils: (t >= B.eel_casually.t0 && t < B.extension_cord.t0) || activeMode === 3,
      monocle: (t >= B.sonar_sense.t0 && t < B.eel_chat.t0) || activeMode === 1,
      detectiveHat: t >= B.so_electric.t0 && t < B.recap_q.t0,
      cape: t >= B.living_station.t0 && t < B.handshake.t0,
      mrSynGlasses: t >= B.mr_syn_outro.t0 - 0.1,
    });
    if (t >= B.zoom_inside.t0 - 0.2 && t < B.electrocytes.t0 + 0.4) {
      ctx.strokeStyle = "#ffe14d";
      ctx.lineWidth = 5;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.arc(eel.x, eel.y, 76, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  ctx.restore(); // end world camera

  // Foreground 1.24x parallax river reeds for lush 3D depth!
  drawForegroundParallax(ctx, t, cam, microBlend);

  if (microBlend > 0.02) {
    renderInsideEel(ctx, t, B, microBlend);
  }

  ctx.restore(); // end shake

  // Clean top-right Mr. Syn watermark ONLY (zero top-left text!)
  const inOutroCard = t >= B.mr_syn_outro.t0 - 0.12;
  drawChannelHUD(ctx, t, logoImg, { showWatermark: !inOutroCard });

  if (t <= B.mr_syn_outro.t1 + 0.25) {
    drawCaptions(ctx, t, captionChunks);
  }
}
