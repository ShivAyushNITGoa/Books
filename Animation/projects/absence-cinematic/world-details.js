/* Architectural details for the five illustrated sets and the scarcity insert.
 * Drawn behind the acting layer; all shapes are deterministic at a given time.
 * The contrasting rooms use the same burgundy/charcoal/cream/gold visual family.
 */

function rect(c, x, y, w, h, color, radius = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, radius);
  c.fill();
}

function oval(c, x, y, rx, ry, color) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
}

function line(c, x1, y1, x2, y2, color, width = 1) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
}

function polygon(c, points, color) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) c.lineTo(x, y);
  c.closePath();
  c.fill();
}

// A drawn ceiling with receding beams makes the room more than a flat backdrop.
function ceiling(c, kind) {
  const colors = {
    living: ['#3c252c', '#75514e', '#c69c70'],
    workroom: ['#293c40', '#536364', '#bc9c75'],
    cafe: ['#58332f', '#895b48', '#d0a272'],
    office: ['#273a3e', '#4d6263', '#c6aa7c']
  };
  const [shade, panel, trim] = colors[kind];
  polygon(c, [[0, 35], [540, 35], [495, 102], [45, 102]], shade);
  polygon(c, [[20, 40], [520, 40], [485, 91], [55, 91]], panel);
  for (const [top, bottom] of [[80, 125], [190, 220], [350, 320], [460, 415]]) {
    line(c, top, 39, bottom, 93, '#231e20', 5);
    line(c, top + 3, 40, bottom + 2, 90, trim + '77', 1);
  }
  line(c, 44, 101, 496, 101, '#231e20', 6);
  line(c, 47, 97, 493, 97, trim + 'aa', 2);
}

function diamond(c, x, y, radius, color) {
  polygon(c, [[x, y-radius], [x+radius, y], [x, y+radius], [x-radius, y]], color);
}

function livingDetails(c) {
  ceiling(c, 'living');
  // Wallpaper has a quiet repeated motif, like an illustrated storybook set.
  for (let x = 30; x < 540; x += 72) {
    for (let y = 120; y < 600; y += 96) {
      diamond(c, x, y, 3, '#d0a77942');
      oval(c, x, y, 1, 1, '#f0d1a244');
    }
  }
  // Picture rails and wainscot provide recognizable domestic architecture.
  line(c, 0, 395, 540, 395, '#2a2022', 5);
  line(c, 0, 389, 540, 389, '#c59a764e', 2);
  for (let x = 65; x < 530; x += 130) {
    rect(c, x, 425, 105, 155, '#38272b66', 3);
    rect(c, x + 4, 429, 97, 147, '#75505655', 2);
    line(c, x + 9, 434, x + 9, 568, '#d1a78435', 1);
  }
}

function workroomDetails(c) {
  ceiling(c, 'workroom');
  // Cork board with small notes, pinned rather than floating over the desk.
  rect(c, 222, 365, 92, 114, '#242829', 4);
  rect(c, 227, 370, 82, 104, '#98745a', 2);
  const notes = [[235, 379, -1], [271, 391, 1], [244, 423, 1]];
  for (const [x, y, rotation] of notes) {
    c.save();
    c.translate(x, y);
    c.rotate(rotation * 0.05);
    rect(c, 0, 0, 25, 26, '#e6d1a5', 1);
    oval(c, 12, 2, 2, 2, '#8c5146');
    line(c, 4, 11, 20, 11, '#9e917b', 1);
    line(c, 4, 16, 17, 16, '#9e917b', 1);
    c.restore();
  }
  // Diagonal window light is deliberately behind characters and furniture.
  polygon(c, [[50, 350], [198, 350], [270, 611], [95, 611]], '#e6c9940a');
  for (let x = 30; x < 530; x += 85) line(c, x, 530, x, 610, '#cab6910d', 1);
}

function cafeDetails(c) {
  ceiling(c, 'cafe');
  // Café wall: masonry and a tiled counter read differently from the office.
  for (let row = 0; row < 5; row++) {
    const y = 405 + row * 40;
    line(c, 0, y, 540, y, '#35232160', 1.2);
    for (let x = row % 2 ? -35 : 15; x < 540; x += 70) {
      line(c, x, y, x, y + 40, '#35232155', 1.2);
    }
  }
  // Small glass display case with outlined pastries in the far background.
  rect(c, 183, 498, 174, 96, '#2f2726', 5);
  rect(c, 189, 503, 162, 84, '#b08d72', 3);
  rect(c, 194, 509, 152, 58, '#acc2b366', 2);
  line(c, 199, 534, 341, 534, '#ecd0a49c', 2);
  for (const x of [218, 248, 285, 319]) {
    oval(c, x, 530, 10, 4, '#835846');
    oval(c, x, 526, 8, 4, '#dab384');
  }
  line(c, 195, 568, 345, 568, '#6c4939', 3);
  for (let x = 207; x < 346; x += 28) oval(c, x, 578, 2, 2, '#d8ba8f');
}

