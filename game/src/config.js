// Clockwork Garden — config.js
// One job: every tunable number and colour the game uses, in one place.
export const VIEW = { width: 1280, height: 720 };

export const COLOURS = {
  bg: '#1d2b1f',
  bgTop: '#2a4630',
  panel: '#243626',
  panelEdge: '#4d7a52',
  gold: '#e8c15a',
  brass: '#c99a3f',
  ink: '#f2ead8',
  dim: '#a8bfa4',
  red: '#e05d4d',
  green: '#7fd08a',
  teal: '#6fc7b8',
  purple: '#b48ce0',
  cardBack: '#33503a',
  cardEdge: '#8fb573',
  enemyHp: '#d94f3d',
  block: '#7fb3d9',
  poison: '#9be15d',
  seed: '#ffd94d',
};

export const PLAYER = { maxHp: 72, startGold: 40, baseEnergy: 3, drawPerTurn: 5 };

export const ACTS = 3;
export const FLOORS_PER_ACT = 6;

// Seed timing: a planted seed blooms after this many of the player's turns.
export const SEED_BLOOM_TURNS = 2;

// Card reward choices offered after a normal combat win.
export const REWARD_CHOICES = 3;

// Turn parity: even turns are GEAR turns, odd turns are BLOOM turns.
export function turnKind(turn) {
  return turn % 2 === 0 ? 'GEAR' : 'BLOOM';
}
