// overlays.js — panels that rise over the room: title, the four-digit
// keypad, the great dial, the open safe, the keeper's note, close-up
// examinations, and the escape banner. The room stays visible behind each.

import {
  fillRounded, strokeRounded, verticalGradient, radialGlow, drawText,
  wrapText, drawGear, drawPadlock, drawCrescent, drawStar, formatClockTime,
} from './paint.js';
import { SAFE_CODE, DIAL_TARGET, elapsedSeconds } from './state.js';
import { drawItemIcon } from './inventory.js';

export function overlayButtons(state) {
  if (state.screen === 'title') {
    return [{ id: 'begin', x: 515, y: 520, w: 250, h: 58 }];
  }
  if (state.screen === 'won') {
    return [{ id: 'again', x: 420, y: 428, w: 220, h: 52 }];
  }
  if (state.overlay === 'keypad') {
    const buttons = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        const label = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'][r * 3 + c];
        buttons.push({
          id: label === 'C' ? 'key-clear' : label === '⌫' ? 'key-back' : `key-${label}`,
          label, x: 520 + c * 84, y: 318 + r * 66, w: 72, h: 56,
        });
      }
    }
    buttons.push({ id: 'close', x: 816, y: 118, w: 40, h: 40 });
    return buttons;
  }
  if (state.overlay === 'dial') {
    return [
      { id: 'dial-ccw', x: 448, y: 512, w: 150, h: 54 },
      { id: 'dial-cw', x: 682, y: 512, w: 150, h: 54 },
      { id: 'close', x: 856, y: 104, w: 40, h: 40 },
    ];
  }
  if (state.overlay === 'safe') {
    const buttons = [{ id: 'close', x: 886, y: 128, w: 40, h: 40 }];
    if (!state.flags.gearTaken) buttons.push({ id: 'take-gear', x: 540, y: 500, w: 200, h: 54 });
    return buttons;
  }
  if (state.overlay === 'note' || state.overlay === 'examine') {
    return [{ id: 'close', x: 856, y: 128, w: 40, h: 40 }];
  }
  return [];
}

