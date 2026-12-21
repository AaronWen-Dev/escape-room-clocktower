// inventory.js — the bottom bar of found things. Click an item to hold it,
// then click where in the room it belongs. Empty slots stay visible so the
// bar always reads as an inventory, even before anything is found.

import { fillRounded, strokeRounded, drawText, drawGear, drawKeyIcon } from './paint.js';
import { ITEMS } from './state.js';

export const INVENTORY_Y = 686;
export const SLOT_SIZE = 88;
export const SLOT_GAP = 14;
export const SLOT_COUNT = 6;

export function slotRect(index) {
  const totalW = SLOT_COUNT * SLOT_SIZE + (SLOT_COUNT - 1) * SLOT_GAP;
  const startX = (1280 - totalW) / 2;
  return { x: startX + index * (SLOT_SIZE + SLOT_GAP), y: INVENTORY_Y + 8, w: SLOT_SIZE, h: SLOT_SIZE };
}

export function inventoryHit(state, x, y) {
  for (let i = 0; i < SLOT_COUNT; i++) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      return state.inventory[i] ?? null;
    }
  }
  return null;
}

export function drawItemIcon(ctx, itemId, cx, cy, scale = 1) {
  if (itemId === 'smallKey') {
    drawKeyIcon(ctx, cx, cy, 1.05 * scale, '#cfd6da');
  } else if (itemId === 'brassKey') {
    drawKeyIcon(ctx, cx, cy, 1.3 * scale, '#e8b64c');
  } else if (itemId === 'gear') {
    drawGear(ctx, cx, cy, 27 * scale, 9, 0.35, '#d9a84e');
  } else if (itemId === 'note') {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.08);
    ctx.scale(scale, scale);
    fillRounded(ctx, -24, -30, 48, 60, 3, '#efe6cc');
    ctx.strokeStyle = 'rgba(90,70,40,0.85)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(-16, -18 + i * 10);
      ctx.lineTo(16 - (i === 4 ? 12 : 0), -18 + i * 10);
      ctx.stroke();
    }
    ctx.fillStyle = '#a33b2e';
    ctx.beginPath(); ctx.arc(13, 20, 7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

export function drawInventory(ctx, state, now) {
  ctx.fillStyle = '#171019';
  ctx.fillRect(0, INVENTORY_Y, 1280, 800 - INVENTORY_Y);
  ctx.fillStyle = 'rgba(201,164,92,0.5)';
  ctx.fillRect(0, INVENTORY_Y, 1280, 2);
  drawText(ctx, 'INVENTORY', 34, INVENTORY_Y + 30, {
    size: 15, colour: '#c9a45c', weight: '700', spacing: 2,
  });
  drawText(ctx, state.selected ? `holding: ${ITEMS[state.selected].name}` : 'click an item to hold it', 34, INVENTORY_Y + 56, {
    size: 14.5, colour: state.selected ? '#ffe9b0' : '#9a8a74',
  });
  drawText(ctx, 'H hint · R restart', 1246, INVENTORY_Y + 30, {
    size: 14, colour: '#9a8a74', align: 'right',
  });
  for (let i = 0; i < SLOT_COUNT; i++) {
    const r = slotRect(i);
    const itemId = state.inventory[i];
    const selected = itemId && state.selected === itemId;
    const pulse = selected ? 0.75 + 0.25 * Math.sin(now / 220) : 0;
    fillRounded(ctx, r.x, r.y, r.w, r.h, 12, selected ? '#3d2c16' : '#221826');
    strokeRounded(ctx, r.x, r.y, r.w, r.h, 12,
      selected ? `rgba(255,214,130,${pulse})` : 'rgba(201,164,92,0.4)', selected ? 3 : 2);
    if (itemId) {
      drawItemIcon(ctx, itemId, r.x + r.w / 2, r.y + 36);
      drawText(ctx, ITEMS[itemId].name, r.x + r.w / 2, r.y + r.h - 13, {
        size: 13.5, colour: selected ? '#ffe9b0' : '#e6d9bc', align: 'center', weight: '700',
      });
    } else {
      drawText(ctx, '·', r.x + r.w / 2, r.y + r.h / 2, {
        size: 26, colour: 'rgba(201,164,92,0.35)', align: 'center',
      });
    }
  }
}
