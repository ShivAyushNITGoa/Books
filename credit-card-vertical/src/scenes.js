// Upgraded 6-scene fast-paced cinematic renderer for AnimationJsx:
// - ZERO top chapter headers (full unobstructed 9:16 vertical storytelling)
// - ZERO channel branding in the opening; iconic AnimationJsx circular logo & Subscribe CTA strictly in closing
// - Rich volumetric lighting, animated waiter, cash register, noir banker's lamp, vinyl scratch, payment terminal & confetti!
import {
  W, H, clamp, lerp, invLerp, easeOut, easeOutBack,
  roundRect, drawOutlinedText, drawSparkle, drawSpeedLines, drawSpotlightCone,
  drawConfettiBurst, drawStamp, drawSpeechBubble,
  drawNYCRestaurantBG, drawNoirOfficeBG, drawStudioStageBG, drawKaraokeCaptions,
} from "./helpers.js";
import {
  drawBusinessman, drawWaiter, drawGiantBill, draw3DEmptyWallet,
  drawSuperheroWife, drawCashRegister, draw3DCard, drawRotaryPhone,
  drawVinylRecordScratch, drawVintageTypewriter, drawCommuterTrainReveal,
  drawHowItWorkedStage,
} from "./props3d.js";

function drawBadgeChip(ctx, text, x, y, bg, border, scale = 1, fontSize = 31) {
  if (scale <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.font = `900 ${fontSize}px "Inter", sans-serif`;
  const tw = ctx.measureText(text).width;
  const bw = tw + 54, bh = 74;
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 18;
  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 6;
  roundRect(ctx, -bw / 2, -bh / 2, bw, bh, 22);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 0, 2);
  ctx.restore();
}