export function overlayButtonHit(state, x, y) {
  return overlayButtons(state).find(
    (b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h,
  ) ?? null;
}

function dimRoom(ctx, alpha = 0.55) {
  ctx.fillStyle = `rgba(8,5,14,${alpha})`;
  ctx.fillRect(0, 54, 1280, 568);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  fillRounded(ctx, x + 8, y + 10, w, h, 18, 'rgba(0,0,0,0.45)');
  fillRounded(ctx, x, y, w, h, 18, verticalGradient(ctx, y, y + h, [[0, '#2e2033'], [1, '#1d1424']]));
  strokeRounded(ctx, x, y, w, h, 18, '#c9a45c', 3);
}

function closeButton(ctx, state, x, y) {
  const hover = state.hoverButton === 'close';
  fillRounded(ctx, x, y, 40, 40, 10, hover ? '#4a2c2c' : '#33222e');
  strokeRounded(ctx, x, y, 40, 40, 10, 'rgba(232,200,126,0.7)', 2);
  drawText(ctx, '✕', x + 20, y + 21, { size: 19, colour: '#ffe9b0', align: 'center', weight: '700' });
}

function bigButton(ctx, state, id, x, y, w, h, label) {
  const hover = state.hoverButton === id;
  fillRounded(ctx, x, y, w, h, 14, hover ? '#8a6224' : '#6e4e1c');
  strokeRounded(ctx, x, y, w, h, 14, '#e8c87e', 2.5);
  drawText(ctx, label, x + w / 2, y + h / 2 + 1, {
    size: 21, colour: '#fff3d0', align: 'center', weight: '700',
  });
}

export function drawTitleOverlay(ctx, state, now) {
  dimRoom(ctx, 0.74);
  drawText(ctx, 'THE CLOCKTOWER', 640, 168, {
    size: 64, colour: '#f0d9a0', align: 'center', weight: '700', spacing: 4,
  });
  drawText(ctx, 'KEEPER', 640, 232, {
    size: 64, colour: '#e8b64c', align: 'center', weight: '700', spacing: 14,
  });
  drawText(ctx, '— an escape room in one lamplit room —', 640, 282, {
    size: 20, colour: '#cbb98a', align: 'center',
  });
  const story = 'The keeper has locked you in for the night watch: one door, three locks — '
    + 'a key, a four-digit code, and a gear dial. Everything you need is in plain sight. '
    + 'Search the room, hold what you find, and be out before the next bell.';
  wrapText(ctx, story, 640, 332, 720, 30, { size: 19.5, colour: '#f3e7cf', align: 'center' });
  // Three lock emblems.
  const emblems = [['I', 'KEY'], ['II', 'CODE'], ['III', 'DIAL']];
  emblems.forEach(([num, word], i) => {
    const cx = 500 + i * 140;
    drawPadlock(ctx, cx, 448, 1.15, false);
    drawText(ctx, `${num} · ${word}`, cx, 492, {
      size: 16, colour: '#e8c87e', align: 'center', weight: '700',
    });
  });
  bigButton(ctx, state, 'begin', 515, 520, 250, 58, 'Begin the watch');
  drawText(ctx, 'mouse to search · click an item to hold it · H for a hint', 640, 602, {
    size: 15, colour: '#9a8a74', align: 'center',
  });
}

export function drawKeypadOverlay(ctx, state, now) {
  dimRoom(ctx, 0.5);
  const shake = now < state.keypadShakeUntil ? Math.sin(now / 24) * 6 : 0;
  ctx.save();
  ctx.translate(shake, 0);
  panel(ctx, 430, 104, 420, 500);
  drawText(ctx, 'LOCK II — KEYPAD', 640, 146, {
    size: 25, colour: '#f0d9a0', align: 'center', weight: '700', spacing: 2,
  });
  drawText(ctx, 'four digits, hidden in plain sight', 640, 178, {
    size: 16, colour: '#cbb98a', align: 'center',
  });
  // Entry display.
  fillRounded(ctx, 510, 202, 260, 76, 12, '#101820');
  strokeRounded(ctx, 510, 202, 260, 76, 12, state.locks.code ? '#57e389' : 'rgba(140,190,220,0.6)', 2.5);
  const shown = state.locks.code ? SAFE_CODE : state.keypadEntry;
  for (let i = 0; i < 4; i++) {
    const cx = 552 + i * 58;
    if (shown[i]) {
      drawText(ctx, shown[i], cx, 241, {
        size: 44, colour: state.locks.code ? '#9df0b6' : '#bfe6ff', align: 'center', weight: '700',
        family: '"Courier New", monospace',
      });
    } else {
      ctx.fillStyle = 'rgba(160,200,225,0.35)';
      ctx.beginPath(); ctx.arc(cx, 240, 7, 0, Math.PI * 2); ctx.fill();
    }
  }
  if (state.locks.code) {
    drawText(ctx, '✓ bolt withdrawn — the safe clicked open', 640, 300, {
      size: 17, colour: '#9df0b6', align: 'center', weight: '700',
    });
  }
  for (const b of overlayButtons(state)) {
    if (b.id === 'close') continue;
    const hover = state.hoverButton === b.id;
    fillRounded(ctx, b.x, b.y, b.w, b.h, 10, hover ? '#4a3a20' : '#241a2e');
    strokeRounded(ctx, b.x, b.y, b.w, b.h, 10, 'rgba(201,164,92,0.65)', 2);
    drawText(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, {
      size: 26, colour: '#ffe9b0', align: 'center', weight: '700',
    });
  }
  drawText(ctx, 'keyboard 0–9 works too', 640, 592, {
    size: 14.5, colour: '#9a8a74', align: 'center',
  });
  closeButton(ctx, state, 816, 118);
  ctx.restore();
}

export function drawDialOverlay(ctx, state, now) {
  dimRoom(ctx, 0.5);
  panel(ctx, 390, 90, 500, 500);
  drawText(ctx, 'LOCK III — THE GREAT DIAL', 640, 132, {
    size: 24, colour: '#f0d9a0', align: 'center', weight: '700', spacing: 1,
  });
  const cx = 640, cy = 322, r = 138;
  ctx.fillStyle = '#17110a';
  ctx.beginPath(); ctx.arc(cx, cy, r + 16, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6a35'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(cx, cy, r + 16, 0, Math.PI * 2); ctx.stroke();
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const isTarget = i === DIAL_TARGET && state.locks.dial;
    drawText(ctx, n, cx + Math.cos(a) * (r - 4), cy + Math.sin(a) * (r - 4), {
      size: 19, colour: isTarget ? '#9df0b6' : '#e6d9bc', align: 'center', weight: '700',
    });
  });
  if (state.flags.gearInstalled) {
    drawGear(ctx, cx, cy, 86, 9, (state.dialPosition / 12) * Math.PI * 2, '#d9a84e');
    // Pointer tooth marker.
    const a = (state.dialPosition / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillStyle = '#a33b2e';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 104, cy + Math.sin(a) * 104, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffe9b0'; ctx.lineWidth = 2.5; ctx.stroke();
  } else {
    ctx.save();
    ctx.setLineDash([8, 7]);
    ctx.strokeStyle = 'rgba(232,200,126,0.8)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, 78, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    drawText(ctx, 'an empty gear socket', cx, cy - 14, {
      size: 19, colour: '#cbb98a', align: 'center', weight: '700',
    });
    drawText(ctx, 'the dial will not turn without its gear', cx, cy + 16, {
      size: 15.5, colour: '#9a8a74', align: 'center',
    });
  }
  drawText(ctx, state.locks.dial
    ? '✓ the dial rests at the bell hour — bolt withdrawn'
    : `the marker stands at ${numerals[state.dialPosition]}`, 640, 486, {
    size: 17.5, colour: state.locks.dial ? '#9df0b6' : '#f3e7cf', align: 'center', weight: '700',
  });
  bigButton(ctx, state, 'dial-ccw', 448, 512, 150, 54, '◀ turn');
  bigButton(ctx, state, 'dial-cw', 682, 512, 150, 54, 'turn ▶');
  closeButton(ctx, state, 856, 104);
}

