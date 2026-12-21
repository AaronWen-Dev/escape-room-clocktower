// paint.js — small canvas drawing helpers shared by the room, HUD and overlays.
// Everything is drawn with gradients and paths: the game ships no image files.

export function roundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function fillRounded(ctx, x, y, w, h, r, fill) {
  roundedRect(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function strokeRounded(ctx, x, y, w, h, r, stroke, width = 2) {
  roundedRect(ctx, x, y, w, h, r);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
}

export function verticalGradient(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}

export function radialGlow(ctx, x, y, radius, colour, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

// Deterministic pseudo-random in [0,1) from an integer seed, so wood grain,
// bricks and stars land in the same place every frame (no flicker, and the
// screenshots are reproducible).
export function seeded(seed) {
  let n = (seed * 2654435761) >>> 0;
  n ^= n >> 13;
  n = (n * 1274126177) >>> 0;
  n ^= n >> 16;
  return (n >>> 0) / 4294967296;
}

export function drawWoodPanel(ctx, x, y, w, h, base, dark, seedBase = 0) {
  ctx.fillStyle = verticalGradient(ctx, y, y + h, [[0, base], [1, dark]]);
  ctx.fillRect(x, y, w, h);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = 'rgba(40,18,6,0.35)';
  ctx.lineWidth = 1.4;
  const planks = Math.max(2, Math.round(w / 46));
  for (let i = 1; i < planks; i++) {
    const px = x + (w / planks) * i;
    ctx.beginPath();
    ctx.moveTo(px, y);
    ctx.lineTo(px, y + h);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,214,150,0.10)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 26; i++) {
    const gx = x + seeded(seedBase + i * 3) * w;
    const gy = y + seeded(seedBase + i * 3 + 1) * h;
    const len = 18 + seeded(seedBase + i * 3 + 2) * 44;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.bezierCurveTo(gx + 3, gy + len * 0.3, gx - 3, gy + len * 0.6, gx + 1, gy + len);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawBrickWall(ctx, x, y, w, h, seedBase = 100) {
  ctx.fillStyle = verticalGradient(ctx, y, y + h, [[0, '#4a3a44'], [0.55, '#3d2f3a'], [1, '#2e232e']]);
  ctx.fillRect(x, y, w, h);
  const bh = 26;
  const bw = 74;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  for (let row = 0; row * bh < h + bh; row++) {
    const offset = row % 2 === 0 ? 0 : -bw / 2;
    for (let col = -1; col * bw < w + bw; col++) {
      const bx = x + offset + col * bw;
      const by = y + row * bh;
      const v = seeded(seedBase + row * 31 + col * 7);
      const tone = 0.9 + v * 0.25;
      ctx.fillStyle = `rgba(${Math.round(96 * tone)},${Math.round(66 * tone)},${Math.round(70 * tone)},0.55)`;
      ctx.fillRect(bx + 2, by + 2, bw - 4, bh - 4);
      ctx.fillStyle = 'rgba(255,220,180,0.05)';
      ctx.fillRect(bx + 2, by + 2, bw - 4, 3);
    }
  }
  ctx.restore();
}

export function drawText(ctx, text, x, y, options = {}) {
  const {
    size = 16, colour = '#f3e7cf', align = 'left', weight = '400',
    family = 'Georgia, "Times New Roman", serif', alpha = 1, spacing = 0,
  } = options;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `${weight} ${size}px ${family}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (spacing > 0 && 'letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`;
  ctx.fillStyle = colour;
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight, options = {}) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  ctx.save();
  ctx.font = `${options.weight ?? '400'} ${options.size ?? 16}px ${options.family ?? 'Georgia, serif'}`;
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line !== '') lines.push(line);
  ctx.restore();
  lines.forEach((l, i) => drawText(ctx, l, x, y + i * lineHeight, options));
  return lines.length;
}

export function drawGear(ctx, cx, cy, radius, teeth, rotation, fill, hub = '#2c2118') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const step = (Math.PI * 2) / teeth;
    const rOut = radius;
    const rIn = radius * 0.82;
    const pts = [
      [a, rIn], [a + step * 0.18, rIn], [a + step * 0.30, rOut],
      [a + step * 0.55, rOut], [a + step * 0.67, rIn],
    ];
    for (const [ang, r] of pts) {
      const px = Math.cos(ang) * r;
      const py = Math.sin(ang) * r;
      if (i === 0 && ang === a) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(30,18,8,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.58, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.24, 0, Math.PI * 2);
  ctx.fillStyle = hub;
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawKeyIcon(ctx, cx, cy, scale, colour) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.rotate(-0.5);
  ctx.strokeStyle = colour;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-14, 0, 10, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.lineTo(26, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(18, 0);
  ctx.lineTo(18, 10);
  ctx.moveTo(26, 0);
  ctx.lineTo(26, 13);
  ctx.stroke();
  ctx.restore();
}

export function drawPadlock(ctx, cx, cy, scale, open, bodyColour = '#c9973f') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#d8d2c4';
  ctx.lineWidth = 5;
  ctx.beginPath();
  if (open) ctx.arc(4, -8, 11, Math.PI * 0.95, Math.PI * 2.15);
  else ctx.arc(0, -8, 11, Math.PI, Math.PI * 2);
  ctx.stroke();
  fillRounded(ctx, -15, -8, 30, 26, 5, bodyColour);
  ctx.strokeStyle = 'rgba(40,24,8,0.6)';
  ctx.lineWidth = 2;
  strokeRounded(ctx, -15, -8, 30, 26, 5, 'rgba(40,24,8,0.6)', 2);
  ctx.fillStyle = '#2c2118';
  ctx.beginPath();
  ctx.arc(0, 3, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-2, 3, 4, 8);
  ctx.restore();
}

export function drawCrescent(ctx, cx, cy, r, colour, cutColour = '#1d2a4a') {
  // A crescent is a disc with a second disc painted over it in the
  // background colour (destination-out would punch through the whole scene).
  ctx.save();
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = cutColour;
  ctx.beginPath();
  ctx.arc(cx + r * 0.45, cy - r * 0.25, r * 0.85, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawStar(ctx, cx, cy, r, colour, points = 5) {
  ctx.save();
  ctx.fillStyle = colour;
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const ang = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const px = cx + Math.cos(ang) * rad;
    const py = cy + Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function formatClockTime(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}
