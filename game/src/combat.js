// Clockwork Garden — combat.js
// One job: the combat engine. Turn flow, card resolution, enemy intents,
// statuses (Poison, Weak, Block), Seeds and relics. Pure logic, no drawing.
import { PLAYER, turnKind } from './config.js';
import { cardCost, cardValue, cardName } from './cards.js';
import { chooseIntent } from './enemies.js';
import { newCombatDeck, drawCards, discardHand, plantSeed, tickSeeds, hastenSeeds } from './deck.js';
import { SEED_BLOOM_TURNS } from './config.js';

/** Start a combat against the given enemy ids. Returns the combat state. */
export function startCombat(run, enemies) {
  const combat = {
    enemies,
    turn: 1,
    energy: 0,
    maxEnergy: PLAYER.baseEnergy,
    deckState: newCombatDeck(run.deck, run.rng),
    selectedEnemy: 0,
    over: false,
    won: false,
    log: [],
    floats: [],
    playedThisTurn: 0,
  };
  for (const enemy of enemies) chooseIntent(enemy);
  beginTurn(run, combat);
  return combat;
}

/** Energy for this turn, with relic bonuses for the turn's parity. */
export function turnEnergy(run, combat) {
  let energy = PLAYER.baseEnergy;
  const kind = turnKind(combat.turn);
  if (run.relics.includes('copper-sun') && kind === 'BLOOM') energy += 1;
  if (run.relics.includes('gear-heart') && kind === 'GEAR') energy += 1;
  return energy;
}

/** Begin the player's turn: energy, draw, seed ticks, poison ticks. */
export function beginTurn(run, combat) {
  combat.energy = turnEnergy(run, combat);
  combat.playedThisTurn = 0;
  const bloomed = tickSeeds(combat.deckState);
  if (bloomed > 0) combat.log.push(`${bloomed} seed${bloomed > 1 ? 's' : ''} bloomed into Bloom Burst!`);
  drawCards(combat.deckState, run.rng, PLAYER.drawPerTurn);
  for (const enemy of combat.enemies) {
    if (enemy.poison > 0) {
      damageEnemy(combat, enemy, enemy.poison, 'poison');
      enemy.poison = Math.max(0, enemy.poison - 1);
    }
  }
  collectDeadGold(combat);
  combat.enemies = combat.enemies.filter((e) => e.hp > 0);
  if (combat.enemies.length === 0) endCombat(run, combat, true);
}

/** Add a floating damage number for the renderer (anchored to an enemy). */
export function floatText(combat, enemy, text, colour) {
  combat.floats.push({ enemy, text, colour: colour || '#ffd94d', life: 1 });
}

/** Deal damage to an enemy, honouring its block first. */
export function damageEnemy(combat, enemy, amount, kind) {
  let rest = amount;
  if (enemy.block > 0) {
    const soaked = Math.min(enemy.block, rest);
    enemy.block -= soaked;
    rest -= soaked;
  }
  if (rest > 0) enemy.hp -= rest;
  return rest;
}

/** Deal damage to the player, honouring the player's block first. */
export function damagePlayer(run, combat, amount) {
  let rest = amount;
  if (run.block > 0) {
    const soaked = Math.min(run.block, rest);
    run.block -= soaked;
    rest -= soaked;
  }
  if (rest > 0) run.hp -= rest;
  return rest;
}

/** The first living enemy, or the selected one when it still lives. */
export function targetEnemy(combat) {
  const alive = combat.enemies.filter((e) => e.hp > 0);
  if (alive.length === 0) return null;
  const selected = combat.enemies[combat.selectedEnemy];
  if (selected && selected.hp > 0) return selected;
  combat.selectedEnemy = combat.enemies.indexOf(alive[0]);
  return alive[0];
}

/**
 * Play the card at hand index `i`. Returns a short result string, or null
 * when the card cannot be played.
 */