export function drawSafeOverlay(ctx, state, now) {
  dimRoom(ctx, 0.5);
  panel(ctx, 340, 104, 600, 500);
  drawText(ctx, 'THE WALL SAFE', 640, 146, {
    size: 26, colour: '#f0d9a0', align: 'center', weight: '700', spacing: 2,
  });
  // Safe mouth.
  fillRounded(ctx, 440, 182, 400, 290, 14, '#0b0f12');
  strokeRounded(ctx, 440, 182, 400, 290, 14, '#54646e', 5);
  if (!state.flags.gearTaken) {
    radialGlow(ctx, 640, 322, 150, 'rgba(255,205,110,0.55)', 0.65);
    drawGear(ctx, 640, 322, 92, 9, now / 6000, '#d9a84e');
    drawText(ctx, 'a brass gear, nine teeth', 640, 448, {
      size: 18, colour: '#ffe9b0', align: 'center', weight: '700',
    });
    bigButton(ctx, state, 'take-gear', 540, 500, 200, 54, 'Take the gear');
  } else {
    drawText(ctx, 'empty but for dust and a smell of machine oil.', 640, 322, {
      size: 18, colour: '#9a8a74', align: 'center',
    });
    drawText(ctx, 'Inside the lid, scratched in pencil:', 640, 448, {
      size: 17, colour: '#cbb98a', align: 'center',
    });
    drawText(ctx, '“turn the great dial to the bell hour”', 640, 482, {
      size: 20, colour: '#ffe9b0', align: 'center', weight: '700',
    });
  }
  closeButton(ctx, state, 886, 128);
}

export function drawNoteOverlay(ctx, state) {
  dimRoom(ctx, 0.5);
  ctx.save();
  ctx.translate(640, 362);
  ctx.rotate(-0.02);
  fillRounded(ctx, -250, -228, 500, 456, 8, '#efe6cc');
  strokeRounded(ctx, -250, -228, 500, 456, 8, '#b09a68', 3);
  drawText(ctx, "the keeper's hand", 0, -178, {
    size: 17, colour: '#7a6242', align: 'center', weight: '700', spacing: 2,
  });
  const lines = [
    'Three locks keep the tower,',
    'and three things keep the locks.',
    '',
    'For the keypad, count what the room',
    'already shows you, in this order:',
    '',
    'the bell hour,',
    'the moons,',
    'the star,',
    'the candles.',
    '',
    '— E. Vane, keeper',
  ];
  lines.forEach((line, i) => {
    drawText(ctx, line, 0, -128 + i * 30, {
      size: i >= 6 && i <= 9 ? 24 : 20,
      colour: i >= 6 && i <= 9 ? '#7c2d20' : '#43331c',
      align: 'center',
      weight: i >= 6 && i <= 9 ? '700' : '400',
    });
  });
  ctx.fillStyle = '#a33b2e';
  ctx.beginPath(); ctx.arc(196, 182, 24, 0, Math.PI * 2); ctx.fill();
  drawText(ctx, 'EV', 196, 183, { size: 15, colour: '#f6d8c8', align: 'center', weight: '700' });
  ctx.restore();
  closeButton(ctx, state, 856, 128);
}

