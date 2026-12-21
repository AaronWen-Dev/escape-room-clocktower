// hud.js — top bar (title, timer, three lock pills, buttons) and the
// narrative message strip above the inventory.

import { fillRounded, strokeRounded, drawText, wrapText, drawPadlock, formatClockTime } from './paint.js';
import { elapsedSeconds, locksOpenCount } from './state.js';

export const BUTTONS = [
  { id: 'hint', label: 'Hint', x: 1012, y: 9, w: 78, h: 36 },
  { id: 'sound', label: 'Sound', x: 1098, y: 9, w: 78, h: 36 },
  { id: 'restart', label: 'Restart', x: 1184, y: 9, w: 86, h: 36 },
];

export function buttonHit(x, y) {
  return BUTTONS.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) ?? null;
}

export function drawTopBar(ctx, state, now) {
  ctx.fillStyle = '#171019';
  ctx.fillRect(0, 0, 1280, 54);
  ctx.fillStyle = 'rgba(201,164,92,0.5)';
  ctx.fillRect(0, 54, 1280, 2);
  drawText(ctx, 'THE CLOCKTOWER KEEPER', 26, 27, {
    size: 21, colour: '#f0d9a0', weight: '700', spacing: 2,
  });
  drawText(ctx, 'an escape room', 392, 28, { size: 14.5, colour: '#9a8a74' });

  // Timer.
  const secs = elapsedSeconds(state, now);
  drawText(ctx, `⏱ ${formatClockTime(secs)}`, 560, 27, {
    size: 20, colour: '#e6d9bc', align: 'center', weight: '700',
    family: '"Courier New", monospace',
  });

  // Three lock pills.
  const locks = [
    ['I KEY', state.locks.key],
    ['II CODE', state.locks.code],
    ['III DIAL', state.locks.dial],
  ];
  locks.forEach(([label, open], i) => {
    const x = 636 + i * 122;
    fillRounded(ctx, x, 9, 112, 36, 18, open ? '#1d3a26' : '#2b1a1e');
    strokeRounded(ctx, x, 9, 112, 36, 18, open ? '#57e389' : 'rgba(224,82,68,0.7)', 2);
    drawPadlock(ctx, x + 22, 26, 0.62, open, open ? '#57e389' : '#c9973f');
    drawText(ctx, label, x + 66, 27, {
      size: 15, colour: open ? '#9df0b6' : '#e8c8b8', align: 'center', weight: '700',
    });
  });

  for (const b of BUTTONS) {
    const hover = state.hoverButton === b.id;
    let label = b.label;
    let dim = false;
    if (b.id === 'hint' && state.screen === 'playing') {
      const wait = Math.ceil((state.hintReadyAt - now) / 1000);
      if (wait > 0) {
        label = `Hint ${wait}s`;
        dim = true;
      }
    }
    if (b.id === 'sound') label = state.soundOn ? 'Sound on' : 'Muted';
    fillRounded(ctx, b.x, b.y, b.w, b.h, 9, hover && !dim ? '#3d2c16' : '#221826');
    strokeRounded(ctx, b.x, b.y, b.w, b.h, 9,
      dim ? 'rgba(154,138,116,0.35)' : 'rgba(201,164,92,0.65)', 2);
    drawText(ctx, label, b.x + b.w / 2, b.y + b.h / 2 + 1, {
      size: 15, colour: dim ? '#7d6f5c' : '#f0d9a0', align: 'center', weight: '700',
    });
  }
}

export function drawMessageBar(ctx, state, now) {
  const y = 622;
  ctx.fillStyle = '#1e1424';
  ctx.fillRect(0, y, 1280, 64);
  ctx.fillStyle = 'rgba(201,164,92,0.5)';
  ctx.fillRect(0, y, 1280, 2);
  // A small bell glyph marks the narrator's line.
  drawText(ctx, '🔔', 34, y + 32, { size: 20, align: 'center' });
  const fresh = now - state.messageAt < 260;
  ctx.save();
  if (fresh) ctx.globalAlpha = 0.35 + 0.65 * ((now - state.messageAt) / 260);
  wrapText(ctx, state.message, 62, y + 20, 1150, 24, {
    size: 18.5, colour: '#f3e7cf',
  });
  ctx.restore();
  if (locksOpenCount(state) === 3 && state.screen === 'playing') {
    drawText(ctx, 'the door is free — click it!', 1246, y + 32, {
      size: 16, colour: '#9df0b6', align: 'right', weight: '700',
    });
  }
}

export function drawHoverLabel(ctx, state) {
  if (!state.hoverLabel || !state.mouse || state.overlay || state.screen !== 'playing') return;
  const { x, y } = state.mouse;
  ctx.save();
  ctx.font = '700 15px Georgia, serif';
  const w = ctx.measureText(state.hoverLabel).width + 24;
  const lx = Math.min(1280 - w - 8, Math.max(8, x - w / 2));
  const ly = Math.max(62, y - 44);
  fillRounded(ctx, lx, ly, w, 30, 8, 'rgba(20,12,24,0.92)');
  strokeRounded(ctx, lx, ly, w, 30, 8, 'rgba(232,200,126,0.8)', 1.5);
  drawText(ctx, state.hoverLabel, lx + w / 2, ly + 16, {
    size: 15, colour: '#ffe9b0', align: 'center', weight: '700',
  });
  ctx.restore();
}
