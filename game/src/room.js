// room.js — draws the keeper's clocktower room in one frame: bookshelf with
// its brass star, arched window, star chart with three moons, the stopped
// clock, desk and drawer, wall safe, fireplace with nine candles, and the
// door with its three-lock panel. All canvas paths and gradients, no images.

import {
  roundedRect, fillRounded, strokeRounded, verticalGradient, radialGlow,
  seeded, drawWoodPanel, drawBrickWall, drawText, drawGear, drawPadlock,
  drawCrescent, drawStar,
} from './paint.js';
import { SAFE_CODE } from './state.js';

// Hotspot rectangles live here beside the furniture they cover; puzzles.js
// gives each id its behaviour. Order matters: specific things first.
export const HOTSPOTS = [
  { id: 'lockKey', label: 'Lock I — keyhole', x: 1100, y: 150, w: 126, h: 118 },
  { id: 'lockCode', label: 'Lock II — keypad', x: 1100, y: 276, w: 126, h: 118 },
  { id: 'lockDial', label: 'Lock III — gear dial', x: 1100, y: 402, w: 126, h: 118 },
  { id: 'door', label: 'The tower door', x: 928, y: 128, w: 158, h: 448 },
  { id: 'safe', label: 'Wall safe', x: 572, y: 318, w: 138, h: 122 },
  { id: 'drawer', label: 'Desk drawer', x: 548, y: 462, w: 142, h: 62 },
  { id: 'plant', label: 'Potted fern', x: 258, y: 372, w: 84, h: 204 },
  { id: 'clock', label: 'Stopped clock', x: 748, y: 100, w: 134, h: 238 },
  { id: 'chart', label: 'Star chart', x: 536, y: 104, w: 202, h: 198 },
  { id: 'star', label: 'Brass star', x: 128, y: 92, w: 84, h: 62 },
  { id: 'bookshelf', label: 'Bookshelf', x: 84, y: 150, w: 170, h: 372 },
  { id: 'candles', label: 'Mantel candles', x: 728, y: 318, w: 176, h: 66 },
  { id: 'fireplace', label: 'Fireplace', x: 728, y: 384, w: 176, h: 192 },
  { id: 'window', label: 'Arched window', x: 292, y: 104, w: 202, h: 262 },
  { id: 'desk', label: 'Keeper’s desk', x: 338, y: 392, w: 356, h: 132 },
  { id: 'rug', label: 'Worn rug', x: 400, y: 552, w: 440, h: 66 },
];

export function drawRoom(ctx, state, now) {
  drawWallsAndFloor(ctx, state);
  drawBookshelf(ctx, state);
  drawWindow(ctx, state, now);
  drawStarChart(ctx, state);
  drawClock(ctx, state, now);
  drawSafe(ctx, state);
  drawFireplace(ctx, state, now);
  drawPlant(ctx, state);
  drawDesk(ctx, state, now);
  drawDoor(ctx, state, now);
  drawLockPanel(ctx, state, now);
  drawAtmosphere(ctx, state, now);
  drawHoverHighlight(ctx, state);
  drawParticles(ctx, state);
}

function drawWallsAndFloor(ctx, state) {
  // Back wall of old brick, side walls falling into shadow.
  drawBrickWall(ctx, 56, 54, 1168, 468);
  ctx.fillStyle = verticalGradient(ctx, 54, 522, [[0, '#241a26'], [1, '#171118']]);
  ctx.beginPath();
  ctx.moveTo(0, 54); ctx.lineTo(56, 54); ctx.lineTo(56, 522); ctx.lineTo(0, 622);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1280, 54); ctx.lineTo(1224, 54); ctx.lineTo(1224, 522); ctx.lineTo(1280, 622);
  ctx.closePath(); ctx.fill();
  // Wainscot strip along the back wall.
  drawWoodPanel(ctx, 56, 486, 1168, 36, '#4b2e1c', '#33200f', 40);
  ctx.fillStyle = 'rgba(255,205,140,0.18)';
  ctx.fillRect(56, 486, 1168, 3);
  // Floorboards in perspective.
  ctx.fillStyle = verticalGradient(ctx, 522, 622, [[0, '#5a3a22'], [1, '#3a2413']]);
  ctx.beginPath();
  ctx.moveTo(56, 522); ctx.lineTo(1224, 522); ctx.lineTo(1280, 622); ctx.lineTo(0, 622);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(24,12,4,0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 14; i++) {
    const topX = 56 + (1168 / 14) * i;
    const botX = (1280 / 14) * i;
    ctx.beginPath(); ctx.moveTo(topX, 522); ctx.lineTo(botX, 622); ctx.stroke();
  }
  for (let i = 1; i < 4; i++) {
    const y = 522 + i * 25;
    ctx.beginPath(); ctx.moveTo(30 - i * 8, y); ctx.lineTo(1250 + i * 8, y); ctx.stroke();
  }
  // Rug.
  ctx.save();
  ctx.translate(620, 584);
  ctx.scale(1, 0.16);
  ctx.beginPath(); ctx.arc(0, 0, 235, 0, Math.PI * 2);
  ctx.fillStyle = '#6e2f35'; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, 205, 0, Math.PI * 2);
  ctx.fillStyle = '#7d3a3a'; ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(0, 0, 178, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  // Ceiling beam and hanging lantern.
  drawWoodPanel(ctx, 0, 54, 1280, 20, '#3d2716', '#2a1a0d', 7);
  ctx.strokeStyle = '#191008'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(640, 74); ctx.lineTo(640, 96); ctx.stroke();
  radialGlow(ctx, 640, 112, 150, 'rgba(255,176,84,0.55)', 0.5);
  fillRounded(ctx, 622, 96, 36, 34, 6, '#2c2118');
  ctx.fillStyle = '#ffcf87';
  ctx.beginPath(); ctx.arc(640, 113, 9, 0, Math.PI * 2); ctx.fill();
  strokeRounded(ctx, 622, 96, 36, 34, 6, '#0f0a06', 2);
}

