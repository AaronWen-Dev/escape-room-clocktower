// audio.js — every sound is synthesised with WebAudio; no audio files ship.
// The context is created on the first user gesture, as browsers require.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (ctx === null) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function tone(freq, startIn, dur, type = 'sine', gain = 0.16, slideTo = null) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + startIn;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(startIn, dur, gain = 0.12, filterFreq = 900) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + startIn;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start(t0);
}

export function playClick() {
  tone(620, 0, 0.07, 'triangle', 0.10);
}

export function playHoverTick() {
  tone(980, 0, 0.03, 'sine', 0.025);
}

export function playPickup() {
  tone(659, 0, 0.12, 'triangle', 0.14);
  tone(880, 0.08, 0.14, 'triangle', 0.14);
  tone(1318, 0.16, 0.20, 'sine', 0.10);
}

export function playDrawer() {
  noiseBurst(0, 0.28, 0.10, 500);
  tone(140, 0, 0.22, 'sine', 0.10, 90);
}

export function playUnlock() {
  noiseBurst(0, 0.08, 0.16, 2400);
  tone(220, 0.02, 0.16, 'square', 0.05, 160);
  tone(1046, 0.10, 0.22, 'triangle', 0.14);
  tone(1568, 0.18, 0.30, 'sine', 0.10);
}

export function playClunk() {
  noiseBurst(0, 0.12, 0.18, 700);
  tone(96, 0, 0.20, 'sine', 0.20, 58);
}

export function playError() {
  tone(196, 0, 0.16, 'sawtooth', 0.06);
  tone(185, 0.14, 0.22, 'sawtooth', 0.06);
}

export function playKeyBeep(digit) {
  tone(520 + digit * 46, 0, 0.09, 'square', 0.045);
}

export function playDialTick() {
  noiseBurst(0, 0.045, 0.12, 3200);
  tone(1500, 0, 0.04, 'triangle', 0.05);
}

export function playGearSeat() {
  noiseBurst(0, 0.10, 0.16, 1400);
  tone(330, 0.03, 0.18, 'triangle', 0.12);
  tone(495, 0.10, 0.20, 'triangle', 0.10);
}

export function playFireCrackle() {
  noiseBurst(0, 0.16, 0.05, 900);
  noiseBurst(0.12, 0.10, 0.04, 1300);
}

export function playWinChime() {
  const notes = [523, 659, 784, 1046, 1318, 1568];
  notes.forEach((n, i) => tone(n, i * 0.13, 0.5, 'triangle', 0.13));
  noiseBurst(0.1, 0.5, 0.05, 5000);
}

export function playDoorCreak() {
  tone(180, 0, 0.7, 'sawtooth', 0.035, 320);
  noiseBurst(0, 0.6, 0.05, 600);
}