export function playCard(run, combat, i) {
  const state = combat.deckState;
  const card = state.hand[i];
  if (!card || combat.over) return null;
  const cost = cardCost(card);
  if (cost > combat.energy) return 'Not enough Energy.';
  const target = targetEnemy(combat);
  const kind = turnKind(combat.turn);
  const id = card.id;
  const dmg = (key) => cardValue(card, key);
  const isEven = kind === 'GEAR';

  combat.energy -= cost;
  combat.playedThisTurn += 1;
  state.hand.splice(i, 1);
  state.discardPile.push(card);

  if (id === 'shear' || id === 'thorn' || id === 'geartoss' || id === 'snare' || id === 'repellent' || id === 'ironpetal' || id === 'mothbane' || id === 'bloom') {
    if (!target) return null;
    let amount = dmg('dmg');
    if ((id === 'geartoss' || id === 'ironpetal') && isEven) amount += dmg('evenDmg');
    const dealt = damageEnemy(combat, target, amount, 'attack');
    if (dealt > 0) floatText(combat, target, `-${dealt}`, '#ffd94d');
    combat.log.push(`${cardName(card)} hits ${target.name} for ${dealt}.`);
    const poison = dmg('poison');
    if (poison > 0) {
      target.poison += poison;
      combat.log.push(`${target.name} is Poisoned (${poison}).`);
    }
    const weak = dmg('weak');
    if (weak > 0) {
      target.weak += weak;
      combat.log.push(`${target.name} is Weakened (${weak}).`);
    }
  } else if (id === 'spore') {
    for (const enemy of combat.enemies.filter((e) => e.hp > 0)) {
      damageEnemy(combat, enemy, dmg('dmgAll'), 'attack');
    }
    combat.log.push(`Spore Burst hits every enemy for ${dmg('dmgAll')}.`);
  } else if (id === 'seedling' || id === 'clockbloom') {
    const n = dmg('seeds');
    const bloomTurns = run.relics.includes('brass-can') ? SEED_BLOOM_TURNS - 1 : SEED_BLOOM_TURNS;
    for (let s = 0; s < n; s += 1) plantSeed(state, bloomTurns);
    combat.log.push(`Planted ${n} seed${n > 1 ? 's' : ''} (bloom in ${bloomTurns} turns).`);
  } else if (id === 'sunpetal' || id === 'cogshield' || id === 'bramble' || id === 'sunflower') {
    let block = dmg('block');
    if (id === 'sunpetal' && kind === 'BLOOM') block += dmg('oddBlock');
    run.block += block;
    combat.log.push(`Gained ${block} Block.`);
    const draw = dmg('draw');
    if (draw > 0) drawCards(state, run.rng, draw);
  } else if (id === 'pollen') {
    const poison = dmg('poisonAll');
    for (const enemy of combat.enemies.filter((e) => e.hp > 0)) enemy.poison += poison;
    combat.log.push(`Pollen Cloud poisons every enemy (${poison}).`);
  } else if (id === 'photo' || id === 'compost' || id === 'gearshift') {
    const draw = dmg('draw');
    if (draw > 0) drawCards(state, run.rng, draw);
    const energy = dmg('energy');
    if (energy > 0) combat.energy += energy;
    if (id === 'gearshift' && isEven) combat.energy += dmg('evenEnergy');
  } else if (id === 'watering') {
    hastenSeeds(state, dmg('hasten'));
    run.block += dmg('block');
    combat.log.push(`Seeds hastened. Gained ${dmg('block')} Block.`);
  }

  collectDeadGold(combat);
  combat.enemies = combat.enemies.filter((e) => e.hp > 0);
  if (combat.enemies.length === 0) endCombat(run, combat, true);
  return 'ok';
}

/** End the player's turn: enemies act, then a new turn begins. */
export function endTurn(run, combat) {
  if (combat.over) return;
  discardHand(combat.deckState);
  // Enemies act on their shown intent.
  for (const enemy of [...combat.enemies]) {
    if (enemy.hp <= 0) continue;
    const intent = enemy.intent || { type: 'attack', value: 5 };
    let amount = intent.value;
    if (enemy.weak > 0) amount = Math.max(0, amount - 2);
    if (intent.type === 'attack') {
      const dealt = damagePlayer(run, combat, amount);
      combat.log.push(`${enemy.name} attacks for ${dealt}.`);
    } else if (intent.type === 'swarm') {
      let total = 0;
      for (let h = 0; h < (intent.hits || 2); h += 1) total += damagePlayer(run, combat, amount);
      combat.log.push(`${enemy.name} swarms for ${total}.`);
    } else if (intent.type === 'block') {
      enemy.block += intent.value;
      combat.log.push(`${enemy.name} gains ${intent.value} Block.`);
    } else if (intent.type === 'poison') {
      run.poison = (run.poison || 0) + intent.value;
      combat.log.push(`${enemy.name} poisons you (${intent.value}).`);
    }
    if (run.hp <= 0) {
      endCombat(run, combat, false);
      return;
    }
    if (enemy.weak > 0) enemy.weak -= 1;
    chooseIntent(enemy);
  }
  // The player's own poison ticks at the end of the enemy phase.
  if ((run.poison || 0) > 0) {
    const dealt = damagePlayer(run, combat, run.poison);
    combat.log.push(`Poison bites you for ${dealt}.`);
    run.poison = Math.max(0, run.poison - 1);
    if (run.hp <= 0) {
      endCombat(run, combat, false);
      return;
    }
  }
  run.block = 0;
  combat.turn += 1;
  beginTurn(run, combat);
}

/** Finish a combat, win or loss. */
export function endCombat(run, combat, won) {
  combat.over = true;
  combat.won = won;
  combat.deckState.hand = [];
  if (won) {
    run.gold += combat.goldEarned || 0;
    // Catch your breath after a win: a small heal keeps long runs winnable.
    run.hp = Math.min(run.maxHp, run.hp + 3);
    if (run.relics.includes('moth-lantern')) run.hp = Math.min(run.maxHp, run.hp + 6);
  }
}

/** Bank the gold of enemies that just died, before they are filtered out. */
export function collectDeadGold(combat) {
  for (const enemy of combat.enemies) {
    if (enemy.hp <= 0 && !enemy.goldBanked) {
      enemy.goldBanked = true;
      combat.goldEarned = (combat.goldEarned || 0) + (enemy.gold || 0);
    }
  }
}
