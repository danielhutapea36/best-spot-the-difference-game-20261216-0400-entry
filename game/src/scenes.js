// Three original scenes, each drawn in code. Every scene is one draw function that
// paints the same picture twice: variant=false is the left panel, variant=true the
// right panel with the differences applied. A difference is a circle (x, y, r) in
// panel coordinates (600 x 500); a click inside either panel's circle counts.
// Two differences move: the harbour gull and the cabin fox drift between two spots
// on a slow clock, and the click counts at whichever spot they stand on.
export const PANEL_W = 600;
export const PANEL_H = 500;

function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}

function line(ctx, x1, y1, x2, y2, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function gull(ctx, x, y, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x - 9, y, 9, Math.PI * 1.15, Math.PI * 1.85);
  ctx.arc(x + 9, y, 9, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
}

// --- Scene 1: Harbour Dawn -------------------------------------------------
// A fishing harbour at first light: lighthouse, pier, two boats, gulls, crates.
export const HARBOUR_DIFFS = [
  { x: 470, y: 78, r: 30, name: 'sun' },
  { x: 88, y: 128, r: 26, name: 'lighthouse lamp' },
  { x: 330, y: 92, r: 24, name: 'gull in the sky' },
  { x: 300, y: 330, r: 34, name: 'boat sail' },
  { x: 500, y: 402, r: 22, name: 'buoy' },
  { x: 118, y: 396, r: 30, name: 'crate stack' },
  { x: 0, y: 0, r: 24, name: 'flying gull', move: 'gull' },
];

function harbourGullPos(t, variant) {
  // The gull commutes between the mast top and the buoy, swapping sides every
  // 20 seconds; the right panel is always one leg ahead of the left.
  const leg = Math.floor(t / 20) % 2 === 0 ? 0 : 1;
  const spots = [{ x: 212, y: 210 }, { x: 505, y: 330 }];
  return spots[(leg + (variant ? 1 : 0)) % 2];
}

export function drawHarbour(ctx, variant, t, includeMoving = true) {
  // Dawn sky and sea.
  const sky = ctx.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, '#2e4a7a');
  sky.addColorStop(0.55, '#e8907c');
  sky.addColorStop(1, '#f7c873');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 600, 300);
  rect(ctx, 0, 300, 600, 200, '#3d6e8f');
  rect(ctx, 0, 300, 600, 6, '#7fb3c8');
  // Sun (difference 0): gone from the right picture.
  if (!variant) {
    circle(ctx, 470, 78, 34, '#ffd76a');
    circle(ctx, 470, 78, 46, 'rgba(255, 215, 106, 0.35)');
  }
  // Clouds.
  for (const [cx, cy, s] of [[140, 70, 1], [330, 48, 0.7], [540, 130, 0.8]]) {
    ctx.fillStyle = 'rgba(255, 236, 210, 0.85)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 46 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Lighthouse (difference 1): its lamp burns in the left picture only.
  rect(ctx, 66, 130, 44, 170, '#f3ead8');
  rect(ctx, 60, 122, 56, 14, '#b8452f');
  rect(ctx, 70, 96, 36, 28, '#33414f');
  if (!variant) {
    circle(ctx, 88, 110, 14, '#ffe9a3');
    circle(ctx, 88, 110, 26, 'rgba(255, 233, 163, 0.35)');
  }
  rect(ctx, 58, 300, 60, 12, '#8a6f4d');
  // Pier.
  rect(ctx, 40, 330, 520, 18, '#8a6f4d');
  for (let i = 0; i < 6; i++) rect(ctx, 60 + i * 88, 348, 12, 40, '#6f563d');
  // Boats: a red-sailed boat (difference 3) and a small rowing boat.
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath();
  ctx.moveTo(230, 360); ctx.lineTo(370, 360); ctx.lineTo(345, 400); ctx.lineTo(255, 400);
  ctx.closePath(); ctx.fill();
  line(ctx, 300, 360, 300, 250, '#5d3a28', 5);
  ctx.fillStyle = variant ? '#3f6d8e' : '#b8452f';
  ctx.beginPath();
  ctx.moveTo(300, 255); ctx.lineTo(300, 352); ctx.lineTo(362, 352);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4a6b7a';
  ctx.beginPath();
  ctx.moveTo(430, 380); ctx.lineTo(520, 380); ctx.lineTo(500, 405); ctx.lineTo(450, 405);
  ctx.closePath(); ctx.fill();
  line(ctx, 475, 380, 475, 320, '#5d3a28', 4);
  ctx.fillStyle = '#e8dcc3';
  ctx.beginPath();
  ctx.moveTo(475, 325); ctx.lineTo(475, 375); ctx.lineTo(512, 375);
  ctx.closePath(); ctx.fill();
  // Gulls in the sky (difference 2): three on the left, two on the right.
  gull(ctx, 210, 80, '#2c3440');
  gull(ctx, 330, 92, '#2c3440');
  if (!variant) gull(ctx, 420, 70, '#2c3440');
  // The commuting gull (difference 6): opposite spots in the two panels.
  // Drawn per frame, never into the pre-rendered panel, so it keeps flying.
  if (includeMoving) {
    const gp = harbourGullPos(t, variant);
    gull(ctx, gp.x, gp.y, '#2c3440');
  }
  // Buoy (difference 4): missing from the right picture.
  if (!variant) {
    circle(ctx, 500, 402, 12, '#d95f33');
    rect(ctx, 494, 384, 12, 10, '#d95f33');
  }
  // Crate stack on the pier (difference 5): three crates left, two right.
  rect(ctx, 96, 372, 44, 22, '#a9803e');
  rect(ctx, 96, 394, 44, 22, '#c49a52');
  if (!variant) rect(ctx, 104, 350, 36, 22, '#8a6f4d');
  line(ctx, 96, 372, 140, 372, '#6f563d', 2);
  // Fishing nets and rope coils on the pier.
  ctx.strokeStyle = '#d9c9a3';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(200 + i * 14, 340, 8, 0, Math.PI * 2);
    ctx.stroke();
  }
  circle(ctx, 540, 340, 12, '#c9b183');
  circle(ctx, 540, 340, 6, '#8a6f4d');
  // Sea sparkle.
  ctx.fillStyle = 'rgba(255, 240, 200, 0.5)';
  for (const [sx, sy, sw] of [[120, 420, 60], [300, 450, 80], [480, 440, 50]]) {
    ctx.fillRect(sx, sy, sw, 3);
  }
}