function drawBookshelf(ctx, state) {
  const x = 84, y = 150, w = 170, h = 372;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x + 8, y + 10, w, h);
  drawWoodPanel(ctx, x, y, w, h, '#54341e', '#38220f', 11);
  // The single brass star crowning the shelf — one of the code's digits.
  radialGlow(ctx, 169, 122, 62, 'rgba(255,205,110,0.6)', 0.55);
  drawStar(ctx, 169, 122, 27, '#e8b64c');
  drawStar(ctx, 169, 122, 17, '#f6d488');
  ctx.fillStyle = '#38220f';
  ctx.fillRect(163, 142, 12, 10);
  const spineColours = ['#7d3a3a', '#33526b', '#4c6440', '#8a6a35', '#5b3a63', '#93502e', '#2e5f5a', '#74455a'];
  for (let shelf = 0; shelf < 4; shelf++) {
    const sy = y + 18 + shelf * 90;
    ctx.fillStyle = '#241407';
    ctx.fillRect(x + 12, sy, w - 24, 72);
    let bx = x + 18;
    let i = 0;
    while (bx < x + w - 34) {
      const bw = 13 + seeded(shelf * 40 + i * 3) * 12;
      const bh = 52 + seeded(shelf * 40 + i * 3 + 1) * 16;
      ctx.fillStyle = spineColours[Math.floor(seeded(shelf * 40 + i * 3 + 2) * spineColours.length)];
      ctx.fillRect(bx, sy + 72 - bh, bw, bh);
      ctx.fillStyle = 'rgba(240,220,170,0.75)';
      ctx.fillRect(bx + 2, sy + 72 - bh + 7, bw - 4, 3);
      ctx.fillRect(bx + 2, sy + 72 - 12, bw - 4, 3);
      bx += bw + 3;
      i++;
    }
    drawWoodPanel(ctx, x + 6, sy + 72, w - 12, 10, '#66401f', '#452a12', shelf * 5);
  }
  strokeRounded(ctx, x, y, w, h, 4, 'rgba(16,8,2,0.7)', 3);
}

