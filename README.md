# escape-room-clocktower

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/AaronWen-Dev/escape-room-clocktower/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/AaronWen-Dev/escape-room-clocktower/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**The Clocktower Keeper** — an escape room game in one lamplit room, entered in
make.fun's [best-escape-room-game-20261221-1600](https://make.fun/c/best-escape-room-game-20261221-1600?ref=xwv3ymc0)
bounty by [AaronWen-Dev](https://github.com/AaronWen-Dev).

The keeper has locked you in for the night watch: one door, three locks.

- **Lock I · KEY** — a brass key, hidden behind a smaller key and a locked drawer.
- **Lock II · CODE** — a four-digit keypad. The keeper's note gives the order —
  *bell, moons, star, candles* — and the room itself shows every digit in plain
  sight: the stopped clock, the star chart, the bookshelf, the mantel.
- **Lock III · DIAL** — a great gear dial with its gear missing. The right code
  clicks the wall safe open; fit the gear and turn the dial to the bell hour.

Search the room with the mouse, hold what you find in the inventory, and be out
before the next bell. Hints arrive only once the room has stalled; every sound
is synthesised with WebAudio and every pixel is canvas — no image or audio
files, no network requests, no build step.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

or with any static server, for example:

```sh
python3 -m http.server -d game
# then open http://localhost:8000
```

Keyboard: `0`–`9` for the keypad, `←`/`→` to turn the dial, `H` hint,
`R` restart, `M` mute, `Esc` close a panel.

## Layout

- `game/index.html` — the page; `game/src/` holds the game, one job per file:
  `room.js` draws the room, `puzzles.js` is the logic chain, `overlays.js`
  the keypad/dial/safe panels, `inventory.js` and `hud.js` the bars,
  `audio.js` the synthesised sounds, `paint.js` shared drawing helpers,
  `state.js` the game state and screenshot presets, `main.js` input and loop.
- `screenshots/` — four real renders of the game (`?shot=room|keypad|safe|win`).
- `main.ts` — the make.fun hand-in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`.

## License

MIT — see [LICENSE](LICENSE).
