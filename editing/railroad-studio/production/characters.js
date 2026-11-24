import { T, canvas, texture, group, clamp } from "./art.js";
const INK = "#292529";
function stroke(g, points, width = 13, color = INK) {
  g.beginPath();
  g.moveTo(...points[0]);
  if (points.length === 3) g.quadraticCurveTo(...points[1], ...points[2]);
  else points.slice(1).forEach((p) => g.lineTo(...p));
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.stroke();
}
function oval(g, x, y, rx, ry, fill, outline = 0) {
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fillStyle = fill;
  g.fill();
  if (outline) {
    g.strokeStyle = INK;
    g.lineWidth = outline;
    g.stroke();
  }
}
function rounded(g, x, y, w, h, r, fill, line = 10) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fillStyle = fill;
  g.fill();
  if (line) {
    g.lineWidth = line;
    g.strokeStyle = INK;
    g.stroke();
  }
}
function cap(g, kind) {
  if (kind === "engineer") {
    oval(g, 320, 191, 204, 58, "#243644", 10);
    oval(g, 320, 157, 191, 77, "#e5e9dd", 10);
    g.save();
    g.beginPath();
    g.ellipse(320, 157, 188, 73, 0, 0, Math.PI * 2);
    g.clip();
    for (let i = -10; i <= 10; i++) {
      g.beginPath();
      g.moveTo(318, 90);
      g.bezierCurveTo(318 + i * 7, 132, 320 + i * 17, 159, 320 + i * 27, 228);
      g.lineWidth = 11;
      g.strokeStyle = "#284660";
      g.stroke();
    }
    g.restore();
    g.beginPath();
    g.ellipse(320, 157, 191, 77, 0, 0, Math.PI * 2);
    g.strokeStyle = INK;
    g.lineWidth = 10;
    g.stroke();
    stroke(
      g,
      [
        [129, 198],
        [320, 227],
        [507, 192],
      ],
      10,
      "#142e44",
    );
  } else if (kind === "rich" || kind === "owner" || kind === "magnate") {
    rounded(g, 202, 22, 238, 203, 10, "#28292e", 9);
    const grad = g.createLinearGradient(205, 0, 420, 0);
    grad.addColorStop(0, "#73717a");
    grad.addColorStop(0.18, "#34343a");
    grad.addColorStop(1, "#191c22");
    g.fillStyle = grad;
    g.fillRect(210, 30, 222, 180);
    rounded(g, 204, 196, 236, 30, 4, "#d2b34f", 4);
    oval(g, 322, 232, 216, 30, "#202329", 10);
    stroke(
      g,
      [
        [118, 232],
        [320, 258],
        [525, 231],
      ],
      4,
      "#bba14c",
    );
  } else {
    oval(g, 320, 230, 210, 32, "#23252c", 10);
    g.beginPath();
    g.moveTo(161, 225);
    g.bezierCurveTo(152, 100, 477, 75, 477, 225);
    g.closePath();
    const grad = g.createLinearGradient(150, 80, 440, 240);
    grad.addColorStop(0, "#6b6972");
    grad.addColorStop(1, "#252831");
    g.fillStyle = grad;
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 10;
    g.stroke();
    stroke(
      g,
      [
        [173, 212],
        [320, 242],
        [465, 210],
      ],
      13,
      "#3b3a42",
    );
    stroke(
      g,
      [
        [186, 133],
        [298, 78],
        [414, 141],
      ],
      3,
      "#9a969e",
    );
  }
}
function drawFace(g, kind, e, t, look, beard, back, profile = 0, hat = true) {
  const R = 180;
  const white = g.createLinearGradient(180, 250, 450, 510);
  white.addColorStop(0, e === "rage" ? "#8e43b7" : "#fffef8");
  white.addColorStop(1, e === "rage" ? "#9f4dc9" : "#efede6");
  oval(g, 320, 365, R, 184, white, 12);
  if (back) {
    oval(g, 320, 365, 175, 178, kind === "engineer" ? "#644530" : "#35313a", 0);
    cap(g, kind);
    return;
  }
  g.save();
  g.beginPath();
  g.ellipse(320, 365, 175, 179, 0, 0, Math.PI * 2);
  g.clip();
  g.fillStyle = beard ? "#8a8881" : kind === "engineer" ? "#684a30" : "#36313a";
  g.beginPath();
  g.moveTo(125, 190);
  g.lineTo(515, 190);
  g.lineTo(505, 345);
  g.quadraticCurveTo(457, 385, 435, 320);
  g.lineTo(417, 245);
  g.quadraticCurveTo(320, 280, 230, 243);
  g.lineTo(209, 328);
  g.quadraticCurveTo(182, 382, 142, 345);
  g.closePath();
  g.fill();
  g.restore();
  const dx = profile ? profile * 65 : look * 33;
  const closed =
    ["happy", "calm"].includes(e) || Math.sin(t * 1.13 + kind.length) > 0.996;
  for (const s of [-1, 1]) {
    if (profile && s === -profile) continue;
    const x = 320 + s * (profile ? 48 : 72) + dx,
      y = 357;
    if (e === "shock" || e === "dizzy") {
      oval(g, x, y, 42, 44, "#fffef8", 9);
      oval(g, x + look * 5, y, 13, 17, INK);
    } else if (closed)
      stroke(
        g,
        [
          [x - 30, y + 7],
          [x, y - 22],
          [x + 30, y + 7],
        ],
        10,
      );
    else if (["angry", "rage", "skeptical", "focused", "smug"].includes(e)) {
      stroke(
        g,
        [
          [x - 31, y - 7],
          [x + 29, y - 7],
        ],
        10,
      );
      oval(g, x + look * 8, y + 9, 12, 18, INK);
    } else oval(g, x + look * 8, y, 14, 22, INK);
    const angry = ["rage", "angry", "focused"].includes(e),
      skeptic = e === "skeptical";
    stroke(
      g,
      [
        [x - 35, 305 + (angry ? s * -12 : 0)],
        [x, 296 - (skeptic && s === 1 ? 12 : 0)],
        [x + 35, 305 - (angry ? s * -12 : 0)],
      ],
      11,
    );
  }
  if (e === "shock") oval(g, 320 + dx, 448, 28, 35, INK);
  else if (e === "rage" || e === "angry") {
    rounded(g, 275 + dx, 418, 90, 49, 17, INK, 0);
    g.fillStyle = "#f6f1dc";
    for (let i = 0; i < 5; i++) g.fillRect(284 + dx + i * 14, 423, 9, 15);
  } else if (e === "dizzy") {
    stroke(
      g,
      [
        [280 + dx, 451],
        [316 + dx, 410],
        [358 + dx, 452],
      ],
      11,
    );
  } else if (e === "happy" || e === "grin") {
    g.beginPath();
    g.moveTo(265 + dx, 426);
    g.quadraticCurveTo(320 + dx, 492, 376 + dx, 426);
    g.closePath();
    g.fillStyle = INK;
    g.fill();
    stroke(
      g,
      [
        [280 + dx, 436],
        [320 + dx, 460],
        [363 + dx, 437],
      ],
      9,
      "#fffdf4",
    );
  } else if (e === "calm" || e === "smug")
    stroke(
      g,
      [
        [287 + dx, 432],
        [320 + dx, 463],
        [355 + dx, 429],
      ],
      10,
    );
  else if (e === "talk")
    oval(g, 320 + dx, 442, 27, 11 + 9 * (0.5 + 0.5 * Math.sin(t * 21)), INK);
  else if (e === "skeptical") oval(g, 320 + dx, 445, 24, 8, INK);
  else
    stroke(
      g,
      [
        [298 + dx, 443],
        [320 + dx, 449],
        [341 + dx, 442],
      ],
      8,
    );
  if (kind === "poor") {
    g.fillStyle = "#3b2b25";
    g.beginPath();
    g.moveTo(284, 461);
    g.lineTo(321, 448);
    g.lineTo(355, 461);
    g.lineTo(339, 480);
    g.lineTo(301, 480);
    g.fill();
  }
  if (beard) {
    g.beginPath();
    g.moveTo(153, 441);
    g.quadraticCurveTo(220, 509, 319, 483);
    g.quadraticCurveTo(420, 509, 491, 439);
    g.quadraticCurveTo(488, 560, 321, 619);
    g.quadraticCurveTo(155, 565, 153, 441);
    g.fillStyle = "#c9c6bd";
    g.fill();
    g.strokeStyle = "#5d5c57";
    g.lineWidth = 5;
    g.stroke();
    for (let i = 0; i < 9; i++)
      stroke(
        g,
        [
          [216 + i * 25, 508],
          [231 + i * 22, 539],
          [251 + i * 17, 562],
        ],
        2,
        "#a4a097",
      );
  }
  if (["skeptical", "shock", "dizzy"].includes(e)) {
    g.fillStyle = "#81b9c9";
    g.strokeStyle = "#3d6771";
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(200, 274);
    g.bezierCurveTo(160, 326, 190, 344, 210, 318);
    g.closePath();
    g.fill();
    g.stroke();
  }
  if (hat) cap(g, kind);
}
function drawCharacter(
  c,
  kind,
  t,
  {
    pose = "stand",
    expression = "neutral",
    look = 0,
    beard = false,
    shirt,
    back = false,
    hat = true,
    profile = 0,
    gesture = "rest",
  } = {},
) {
  const g = c.getContext("2d");
  g.clearRect(0, 0, c.width, c.height);
  g.save();
  g.scale(c.width / 960, c.height / 1280);
  g.translate(160, 0);
  const seated = pose === "beam" || pose === "seat",
    walking = pose === "walk",
    saw = pose === "saw";
  const step = walking ? Math.sin(t * 9) * 65 : 0;
  const seatY = pose === "beam" ? 820 : 870;
  if (pose === "seat") {
    stroke(
      g,
      [
        [276, 845],
        [185, 1046],
        [378, 1114],
      ],
      16,
    );
    stroke(
      g,
      [
        [360, 845],
        [448, 1048],
        [252, 1124],
      ],
      16,
    );
  } else if (seated) {
    stroke(
      g,
      [
        [265, 830],
        [225, 963],
        [249, 1190],
      ],
      14,
    );
    stroke(
      g,
      [
        [364, 830],
        [402, 960],
        [390, 1186],
      ],
      14,
    );
    stroke(
      g,
      [
        [244, 1191],
        [275, 1198],
      ],
      14,
    );
    stroke(
      g,
      [
        [391, 1187],
        [429, 1193],
      ],
      14,
    );
  } else if (saw) {
    stroke(
      g,
      [
        [282, 850],
        [198, 1025],
        [195, 1187],
      ],
      15,
    );
    stroke(
      g,
      [
        [348, 849],
        [455, 1011],
        [513, 1145],
      ],
      15,
    );
    stroke(
      g,
      [
        [172, 1195],
        [234, 1200],
      ],
      16,
    );
    stroke(
      g,
      [
        [495, 1157],
        [554, 1154],
      ],
      16,
    );
  } else {
    stroke(
      g,
      [
        [278, 839],
        [269 - step * 0.4, 1011],
        [252 + step, 1210],
      ],
      14,
    );
    stroke(
      g,
      [
        [357, 841],
        [372 + step * 0.4, 1011],
        [390 - step, 1210],
      ],
      14,
    );
    stroke(
      g,
      [
        [249 + step, 1210],
        [285 + step, 1214],
      ],
      14,
    );
    stroke(
      g,
      [
        [389 - step, 1210],
        [426 - step, 1214],
      ],
      14,
    );
  }
  g.save();
  if (saw) {
    g.translate(320, 860);
    g.rotate(0.27);
    g.translate(-320, -750);
  } else if (pose === "bend") {
    g.translate(320, 850);
    g.rotate(0.35);
    g.translate(-320, -740);
  } else if (pose === "beam") {
    g.translate(0, -5);
  } else if (pose === "seat") {
    g.translate(0, 15);
  }
  const engineer = kind === "engineer",
    gold = kind === "boss" || kind === "poor";
  let color =
    shirt ||
    (engineer
      ? "#279d8f"
      : gold
        ? "#d6b144"
        : kind === "worker"
          ? "#253b57"
          : kind === "rich"
            ? "#614d71"
            : "#262c3a");
  rounded(g, 205, 538, 230, 326, 65, color, 13);
  if (engineer) {
    g.fillStyle = "#5cc1ae";
    g.fillRect(238, 565, 28, 240);
    g.fillStyle = "#152d32";
    g.fillRect(264, 557, 19, 274);
    g.fillRect(367, 557, 19, 274);
    g.fillStyle = "#dbb85c";
    g.fillRect(258, 812, 31, 24);
    g.fillRect(360, 812, 31, 24);
    g.strokeStyle = "#eee0a0";
    g.lineWidth = 2;
    g.strokeRect(260, 815, 26, 17);
    g.strokeRect(363, 815, 25, 17);
    g.fillStyle = "#9f2e2d";
    g.beginPath();
    g.moveTo(278, 545);
    g.lineTo(359, 545);
    g.lineTo(318, 624);
    g.closePath();
    g.fill();
    g.strokeStyle = "#ead6c2";
    g.lineWidth = 3;
    g.stroke();
    for (let i = 0; i < 10; i++)
      oval(
        g,
        298 + (i % 3) * 15,
        554 + Math.floor(i / 3) * 13,
        3,
        3,
        "#fff3d6",
      );
    for (let y = 642; y < 817; y += 63) oval(g, 324, y, 9, 10, "#f6f1da", 3);
    g.strokeStyle = "#174e4b";
    g.lineWidth = 4;
    g.strokeRect(223, 709, 34, 67);
  } else {
    if (gold) {
      g.fillStyle = "#ede8d5";
      g.beginPath();
      g.moveTo(282, 547);
      g.lineTo(354, 547);
      g.lineTo(320, 625);
      g.fill();
      g.fillStyle = INK;
      g.beginPath();
      g.moveTo(281, 553);
      g.lineTo(318, 570);
      g.lineTo(350, 550);
      g.lineTo(353, 583);
      g.lineTo(320, 572);
      g.lineTo(284, 586);
      g.fill();
    }
    for (let y = 637; y < 824; y += 48)
      oval(g, 319, y, 7, 8, gold ? "#f0d27a" : "#d1b659", 3);
    stroke(
      g,
      [
        [230, 567],
        [277, 647],
        [236, 669],
      ],
      6,
      "#403934",
    );
    stroke(
      g,
      [
        [412, 567],
        [367, 648],
        [412, 674],
      ],
      6,
      "#403934",
    );
    g.lineWidth = 4;
    g.strokeStyle = gold ? "#8d702c" : "#171d26";
    g.strokeRect(229, 736, 46, 13);
    g.strokeRect(370, 735, 44, 13);
    if (kind === "boss" || kind === "owner" || kind === "magnate") {
      for (let i = 0; i < 12; i++)
        oval(
          g,
          322 + i * 6.5,
          711 + Math.sin((i / 11) * Math.PI) * 24,
          6,
          8,
          "#dec368",
          2,
        );
    }
  }
  // Hands and all limb strokes are one artwork/pose, never detached 3D appendages.
  if (saw) {
    const d = Math.sin(t * 13) * 18;
    stroke(
      g,
      [
        [225, 585],
        [226, 779],
        [365 + d * 0.96, 963 - d * 0.267],
      ],
      14,
    );
    stroke(
      g,
      [
        [420, 584],
        [463, 732],
        [497 + d * 0.96, 927 - d * 0.267],
      ],
      14,
    );
    oval(g, 365 + d * 0.96, 963 - d * 0.267, 11, 11, INK);
    oval(g, 497 + d * 0.96, 927 - d * 0.267, 11, 11, INK);
  } else if (kind === "rich" || (pose === "cup" && kind !== "poor")) {
    stroke(
      g,
      [
        [222, 595],
        [228, 705],
        [317, 680],
      ],
      14,
    );
    stroke(
      g,
      [
        [421, 594],
        [415, 711],
        [355, 684],
      ],
      14,
    );
    rounded(g, 294, 641, 73, 52, 8, "#f7f4e7", 5);
    g.strokeStyle = INK;
    g.lineWidth = 5;
    g.beginPath();
    g.arc(367, 661, 19, -Math.PI / 2, Math.PI / 2);
    g.stroke();
    stroke(
      g,
      [
        [284, 694],
        [332, 707],
        [379, 694],
      ],
      7,
    );
  } else if (kind === "poor") {
    stroke(
      g,
      [
        [223, 592],
        [207, 743],
        [201, 733],
      ],
      14,
    );
    stroke(
      g,
      [
        [420, 595],
        [406, 760],
        [355, 745],
      ],
      14,
    );
    rounded(g, 155, 695, 71, 69, 9, "#46799a", 6);
    oval(g, 191, 697, 34, 9, "#82a9ba", 4);
    if (expression === "dizzy")
      for (let i = 0; i < 9; i++) {
        const a = (t * 1.8 + i * 0.13) % 1;
        oval(
          g,
          188 + Math.sin(i * 7) * a * 110,
          695 - a * 220 + a * a * 270,
          5,
          9,
          "#78b4cd",
          2,
        );
      }
  } else if (gesture === "argue" || gesture === "shock") {
    stroke(
      g,
      [
        [216, 590],
        [163, 485],
        [154, 403],
      ],
      14,
    );
    stroke(
      g,
      [
        [424, 594],
        [483, 516],
        [511, 431],
      ],
      14,
    );
  } else if (gesture === "point") {
    stroke(
      g,
      [
        [216, 595],
        [166, 677],
        [94, 621],
      ],
      14,
    );
    stroke(
      g,
      [
        [421, 593],
        [462, 761],
        [433, 806],
      ],
      14,
    );
  } else if (pose === "beam") {
    stroke(
      g,
      [
        [215, 587],
        [195, 715],
        [224, 816],
      ],
      14,
    );
    stroke(
      g,
      [
        [425, 587],
        [452, 715],
        [424, 816],
      ],
      14,
    );
  } else {
    stroke(
      g,
      [
        [217, 595],
        [195, 725],
        [225 + step * 0.4, 833],
      ],
      14,
    );
    stroke(
      g,
      [
        [425, 594],
        [448, 724],
        [421 - step * 0.4, 831],
      ],
      14,
    );
  }
  if (kind === "boss" && !saw) {
    stroke(
      g,
      [
        [219, 826],
        [206, 1166],
      ],
      12,
      "#594a29",
    );
    oval(g, 220, 819, 17, 19, "#d8bc61", 5);
  }
  g.save();
  const tilt = saw
    ? -0.03
    : expression === "dizzy"
      ? Math.sin(t * 19) * 0.08
      : 0;
  g.translate(320, 365);
  g.rotate(tilt);
  g.translate(-320, -365);
  drawFace(g, kind, expression, t, look, beard, back, profile, hat);
  g.restore();
  if (expression === "rage") {
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++)
        oval(
          g,
          320 + s * (200 + i * 27),
          264 - i * 26,
          22 + i * 3,
          15 + i * 3,
          "#fffef0",
          2,
        );
  }
  g.restore();
  if (saw) {
    const d = Math.sin(t * 13) * 18;
    g.save();
    g.translate(d, 0);
    stroke(
      g,
      [
        [305, 1078],
        [465, 1078],
        [480, 1151],
        [299, 1151],
      ],
      10,
      "#302b26",
    );
    stroke(
      g,
      [
        [299, 1151],
        [480, 1151],
      ],
      5,
      "#c4c9c3",
    );
    g.fillStyle = "#9b4b24";
    g.fillRect(295, 1060, 25, 43);
    g.restore();
  }
  g.restore();
}
export function makeActor(
  parent,
  kind,
  position,
  { height = 2.55, ...style } = {},
) {
  const root = group(parent, ...position),
    c = canvas(672, 700),
    artwork = canvas(672, 896),
    tex = texture(c);
  const material = new T.MeshBasicMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.06,
    side: T.DoubleSide,
    toneMapped: false,
  });
  const plane = new T.Mesh(
    new T.PlaneGeometry(height * 0.96, height),
    material,
  );
  plane.position.y = height * 0.5;
  root.add(plane);
  let key = "";
  return {
    root,
    plane,
    kind,
    height,
    style,
    update(t, camera, opts = {}) {
      root.visible = opts.visible !== false;
      if (!root.visible) return;
      const p = root.getWorldPosition(new T.Vector3()),
        delta = camera.position.clone().sub(p);
      const yaw = Math.atan2(delta.x, delta.z);
      root.rotation.y = yaw + (opts.cardTurn || 0);
      const newKey = [
        Math.floor(t * 24),
        opts.pose,
        opts.expression,
        opts.look,
        opts.gesture,
        opts.back,
        opts.profile,
        opts.hat,
      ].join("|");
      if (newKey !== key) {
        drawCharacter(artwork, kind, t, { ...style, ...opts });
        const ctx = c.getContext("2d");
        ctx.clearRect(0, 0, 672, 700);
        ctx.drawImage(artwork, 0, 0, 672, 378, 0, 0, 672, 378);
        ctx.drawImage(artwork, 0, 378, 672, 518, 0, 378, 672, 322);
        tex.needsUpdate = true;
        key = newKey;
      }
      root.userData.attention = opts.attention || "source-keyed eye line";
      root.userData.pose = opts.pose || "stand";
      root.userData.expression = opts.expression || "neutral";
    },
    canvas: c,
  };
}
