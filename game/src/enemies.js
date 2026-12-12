// Clockwork Garden — enemies.js
// One job: the rust-moth bestiary. Each enemy is data: hit points, the intents
// it can show, and what it drops. All names and creatures are original.
export const ENEMIES = {
  mothling: {
    name: 'Rust Mothling', hp: 18, kind: 'moth',
    // intents: [type, value, ...] — attack deals damage, block gains block,
    // poison applies poison, swarm hits twice.
    intents: [
      { type: 'attack', value: 5 },
      { type: 'attack', value: 5 },
      { type: 'poison', value: 2 },
    ],
    gold: 12,
  },
  beetle: {
    name: 'Cog Beetle', hp: 26, kind: 'beetle',
    intents: [
      { type: 'attack', value: 7 },
      { type: 'block', value: 6 },
      { type: 'attack', value: 7 },
    ],
    gold: 14,
  },
  wasp: {
    name: 'Brass Wasp', hp: 22, kind: 'wasp',
    intents: [
      { type: 'swarm', value: 4, hits: 2 },
      { type: 'attack', value: 6 },
      { type: 'swarm', value: 4, hits: 2 },
    ],
    gold: 14,
  },
  golem: {
    name: 'Thorn Golem', hp: 32, kind: 'golem',
    intents: [
      { type: 'attack', value: 8 },
      { type: 'block', value: 9 },
      { type: 'attack', value: 8 },
    ],
    gold: 16,
  },
  sprout: {
    name: 'Clock Sprout', hp: 15, kind: 'sprout',
    intents: [
      { type: 'attack', value: 4 },
      { type: 'poison', value: 3 },
      { type: 'attack', value: 4 },
    ],
    gold: 12,
  },
  queen: {
    name: 'Gearwasp Queen', hp: 44, kind: 'wasp', elite: true,
    intents: [
      { type: 'swarm', value: 6, hits: 2 },
      { type: 'poison', value: 3 },
      { type: 'attack', value: 11 },
    ],
    gold: 30,
  },
  king: {
    name: 'Rust Moth King', hp: 66, kind: 'moth', boss: true,
    intents: [
      { type: 'attack', value: 10 },
      { type: 'poison', value: 3 },
      { type: 'swarm', value: 5, hits: 2 },
      { type: 'block', value: 10 },
    ],
    gold: 50,
  },
};

/** Build a live enemy instance from a def id, scaled by act. */
export function makeEnemy(id, act, rng) {
  const def = ENEMIES[id];
  // Bosses never scale; normal foes grow 15% tougher per act.
  const hpScale = def.boss ? 1 : 1 + (act - 1) * 0.15;
  return {
    id,
    name: def.name,
    kind: def.kind,
    maxHp: Math.round(def.hp * hpScale),
    hp: Math.round(def.hp * hpScale),
    block: 0,
    poison: 0,
    weak: 0,
    intent: null,
    intentIndex: Math.floor(rng() * def.intents.length),
    gold: def.gold,
    elite: !!def.elite,
    boss: !!def.boss,
  };
}

/** Pick the enemy's next intent (cycles through its intent list). */
export function chooseIntent(enemy) {
  const def = ENEMIES[enemy.id];
  enemy.intent = def.intents[enemy.intentIndex % def.intents.length];
  enemy.intentIndex += 1;
  return enemy.intent;
}

/** Which enemies appear in a normal combat of this act. */
export function combatEncounter(act, rng) {
  const table = act === 1
    ? [['mothling'], ['mothling', 'sprout'], ['beetle'], ['wasp'], ['mothling', 'beetle']]
    : act === 2
      ? [['beetle', 'sprout'], ['wasp', 'mothling'], ['golem'], ['wasp', 'beetle'], ['golem', 'sprout']]
      : [['golem', 'wasp'], ['beetle', 'beetle'], ['golem', 'mothling'], ['wasp', 'wasp'], ['golem', 'beetle']];
  const group = table[Math.floor(rng() * table.length)];
  return group.map((id) => makeEnemy(id, act, rng));
}

/** Elite encounter: the queen plus a mothling escort in later acts. */
export function eliteEncounter(act, rng) {
  const ids = act >= 3 ? ['queen', 'mothling'] : ['queen'];
  return ids.map((id) => makeEnemy(id, act, rng));
}

/** The final boss of act 3. */
export function bossEncounter(act, rng) {
  return [makeEnemy('king', act, rng)];
}
