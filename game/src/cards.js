// Clockwork Garden — cards.js
// One job: the card catalogue. Every card is data here; combat.js resolves
// what each card does by its id. Names, art and text are original.
export const CARDS = {
  shear: {
    name: 'Pruning Shears', cost: 1, type: 'Attack',
    text: 'Deal 6 damage.',
    upText: 'Deal 9 damage.', dmg: 6, upDmg: 9,
  },
  thorn: {
    name: 'Thorn Whip', cost: 1, type: 'Attack',
    text: 'Deal 4 damage. Apply 2 Poison.',
    upText: 'Deal 6 damage. Apply 3 Poison.', dmg: 4, upDmg: 6, poison: 2, upPoison: 3,
  },
  seedling: {
    name: 'Seedling', cost: 0, type: 'Skill',
    text: 'Plant a Seed. It blooms in 2 turns into a Bloom Burst.',
    upText: 'Plant 2 Seeds.', seeds: 1, upSeeds: 2,
  },
  sunpetal: {
    name: 'Sunpetal Guard', cost: 1, type: 'Skill',
    text: 'Gain 5 Block. BLOOM turn: gain 3 more.',
    upText: 'Gain 8 Block. BLOOM turn: gain 4 more.', block: 5, upBlock: 8, oddBlock: 3, upOddBlock: 4,
  },
  geartoss: {
    name: 'Gear Toss', cost: 1, type: 'Attack',
    text: 'Deal 5 damage. GEAR turn: deal 5 again.',
    upText: 'Deal 7 damage. GEAR turn: deal 7 again.', dmg: 5, upDmg: 7, evenDmg: 5, upEvenDmg: 7,
  },
  cogshield: {
    name: 'Cog Shield', cost: 1, type: 'Skill',
    text: 'Gain 7 Block.',
    upText: 'Gain 10 Block.', block: 7, upBlock: 10,
  },
  pollen: {
    name: 'Pollen Cloud', cost: 2, type: 'Skill',
    text: 'Apply 3 Poison to ALL enemies.',
    upText: 'Apply 5 Poison to ALL enemies.', poisonAll: 3, upPoisonAll: 5,
  },
  snare: {
    name: 'Root Snare', cost: 1, type: 'Attack',
    text: 'Deal 3 damage. Apply 2 Weak.',
    upText: 'Deal 5 damage. Apply 3 Weak.', dmg: 3, upDmg: 5, weak: 2, upWeak: 3,
  },
  clockbloom: {
    name: 'Clockwork Bloom', cost: 2, type: 'Skill',
    text: 'Plant 2 Seeds.',
    upText: 'Plant 3 Seeds.', seeds: 2, upSeeds: 3,
  },
  repellent: {
    name: 'Moth Repellent', cost: 1, type: 'Attack',
    text: 'Deal 4 damage. Apply 2 Weak.',
    upText: 'Deal 6 damage. Apply 3 Weak.', dmg: 4, upDmg: 6, weak: 2, upWeak: 3,
  },
  photo: {
    name: 'Photosynthesis', cost: 0, type: 'Skill',
    text: 'Gain 1 Energy. Draw 1 card.',
    upText: 'Gain 1 Energy. Draw 2 cards.', energy: 1, draw: 1, upDraw: 2,
  },
  compost: {
    name: 'Compost', cost: 1, type: 'Skill',
    text: 'Draw 2 cards.',
    upText: 'Draw 3 cards.', draw: 2, upDraw: 3,
  },
  ironpetal: {
    name: 'Iron Petal', cost: 1, type: 'Attack',
    text: 'Deal 7 damage. GEAR turn: deal 4 more.',
    upText: 'Deal 10 damage. GEAR turn: deal 6 more.', dmg: 7, upDmg: 10, evenDmg: 4, upEvenDmg: 6,
  },
  spore: {
    name: 'Spore Burst', cost: 1, type: 'Attack',
    text: 'Deal 3 damage to ALL enemies.',
    upText: 'Deal 5 damage to ALL enemies.', dmgAll: 3, upDmgAll: 5,
  },
  watering: {
    name: 'Watering Can', cost: 1, type: 'Skill',
    text: 'Seeds bloom 1 turn sooner. Gain 3 Block.',
    upText: 'Seeds bloom 1 turn sooner. Gain 6 Block.', hasten: 1, block: 3, upBlock: 6,
  },
  bramble: {
    name: 'Bramble Armor', cost: 2, type: 'Skill',
    text: 'Gain 10 Block.',
    upText: 'Gain 14 Block.', block: 10, upBlock: 14,
  },
  mothbane: {
    name: 'Mothbane Spray', cost: 2, type: 'Attack',
    text: 'Deal 8 damage. Apply 4 Poison.',
    upText: 'Deal 11 damage. Apply 6 Poison.', dmg: 8, upDmg: 11, poison: 4, upPoison: 6,
  },
  sunflower: {
    name: 'Sunflower Surge', cost: 2, type: 'Skill',
    text: 'Gain 6 Block. Draw 1 card.',
    upText: 'Gain 9 Block. Draw 2 cards.', block: 6, upBlock: 9, draw: 1, upDraw: 2,
  },
  gearshift: {
    name: 'Gearshift', cost: 0, type: 'Skill',
    text: 'Draw 1 card. GEAR turn: gain 1 Energy.',
    upText: 'Draw 2 cards. GEAR turn: gain 1 Energy.', draw: 1, upDraw: 2, evenEnergy: 1,
  },
  bloom: {
    name: 'Bloom Burst', cost: 1, type: 'Attack',
    text: 'Deal 9 damage. (Grown from a Seed.)',
    upText: 'Deal 13 damage. (Grown from a Seed.)', dmg: 9, upDmg: 13,
  },
};

/** A fresh card instance as it lives in a deck. */
export function makeCard(id, upgraded = false) {
  return { id, upgraded };
}

/** The definition of a card instance. */
export function cardDef(card) {
  return CARDS[card.id];
}

/** Display name, with a + when upgraded. */
export function cardName(card) {
  const def = CARDS[card.id];
  return card.upgraded ? `${def.name}+` : def.name;
}

/** Display text for a card instance. */
export function cardText(card) {
  const def = CARDS[card.id];
  return card.upgraded ? def.upText : def.text;
}

/** Effective cost (all cards cost what they say; kept as a function for clarity). */
export function cardCost(card) {
  return CARDS[card.id].cost;
}

/** Numeric field of a card, upgraded value when upgraded. */
export function cardValue(card, key) {
  const def = CARDS[card.id];
  const upKey = `up${key[0].toUpperCase()}${key.slice(1)}`;
  if (card.upgraded && def[upKey] !== undefined) return def[upKey];
  return def[key] ?? 0;
}

/** The starter deck: shears, shields, thorns and one seedling. */
export function starterDeck() {
  const ids = ['shear', 'shear', 'shear', 'shear', 'cogshield', 'cogshield', 'cogshield', 'thorn', 'thorn', 'seedling'];
  return ids.map((id) => makeCard(id));
}

/** Three distinct random reward cards (bloom cards never offered directly). */
export function rewardChoices(rng) {
  const pool = Object.keys(CARDS).filter((id) => id !== 'bloom');
  const choices = [];
  while (choices.length < 3) {
    const id = pool[Math.floor(rng() * pool.length)];
    if (!choices.includes(id)) choices.push(id);
  }
  return choices.map((id) => makeCard(id));
}
