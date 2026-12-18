# Ember Court — a card duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/pian86/card-game-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/pian86/card-game-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

An original turn-based card battler that plays offline in a desktop browser from its own files. Entry for the [make.fun](https://make.fun/bounty/best-card-game-20261218-0000) bounty "Make the best card game" ($100 pool, 50 places paid).

## What it is

You are the Ember Keeper, duelling the Ashen Oracle. Both heroes start at 30 Health; bring the Oracle to 0 and the Court is yours.

- **14 original cards** across six elements (Fire, Frost, Leaf, Stone, Wind, Spark): 10 creatures with Attack/Health and 4 spells — Fireball, Mend, Insight, Quake.
- **Real decisions every turn**: gain Mana, draw, play creatures (Taunt must be attacked first, Charge strikes at once), trade minions or go for the hero.
- **A readable opponent**: the Oracle plays its biggest affordable creatures, casts spells when they help, trades favourably and goes for lethal when it has it.
- **Complete game**: title screen, a table with both hands, readable cards with costs and stats, Health and Mana for both heroes, and win and loss screens with your stats.
- **No libraries, no network**: plain canvas and ES modules under `game/`; the only vendored file is the kit's `vendor/makefun-game.ts`.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Click a card to play it, click one of your minions then an enemy minion or hero to attack, End Turn when you are done. Space starts a game and plays again; Esc clears a selection. `?seed=N` fixes the deal; `?shot=start|play|win|loss&seed=N` stages a screenshot scene.

## Layout

- `main.ts` — the entrypoint: copies `game/` and `screenshots/` to the output and writes `dossier.json`.
- `game/index.html` + `game/src/` — the game: `config.js` (layout and tuning), `cards.js` (the card set), `engine.js` (rules and the Oracle AI), `render.js` (all drawing), `input.js` (pointer and keyboard), `shots.js` (screenshot scenes), `main.js` (boot and loop), `random.js` (seeded shuffle).
- `screenshots/` — four real renders of the game: mid-game table (cover), title, victory, defeat.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
