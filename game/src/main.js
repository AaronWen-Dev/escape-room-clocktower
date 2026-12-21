// main.js — boots The Clocktower Keeper, routes mouse and keyboard, and
// runs the render loop. The room is drawn at a fixed 1280×800 and scaled
// by CSS to fit the window, so coordinates never change.

import { createGameState, applyShotPreset, say, ITEMS } from './state.js';
import { drawRoom, HOTSPOTS } from './room.js';
import { drawTopBar, drawMessageBar, drawHoverLabel, buttonHit } from './hud.js';
import { drawInventory, inventoryHit } from './inventory.js';
import { drawOverlay, overlayButtonHit } from './overlays.js';
import { handleRoomClick, handleOverlayButton, pressKeypadDigit, turnDial, requestHint } from './puzzles.js';
import { ensureAudio, setMuted, playClick } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

let state = createGameState();
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) applyShotPreset(state, shot, performance.now());

function beginWatch(now) {
  const soundOn = state.soundOn;
  state = createGameState();
  state.soundOn = soundOn;
  state.screen = 'playing';
  state.startedAt = now;
  state.hintReadyAt = now + 25000;
  say(state, 'Locked in for the night watch. Search the room — click anything that catches your eye.', now);
}

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 800,
  };
}

function hotspotAt(x, y) {
  return HOTSPOTS.find((s) => x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) ?? null;
}

function updateHover(x, y) {
  state.mouse = { x, y };
  state.hoverId = null;
  state.hoverLabel = null;
  state.hoverButton = null;
  const top = buttonHit(x, y);
  if (top) {
    state.hoverButton = top.id;
    canvas.style.cursor = 'pointer';
    return;
  }
  const overlayButton = overlayButtonHit(state, x, y);
  if (overlayButton) {
    state.hoverButton = overlayButton.id;
    canvas.style.cursor = 'pointer';
    return;
  }
  if (state.overlay || state.screen !== 'playing') {
    canvas.style.cursor = 'default';
    return;
  }
  const itemId = inventoryHit(state, x, y);
  if (itemId) {
    state.hoverLabel = `${ITEMS[itemId].name} — ${ITEMS[itemId].blurb}`;
    canvas.style.cursor = 'pointer';
    return;
  }
  const spot = hotspotAt(x, y);
  if (spot) {
    state.hoverId = spot.id;
    state.hoverLabel = state.selected
      ? `${spot.label}  (holding ${ITEMS[state.selected].name})`
      : spot.label;
    canvas.style.cursor = 'pointer';
    return;
  }
  canvas.style.cursor = 'default';
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toGameCoords(event);
  updateHover(x, y);
});

canvas.addEventListener('pointerleave', () => {
  state.hoverId = null;
  state.hoverLabel = null;
  state.hoverButton = null;
  state.mouse = null;
});

canvas.addEventListener('pointerdown', (event) => {
  ensureAudio();
  const now = performance.now();
  const { x, y } = toGameCoords(event);

  const top = buttonHit(x, y);
  if (top) {
    if (top.id === 'hint') requestHint(state, now);
    else if (top.id === 'sound') {
      state.soundOn = !state.soundOn;
      setMuted(!state.soundOn);
      playClick();
    } else if (top.id === 'restart') {
      beginWatch(now);
      playClick();
    }
    return;
  }

  const overlayButton = overlayButtonHit(state, x, y);
  if (overlayButton) {
    const action = handleOverlayButton(state, overlayButton.id, now);
    if (action === 'begin' || action === 'again') {
      beginWatch(now);
      playClick();
    }
    updateHover(x, y);
    return;
  }
  if (state.overlay || state.screen !== 'playing') return;

  const itemId = inventoryHit(state, x, y);
  if (itemId) {
    if (itemId === 'note') {
      state.selected = 'note';
      state.overlay = 'note';
      state.flags.noteRead = true;
    } else {
      state.selected = state.selected === itemId ? null : itemId;
      say(state, state.selected
        ? `Holding the ${ITEMS[itemId].name.toLowerCase()}. ${ITEMS[itemId].blurb} Now click where it belongs.`
        : `Put the ${ITEMS[itemId].name.toLowerCase()} away.`, now);
    }
    playClick();
    updateHover(x, y);
    return;
  }

  const spot = hotspotAt(x, y);
  if (spot) {
    handleRoomClick(state, spot.id, now);
    updateHover(x, y);
  }
});

window.addEventListener('keydown', (event) => {
  const now = performance.now();
  const key = event.key;
  if (key === 'Enter' && state.screen !== 'playing') {
    ensureAudio();
    beginWatch(now);
    return;
  }
  if (state.screen !== 'playing') return;
  ensureAudio();
  if (/^[0-9]$/.test(key)) {
    if (!state.overlay) state.overlay = 'keypad';
    if (state.overlay === 'keypad') pressKeypadDigit(state, key, now);
  } else if (key === 'Backspace' && state.overlay === 'keypad') {
    state.keypadEntry = state.keypadEntry.slice(0, -1);
  } else if (key === 'Escape') {
    state.overlay = null;
    state.selected = null;
  } else if (key === 'ArrowRight' && state.overlay === 'dial') {
    turnDial(state, 1, now);
  } else if (key === 'ArrowLeft' && state.overlay === 'dial') {
    turnDial(state, -1, now);
  } else if (key === 'h' || key === 'H') {
    requestHint(state, now);
  } else if (key === 'r' || key === 'R') {
    beginWatch(now);
  } else if (key === 'm' || key === 'M') {
    state.soundOn = !state.soundOn;
    setMuted(!state.soundOn);
  }
});

let lastFrame = performance.now();
let lastStatus = '';

function frame(now) {
  const dt = Math.min(50, now - lastFrame) / 16.7;
  lastFrame = now;
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const p of state.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 0.03 * dt;
    p.life -= 0.018 * dt;
  }

  ctx.clearRect(0, 0, 1280, 800);
  drawRoom(ctx, state, now);
  drawMessageBar(ctx, state, now);
  drawInventory(ctx, state, now);
  drawTopBar(ctx, state, now);
  drawOverlay(ctx, state, now);
  drawHoverLabel(ctx, state);

  if (state.message !== lastStatus) {
    lastStatus = state.message;
    statusLine.textContent = state.message;
  }
  requestAnimationFrame(frame);
}

// Draw one frame synchronously so a screenshot never catches a blank canvas,
// then hand over to the animation loop.
frame(performance.now());
