// puzzles.js — the logic chain of the room and every click's consequence.
//
//   fern soil → iron key → desk drawer → brass key + keeper's note
//   brass key → Lock I
//   note's order (bell, moons, star, candles) counted in the room → 7319
//   keypad → Lock II, and the linked wall safe clicks open → brass gear
//   gear into the socket, dial turned to the bell hour (VII) → Lock III
//   three locks open → the door

import { SAFE_CODE, DIAL_TARGET, say, markProgress, giveItem, takeItem, locksOpenCount } from './state.js';
import { burstParticles } from './room.js';
import {
  playClick, playPickup, playDrawer, playUnlock, playClunk, playError,
  playKeyBeep, playDialTick, playGearSeat, playFireCrackle, playWinChime,
  playDoorCreak,
} from './audio.js';

const EXAMINATIONS = {
  bookshelf: {
    glyph: '📚', title: 'The bookshelf',
    body: 'Tide tables, bell-ringing manuals, a harbour almanac. One shelf of novels, all sea stories, all well thumbed.',
  },
  star: {
    glyph: 'star', title: 'One brass star',
    body: 'A single brass star crowns the bookshelf, polished bright where a thumb has touched it often. Just the one.',
  },
  chart: {
    glyph: 'moons', title: 'Moons of the harbour',
    body: 'A star chart, inked by hand. Across the top the keeper has drawn the moon three times — three crescent moons in a row.',
  },
  clock: {
    glyph: '🕖', title: 'The stopped clock',
    body: 'The clock stopped at seven exactly, the hour the last bell rang. The pendulum still sways, counting nothing.',
  },
  candles: {
    glyph: '🕯', title: 'Mantel candles',
    body: 'Candles crowd the mantel, every one lit. You count them twice to be sure: nine flames.',
  },
  fireplace: {
    glyph: '🔥', title: 'The fireplace',
    body: 'A good fire, banked for the night. Behind the grate, nothing but embers and a poker.',
  },
  window: {
    glyph: '🌙', title: 'The arched window',
    body: 'Moonlight on harbour rooftops, far below. The drop would finish what the locks started. The door it is.',
  },
  desk: {
    glyph: '📖', title: 'The keeper’s desk',
    body: 'The ledger’s last entry, in a careful hand: “Seven o’clock bell rung. Tower locked for the watch.”',
  },
  rug: {
    glyph: '✦', title: 'The worn rug',
    body: 'Worn thin in a path from desk to door. Underneath: floorboards, dust, and one very flat spider.',
  },
};

function examine(state, id, now) {
  state.examine = EXAMINATIONS[id];
  state.overlay = 'examine';
  playClick();
}

function wrongUse(state, now) {
  playError();
  const names = {
    smallKey: 'The iron key fits nothing here.',
    brassKey: 'The brass key turns in one lock only, and this is not it.',
    gear: 'The gear wants a socket of its own size.',
    note: 'The note is for reading, not for prising.',
  };
  say(state, names[state.selected] ?? 'That does nothing here.', now);
}

