// state.js — the whole game state in one plain object, plus the screenshot
// presets (?shot=room|keypad|safe|win) that pose the room for its portraits.

export const VIEW_W = 1280;
export const VIEW_H = 800;

// The four-digit code, and where each digit hides in plain sight:
//   7 — the stopped clock's hour (the last bell)
//   3 — the crescent moons on the star chart
//   1 — the single brass star above the bookshelf
//   9 — the candles on the fireplace mantel
export const SAFE_CODE = '7319';
export const DIAL_TARGET = 7; // turn the great dial to the bell hour again

export const ITEMS = {
  smallKey: { name: 'Iron key', blurb: 'Small, cold, smelling of soil.' },
  brassKey: { name: 'Brass key', blurb: 'Heavy. The bow is stamped with a bell.' },
  note: { name: "Keeper's note", blurb: 'Click to read it again.' },
  gear: { name: 'Brass gear', blurb: 'Nine teeth, one chipped. It wants a socket.' },
};

export function createGameState() {
  return {
    screen: 'title', // title | playing | won
    startedAt: null,
    elapsedBeforePause: 0,
    finishedIn: null,
    message: 'The keeper locked the clocktower door behind you — three locks deep. Find a way out before the next bell.',
    messageAt: 0,
    inventory: [],
    selected: null,
    flags: {
      plantSearched: false,
      drawerOpen: false,
      noteRead: false,
      safeOpen: false,
      gearTaken: false,
      gearInstalled: false,
    },
    locks: { key: false, code: false, dial: false },
    keypadEntry: '',
    keypadShakeUntil: 0,
    dialPosition: 0, // 0..11, clock positions; 0 is XII at the top
    overlay: null, // null | keypad | dial | safe | note | examine
    examine: null, // { title, body } while overlay === 'examine'
    hoverId: null,
    hoverButton: null,
    particles: [],
    doorShakeUntil: 0,
    lastProgressAt: 0,
    hintLevel: 0,
    hintReadyAt: 0,
    soundOn: true,
    shot: null,
  };
}

export function elapsedSeconds(state, now) {
  if (state.finishedIn !== null) return state.finishedIn;
  if (state.shot) return state.elapsedBeforePause; // portraits keep a fixed clock
  if (state.startedAt === null) return state.elapsedBeforePause;
  return state.elapsedBeforePause + (now - state.startedAt) / 1000;
}

export function locksOpenCount(state) {
  return (state.locks.key ? 1 : 0) + (state.locks.code ? 1 : 0) + (state.locks.dial ? 1 : 0);
}

export function say(state, text, now) {
  state.message = text;
  state.messageAt = now;
}

export function markProgress(state, now) {
  state.lastProgressAt = now;
  state.hintLevel = 0;
  // A hint is offered only once the room has stalled for a while.
  state.hintReadyAt = now + 25000;
}

export function giveItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}

export function takeItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selected === itemId) state.selected = null;
}

// Pose the room for a screenshot. These are real states of the real game,
// reached through the same flags normal play sets — only the clock is fixed
// so the portraits are reproducible.
export function applyShotPreset(state, shot, now) {
  state.shot = shot;
  state.screen = 'playing';
  state.startedAt = now;
  state.elapsedBeforePause = 0;
  state.hintReadyAt = now; // hint button reads as ready in the portraits

  if (shot === 'room') {
    state.flags.plantSearched = true;
    state.flags.drawerOpen = true;
    state.flags.noteRead = true;
    giveItem(state, 'brassKey');
    giveItem(state, 'note');
    state.locks.key = true;
    state.elapsedBeforePause = 96;
    say(state, 'One lock down. The note says: bell, moons, star, candles. Everything it names is somewhere in this room.', now);
  } else if (shot === 'keypad') {
    state.flags.plantSearched = true;
    state.flags.drawerOpen = true;
    state.flags.noteRead = true;
    giveItem(state, 'brassKey');
    giveItem(state, 'note');
    state.locks.key = true;
    state.overlay = 'keypad';
    state.keypadEntry = '73';
    state.elapsedBeforePause = 168;
    say(state, 'The keypad wants four digits. Bell first, then moons…', now);
  } else if (shot === 'safe') {
    state.flags.plantSearched = true;
    state.flags.drawerOpen = true;
    state.flags.noteRead = true;
    state.flags.safeOpen = true;
    giveItem(state, 'brassKey');
    giveItem(state, 'note');
    state.locks.key = true;
    state.locks.code = true;
    state.overlay = 'safe';
    state.elapsedBeforePause = 241;
    say(state, 'The right code — and somewhere in the wall, the safe clicks open. A brass gear waits inside.', now);
  } else if (shot === 'dial') {
    state.flags.plantSearched = true;
    state.flags.drawerOpen = true;
    state.flags.noteRead = true;
    state.flags.safeOpen = true;
    state.flags.gearTaken = true;
    state.flags.gearInstalled = true;
    giveItem(state, 'brassKey');
    giveItem(state, 'note');
    state.locks.key = true;
    state.locks.code = true;
    state.dialPosition = 4;
    state.overlay = 'dial';
    state.elapsedBeforePause = 289;
    say(state, 'The gear is seated. Turn the great dial to the bell hour.', now);
  } else if (shot === 'win') {
    state.flags.plantSearched = true;
    state.flags.drawerOpen = true;
    state.flags.noteRead = true;
    state.flags.safeOpen = true;
    state.flags.gearTaken = true;
    state.flags.gearInstalled = true;
    giveItem(state, 'note');
    state.locks.key = true;
    state.locks.code = true;
    state.locks.dial = true;
    giveItem(state, 'brassKey');
    state.dialPosition = DIAL_TARGET;
    state.screen = 'won';
    state.finishedIn = 312;
    say(state, 'Three locks, one open door, and the whole harbour glittering below. You are out.', now);
  }
  return state;
}