function drawWindow(ctx, state, now) {
  const x = 292, y = 104, w = 202, h = 262;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 70);
  ctx.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 70);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#0d1838');
  sky.addColorStop(0.6, '#1d2f5c');
  sky.addColorStop(1, '#33507e');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y - 20, w, h + 20);
  for (let i = 0; i < 46; i++) {
    const sx = x + seeded(300 + i * 2) * w;
    const sy = y + seeded(301 + i * 2) * (h - 70);
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(now / 900 + i));
    ctx.globalAlpha = tw;
    ctx.fillStyle = '#f4ecd2';
    ctx.fillRect(sx, sy, 2.2, 2.2);
  }
  ctx.globalAlpha = 1;
  radialGlow(ctx, x + 148, y + 62, 74, 'rgba(230,238,255,0.75)', 0.7);
  ctx.fillStyle = '#eef1e4';
  ctx.beginPath(); ctx.arc(x + 148, y + 62, 27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(180,190,205,0.55)';
  ctx.beginPath(); ctx.arc(x + 138, y + 54, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 158, y + 72, 4.5, 0, Math.PI * 2); ctx.fill();
  // Harbour rooftops and lit windows below.
  ctx.fillStyle = '#101a30';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + h - 52); ctx.lineTo(x + 44, y + h - 78); ctx.lineTo(x + 88, y + h - 52);
  ctx.lineTo(x + 128, y + h - 70); ctx.lineTo(x + 168, y + h - 46); ctx.lineTo(x + w, y + h - 60);
  ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffca7a';
  for (let i = 0; i < 14; i++) {
    const wx = x + 12 + seeded(400 + i * 2) * (w - 24);
    const wy = y + h - 44 + seeded(401 + i * 2) * 34;
    ctx.globalAlpha = 0.55 + seeded(402 + i) * 0.45;
    ctx.fillRect(wx, wy, 5, 7);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  // Frame and mullions.
  ctx.strokeStyle = '#2e1c0e';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 70);
  ctx.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 70);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 6); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + 150); ctx.lineTo(x + w, y + 150); ctx.stroke();
  // Curtains.
  for (const side of [0, 1]) {
    const cx = side === 0 ? x - 4 : x + w + 4;
    ctx.fillStyle = verticalGradient(ctx, y, y + h, [[0, '#6e2f3d'], [1, '#471c28']]);
    ctx.beginPath();
    ctx.moveTo(cx, y + 26);
    ctx.quadraticCurveTo(cx + (side === 0 ? 40 : -40), y + 130, cx + (side === 0 ? 22 : -22), y + h + 8);
    ctx.lineTo(cx + (side === 0 ? -14 : 14), y + h + 8);
    ctx.quadraticCurveTo(cx + (side === 0 ? -6 : 6), y + 120, cx, y + 26);
    ctx.fill();
  }
  drawWoodPanel(ctx, x - 14, y + h, w + 28, 12, '#66401f', '#452a12', 21);
}

function drawStarChart(ctx, state) {
  const x = 536, y = 104, w = 202, h = 198;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x + 7, y + 9, w, h);
  fillRounded(ctx, x, y, w, h, 6, '#16264c');
  // Constellation lines and stars.
  const pts = [[36, 128], [66, 104], [94, 118], [122, 86], [152, 96], [172, 66]];
  ctx.strokeStyle = 'rgba(190,210,255,0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(x + px, y + py) : ctx.lineTo(x + px, y + py)));
  ctx.stroke();
  for (const [px, py] of pts) drawStar(ctx, x + px, y + py, 6, '#f2e3ae', 4);
  for (let i = 0; i < 30; i++) {
    ctx.fillStyle = 'rgba(240,240,220,0.8)';
    ctx.fillRect(x + 10 + seeded(500 + i * 2) * (w - 20), y + 44 + seeded(501 + i * 2) * (h - 60), 2, 2);
  }
  // Three crescent moons in a row — the second digit, in plain sight.
  for (let i = 0; i < 3; i++) {
    drawCrescent(ctx, x + 52 + i * 50, y + 34, 16, '#f0d98c', '#16264c');
  }
  drawText(ctx, 'MOONS OF THE HARBOUR', x + w / 2, y + h - 18, {
    size: 13, colour: '#c8d4f2', align: 'center', weight: '700', spacing: 1,
  });
  strokeRounded(ctx, x, y, w, h, 6, '#8a6a35', 5);
  strokeRounded(ctx, x + 7, y + 7, w - 14, h - 14, 4, 'rgba(201,164,92,0.6)', 1.5);
}

function drawClock(ctx, state, now) {
  const cx = 815, cy = 176, r = 64;
  // Pendulum case below the dial.
  drawWoodPanel(ctx, cx - 34, cy + 40, 68, 118, '#54341e', '#38220f', 31);
  fillRounded(ctx, cx - 24, cy + 52, 48, 96, 20, 'rgba(16,22,38,0.85)');
  const swing = Math.sin(now / 640) * 0.16;
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 58);
  ctx.lineTo(cx + Math.sin(swing) * 78, cy + 58 + Math.cos(swing) * 78);
  ctx.stroke();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(cx + Math.sin(swing) * 82, cy + 58 + Math.cos(swing) * 82, 13, 0, Math.PI * 2);
  ctx.fill();
  // Dial.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.arc(cx + 5, cy + 7, r + 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6b4a24';
  ctx.beginPath(); ctx.arc(cx, cy, r + 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f0e3c2';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6a35'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, r - 5, 0, Math.PI * 2); ctx.stroke();
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    drawText(ctx, n, cx + Math.cos(a) * (r - 18), cy + Math.sin(a) * (r - 18), {
      size: i === 7 ? 19 : 14, colour: i === 7 ? '#a33b2e' : '#43331c',
      align: 'center', weight: '700',
    });
  });
  // Stopped at seven exactly: hour hand on VII, minute hand on XII.
  const hourA = (7 / 12) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#2c2118';
  ctx.lineCap = 'round';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hourA) * 36, cy + Math.sin(hourA) * 36); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 50); ctx.stroke();
  ctx.fillStyle = '#a33b2e';
  ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill();
}

