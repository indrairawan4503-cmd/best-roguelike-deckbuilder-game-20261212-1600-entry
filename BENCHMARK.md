# BENCHMARK — Variant C "CLOCKWORK GARDEN"

Bounty: best-roguelike-deckbuilder-game-20261212-1600. Baseline: the kit
starter (house game #2, a plain dodge-and-collect canvas game, NOT a
deckbuilder). Starter scores 0/11 on deckbuilder features.

## Feature checklist vs starter (11/11)

| # | Feature | Clockwork Garden |
|---|---------|------------------|
| 1 | Deck | 10-card starter deck; draw / discard / exhaust piles; D opens a full deck view |
| 2 | Hand | 5 cards drawn per turn, click or keys 1-7 to play, hover lift |
| 3 | Energy counter | 3/turn orb, +1 on GEAR/BLOOM turns with the matching relic |
| 4 | Enemy intents | Intent bubble above every enemy (ATK / ATK xN / BLOCK / POISON) before it acts |
| 5 | Map of rooms | 3 acts x 6 floors, branching roads, current floor highlighted |
| 6 | Run end, win AND loss | Victory screen (boss slain) and defeat screen, both with run stats |
| 7 | Card rewards | 3-card choice after every combat win, or Skip |
| 8 | Relics or upgrades | 4 relics (elite wins) + rest-room card upgrade |
| 9 | 3+ enemy types | 7 types: Rust Mothling, Cog Beetle, Brass Wasp, Thorn Golem, Clock Sprout, Gearwasp Queen (elite), Rust Moth King (boss) |
| 10 | 2+ card synergies | Seeds -> Bloom Burst; Watering Can hastens seeds; Gear cards on even turns; Pollen Cloud + Thorn Whip poison stacking |
| 11 | Elites + boss | Elite room per act (relic reward), boss gate at the end of Act 3 |

Starter: 0/11. Clockwork Garden: 11/11.

## Determinism

`MAKEFUN_OUTPUT_DIR=out1 node main.ts` vs `out2`: `diff -r` empty —
byte-identical. Both runs exit 0. dossier.json 430,280 bytes (< 1.5 MiB cap).

## Headless full-run playthrough (seeded autopilot, real rules)

Autopilot: greedy card play (block first when the incoming hit outruns
block, seeds early, attacks at the weakest enemy), middle room each floor,
first reward card, heal at rest. 40 seeds scanned (1-40):

- Wins: seeds 14, 19, 38 (3/40, 7.5% — a greedy bot; a human choosing
  cards and rooms should do better).
- Seed 14 (used for the end screenshot): VICTORY in 41 turns, 11 combats,
  44 HP left, 288 gold earned, 20-card deck, 1 relic (Copper Sun).
- Typical loss: 30-55 turns, reaches Act 3, dies with -1 to -7 HP.
- Loss path verified: defeat screen ("THE GARDEN WILTS") is a real run end.

## Screenshots (all 1280x720, real renders, <=256 KiB)

- 1-cover.jpg (82,069 B): turn 3 combat — 6-card hand incl. a bloomed Bloom
  Burst, energy 3, intent ATK 7, enemy HP bar, poison pip, combat log.
- 2-map.jpg (86,951 B): Act 1 branching room map with the road ahead.
- 3-deck.jpg (59,304 B): card reward (3 choices) + deck list.
- 4-end.jpg (40,527 B): victory screen, seed 14 run (41 turns, 288 gold).

## Notes

- All game code written by hand with write/edit tools; no kit starter game
  code copied. vendor/makefun-game.ts byte-identical to the kit's copy
  (sha256 dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129).
- No network requests, no eval, no new Function; WebAudio synth only.
- main.ts written, then revised with edit (thinking_revised).
