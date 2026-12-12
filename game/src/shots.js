// Clockwork Garden — shots.js
// One job: the ?shot= scenes. Each one plays the real rules forward from a
// fresh run with a fixed seed, steered by a simple autopilot, so the frame is
// what a real game looks like and the same seed always gives the same frame.
import { newRun, enterNode, chooseReward, restChoice, endTurnFlow, combatOverFlow } from './main.js';
import { playCard, endTurn, startCombat } from './combat.js';
import { makeEnemy } from './enemies.js';
import { cardDef } from './cards.js';

/**
 * A greedy autopilot: play every affordable attack at the weakest enemy,
 * play block when an enemy means a big hit, plant seeds early, then end turn.
 * Returns true when it played at least one card this turn.
 */
export function autopilotTurn(run) {
  const combat = run.combat;
  if (!combat || combat.over) return false;
  let played = false;
  let guard = 0;
  const incoming = () => combat.enemies.reduce((sum, e) => sum + (e.intent && (e.intent.type === 'attack' || e.intent.type === 'swarm') ? e.intent.value * (e.intent.hits || 1) : 0), 0);
  while (guard < 40) {
    guard += 1;
    const hand = combat.deckState.hand;
    let best = -1;
    let bestScore = -1;
    for (let i = 0; i < hand.length; i += 1) {
      const card = hand[i];
      const def = cardDef(card);
      if (def.cost > combat.energy) continue;
      let score = 0;
      if (def.type === 'Attack') score = 10 + (def.dmg || def.dmgAll || 0);
      else if (card.id === 'seedling' || card.id === 'clockbloom') score = 9;
      else if (card.id === 'photo' || card.id === 'compost' || card.id === 'gearshift') score = 8;
      else if (def.type === 'Skill') score = 6;
      // Block first when the incoming hit outruns our block.
      if (def.type === 'Skill' && (def.block || 0) > 0 && incoming() > run.block) score = 13;
      if (score > bestScore) { bestScore = score; best = i; }
    }
    if (best < 0) break;
    // Aim attacks at the weakest living enemy.
    let weakest = 0;
    combat.enemies.forEach((e, i) => {
      if (e.hp < combat.enemies[weakest].hp) weakest = i;
    });
    combat.selectedEnemy = weakest;
    const result = playCard(run, combat, best);
    if (result === 'ok') played = true;
    else break;
    if (combat.over) break;
  }
  return played;
}

/** Play one whole combat with the autopilot. Returns 'win' | 'loss'. */
export function autopilotCombat(run) {
  let turns = 0;
  while (run.combat && !run.combat.over && turns < 60) {
    turns += 1;
    autopilotTurn(run);
    if (run.combat.over) break;
    endTurn(run, run.combat);
  }
  return run.combat && run.combat.won ? 'win' : 'loss';
}

/**
 * Stage the named screenshot scene on a fresh seeded run and return the run.
 * cover: mid-combat, hand + energy + enemy intents all showing.
 * map: the room map with the road ahead. deck: card reward + deck list.
 * end: a full autopilot run played to its run end (victory or defeat).
 */
export function stageShot(name, seed) {
  if (name === 'map') {
    const run = newRun(seed);
    run.screen = 'map';
    return run;
  }
  if (name === 'end') {
    const run = newRun(seed);
    run.screen = 'map';
    // Play the whole run: pick the middle room each floor, take rewards.
    let guard = 0;
    while (run.screen !== 'end' && guard < 200) {
      guard += 1;
      if (run.screen === 'map') {
        enterNode(run, 1);
      } else if (run.screen === 'combat') {
        const outcome = autopilotCombat(run);
        if (run.combat.over) combatOverFlow(run);
        if (outcome === 'loss') break;
      } else if (run.screen === 'reward') {
        chooseReward(run, 0);
      } else if (run.screen === 'rest') {
        restChoice(run, 'heal');
      } else break;
    }
    return run;
  }
  if (name === 'deck') {
    const run = newRun(seed);
    run.screen = 'map';
    enterNode(run, 1);
    const outcome = autopilotCombat(run);
    if (run.combat.over) combatOverFlow(run);
    if (outcome === 'loss') {
      // A loss cannot show a reward; fall back to the deck overlay on the map.
      run.screen = 'map';
      run.showDeck = true;
    }
    return run;
  }
  // cover (default): the start of turn 3 — a fresh hand of 5, full energy,
  // and the enemies' intents all showing.
  const run = newRun(seed);
  run.screen = 'map';
  enterNode(run, 1);
  let turns = 0;
  while (run.combat && !run.combat.over && turns < 2) {
    turns += 1;
    autopilotTurn(run);
    if (run.combat.over) break;
    endTurn(run, run.combat);
  }
  if (run.combat && run.combat.over) {
    // The first nest fell too fast: stage a fresh, tougher combat instead
    // so the cover still shows a live fight with hand, energy and intents.
    run.combat = startCombat(run, [makeEnemy('golem', 1, run.rng), makeEnemy('wasp', 1, run.rng)]);
    run.screen = 'combat';
  }
  return run;
}