export function drawExamineOverlay(ctx, state) {
  dimRoom(ctx, 0.5);
  panel(ctx, 390, 114, 500, 440);
  const ex = state.examine ?? { title: '', body: '', glyph: '✦' };
  if (ex.glyph === 'moons') {
    for (let i = 0; i < 3; i++) drawCrescent(ctx, 580 + i * 60, 216, 24, '#f0d98c', '#2a1e31');
  } else if (ex.glyph === 'star') {
    drawStar(ctx, 640, 216, 40, '#e8b64c');
  } else if (ex.glyph === 'gear') {
    drawGear(ctx, 640, 216, 42, 9, 0.3, '#d9a84e');
  } else {
    drawText(ctx, ex.glyph, 640, 216, { size: 64, colour: '#e8c87e', align: 'center' });
  }
  drawText(ctx, ex.title, 640, 292, {
    size: 26, colour: '#f0d9a0', align: 'center', weight: '700',
  });
  wrapText(ctx, ex.body, 640, 344, 420, 30, {
    size: 19, colour: '#f3e7cf', align: 'center',
  });
  closeButton(ctx, state, 856, 128);
}

export function drawWinOverlay(ctx, state, now) {
  const secs = elapsedSeconds(state, now);
  panel(ctx, 190, 132, 640, 368);
  drawText(ctx, 'YOU ESCAPED', 510, 198, {
    size: 52, colour: '#f0d9a0', align: 'center', weight: '700', spacing: 3,
  });
  drawText(ctx, 'three locks, one open door, dawn over the harbour', 510, 242, {
    size: 18, colour: '#cbb98a', align: 'center',
  });
  const rows = [
    ['I · KEY', 'the brass key turned'],
    ['II · CODE', `the room counted out ${SAFE_CODE}`],
    ['III · DIAL', 'the gear rested at the bell hour'],
  ];
  rows.forEach(([a, b], i) => {
    const y = 292 + i * 36;
    drawPadlock(ctx, 300, y, 0.8, true, '#57e389');
    drawText(ctx, a, 336, y, { size: 18, colour: '#9df0b6', weight: '700' });
    drawText(ctx, b, 452, y, { size: 17.5, colour: '#f3e7cf' });
  });
  const rating = secs <= 240 ? '★★★  keeper-fast' : secs <= 420 ? '★★☆  a fine watch' : '★☆☆  out is out';
  drawText(ctx, `time  ${formatClockTime(secs)}      ${rating}`, 510, 408, {
    size: 21, colour: '#ffe9b0', align: 'center', weight: '700',
  });
  bigButton(ctx, state, 'again', 420, 428, 220, 52, 'Play again');
  // The note keeps its place in the inventory as a souvenir.
  if (state.inventory.includes('note')) drawItemIcon(ctx, 'note', 756, 452, 0.8);
}

export function drawOverlay(ctx, state, now) {
  if (state.screen === 'title') drawTitleOverlay(ctx, state, now);
  else if (state.screen === 'won') drawWinOverlay(ctx, state, now);
  else if (state.overlay === 'keypad') drawKeypadOverlay(ctx, state, now);
  else if (state.overlay === 'dial') drawDialOverlay(ctx, state, now);
  else if (state.overlay === 'safe') drawSafeOverlay(ctx, state, now);
  else if (state.overlay === 'note') drawNoteOverlay(ctx, state);
  else if (state.overlay === 'examine') drawExamineOverlay(ctx, state);
}
