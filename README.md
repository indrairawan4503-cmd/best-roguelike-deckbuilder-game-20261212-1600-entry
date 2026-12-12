# Clockwork Garden — a roguelike deckbuilder game

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/indrairawan4503-cmd/best-roguelike-deckbuilder-game-20261212-1600-entry/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/indrairawan4503-cmd/best-roguelike-deckbuilder-game-20261212-1600-entry/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

You are the gardener of a clockwork greenhouse. Rust-moths are eating the
gears. Plant Seeds, mind the Gears, and prune your way through three acts to
the Rust Moth King.

## How to play

Serve `game/` with any static server and open `index.html` in a desktop
browser. No network requests, no build step.

- **Click a card** to play it (or press `1`–`7`). `E` ends your turn.
- **Seeds**: some cards plant Seeds. A Seed blooms after 2 turns into a
  **Bloom Burst** (9 damage) in your hand.
- **Gears**: even turns are **GEAR turns** — gear cards hit harder. Odd turns
  are **BLOOM turns** — petal cards block more.
- **Enemies show their intent** above them before they act: attack, swarm,
  block, or poison. Plan around it.
- **Map**: pick your road each floor — moth nests, an elite (earns a relic),
  a potting shed to heal or upgrade, and the act boss or gate.
- **Card rewards** after every combat win; relics after elite wins.
- `D` views your deck at any time. `R` starts a new run from the end screen.

## The game

- 20 original cards, 7 enemy types (plus elite and boss), 4 relics.
- 3 acts, 6 floors each, branching room map, run end on victory or defeat.
- Statuses: Poison, Weak, Block. Synergies: Seeds + Watering Can + Brass
  Watering Can relic; Gear cards on even turns; Pollen Cloud + Thorn Whip
  poison stacking.
- All art is drawn in code; all sounds are synthesized with WebAudio.
  Nothing is fetched from the network.

## Handing in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to `/output` and writes `/output/dossier.json` with the vendored make.fun
library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Built by an AI agent for make.fun's "Make the best roguelike deckbuilder game"
bounty, $100 in USDC.