export function handleRoomClick(state, id, now) {
  if (state.selected === 'note' && id !== 'door') {
    state.overlay = 'note';
    state.flags.noteRead = true;
    playClick();
    return;
  }
  switch (id) {
    case 'plant': {
      if (!state.flags.plantSearched) {
        state.flags.plantSearched = true;
        giveItem(state, 'smallKey');
        markProgress(state, now);
        playPickup();
        burstParticles(state, 314, 492, '#e8f0f4');
        say(state, 'Buried in the fern’s soil: a small iron key, still cold. Taken.', now);
      } else {
        say(state, 'The fern keeps no more secrets. Its soil is thoroughly disturbed.', now);
        playClick();
      }
      return;
    }
    case 'drawer': {
      if (state.flags.drawerOpen) {
        state.overlay = 'note';
        playClick();
        return;
      }
      if (state.selected === 'smallKey') {
        takeItem(state, 'smallKey');
        state.flags.drawerOpen = true;
        giveItem(state, 'brassKey');
        giveItem(state, 'note');
        markProgress(state, now);
        playDrawer();
        setTimeout(() => playPickup(), 180);
        burstParticles(state, 620, 486);
        say(state, 'The iron key turns. Inside the drawer: a heavy brass key and a folded note.', now);
        state.overlay = 'note';
        state.flags.noteRead = true;
      } else if (state.inventory.includes('smallKey')) {
        say(state, 'The drawer is locked. Hold the iron key (click it below), then click the drawer.', now);
        playClunk();
      } else {
        say(state, 'Locked, with a small keyhole. The key must be somewhere in this room.', now);
        playClunk();
      }
      return;
    }
    case 'lockKey': {
      if (state.locks.key) {
        say(state, 'Lock I stands open. You keep the brass key — a souvenir, or insurance.', now);
        playClick();
      } else if (state.selected === 'brassKey') {
        state.selected = null;
        state.locks.key = true;
        markProgress(state, now);
        playUnlock();
        burstParticles(state, 1163, 210, '#9df0b6', 22);
        say(state, `The brass key turns with a deep, satisfied clunk. Lock I is open — ${3 - locksOpenCount(state)} to go.`, now);
      } else if (state.inventory.includes('brassKey')) {
        say(state, 'A bell is stamped beside the keyhole. Hold the brass key, then click the lock.', now);
        playClick();
      } else {
        say(state, 'Lock I: a keyhole with a bell stamped beside it. No key in sight — yet.', now);
        playClunk();
      }
      return;
    }
    case 'lockCode': {
      state.overlay = 'keypad';
      playClick();
      if (!state.locks.code) {
        say(state, state.flags.noteRead
          ? 'Four digits. The note gave the order: bell, moons, star, candles.'
          : 'A four-digit keypad. Guessing ten thousand combinations is a poor night’s work.', now);
      }
      return;
    }
    case 'lockDial': {
      if (!state.flags.gearInstalled && state.selected === 'gear') {
        takeItem(state, 'gear');
        state.flags.gearInstalled = true;
        markProgress(state, now);
        playGearSeat();
        burstParticles(state, 1163, 470);
        say(state, 'The brass gear seats into the socket with a machined sigh. Now the dial can turn.', now);
        state.overlay = 'dial';
      } else if (!state.flags.gearInstalled && state.inventory.includes('gear')) {
        say(state, 'An empty gear socket. Hold the brass gear, then click the socket to fit it.', now);
        playClick();
      } else {
        state.overlay = 'dial';
        playClick();
        if (!state.flags.gearInstalled) {
          say(state, 'Lock III is a great dial with its gear missing. It will not turn empty.', now);
        }
      }
      return;
    }
    case 'safe': {
      if (state.flags.safeOpen) {
        state.overlay = 'safe';
        playClick();
      } else {
        playClunk();
        say(state, 'A wall safe with no handle and no keyhole — only a wire running toward the door’s keypad. Linked, somehow.', now);
      }
      return;
    }
    case 'door': {
      const open = locksOpenCount(state);
      if (open === 3) {
        state.screen = 'won';
        state.finishedIn = state.elapsedBeforePause
          + (state.startedAt === null ? 0 : (now - state.startedAt) / 1000);
        playDoorCreak();
        setTimeout(() => playWinChime(), 350);
        burstParticles(state, 1007, 330, '#ffe9b0', 34);
        say(state, 'Three locks, one open door, and the whole harbour glittering below. You are out.', now);
      } else {
        state.doorShakeUntil = now + 420;
        playClunk();
        const names = [
          state.locks.key ? null : 'the key lock',
          state.locks.code ? null : 'the keypad bolt',
          state.locks.dial ? null : 'the gear dial',
        ].filter(Boolean);
        say(state, `The door holds fast. Still shut: ${names.join(', ')}.`, now);
      }
      return;
    }
    case 'fireplace': {
      playFireCrackle();
      examine(state, id, now);
      return;
    }
    default: {
      if (state.selected) {
        wrongUse(state, now);
        return;
      }
      if (EXAMINATIONS[id]) examine(state, id, now);
    }
  }
}

export function pressKeypadDigit(state, digit, now) {
  if (state.locks.code) return;
  if (state.keypadEntry.length >= 4) return;
  playKeyBeep(Number(digit));
  state.keypadEntry += digit;
  if (state.keypadEntry.length < 4) return;
  if (state.keypadEntry === SAFE_CODE) {
    state.locks.code = true;
    state.flags.safeOpen = true;
    markProgress(state, now);
    playUnlock();
    burstParticles(state, 1163, 336, '#9df0b6', 24);
    say(state, '7-3-1-9. The keypad bolt withdraws — and across the room, the wall safe clicks open.', now);
  } else {
    state.keypadShakeUntil = now + 460;
    state.keypadEntry = '';
    playError();
    say(state, 'A flat buzz. Wrong code. The room itself holds the right one — count what it shows you.', now);
  }
}