function drawSafe(ctx, state) {
  const x = 572, y = 318, w = 138, h = 122;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fillRect(x + 6, y + 8, w, h);
  const body = verticalGradient(ctx, y, y + h, [[0, '#3d4a52'], [1, '#232e35']]);
  fillRounded(ctx, x, y, w, h, 8, body);
  if (state.flags.safeOpen) {
    // Dark mouth with the gear glinting (or gone, once taken).
    fillRounded(ctx, x + 12, y + 12, w - 46, h - 24, 6, '#0b0f12');
    if (!state.flags.gearTaken) drawGear(ctx, x + 56, y + 62, 30, 9, 0.4, '#d9a84e');
    // Door swung toward the viewer on the right hinge.
    ctx.fillStyle = verticalGradient(ctx, y, y + h, [[0, '#54646e'], [1, '#33414a']]);
    ctx.beginPath();
    ctx.moveTo(x + w - 34, y + 8);
    ctx.lineTo(x + w + 16, y + 24);
    ctx.lineTo(x + w + 16, y + h - 8);
    ctx.lineTo(x + w - 34, y + h - 8);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  } else {
    strokeRounded(ctx, x + 10, y + 10, w - 20, h - 20, 6, 'rgba(210,225,235,0.35)', 2);
    // Combination wheel.
    ctx.fillStyle = '#161e24';
    ctx.beginPath(); ctx.arc(x + 44, y + 58, 26, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#9fb4c0'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x + 44, y + 58, 26, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.strokeStyle = '#cfe0ea'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 44 + Math.cos(a) * 19, y + 58 + Math.sin(a) * 19);
      ctx.lineTo(x + 44 + Math.cos(a) * 24, y + 58 + Math.sin(a) * 24);
      ctx.stroke();
    }
    ctx.fillStyle = '#c9a45c';
    ctx.beginPath(); ctx.arc(x + 44, y + 58, 7, 0, Math.PI * 2); ctx.fill();
    drawText(ctx, 'SAFE', x + 102, y + 34, { size: 16, colour: '#d7e4ec', align: 'center', weight: '700', spacing: 2 });
    drawPadlock(ctx, x + 102, y + 72, 0.85, false, '#8fa5b2');
  }
  strokeRounded(ctx, x, y, w, h, 8, 'rgba(8,12,16,0.8)', 3);
}