function drawStaringClient(ctx, x, y, flip = 1, t = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ctx.fillStyle = "#111b30";
  ctx.strokeStyle = "#040812";
  ctx.lineWidth = 6;
  roundRect(ctx, -82, 52, 164, 185, 44);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#e6b896";
  ctx.beginPath(); ctx.ellipse(0, -18, 58, 66, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#1e293b";
  ctx.beginPath(); ctx.arc(0, -50, 58, Math.PI, Math.PI * 2); ctx.fill();

  // Impatient judging eyes + raised suspicious eyebrow!
  const blink = Math.sin(t * 2.1 + x) > 0.96 ? 0.15 : 1;
  [-18, 22].forEach((ex, i) => {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.ellipse(ex, -20, 12, 12 * blink, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (blink > 0.5) {
      ctx.fillStyle = "#081020";
      ctx.beginPath(); ctx.arc(ex + 5, -20, 5.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = "#081020";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(ex - 13, -38 - (i === 1 ? 6 : 0));
    ctx.lineTo(ex + 13, -38);
    ctx.stroke();
  });
  ctx.strokeStyle = "#081020";
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-14, 18); ctx.lineTo(18, 18); ctx.stroke();

  // Impatiently tapping fingers on table!
  const tap = Math.abs(Math.sin(t * 10 + x)) * 8;
  ctx.fillStyle = "#e6b896";
  ctx.beginPath(); ctx.ellipse(54, 215 - tap, 18, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.restore();
}

// =========================================================================
// SCENE 1: NYC STEAKHOUSE WAITER + GIANT BILL + 3D EMPTY WALLET DISASTER!
// =========================================================================
function renderScene1(ctx, t, B) {
  const isWalletZoom = t >= B.and_suddenly.t0;
  const nothingHit = invLerp(B.nothing.t0 - 0.04, B.nothing.t0 + 0.35, t);
  const shake = t >= B.nothing.t0 && t < B.nothing.t0 + 0.55
    ? Math.sin(t * 78) * 20 * (1 - invLerp(B.nothing.t0, B.nothing.t0 + 0.55, t))
    : 0;

  ctx.save();
  ctx.translate(shake, shake * 0.5);

  if (!isWalletZoom) {
    // Subtle cinematic push-in on the fancy NYC dinner!
    const push = lerp(1.0, 1.045, invLerp(B.fancy_dinner.t0, B.and_suddenly.t0, t));
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(push, push);
    ctx.translate(-W / 2, -H / 2);

    drawNYCRestaurantBG(ctx, t, { tableY: 1205, showTable: true });

    // Tuxedo NYC Waiter sliding in from right to drop the bill!
    const waiterU = invLerp(B.waiter_bill.t0 - 0.35, B.waiter_bill.t0 + 0.35, t);
    drawWaiter(ctx, 885, 840, waiterU, t);

    // Smoothly slide Frank from balanced center-left (430) to left (290) when waiter brings the giant bill!
    const frankX = lerp(430, 290, easeOut(waiterU));
    const mood = t >= B.reach_wallet.t0 ? "reach" : t >= B.waiter_bill.t0 + 0.35 ? "panic" : "smug";
    drawBusinessman(ctx, frankX, 955, mood, t, 1.04);

    // Fancy porcelain dinner plate neatly on tablecloth below Frank
    ctx.fillStyle = "#efe2cc";
    ctx.beginPath(); ctx.ellipse(frankX, 1345, 138, 40, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(frankX, 1338, 126, 34, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Gleaming Silver Cloche Dome & Champagne on right half of table before giant bill replaces it!
    if (waiterU < 0.92) {
      ctx.save();
      ctx.globalAlpha = 1 - waiterU;
      ctx.translate(745, 1265);
      // Silver platter + domed cloche with rising steam!
      ctx.fillStyle = "#cbd5e1";
      ctx.strokeStyle = "#060c18";
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.ellipse(0, 24, 130, 28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      const domeG = ctx.createRadialGradient(-30, -45, 10, 0, 0, 118);
      domeG.addColorStop(0, "#ffffff");
      domeG.addColorStop(0.55, "#cbd5e1");
      domeG.addColorStop(1, "#64748b");
      ctx.fillStyle = domeG;
      ctx.beginPath(); ctx.arc(0, 16, 106, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffdf6b";
      ctx.beginPath(); ctx.arc(0, -96, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Rising delicate aroma steam wisps!
      ctx.strokeStyle = "rgba(255, 248, 225, 0.55)";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      [-36, 0, 36].forEach((sx, k) => {
        const sy = -115 - ((t * 36 + k * 24) % 55);
        ctx.beginPath();
        ctx.moveTo(sx, sy + 24);
        ctx.quadraticCurveTo(sx + 10, sy + 12, sx, sy);
        ctx.stroke();
      });
      ctx.restore();
    }

    // Giant bill slams down!
    const billDrop = invLerp(B.waiter_bill.t0, B.waiter_bill.t0 + 0.52, t);
    drawGiantBill(ctx, 690, 1110, billDrop, t);

    if (t >= B.reach_wallet.t0) {
      drawSpeechBubble(ctx, ['"Got it covered!"', '(*pats empty pocket*)'], 320, 610, 440, 126, 0, "down");
    }
    ctx.restore();
  } else {
    // DRAMATIC WHIP-ZOOM INTO EMPTY 3D LEATHER WALLET!
    drawNYCRestaurantBG(ctx, t, { dim: 0.74, showTable: false, showChandelier: false });
    if (t >= B.nothing.t0 - 0.05) {
      drawSpeedLines(ctx, W / 2, 830, t, "rgba(255, 59, 92, 0.20)", 28);
    }

    const openU = invLerp(B.and_suddenly.t0, B.nothing.t0 + 0.30, t);
    const tumbleU = invLerp(B.lint_dreams.t0 - 0.15, B.lint_dreams.t1 + 0.35, t);
    const zoomScale = lerp(0.84, 1.12, easeOut(nothingHit));

    ctx.save();
    ctx.translate(W / 2, 835);
    ctx.scale(zoomScale, zoomScale);
    draw3DEmptyWallet(ctx, 0, 0, openU, tumbleU, t);
    ctx.restore();

    if (t >= B.nothing.t0 - 0.04) {
      const nPop = easeOutBack(invLerp(B.nothing.t0 - 0.04, B.nothing.t0 + 0.25, t));
      drawStamp(ctx, "NOTHING!!", W / 2, 260, -0.06, "#ff3b5c", nPop * 1.38);
    }

    const c1 = easeOutBack(invLerp(B.no_cash.t0, B.no_cash.t0 + 0.22, t));
    const c2 = easeOutBack(invLerp(B.no_cards.t0, B.no_cards.t0 + 0.22, t));
    const c3 = easeOutBack(invLerp(B.no_coupon.t0, B.no_coupon.t0 + 0.22, t));
    drawBadgeChip(ctx, "✗ NO CASH", 198, 1345, "#9f1239", "#ff5c7a", c1, 27);
    drawBadgeChip(ctx, "✗ NO CARDS", 520, 1345, "#9f1239", "#ff5c7a", c2, 27);
    drawBadgeChip(ctx, "✗ NO COUPON", 865, 1345, "#9f1239", "#ff5c7a", c3, 27);

    if (t >= B.lint_dreams.t0) {
      const lPop = easeOutBack(invLerp(B.lint_dreams.t0, B.lint_dreams.t0 + 0.30, t));
      drawBadgeChip(ctx, "JUST LINT & BROKEN DREAMS", W / 2, 1460, "#1e293b", "#ffbe3b", lPop, 31);
    }
  }
  ctx.restore();
}

// =========================================================================
// SCENE 2: AWKWARD CLIENTS + SUPERHERO WIFE + CASH REGISTER + ROTARY PHONE!
//          (ZERO channel intro here — cuts straight to Scene 3!)
// =========================================================================
function renderScene2(ctx, t, B) {
  const isPhone = t >= B.phone_call.t0;

  if (isPhone) {
    drawNYCRestaurantBG(ctx, t, { dim: 0.44, tableY: 1215, showTable: true });
    drawSpotlightCone(ctx, 300, 0, 300, 1320, 310, "rgba(77, 232, 255, 0.16)");

    drawBusinessman(ctx, 295, 1020, "phone", t, 1.0);
    drawRotaryPhone(ctx, 775, 1085, t, t < B.honey_story.t0 + 0.45);

    if (t >= B.honey_story.t0 - 0.1) {
      const bPop = easeOutBack(invLerp(B.honey_story.t0 - 0.1, B.honey_story.t0 + 0.25, t));
      ctx.save();
      ctx.translate(W / 2, 470);
      ctx.scale(bPop, bPop);
      const lines = t >= B.fin_unavail.t0 - 0.1
        ? ['"Honey… funny story.', 'I\'m financially unavailable."']
        : ['"Honey… funny story…"'];
      drawSpeechBubble(ctx, lines, 0, 0, 840, 185, -170, "down", {
        bg: "#fffdf5",
        border: "#061024",
        textCol: "#08142b",
        font: '900 42px "Inter", sans-serif',
      });
      ctx.restore();
    }
    return;
  }

  // Sweating Frank under escalating awkward spotlight zoom + leaning clients + SUPERHERO WIFE + CASH REGISTER!
  const awkwardZoom = t < B.wife_rescue.t0
    ? lerp(1.0, 1.08, invLerp(B.famous_story.t0, B.wife_rescue.t0, t))
    : 1.0;
  ctx.save();
  ctx.translate(W / 2, 1000);
  ctx.scale(awkwardZoom, awkwardZoom);
  ctx.translate(-W / 2, -1000);

  drawNYCRestaurantBG(ctx, t, { tableY: 1205, showTable: true });
  drawSpotlightCone(ctx, W / 2, 0, W / 2, 1320, 295, "rgba(255, 224, 130, 0.22)");

  if (t >= B.wife_rescue.t0) {
    drawSpeedLines(ctx, 735, 620, t, "rgba(56, 232, 120, 0.22)", 24);
  }

  const leanIn = t < B.wife_rescue.t0 ? invLerp(B.frank_1949.t0, B.wife_rescue.t0, t) * 42 : 0;
  drawStaringClient(ctx, 145 + leanIn, 1025, 1, t);
  drawStaringClient(ctx, 935 - leanIn, 1025, -1, t);
  drawBusinessman(ctx, 540, 995, t >= B.wife_rescue.t0 + 0.45 ? "smug" : "sweat", t, 1.0);

  if (t >= B.forgot_clients.t0 && t < B.wife_rescue.t0 + 0.2) {
    drawSpeechBubble(ctx, ['"...Still waiting..."'], 215, 735, 305, 92, 0, "down", {
      font: '900 28px "Inter", sans-serif',
    });
    if (t >= B.forgot_clients.t0 + 0.8) {
      drawSpeechBubble(ctx, ['"Forgot his wallet?!"'], 845, 735, 325, 92, 0, "down", {
        font: '900 27px "Inter", sans-serif',
      });
    }
  }

  const fnU = easeOutBack(invLerp(B.frank_1949.t0, B.frank_1949.t0 + 0.35, t));
  drawBadgeChip(ctx, "FRANK McNAMARA • NYC 1949", W / 2, 1410, "#112445", "#ffbe3b", fnU);

  const wifeU = invLerp(B.wife_rescue.t0, B.wife_rescue.t0 + 0.68, t);
  if (wifeU > 0) {
    drawSuperheroWife(ctx, 735, 615, wifeU, t);
    const stU = easeOutBack(invLerp(B.wife_rescue.t0 + 0.32, B.wife_rescue.t0 + 0.72, t));
    drawStamp(ctx, "WIFE TO THE RESCUE!", 340, 325, -0.07, "#22c55e", stU * 1.08);
    // Gleaming vintage brass cash register popping open on table!
    const regU = invLerp(B.wife_rescue.t1 - 0.85, B.wife_rescue.t1 - 0.35, t);
    drawCashRegister(ctx, 845, 1265, regU);
  }
  ctx.restore();
}

// =========================================================================
// SCENE 3: LIGHTBULB BRAINSTORM + 1950 CARDBOARD DINERS' CLUB CARD REVEAL!
// =========================================================================
function renderScene3(ctx, t, B) {
  drawStudioStageBG(ctx, t, { palette: "retro" });

  const isCardHero = t >= B.in_1950.t0;

  if (!isCardHero) {
    drawSpotlightCone(ctx, W / 2, 180, W / 2, 1420, 460, "rgba(255, 224, 92, 0.16)");
    drawBusinessman(ctx, W / 2, 1085, "idea", t, 1.18);

    // Floating kinetic thought-cloud props orbiting the lightbulb!
    if (t >= B.why_cash.t0) {
      const q1 = easeOutBack(invLerp(B.why_cash.t0, B.why_cash.t0 + 0.35, t));
      drawBadgeChip(ctx, "✗ CARRY CASH EVERY DINNER?", 345, 275 + Math.sin(t * 4) * 8, "#361224", "#ff5c7a", q1, 30);
    }
    if (t >= B.one_card_multi.t0) {
      const q2 = easeOutBack(invLerp(B.one_card_multi.t0, B.one_card_multi.t0 + 0.35, t));
      drawBadgeChip(ctx, "★ 1 CARD • MANY RESTAURANTS!", 615, 420 + Math.cos(t * 4) * 8, "#0d3b2e", "#22c55e", q2, 31);
      // Mini spinning preview card hovering near the lightbulb!
      draw3DCard(ctx, 210, 560, "cardboard", { yaw: t * 1.4, scale: 0.34 * q2, t });
    }
  } else {
    // GRAND 1950 DINERS' CLUB REVEAL + CONFETTI BURST! (Zero top header clutter!)
    const burstU = invLerp(B.diners_club.t0 - 0.1, B.diners_club.t0 + 1.4, t);
    drawConfettiBurst(ctx, W / 2, 740, burstU, 30);

    const cardPop = easeOutBack(invLerp(B.in_1950.t0, B.in_1950.t0 + 0.65, t));
    const showTrust = t >= B.trust_me_bro.t0 - 0.1;
    const yaw = Math.sin((t - B.in_1950.t0) * 1.55) * 0.44;

    draw3DCard(ctx, W / 2, 770, "cardboard", {
      yaw,
      pitch: 0.08,
      scale: cardPop * 1.22,
      t,
      showTag: showTrust,
    });

    if (t >= B.diners_club.t0 - 0.1) {
      drawSparkle(ctx, 165, 510, 38, "#ffdf6b");
      drawSparkle(ctx, 915, 580, 34, "#4de8ff");
      drawSparkle(ctx, 190, 975, 28, "#ffdf6b");
      drawSparkle(ctx, 895, 945, 36, "#ffdf6b");
    }

    // Proud Frank popping up giving a confident thumbs-up!
    if (t >= B.tiny_cardboard.t0) {
      const pU = easeOutBack(invLerp(B.tiny_cardboard.t0, B.tiny_cardboard.t0 + 0.45, t));
      drawBusinessman(ctx, 195, lerp(1720, 1345, pU), "proud", t, 0.78);
    }

    if (t >= B.was_cardboard.t0 - 0.05) {
      const sPop = easeOutBack(invLerp(B.was_cardboard.t0 - 0.05, B.was_cardboard.t0 + 0.28, t));
      drawStamp(ctx, "100% CARDBOARD!", 685, 1310, -0.07, "#ffbe3b", sPop * 1.08);
    } else if (t >= B.not_plastic.t0) {
      const np = easeOutBack(invLerp(B.not_plastic.t0, B.not_plastic.t0 + 0.28, t));
      drawBadgeChip(ctx, "NOT EVEN PLASTIC YET!", W / 2, 1310, "#1e293b", "#4de8ff", np, 33);
    }
  }
}

// =========================================================================
// SCENE 4: HOW IT WORKED — 3 RESTAURANTS + CURSIVE SIGN + STOMPING BILL!
// =========================================================================
function renderScene4(ctx, t, B) {
  drawStudioStageBG(ctx, t, { palette: "navy" });

  const hopU = invLerp(B.participating_rest.t0, B.participating_rest.t1 + 0.4, t);
  const signU = invLerp(B.sign_meals.t0 - 0.1, B.sign_meals.t1 + 0.4, t);
  const billU = invLerp(B.one_monthly_bill.t0, B.one_monthly_bill.t0 + 0.65, t);
  const moodU = invLerp(B.ruin_mood.t0 - 0.05, B.ruin_mood.t1, t);

  drawHowItWorkedStage(ctx, t, hopU, signU, billU, moodU);

  if (t >= B.no_digging.t0) {
    const u1 = easeOutBack(invLerp(B.no_digging.t0, B.no_digging.t0 + 0.25, t));
    drawBadgeChip(ctx, "✗ NO POCKET DIGGING", 285, 1395, "#112445", "#4de8ff", u1, 29);
  }
  if (t >= B.no_counting.t0) {
    const u2 = easeOutBack(invLerp(B.no_counting.t0, B.no_counting.t0 + 0.25, t));
    drawBadgeChip(ctx, "✗ NO COUNTING CASH", 790, 1395, "#112445", "#22c55e", u2, 29);
  }
}

// =========================================================================
// SCENE 5: THE PLOT TWIST! (Vinyl Scratch + Red Stamp + Noir Office + Train!)
// =========================================================================
function renderScene5(ctx, t, B) {
  const isFreeze = t < B.matty_simmons.t0;
  const isTypewriter = t >= B.matty_simmons.t0 && t < B.commuter_train.t0;
  const isTrain = t >= B.commuter_train.t0 && t < B.business_idea.t0;

  if (isFreeze) {
    drawNYCRestaurantBG(ctx, 10.5, { dim: 0.78, showTable: false, showChandelier: false });
    ctx.save();
    ctx.globalAlpha = 0.52;
    draw3DEmptyWallet(ctx, W / 2, 920, 1, 0.5, 10.5);
    ctx.restore();

    // Retro VHS Freeze-Frame scanlines
    ctx.save();
    ctx.fillStyle = "rgba(255, 59, 92, 0.09)";
    for (let y = 0; y < H; y += 14) ctx.fillRect(0, y, W, 4);
    ctx.restore();

    // Spinning Vinyl Record scratching to a halt at top-right!
    const scratchU = invLerp(B.plot_twist.t0, B.not_true.t1, t);
    drawVinylRecordScratch(ctx, 845, 250, scratchU);
    drawOutlinedText(ctx, "SKRRRRT!", 360, 235, {
      font: '900 58px "Inter", sans-serif',
      fill: "#ffdf6b",
      strokeWidth: 10,
    });

    const stampU = easeOutBack(invLerp(B.not_true.t0 - 0.1, B.not_true.t0 + 0.28, t));
    drawStamp(ctx, "WAIT… DID THAT", W / 2, 675, -0.07, "#ff3b5c", stampU * 1.32);
    drawStamp(ctx, "REALLY HAPPEN?!", W / 2, 825, -0.07, "#ff3b5c", stampU * 1.32);

    drawBadgeChip(ctx, "FAMOUS STORY MAY BE PR MYTH!", W / 2, 1380, "#4c0519", "#ff5c7a", stampU, 32);
    return;
  }

  if (isTypewriter) {
    // Full 1950s NOIR PR OFFICE with Emerald Banker's Lamp & Mahogany Desk!
    drawNoirOfficeBG(ctx, t);

    const typeU = invLerp(B.matty_simmons.t0 + 1.2, B.invented_pr.t1 - 0.25, t);
    drawVintageTypewriter(ctx, W / 2, 995, typeU, t);

    // Classic brass desk nameplate resting neatly on mahogany desk (zero top header clutter!)
    const pPop = easeOutBack(invLerp(B.matty_simmons.t0, B.matty_simmons.t0 + 0.35, t));
    drawBadgeChip(ctx, "MATTY SIMMONS • PR MASTERMIND", W / 2, 1300, "#2b160a", "#ffdf6b", pPop, 30);
    drawBadgeChip(ctx, "INVENTED THE LUNCH STORY FOR PR!", W / 2, 1415, "#4c0519", "#ff5c7a", easeOutBack(invLerp(B.invented_pr.t0, B.invented_pr.t0 + 0.4, t)), 30);
    return;
  }

  if (isTrain) {
    drawStudioStageBG(ctx, t, { palette: "retro" });

    const trU = easeOutBack(invLerp(B.commuter_train.t0, B.commuter_train.t0 + 0.45, t));
    ctx.save();
    ctx.translate(W / 2, 860);
    ctx.scale(trU, trU);
    drawCommuterTrainReveal(ctx, 0, 0, t);
    ctx.restore();
    return;
  }

  // Final Plot Twist Comic Equation!
  drawStudioStageBG(ctx, t, { palette: "noir" });
  const uA = easeOutBack(invLerp(B.business_idea.t0, B.business_idea.t0 + 0.38, t));
  const uB = easeOutBack(invLerp(B.marketing_story.t0, B.marketing_story.t0 + 0.38, t));

  ctx.save();
  ctx.translate(W / 2, 470);
  ctx.scale(uA, uA);
  ctx.fillStyle = "#112445";
  ctx.strokeStyle = "#4de8ff";
  ctx.lineWidth = 7;
  roundRect(ctx, -405, -118, 810, 236, 32);
  ctx.fill(); ctx.stroke();
  drawOutlinedText(ctx, "★ REAL BUSINESS IDEA", 0, -30, { font: '900 48px "Inter", sans-serif', fill: "#4de8ff", strokeWidth: 8 });
  drawOutlinedText(ctx, "One card across NYC restaurants", 0, 46, { font: '800 34px "Inter", sans-serif', fill: "#e2e8f0", strokeWidth: 6 });
  ctx.restore();

  drawOutlinedText(ctx, "+", W / 2, 685, { font: '900 84px "Inter", sans-serif', fill: "#ffbe3b", strokeWidth: 11 });

  ctx.save();
  ctx.translate(W / 2, 905);
  ctx.scale(uB, uB);
  ctx.fillStyle = "#361228";
  ctx.strokeStyle = "#ff5c7a";
  ctx.lineWidth = 7;
  roundRect(ctx, -405, -118, 810, 236, 32);
  ctx.fill(); ctx.stroke();
  drawOutlinedText(ctx, "★ ICONIC MARKETING STORY", 0, -30, { font: '900 46px "Inter", sans-serif', fill: "#ff99ac", strokeWidth: 8 });
  drawOutlinedText(ctx, "The unforgettable forgotten wallet!", 0, 46, { font: '800 34px "Inter", sans-serif', fill: "#ffe4e6", strokeWidth: 6 });
  ctx.restore();

  drawStamp(ctx, "= CREDIT CARD REVOLUTION!", W / 2, 1265, -0.03, "#ffbe3b", uB * 1.12);
}

// =========================================================================
// SCENE 6: 3D CARD EVOLUTION -> NFC TERMINAL -> ICONIC ANIMATIONJSX OUTRO!
// =========================================================================
function renderScene6(ctx, t, B, logoImg) {
  const isOutro = t >= B.subscribe_jsx.t0 - 0.15;

  if (isOutro) {
    // ICONIC ANIMATIONJSX CLOSING OUTRO (Kept bold, celebrated, with confetti + animated cursor click!)
    drawStudioStageBG(ctx, t, { palette: "navy" });
    const u = easeOutBack(invLerp(B.subscribe_jsx.t0 - 0.15, B.subscribe_jsx.t0 + 0.45, t));
    const confU = invLerp(B.subscribe_jsx.t0 + 0.15, B.subscribe_jsx.t0 + 2.2, t);
    drawConfettiBurst(ctx, W / 2, 610, confU, 34);

    ctx.save();
    ctx.translate(W / 2, 595);
    ctx.rotate(t * 0.55);
    ctx.strokeStyle = "rgba(255, 190, 59, 0.52)";
    ctx.lineWidth = 7;
    ctx.setLineDash([34, 20]);
    ctx.beginPath(); ctx.arc(0, 0, 295 * u, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    if (logoImg) {
      const r = 220 * u;
      ctx.save();
      ctx.shadowColor = "rgba(255, 190, 59, 0.82)";
      ctx.shadowBlur = 50;
      ctx.beginPath();
      ctx.arc(W / 2, 595, r, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(logoImg, W / 2 - r, 595 - r, r * 2, r * 2);
      ctx.restore();
    }

    drawSparkle(ctx, 215, 390, 38 * u, "#ffdf6b");
    drawSparkle(ctx, 865, 440, 34 * u, "#4de8ff");
    drawSparkle(ctx, 240, 810, 30 * u, "#4de8ff");
    drawSparkle(ctx, 840, 795, 38 * u, "#ffdf6b");

    drawOutlinedText(ctx, "ANIMATIONJSX", W / 2, 950, {
      font: '900 88px "Inter", sans-serif',
      fill: "#ffffff",
      strokeWidth: 14,
      shadow: "rgba(255, 190, 59, 0.62)",
    });

    // Pulsing Red Subscribe Pill + Animated Pointer Clicking It!
    const clickPhase = invLerp(B.subscribe_jsx.t0 + 0.9, B.subscribe_jsx.t0 + 1.5, t);
    const clicked = clickPhase >= 0.85;
    const pulse = clicked ? 1.06 : 1 + 0.05 * Math.sin(t * 9);
    ctx.save();
    ctx.translate(W / 2, 1140);
    ctx.scale(u * pulse, u * pulse);
    ctx.fillStyle = clicked ? "#16a34a" : "#e11d48";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 7;
    ctx.shadowColor = clicked ? "rgba(22, 163, 74, 0.7)" : "rgba(225, 29, 72, 0.7)";
    ctx.shadowBlur = 34;
    roundRect(ctx, -325, -64, 650, 128, 64);
    ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#ffffff";
    ctx.font = '900 46px "Inter", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(clicked ? "✓ SUBSCRIBED!" : "★ SUBSCRIBE ★", 0, 2);
    ctx.restore();

    // Cute white cursor arrow flying in to click Subscribe!
    if (clickPhase > 0) {
      const cxP = lerp(W / 2 + 340, W / 2 + 175, easeOut(clickPhase));
      const cyP = lerp(1360, 1175, easeOut(clickPhase));
      ctx.save();
      ctx.translate(cxP, cyP);
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#060c18";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(0, 62); ctx.lineTo(18, 46); ctx.lineTo(34, 72); ctx.lineTo(48, 64); ctx.lineTo(32, 38); ctx.lineTo(54, 38);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    drawOutlinedText(ctx, "RIDICULOUS STORIES THAT CHANGED THE WORLD!", W / 2, 1345, {
      font: '900 32px "Inter", sans-serif',
      fill: "#ffdf6b",
      strokeWidth: 7,
    });
    return;
  }

  // 3D PAYMENT EVOLUTION STAGE WITH PERSPECTIVE FINTECH FLOOR GRID!
  drawStudioStageBG(ctx, t, { palette: "emerald", showGrid: true });

  // Exact beat-synced 4-era evolution matching every spoken word!
  // "From cardboard" -> cardboard | "to plastic..." -> plastic | bridge + "Next time you tap your card" -> contactless | "to tapping your phone!" + "wallet legend" -> phone!
  let era = "cardboard";
  let eraIdx = 0;
  let eraLabel = "1950 • CARDBOARD CHARGE CARD";
  let eraCol = "#ffbe3b";

  if (t >= B.wallet_legend.t0) {
    era = "phone";
    eraIdx = 3;
    eraLabel = "TODAY • SMARTPHONE NFC TAP!";
    eraCol = "#4ade80";
  } else if (t >= B.next_tap.t0 - 0.05) {
    era = "contactless";
    eraIdx = 2;
    eraLabel = "MODERN • CHIP & CONTACTLESS";
    eraCol = "#4de8ff";
  } else if (t >= B.evo_phone.t0 - 0.05) {
    era = "phone";
    eraIdx = 3;
    eraLabel = "TODAY • SMARTPHONE NFC TAP!";
    eraCol = "#4ade80";
  } else if (t >= B.evo_plastic.t0 - 0.06) {
    era = "plastic";
    eraIdx = 1;
    eraLabel = "1958+ • PLASTIC CREDIT CARDS";
    eraCol = "#60a5fa";
  }

  // Clean floating 4-step evolution stepper near top (no ugly header box!)
  const steps = ["1950", "PLASTIC", "CHIP", "PHONE"];
  steps.forEach((lbl, idx) => {
    const sx = 180 + idx * 240;
    const sy = 215;
    if (idx < 3) {
      ctx.strokeStyle = idx < eraIdx ? "#ffbe3b" : "rgba(255,255,255,0.20)";
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(sx + 58, sy); ctx.lineTo(sx + 182, sy); ctx.stroke();
    }
    const active = idx === eraIdx;
    ctx.fillStyle = active ? "#ffbe3b" : idx < eraIdx ? "#16a34a" : "#1e293b";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = active ? 6 : 3;
    roundRect(ctx, sx - 78, sy - 36, 156, 72, 36);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = active ? "#061024" : "#ffffff";
    ctx.font = '900 25px "Inter", sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(lbl, sx, sy + 2);
  });

  // Glowing 3D Morph Energy Ring pulsing around active card/phone!
  ctx.save();
  ctx.translate(W / 2, 825);
  ctx.strokeStyle = eraCol;
  ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t * 6);
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(0, 0, 345 + Math.sin(t * 4) * 14, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();

  const yaw = Math.sin(t * 2.15) * 0.45;
  draw3DCard(ctx, W / 2, 825, era, { yaw, pitch: 0.07, scale: era === "phone" ? 1.12 : 1.28, t });

  drawBadgeChip(ctx, eraLabel, W / 2, 1285, "#081c2e", eraCol, 1.0, 32);

  if (t >= B.wallet_legend.t0) {
    const legU = easeOutBack(invLerp(B.wallet_legend.t0, B.wallet_legend.t0 + 0.38, t));
    drawStamp(ctx, "A WALLET BECAME A LEGEND!", W / 2, 1425, -0.02, "#ffbe3b", legU * 1.05);
  }
}

// =========================================================================
// MAIN FRAME ENTRY POINT (NO top chapter headers, NO opening channel branding!)
// =========================================================================
export function renderFrame(ctx, t, timeline, words, logoImg) {
  const B = timeline.beats;
  const secs = timeline.sections;

  ctx.clearRect(0, 0, W, H);

  if (t < secs[1].t0) {
    renderScene1(ctx, t, B);
  } else if (t < secs[2].t0) {
    renderScene2(ctx, t, B);
  } else if (t < secs[3].t0) {
    renderScene3(ctx, t, B);
  } else if (t < secs[4].t0) {
    renderScene4(ctx, t, B);
  } else if (t < secs[5].t0) {
    renderScene5(ctx, t, B);
  } else {
    renderScene6(ctx, t, B, logoImg);
  }

  // Pop-scale synced karaoke captions + sleek bottom progress bar
  drawKaraokeCaptions(ctx, words, t, timeline.duration);
}