function officeDetails(c) {
  ceiling(c, 'office');
  // Noticeboard paper and framed geometric calendar for a clear work setting.
  rect(c, 345, 398, 156, 162, '#242b2b', 4);
  rect(c, 350, 403, 146, 152, '#d2b991', 2);
  rect(c, 359, 413, 128, 24, '#7b4a4c', 2);
  for (let x = 363; x <= 479; x += 19) {
    for (let y = 449; y <= 533; y += 18) {
      rect(c, x, y, 11, 9, (x + y) % 3 ? '#eee1c6' : '#c29b6b', 1);
    }
  }
  // Open folders on a high shelf make the setting visibly occupational.
  line(c, 29, 485, 316, 485, '#242424', 6);
  for (let i = 0; i < 7; i++) {
    const x = 42 + i * 36;
    rect(c, x, 448, 25, 35, ['#a77d5c', '#7e8c7c', '#c0a16d'][i % 3], 2);
    rect(c, x + 4, 453, 17, 4, '#e6d3ae88', 1);
    line(c, x + 5, 474, x + 19, 474, '#493c35', 1);
  }
}

export function drawRoomDetails(c, kind) {
  if (kind === 'living') livingDetails(c);
  else if (kind === 'workroom') workroomDetails(c);
  else if (kind === 'cafe') cafeDetails(c);
  else if (kind === 'office') officeDetails(c);
}

// Non-literal explainer insert: two transparent jars let the shrinking supply
// read clearly even without audio. It does not depict a person as a commodity.
export function drawScarcityLab(c, elapsed) {
  rect(c, 0, 0, 540, 960, '#374849');
  polygon(c, [[0, 0], [540, 0], [495, 100], [45, 100]], '#26373a');
  line(c, 45, 100, 495, 100, '#d0a16a', 5);
  for (let x = 50; x < 540; x += 80) {
    line(c, x, 0, 270 + (x - 270) * .8, 100, '#172a2d', 5);
  }
  // Retort stand, charts, and cabinets establish a lab without invented labels.
  rect(c, 40, 180, 155, 190, '#253235', 4);
  rect(c, 47, 187, 141, 176, '#a8beb4', 2);
  for (let x = 58; x < 185; x += 26) line(c, x, 198, x, 352, '#738f87', 1);
  for (let y = 200; y < 350; y += 25) line(c, 58, y, 179, y, '#738f87', 1);
  line(c, 62, 328, 171, 328, '#c67b62', 3);
  line(c, 75, 310, 102, 280, '#dfc58a', 3);
  line(c, 102, 280, 127, 296, '#dfc58a', 3);
  line(c, 127, 296, 165, 233, '#dfc58a', 3);
  rect(c, 352, 175, 146, 204, '#1e2d30', 4);
  rect(c, 358, 181, 134, 192, '#728c85', 2);
  line(c, 365, 242, 485, 242, '#263735', 5);
  line(c, 365, 305, 485, 305, '#263735', 5);
  for (let i = 0; i < 6; i++) {
    const x = 375 + (i % 3) * 40, y = 230 + Math.floor(i / 3) * 63;
    rect(c, x-9, y-30, 18, 30, '#e6ddbd', 3);
    rect(c, x-10, y-34, 20, 5, '#c99b72', 1);
    line(c, x-5, y-16, x+5, y-16, '#9daea1', 1);
  }
  rect(c, 0, 676, 540, 284, '#816b57');
  for (let y = 705; y < 960; y += 50) line(c, 0, y, 540, y, '#51463d', 1);
  for (let x = -100; x <= 640; x += 120) line(c, 270, 676, x, 960, '#51463d88', 1);
  polygon(c, [[38, 610], [502, 610], [525, 653], [15, 653]], '#1a2728');
  polygon(c, [[43, 615], [497, 615], [510, 642], [30, 642]], '#c3a67f');
  rect(c, 40, 653, 460, 60, '#364143');
  rect(c, 48, 662, 444, 10, '#6e8179');
  // Two equal jars start full. The second jar loses contents progressively.
  function jar(cx, remaining) {
    oval(c, cx, 616, 70, 9, '#17232677');
    rect(c, cx-58, 385, 116, 224, '#1a292d', 18);
    rect(c, cx-54, 389, 108, 216, '#c3d8cb', 15);
    rect(c, cx-51, 393, 102, 208, '#7ca098', 12);
    for (let i = 0; i < remaining; i++) {
      const dx = [-27, 0, 27, -27, 0, 27, -14, 14][i];
      const dy = [575, 575, 575, 546, 546, 546, 517, 517][i];
      oval(c, cx+dx, dy, 12, 12, '#694b3b');
      oval(c, cx+dx-1, dy-1, 10, 10, '#d9ab71');
      oval(c, cx+dx-4, dy-3, 1.8, 1.8, '#765647');
      oval(c, cx+dx+4, dy+2, 1.8, 1.8, '#765647');
    }
    rect(c, cx-59, 374, 118, 20, '#293337', 5);
    rect(c, cx-56, 374, 112, 7, '#d0b081', 3);
    rect(c, cx-45, 402, 5, 130, '#f1f4df80', 2);
  }
  jar(160, 8);
  const disappearing = Math.max(1, 8 - Math.floor(Math.max(0, elapsed - .4) / .36));
  jar(380, disappearing);
  if (disappearing === 1) {
    const a = Math.min(1, (elapsed - 2.9) * 3);
    c.save();
    c.globalAlpha = Math.max(0, a);
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4;
      line(c, 380 + 25*Math.cos(angle), 575 + 25*Math.sin(angle),
        380 + 37*Math.cos(angle), 575 + 37*Math.sin(angle), '#f0d590', 2);
    }
    c.restore();
  }
}