// --- Scene 2: The Old Bookshop --------------------------------------------
// A bookshop at closing time: shelves, a cat on the sill, a clock, a teapot.
export const BOOKSHOP_DIFFS = [
  { x: 480, y: 96, r: 28, name: 'clock hands' },
  { x: 118, y: 400, r: 30, name: 'cat on the sill' },
  { x: 330, y: 402, r: 28, name: 'teapot' },
  { x: 540, y: 300, r: 26, name: 'plant leaf' },
  { x: 250, y: 190, r: 22, name: 'red book' },
  { x: 420, y: 250, r: 26, name: 'ladder rungs' },
  { x: 96, y: 88, r: 26, name: 'moon in the window' },
  { x: 300, y: 120, r: 28, name: 'hanging lamp' },
];

export function drawBookshop(ctx, variant, _t) {
  rect(ctx, 0, 0, 600, 500, '#7a5a3c');
  // Window with the moon (difference 6): crescent left, full right.
  rect(ctx, 60, 40, 130, 150, '#2c3e55');
  rect(ctx, 66, 46, 118, 138, '#3d5a7a');
  circle(ctx, 96, 88, 24, '#f2e6b8');
  if (!variant) circle(ctx, 106, 82, 22, '#3d5a7a');
  line(ctx, 125, 40, 125, 190, '#7a5a3c', 6);
  line(ctx, 60, 115, 190, 115, '#7a5a3c', 6);
  // Hanging lamp (difference 7): lit left, dark right.
  line(ctx, 300, 0, 300, 84, '#3a2c1e', 3);
  ctx.fillStyle = variant ? '#5a4a38' : '#e8b64c';
  ctx.beginPath();
  ctx.moveTo(272, 118); ctx.lineTo(328, 118); ctx.lineTo(312, 88); ctx.lineTo(288, 88);
  ctx.closePath(); ctx.fill();
  if (!variant) circle(ctx, 300, 128, 30, 'rgba(232, 182, 76, 0.25)');
  // Shelves of books.
  const shelfYs = [190, 250, 310];
  const bookCols = ['#b8452f', '#3f6d8e', '#4a7a4f', '#c49a52', '#7a4a7a', '#2f5d50'];
  for (const sy of shelfYs) {
    rect(ctx, 210, sy + 44, 360, 10, '#5d3a28');
    let bx = 214;
    let bi = 0;
    while (bx < 556) {
      const bw = 16 + ((bi * 7) % 3) * 4;
      // Difference 4: one spine is red on the left, green on the right.
      const col = (sy === 190 && bx === 250) ? (variant ? '#4a7a4f' : '#b8452f') : bookCols[(bi + sy) % bookCols.length];
      rect(ctx, bx, sy, bw, 44, col);
      bx += bw + 2;
      bi++;
    }
  }
  // Ladder (difference 5): four rungs left, three right.
  line(ctx, 420, 150, 400, 330, '#8a6f4d', 6);
  line(ctx, 452, 150, 472, 330, '#8a6f4d', 6);
  const rungs = variant ? [190, 240, 290] : [180, 225, 270, 315];
  for (const ry of rungs) line(ctx, 414, ry, 458, ry, '#8a6f4d', 5);
  // Clock (difference 0): 3 o'clock left, 9 o'clock right.
  circle(ctx, 480, 96, 34, '#f3ead8');
  circle(ctx, 480, 96, 34, '#f3ead8');
  ctx.strokeStyle = '#3a2c1e';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(480, 96, 34, 0, Math.PI * 2); ctx.stroke();
  line(ctx, 480, 96, 480, 72, '#3a2c1e', 3);
  line(ctx, 480, 96, variant ? 458 : 502, 96, '#3a2c1e', 3);
  circle(ctx, 480, 96, 3, '#3a2c1e');
  // Plant on the shelf (difference 3): three leaves left, two right.
  rect(ctx, 528, 330, 34, 28, '#b8452f');
  ctx.strokeStyle = '#4a7a4f';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(545, 330); ctx.lineTo(545, 292); ctx.stroke();
  ctx.fillStyle = '#4a7a4f';
  ctx.beginPath(); ctx.ellipse(530, 296, 12, 7, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(560, 296, 12, 7, 0.6, 0, Math.PI * 2); ctx.fill();
  if (!variant) {
    ctx.beginPath(); ctx.ellipse(545, 280, 12, 7, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Table with the teapot (difference 2): blue left, red right.
  rect(ctx, 220, 420, 240, 14, '#5d3a28');
  rect(ctx, 236, 434, 12, 46, '#5d3a28');
  rect(ctx, 432, 434, 12, 46, '#5d3a28');
  ctx.fillStyle = variant ? '#b8452f' : '#3f6d8e';
  ctx.beginPath(); ctx.arc(330, 402, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(322, 372, 16, 10);
  ctx.beginPath(); ctx.arc(354, 402, 10, -Math.PI / 2, Math.PI / 2); ctx.stroke();
  ctx.strokeStyle = variant ? '#b8452f' : '#3f6d8e';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(354, 402, 10, -Math.PI / 2, Math.PI / 2); ctx.stroke();
  // Books stacked on the table and a rug.
  rect(ctx, 250, 404, 44, 8, '#7a4a7a');
  rect(ctx, 254, 396, 36, 8, '#4a7a4f');
  rect(ctx, 60, 460, 480, 40, '#8e3b32');
  rect(ctx, 60, 460, 480, 6, '#c49a52');
  rect(ctx, 60, 494, 480, 6, '#c49a52');
  // Cat on the windowsill (difference 1): asleep on the left, gone on the right.
  if (!variant) {
    ctx.fillStyle = '#e8a34c';
    ctx.beginPath(); ctx.ellipse(118, 402, 30, 16, 0, 0, Math.PI * 2); ctx.fill();
    circle(ctx, 146, 392, 12, '#e8a34c');
    ctx.beginPath(); ctx.moveTo(138, 382); ctx.lineTo(142, 370); ctx.lineTo(148, 380); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(150, 382); ctx.lineTo(154, 370); ctx.lineTo(158, 380); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#e8a34c';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(90, 404); ctx.quadraticCurveTo(70, 392, 82, 378); ctx.stroke();
  }
}

// --- Scene 3: Snow Cabin ----------------------------------------------------
// A cabin in the snow at night: pines, a snowman, a sled, a lantern, a fox.
export const CABIN_DIFFS = [
  { x: 300, y: 96, r: 28, name: 'chimney smoke' },
  { x: 180, y: 356, r: 24, name: 'snowman nose' },
  { x: 470, y: 330, r: 26, name: 'lantern' },
  { x: 520, y: 250, r: 30, name: 'pine tree' },
  { x: 90, y: 430, r: 28, name: 'sled' },
  { x: 330, y: 250, r: 26, name: 'cabin window' },
  { x: 520, y: 70, r: 20, name: 'star' },
  { x: 420, y: 400, r: 24, name: 'fence post' },
  { x: 0, y: 0, r: 26, name: 'fox', move: 'fox' },
];

function pine(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - 70 * s);
  ctx.lineTo(x - 34 * s, y); ctx.lineTo(x + 34 * s, y);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x, y - 46 * s);
  ctx.lineTo(x - 26 * s, y + 22 * s); ctx.lineTo(x + 26 * s, y + 22 * s);
  ctx.closePath(); ctx.fill();
  rect(ctx, x - 5 * s, y + 20 * s, 10 * s, 16 * s, '#5d3a28');
}

function foxPos(t, variant) {
  const leg = Math.floor(t / 20) % 2 === 0 ? 0 : 1;
  const spots = [{ x: 90, y: 300 }, { x: 420, y: 330 }];
  return spots[(leg + (variant ? 1 : 0)) % 2];
}

function fox(ctx, x, y) {
  ctx.fillStyle = '#c96a2e';
  ctx.beginPath(); ctx.ellipse(x, y, 22, 12, 0, 0, Math.PI * 2); ctx.fill();
  circle(ctx, x + 20, y - 8, 9, '#c96a2e');
  ctx.beginPath(); ctx.moveTo(x + 14, y - 16); ctx.lineTo(x + 16, y - 26); ctx.lineTo(x + 22, y - 16); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x + 24, y - 16); ctx.lineTo(x + 26, y - 26); ctx.lineTo(x + 30, y - 15); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f3ead8';
  ctx.beginPath(); ctx.ellipse(x - 16, y + 2, 10, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c96a2e';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x - 20, y + 4); ctx.quadraticCurveTo(x - 38, y + 10, x - 30, y - 6); ctx.stroke();
}

export function drawCabin(ctx, variant, t, includeMoving = true) {
  const sky = ctx.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, '#101c33');
  sky.addColorStop(1, '#2c4a6e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 600, 320);
  // Moon and stars (difference 6): one star missing on the right.
  circle(ctx, 90, 70, 30, '#f2e6b8');
  circle(ctx, 100, 62, 26, '#2c4a6e');
  ctx.fillStyle = '#f2e6b8';
  for (const [sx, sy] of [[200, 60], [320, 44], [420, 80], [520, 70], [480, 140], [260, 110]]) {
    if (variant && sx === 520 && sy === 70) continue;
    ctx.beginPath(); ctx.arc(sx, sy, 3, 0, Math.PI * 2); ctx.fill();
  }
  // Pines (difference 3): three on the left, two on the right.
  pine(ctx, 60, 300, 0.9, '#1e4d2e');
  pine(ctx, 520, 250, 1.1, '#1e4d2e');
  if (!variant) pine(ctx, 150, 280, 0.8, '#265c38');
  // Snowy ground and distant hills.
  ctx.fillStyle = '#dfe9f2';
  ctx.beginPath(); ctx.moveTo(0, 300); ctx.quadraticCurveTo(300, 260, 600, 300); ctx.lineTo(600, 500); ctx.lineTo(0, 500); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c9d8e6';
  ctx.beginPath(); ctx.moveTo(0, 340); ctx.quadraticCurveTo(200, 310, 420, 345); ctx.lineTo(600, 330); ctx.lineTo(600, 500); ctx.lineTo(0, 500); ctx.closePath(); ctx.fill();
  // Cabin.
  rect(ctx, 240, 220, 190, 130, '#6f4a2e');
  ctx.fillStyle = '#8a6f4d';
  ctx.beginPath(); ctx.moveTo(220, 225); ctx.lineTo(335, 150); ctx.lineTo(450, 225); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f3ead8';
  ctx.beginPath(); ctx.moveTo(220, 225); ctx.lineTo(335, 150); ctx.lineTo(450, 225); ctx.lineTo(450, 240); ctx.lineTo(335, 168); ctx.lineTo(220, 240); ctx.closePath(); ctx.fill();
  rect(ctx, 380, 150, 26, 70, '#5d3a28');
  // Chimney smoke (difference 0): rising on the left, none on the right.
  if (!variant) {
    ctx.fillStyle = 'rgba(230, 235, 240, 0.8)';
    circle(ctx, 393, 128, 12, 'rgba(230, 235, 240, 0.8)');
    circle(ctx, 384, 108, 15, 'rgba(230, 235, 240, 0.7)');
    circle(ctx, 396, 88, 18, 'rgba(230, 235, 240, 0.55)');
  }
  // Door and window (difference 5): warm light left, dark right.
  rect(ctx, 300, 280, 44, 70, '#4a2f1c');
  circle(ctx, 336, 316, 3, '#c49a52');
  rect(ctx, 366, 250, 40, 36, variant ? '#2c3e55' : '#ffd76a');
  line(ctx, 386, 250, 386, 286, '#4a2f1c', 3);
  line(ctx, 366, 268, 406, 268, '#4a2f1c', 3);
  if (!variant) {
    ctx.fillStyle = 'rgba(255, 215, 106, 0.25)';
    ctx.fillRect(360, 244, 52, 48);
  }
  // Snowman (difference 1): carrot nose left, none right.
  circle(ctx, 180, 400, 26, '#f7fafc');
  circle(ctx, 180, 356, 20, '#f7fafc');
  circle(ctx, 180, 322, 15, '#f7fafc');
  circle(ctx, 174, 318, 2, '#2c3440');
  circle(ctx, 186, 318, 2, '#2c3440');
  if (!variant) {
    ctx.fillStyle = '#d95f33';
    ctx.beginPath(); ctx.moveTo(180, 324); ctx.lineTo(204, 328); ctx.lineTo(180, 332); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#33414f';
  rect(ctx, 166, 300, 28, 6, '#33414f');
  rect(ctx, 172, 286, 16, 14, '#33414f');
  // Lantern on a post (difference 2): lit left, dark right.
  line(ctx, 470, 290, 470, 360, '#3a2c1e', 5);
  rect(ctx, 458, 300, 24, 30, variant ? '#5a4a38' : '#e8b64c');
  rect(ctx, 454, 296, 32, 6, '#3a2c1e');
  if (!variant) circle(ctx, 470, 315, 26, 'rgba(232, 182, 76, 0.3)');
  // Sled (difference 4): leaning by the cabin on the left only.
  if (!variant) {
    ctx.fillStyle = '#b8452f';
    ctx.beginPath(); ctx.moveTo(70, 440); ctx.lineTo(130, 440); ctx.lineTo(120, 420); ctx.lineTo(80, 420); ctx.closePath(); ctx.fill();
    line(ctx, 74, 442, 74, 452, '#5d3a28', 4);
    line(ctx, 126, 442, 126, 452, '#5d3a28', 4);
    ctx.strokeStyle = '#5d3a28';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(120, 424); ctx.lineTo(150, 400); ctx.stroke();
  }
  // Fence (difference 7): five posts left, four right.
  ctx.strokeStyle = '#8a6f4d';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(380, 400); ctx.lineTo(580, 380); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(380, 420); ctx.lineTo(580, 400); ctx.stroke();
  for (let i = 0; i < 5; i++) {
    if (variant && i === 2) continue;
    const fx = 400 + i * 40;
    const fy = 398 - i * 4;
    line(ctx, fx, fy - 18, fx, fy + 18, '#8a6f4d', 6);
  }
  // The fox (difference 8): opposite spots in the two panels, swapping over time.
  // Drawn per frame, never into the pre-rendered panel.
  if (includeMoving) {
    const fp = foxPos(t, variant);
    fox(ctx, fp.x, fp.y);
    // Falling snow, seeded by the clock so a shot stays still.
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    for (let i = 0; i < 24; i++) {
      const sx = (i * 97 + 31) % 600;
      const sy = (i * 53 + Math.floor(t) * 7) % 500;
      ctx.beginPath(); ctx.arc(sx, sy, 2, 0, Math.PI * 2); ctx.fill();
    }
  }
}

// Only the parts that move, drawn per frame over a pre-rendered panel.
export function drawMoving(ctx, sceneIndex, variant, t) {
  if (sceneIndex === 0) {
    const gp = harbourGullPos(t, variant);
    gull(ctx, gp.x, gp.y, '#2c3440');
  } else if (sceneIndex === 2) {
    const fp = foxPos(t, variant);
    fox(ctx, fp.x, fp.y);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    for (let i = 0; i < 24; i++) {
      const sx = (i * 97 + 31) % 600;
      const sy = (i * 53 + Math.floor(t) * 7) % 500;
      ctx.beginPath(); ctx.arc(sx, sy, 2, 0, Math.PI * 2); ctx.fill();
    }
  }
}

export const SCENES = [
  { draw: drawHarbour, diffs: HARBOUR_DIFFS, movePos: harbourGullPos },
  { draw: drawBookshop, diffs: BOOKSHOP_DIFFS, movePos: null },
  { draw: drawCabin, diffs: CABIN_DIFFS, movePos: foxPos },
];

// The click target for a difference at this moment: moving ones report where
// the animal stands right now, in each panel.
export function diffPosition(sceneIndex, diffIndex, t, variant) {
  const scene = SCENES[sceneIndex];
  const d = scene.diffs[diffIndex];
  if (d.move && scene.movePos) return scene.movePos(t, variant);
  return { x: d.x, y: d.y };
}