function drawFireplace(ctx, state, now) {
  const x = 728, y = 384, w = 176, h = 192;
  // Chimney breast.
  drawBrickWall(ctx, x + 14, 300, w - 28, 84, 700);
  // Nine candles on the mantel — the last digit of the code.
  drawWoodPanel(ctx, x - 6, 376, w + 12, 14, '#66401f', '#452a12', 51);
  for (let i = 0; i < 9; i++) {
    const cx = x + 16 + i * 18;
    const ch = 26 + (i % 3) * 7;
    ctx.fillStyle = '#efe3c8';
    ctx.fillRect(cx - 4, 376 - ch, 8, ch);
    ctx.fillStyle = '#c9a45c';
    ctx.fillRect(cx - 6, 374, 12, 3);
    const flick = Math.sin(now / 130 + i * 1.7) * 1.6;
    radialGlow(ctx, cx, 368 - ch, 26, 'rgba(255,180,90,0.65)', 0.6);
    ctx.fillStyle = '#ffb84e';
    ctx.beginPath();
    ctx.ellipse(cx + flick * 0.4, 370 - ch, 3.4, 7 + flick, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    ctx.beginPath();
    ctx.ellipse(cx + flick * 0.4, 372 - ch, 1.6, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Firebox.
  drawBrickWall(ctx, x, y, w, h, 760);
  ctx.fillStyle = '#160d0a';
  ctx.beginPath();
  ctx.moveTo(x + 30, y + h);
  ctx.lineTo(x + 30, y + 66);
  ctx.quadraticCurveTo(x + w / 2, y + 6, x + w - 30, y + 66);
  ctx.lineTo(x + w - 30, y + h);
  ctx.closePath(); ctx.fill();
  radialGlow(ctx, x + w / 2, y + h - 44, 96, 'rgba(255,140,50,0.7)', 0.75);
  // Logs and flames.
  ctx.strokeStyle = '#3a2110';
  ctx.lineCap = 'round';
  ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(x + 48, y + h - 16); ctx.lineTo(x + 118, y + h - 30); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 128, y + h - 14); ctx.lineTo(x + 62, y + h - 34); ctx.stroke();
  for (let i = 0; i < 5; i++) {
    const fx = x + 54 + i * 17;
    const fh = 44 + Math.sin(now / 160 + i * 2.1) * 10 + (i === 2 ? 22 : 0);
    const grad = ctx.createLinearGradient(0, y + h - 18, 0, y + h - 18 - fh);
    grad.addColorStop(0, 'rgba(255,110,30,0.95)');
    grad.addColorStop(0.6, 'rgba(255,176,64,0.9)');
    grad.addColorStop(1, 'rgba(255,230,160,0.15)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(fx - 15, y + h - 16);
    ctx.quadraticCurveTo(fx - 13, y + h - 18 - fh * 0.55, fx + Math.sin(now / 200 + i) * 5, y + h - 18 - fh);
    ctx.quadraticCurveTo(fx + 13, y + h - 18 - fh * 0.5, fx + 15, y + h - 16);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#241a20';
  ctx.fillRect(x - 10, y + h - 4, w + 20, 8);
}

function drawPlant(ctx, state) {
  const cx = 300;
  // Terracotta pot on the floorboards.
  ctx.fillStyle = verticalGradient(ctx, 500, 576, [[0, '#a85f3d'], [1, '#7c3f24']]);
  ctx.beginPath();
  ctx.moveTo(cx - 34, 502); ctx.lineTo(cx + 34, 502);
  ctx.lineTo(cx + 25, 574); ctx.lineTo(cx - 25, 574);
  ctx.closePath(); ctx.fill();
  fillRounded(ctx, cx - 38, 492, 76, 16, 4, '#b96c44');
  ctx.fillStyle = '#2e1c10';
  ctx.beginPath(); ctx.ellipse(cx, 496, 32, 7, 0, 0, Math.PI * 2); ctx.fill();
  if (!state.flags.plantSearched) {
    // A glint in the soil: the small iron key, half buried.
    ctx.save();
    ctx.translate(cx + 14, 492);
    ctx.rotate(0.7);
    ctx.strokeStyle = '#cfd6da';
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(5, 2); ctx.lineTo(17, 8); ctx.stroke();
    ctx.restore();
    radialGlow(ctx, cx + 16, 490, 20, 'rgba(255,240,200,0.8)', 0.7);
  }
  // Fern fronds.
  for (let i = 0; i < 11; i++) {
    const spread = (i - 5) / 5;
    const topX = cx + spread * 62;
    const topY = 386 + Math.abs(spread) * 52 + seeded(800 + i) * 16;
    ctx.strokeStyle = i % 2 ? '#3f7a44' : '#2f6136';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, 494);
    ctx.quadraticCurveTo(cx + spread * 26, 440, topX, topY);
    ctx.stroke();
    ctx.lineWidth = 2.4;
    for (let j = 1; j <= 4; j++) {
      const t = j / 5;
      const lx = cx + (topX - cx) * t;
      const ly = 494 + (topY - 494) * t;
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx - 13 + spread * 6, ly - 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 13 + spread * 6, ly - 7); ctx.stroke();
    }
  }
}

function drawDesk(ctx, state, now) {
  const x = 338, topY = 446, w = 356;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x + 10, topY + 16, w, 118);
  // Legs and body.
  drawWoodPanel(ctx, x + 8, topY + 14, 20, 112, '#4b2e1c', '#33200f', 61);
  drawWoodPanel(ctx, x + w - 28, topY + 14, 20, 112, '#4b2e1c', '#33200f', 62);
  drawWoodPanel(ctx, x + 28, topY + 14, 168, 78, '#54341e', '#38220f', 63);
  // Drawer front (right), with keyhole until opened.
  const dx = 548, dy = 462, dw = 142, dh = 62;
  if (state.flags.drawerOpen) {
    fillRounded(ctx, dx, dy, dw, dh, 5, '#2a1a0e');
    strokeRounded(ctx, dx + 5, dy + 5, dw - 10, dh - 10, 4, 'rgba(201,164,92,0.45)', 2);
    ctx.fillStyle = '#e8dcc0';
    ctx.fillRect(dx + 16, dy + 14, 62, 34);
    ctx.strokeStyle = 'rgba(90,70,40,0.8)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(dx + 22, dy + 22 + i * 7); ctx.lineTo(dx + 70, dy + 22 + i * 7); ctx.stroke();
    }
    drawWoodPanel(ctx, dx - 6, dy + dh - 6, dw + 12, 16, '#66401f', '#452a12', 64);
  } else {
    drawWoodPanel(ctx, dx, dy, dw, dh, '#66401f', '#452a12', 64);
    strokeRounded(ctx, dx + 8, dy + 8, dw - 16, dh - 16, 4, 'rgba(30,16,4,0.65)', 2.5);
    ctx.fillStyle = '#c9a45c';
    ctx.beginPath(); ctx.arc(dx + dw / 2, dy + 24, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#241407';
    ctx.beginPath(); ctx.arc(dx + dw / 2, dy + 42, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(dx + dw / 2 - 2, dy + 42, 4, 9);
  }
  // Desktop.
  drawWoodPanel(ctx, x, topY, w, 16, '#75502a', '#4e3316', 65);
  ctx.fillStyle = 'rgba(255,214,150,0.22)';
  ctx.fillRect(x, topY, w, 3);
  // Lamp with a warm pool of light.
  radialGlow(ctx, 404, 404, 168, 'rgba(255,190,100,0.62)', 0.65);
  ctx.strokeStyle = '#2c2118';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(404, topY); ctx.lineTo(404, 408); ctx.stroke();
  ctx.fillStyle = '#2c2118';
  ctx.beginPath(); ctx.ellipse(404, topY + 2, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = verticalGradient(ctx, 368, 412, [[0, '#2e6b5e'], [1, '#1d4a40']]);
  ctx.beginPath();
  ctx.moveTo(368, 410); ctx.lineTo(386, 366); ctx.lineTo(422, 366); ctx.lineTo(440, 410);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd98f';
  ctx.beginPath(); ctx.ellipse(404, 410, 36, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Open ledger, ink pot, stacked books, telescope tube.
  ctx.fillStyle = '#efe6cc';
  ctx.beginPath();
  ctx.moveTo(452, topY - 2); ctx.lineTo(500, topY - 10); ctx.lineTo(548, topY - 2);
  ctx.lineTo(548, topY + 2); ctx.lineTo(452, topY + 2);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,70,40,0.75)';
  ctx.lineWidth = 1.3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(460, topY - 5 + i * 3); ctx.lineTo(492, topY - 9 + i * 3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(508, topY - 9 + i * 3); ctx.lineTo(540, topY - 5 + i * 3); ctx.stroke();
  }
  ctx.fillStyle = '#1d2430';
  ctx.fillRect(556, topY - 14, 15, 14);
  // A pocket watch and a stub of sealing wax beside the ledger.
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(606, topY - 8, 11, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#f0e3c2';
  ctx.beginPath(); ctx.arc(606, topY - 8, 9, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#43331c';
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(606, topY - 8); ctx.lineTo(606, topY - 15); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(606, topY - 8); ctx.lineTo(601, topY - 3); ctx.stroke();
  ctx.fillStyle = '#a33b2e';
  ctx.fillRect(628, topY - 7, 34, 7);
}

function drawDoor(ctx, state, now) {
  const x = 928, y = 128, w = 158, h = 448;
  const shake = now < state.doorShakeUntil ? Math.sin(now / 26) * 3 : 0;
  ctx.save();
  ctx.translate(shake, 0);
  // Stone surround and plaque.
  fillRounded(ctx, x - 12, y - 14, w + 24, h + 14, 10, '#3a3238');
  fillRounded(ctx, x - 40, y - 52, w + 80, 34, 6, '#2c2118');
  drawText(ctx, 'CLOCKTOWER', x + w / 2, y - 35, {
    size: 19, colour: '#e8c87e', align: 'center', weight: '700', spacing: 3,
  });
  if (state.screen === 'won') {
    // Open doorway: dawn light, harbour, and the door swung inward.
    const dawn = ctx.createLinearGradient(0, y, 0, y + h);
    dawn.addColorStop(0, '#ffe3ae');
    dawn.addColorStop(0.55, '#ffc98a');
    dawn.addColorStop(1, '#e88f5a');
    ctx.fillStyle = dawn;
    ctx.fillRect(x, y, w, h);
    radialGlow(ctx, x + w / 2, y + 150, 110, 'rgba(255,243,208,0.9)', 0.85);
    ctx.fillStyle = '#fff3d0';
    ctx.beginPath(); ctx.arc(x + w / 2, y + 150, 34, 0, Math.PI * 2); ctx.fill();
    // Harbour rooftops, a far tower, and gulls in the dawn.
    ctx.fillStyle = 'rgba(90,60,70,0.85)';
    ctx.beginPath();
    ctx.moveTo(x, y + h - 120);
    ctx.lineTo(x + 34, y + h - 152); ctx.lineTo(x + 66, y + h - 122);
    ctx.lineTo(x + 96, y + h - 146); ctx.lineTo(x + 126, y + h - 118);
    ctx.lineTo(x + w, y + h - 134);
    ctx.lineTo(x + w, y + h - 84); ctx.lineTo(x, y + h - 84);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(70,44,54,0.9)';
    ctx.lineWidth = 2.4;
    for (const [gx, gy] of [[x + 34, y + 96], [x + 62, y + 76], [x + 118, y + 88]]) {
      ctx.beginPath();
      ctx.moveTo(gx - 9, gy);
      ctx.quadraticCurveTo(gx - 3, gy - 6, gx, gy);
      ctx.quadraticCurveTo(gx + 3, gy - 6, gx + 9, gy);
      ctx.stroke();
    }
    // Stone steps down from the threshold.
    ctx.fillStyle = '#8a6a52';
    ctx.beginPath();
    ctx.moveTo(x + 18, y + h - 84); ctx.lineTo(x + w - 18, y + h - 84);
    ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,38,24,0.7)';
    ctx.lineWidth = 2.5;
    for (let i = 1; i < 4; i++) {
      const sy = y + h - 84 + i * 21;
      ctx.beginPath(); ctx.moveTo(x + 18 - i * 4, sy); ctx.lineTo(x + w - 18 + i * 4, sy); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(70,44,30,0.95)';
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x - 46, y + 34); ctx.lineTo(x - 46, y + h - 10); ctx.lineTo(x, y + h);
    ctx.closePath(); ctx.fill();
    radialGlow(ctx, x + w / 2, y + h / 2, 260, 'rgba(255,205,130,0.55)', 0.6);
  } else {
    drawWoodPanel(ctx, x, y, w, h, '#5d3b20', '#3c2510', 71);
    // Iron bands and studs.
    for (const by of [y + 52, y + 214, y + 376]) {
      ctx.fillStyle = '#23262c';
      ctx.fillRect(x, by, w, 26);
      ctx.fillStyle = '#4a505c';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath(); ctx.arc(x + 20 + i * 30, by + 13, 5, 0, Math.PI * 2); ctx.fill();
      }
    }
    // Small barred window near the top, moonlight behind it.
    fillRounded(ctx, x + 44, y + 96, 70, 84, 8, '#16264c');
    ctx.fillStyle = '#eef1e4';
    ctx.beginPath(); ctx.arc(x + 92, y + 120, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#14161c';
    ctx.lineWidth = 6;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(x + 62 + i * 18, y + 96); ctx.lineTo(x + 62 + i * 18, y + 180); ctx.stroke();
    }
    strokeRounded(ctx, x + 44, y + 96, 70, 84, 8, '#14161c', 5);
    // Ring handle.
    ctx.strokeStyle = '#c9a45c';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(x + w - 30, y + 268, 17, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#8a6a35';
    ctx.beginPath(); ctx.arc(x + w - 30, y + 248, 8, 0, Math.PI * 2); ctx.fill();
  }
  strokeRounded(ctx, x, y, w, h, 6, 'rgba(10,6,2,0.8)', 3);
  ctx.restore();
}

function lockLamp(ctx, x, y, open) {
  radialGlow(ctx, x, y, 26, open ? 'rgba(110,255,150,0.8)' : 'rgba(255,90,70,0.7)', 0.8);
  ctx.fillStyle = open ? '#57e389' : '#e05244';
  ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function drawLockPanel(ctx, state, now) {
  const x = 1100, w = 126;
  fillRounded(ctx, x - 6, 140, w + 12, 390, 12, '#241a12');
  strokeRounded(ctx, x - 6, 140, w + 12, 390, 12, '#8a6a35', 3);
  const modules = [
    { y: 150, title: 'I · KEY', open: state.locks.key },
    { y: 276, title: 'II · CODE', open: state.locks.code },
    { y: 402, title: 'III · DIAL', open: state.locks.dial },
  ];
  modules.forEach((m, idx) => {
    fillRounded(ctx, x + 4, m.y + 4, w - 8, 110, 9,
      verticalGradient(ctx, m.y, m.y + 114, [[0, '#3d2c1a'], [1, '#2a1d10']]));
    strokeRounded(ctx, x + 4, m.y + 4, w - 8, 110, 9, m.open ? '#57e389' : 'rgba(201,164,92,0.55)', 2.5);
    drawText(ctx, m.title, x + w / 2 - 12, m.y + 20, {
      size: 16.5, colour: m.open ? '#9df0b6' : '#e8c87e', align: 'center', weight: '700', spacing: 1,
    });
    lockLamp(ctx, x + w - 20, m.y + 20, m.open);
    const cx = x + w / 2;
    if (idx === 0) {
      // Keyhole plate and padlock.
      ctx.fillStyle = '#17110a';
      ctx.beginPath(); ctx.arc(cx - 22, m.y + 66, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(cx - 27, m.y + 66, 10, 24);
      ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(cx - 22, m.y + 66, 15, 0, Math.PI * 2); ctx.stroke();
      drawPadlock(ctx, cx + 30, m.y + 66, 1.05, m.open);
    } else if (idx === 1) {
      // Miniature keypad grid; lit keys show the entry so far.
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const kx = cx - 33 + c * 24;
          const ky = m.y + 38 + r * 22;
          const digit = String(r * 3 + c + 1);
          const lit = state.keypadEntry.includes(digit) || m.open;
          fillRounded(ctx, kx, ky, 19, 17, 3, lit ? '#e8b64c' : '#17110a');
          drawText(ctx, digit, kx + 9.5, ky + 9, {
            size: 11, colour: lit ? '#2c2118' : '#cbb98a',
            align: 'center', weight: '700',
          });
        }
      }
      const shown = m.open ? SAFE_CODE : state.keypadEntry.padEnd(4, '·');
      drawText(ctx, shown.split('').join(' '), cx, m.y + 104, {
        size: 14, colour: m.open ? '#9df0b6' : '#e8c87e', align: 'center', weight: '700',
      });
    } else {
      // Gear socket and dial needle.
      if (state.flags.gearInstalled) {
        drawGear(ctx, cx, m.y + 68, 30, 9, (state.dialPosition / 12) * Math.PI * 2, '#d9a84e');
      } else {
        ctx.save();
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = 'rgba(232,200,126,0.75)';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(cx, m.y + 68, 29, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
        drawText(ctx, 'gear?', cx, m.y + 68, { size: 13, colour: '#cbb98a', align: 'center', weight: '700' });
      }
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
        ctx.fillStyle = i === state.dialPosition ? '#ffe9b0' : 'rgba(220,200,160,0.55)';
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * 40, m.y + 68 + Math.sin(a) * 40, i === state.dialPosition ? 3.6 : 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  });
}

function drawAtmosphere(ctx, state, now) {
  // Vignette and drifting dust in the lamplight.
  const v = ctx.createRadialGradient(640, 340, 320, 640, 340, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(5,3,8,0.55)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 54, 1280, 568);
  ctx.fillStyle = 'rgba(255,230,180,0.5)';
  for (let i = 0; i < 26; i++) {
    const dx = 120 + seeded(900 + i * 2) * 1040 + Math.sin(now / 2400 + i * 1.3) * 14;
    const dy = 110 + seeded(901 + i * 2) * 440 + Math.cos(now / 3000 + i) * 10;
    ctx.globalAlpha = 0.12 + seeded(902 + i) * 0.25;
    ctx.beginPath(); ctx.arc(dx, dy, 1.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawHoverHighlight(ctx, state) {
  if (!state.hoverId || state.overlay || state.screen !== 'playing') return;
  const spot = HOTSPOTS.find((s) => s.id === state.hoverId);
  if (!spot) return;
  ctx.save();
  ctx.shadowColor = 'rgba(255,205,110,0.9)';
  ctx.shadowBlur = 16;
  strokeRounded(ctx, spot.x + 2, spot.y + 2, spot.w - 4, spot.h - 4, 10, 'rgba(255,214,130,0.95)', 2.5);
  ctx.restore();
}

function drawParticles(ctx, state) {
  for (const p of state.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    drawStar(ctx, p.x, p.y, p.size, p.colour, 4);
    ctx.restore();
  }
}

export function burstParticles(state, x, y, colour = '#ffd98f', count = 16) {
  for (let i = 0; i < count; i++) {
    const a = seeded(Date.now() % 100000 + i * 17) * Math.PI * 2;
    const speed = 0.6 + seeded(i * 31 + count) * 1.9;
    state.particles.push({
      x, y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed - 0.7,
      life: 1,
      size: 3 + seeded(i * 7) * 4,
      colour,
    });
  }
}