export function turnDial(state, direction, now) {
  if (state.locks.dial) {
    say(state, 'The dial rests at the bell hour. Leave it be.', now);
    playClick();
    return;
  }
  if (!state.flags.gearInstalled) {
    playClunk();
    say(state, 'The dial grinds a fraction and stops. Without its gear, it cannot turn.', now);
    return;
  }
  state.dialPosition = (state.dialPosition + direction + 12) % 12;
  playDialTick();
  if (state.dialPosition === DIAL_TARGET) {
    state.locks.dial = true;
    markProgress(state, now);
    playUnlock();
    burstParticles(state, 1163, 470, '#9df0b6', 24);
    say(state, locksOpenCount(state) === 3
      ? 'VII — the bell hour. The last bolt withdraws. The door is free: click it!'
      : 'VII — the bell hour. Lock III withdraws its bolt.', now);
  }
}

const HINTS = {
  plant: [
    'Search the room closely — something small glints where soil meets lamplight.',
    'The potted fern by the desk. Look in its soil.',
    'Click the fern: a small iron key is buried in the pot.',
  ],
  drawer: [
    'A small key wants a small lock.',
    'Hold the iron key in your inventory, then click the desk drawer.',
    'Iron key selected → click the drawer. A brass key and a note wait inside.',
  ],
  keyLock: [
    'The brass key’s bow is stamped with a bell. So is one of the door locks.',
    'Hold the brass key, then click Lock I on the panel beside the door.',
    'Brass key selected → click the top lock module (I · KEY).',
  ],
  code: [
    'Read the keeper’s note again, then look around the room with it in mind.',
    'Count, in the note’s order: the stopped clock’s hour, the chart’s moons, the shelf’s star, the mantel’s candles.',
    'Seven o’clock, three moons, one star, nine candles — the code is 7319.',
  ],
  safe: [
    'The right code did more than open a bolt. Something across the room clicked.',
    'The wall safe above the desk is open now. Look inside.',
    'Click the safe and take the brass gear.',
  ],
  install: [
    'The gear’s socket is on the door’s lock panel.',
    'Hold the brass gear, then click Lock III (the dial module).',
    'Gear selected → click the bottom lock module (III · DIAL) to seat it.',
  ],
  dial: [
    'The safe’s lid carried a scratched instruction about the dial.',
    '“Turn the great dial to the bell hour” — the hour the clock stopped at.',
    'Turn the dial until its red marker stands at VII.',
  ],
  door: [
    'All three locks stand open.',
    'The door itself is the last click.',
    'Click the door and walk out into the dawn.',
  ],
};

function currentStage(state) {
  if (!state.flags.plantSearched) return 'plant';
  if (!state.flags.drawerOpen) return 'drawer';
  if (!state.locks.key) return 'keyLock';
  if (!state.locks.code) return 'code';
  if (!state.flags.gearTaken) return 'safe';
  if (!state.flags.gearInstalled) return 'install';
  if (!state.locks.dial) return 'dial';
  return 'door';
}

export function requestHint(state, now) {
  if (state.screen !== 'playing') return;
  if (now < state.hintReadyAt) {
    const wait = Math.ceil((state.hintReadyAt - now) / 1000);
    say(state, `The room has not stalled yet. A hint will come if you are still stuck in ${wait}s.`, now);
    playClick();
    return;
  }
  const stage = currentStage(state);
  const level = Math.min(state.hintLevel, 2);
  say(state, `Hint: ${HINTS[stage][level]}`, now);
  state.hintLevel = Math.min(state.hintLevel + 1, 2);
  state.hintReadyAt = now + 20000;
  playClick();
}

// Returns an action for main.js to perform ('begin' | 'again'), or null.
export function handleOverlayButton(state, id, now) {
  if (id === 'begin' || id === 'again') return id;
  if (id === 'close') {
    state.overlay = null;
    playClick();
    return null;
  }
  if (id.startsWith('key-')) {
    const what = id.slice(4);
    if (what === 'clear') {
      state.keypadEntry = '';
      playClick();
    } else if (what === 'back') {
      state.keypadEntry = state.keypadEntry.slice(0, -1);
      playClick();
    } else {
      pressKeypadDigit(state, what, now);
    }
    return null;
  }
  if (id === 'dial-cw') turnDial(state, 1, now);
  else if (id === 'dial-ccw') turnDial(state, -1, now);
  else if (id === 'take-gear') {
    state.flags.gearTaken = true;
    giveItem(state, 'gear');
    markProgress(state, now);
    playPickup();
    burstParticles(state, 640, 322);
    say(state, 'Gear taken. Inside the safe’s lid, scratched in pencil: “turn the great dial to the bell hour”.', now);
  }
  return null;
}
