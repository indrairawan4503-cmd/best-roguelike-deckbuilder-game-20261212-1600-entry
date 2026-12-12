// Clockwork Garden — map.js
// One job: the road ahead. Each act is a branching map of floors; every floor
// offers three rooms, the last floor holds the act's boss (or the gate to the
// next act). Also the relics a run can earn.
import { FLOORS_PER_ACT } from './config.js';
import { intBetween } from './random.js';

export const RELICS = {
  'brass-can': {
    name: 'Brass Watering Can',
    text: 'Seeds bloom 1 turn faster.',
  },
  'copper-sun': {
    name: 'Copper Sun',
    text: '+1 Energy on BLOOM (odd) turns.',
  },
  'gear-heart': {
    name: 'Gear Heart',
    text: '+1 Energy on GEAR (even) turns.',
  },
  'moth-lantern': {
    name: 'Moth Lantern',
    text: '+6 Max HP. Heal 6 after each combat.',
  },
};

/** Build one act's map: FLOORS_PER_ACT floors, three rooms each. */
export function generateMap(act, rng) {
  const floors = [];
  for (let f = 0; f < FLOORS_PER_ACT; f += 1) {
    const nodes = [];
    for (let c = 0; c < 3; c += 1) {
      let type = 'combat';
      if (f === FLOORS_PER_ACT - 1) type = act === 3 ? 'boss' : 'gate';
      else if (f === 4) type = c === 1 ? 'elite' : 'combat';
      else if (f === 2) type = c === 1 ? 'rest' : 'combat';
      else if (f === 0 && c === 1 && act > 1) type = 'rest';
      nodes.push({ type, col: c, cleared: false, x: 0, y: 0 });
    }
    // Shuffle which column holds the special room, so the road differs each run.
    if (f !== FLOORS_PER_ACT - 1) {
      const special = nodes.find((n) => n.type !== 'combat');
      if (special) {
        const swapCol = intBetween(rng, 0, 2);
        const other = nodes[swapCol];
        const tmp = special.col;
        special.col = other.col;
        other.col = tmp;
        nodes.sort((a, b) => a.col - b.col);
      }
    }
    floors.push(nodes);
  }
  return { floors, floor: 0, chosenCol: null };
}

/** The node the player is standing on (null before the first choice). */
export function currentNode(map) {
  if (map.floor >= map.floors.length) return null;
  const floor = map.floors[map.floor];
  if (map.chosenCol === null) return null;
  return floor[map.chosenCol];
}

/** Human-readable room names for the map legend. */
export function nodeLabel(type) {
  if (type === 'combat') return 'Moth Nest';
  if (type === 'elite') return 'Elite: Gearwasp Queen';
  if (type === 'rest') return 'Potting Shed (Rest)';
  if (type === 'boss') return 'BOSS: Rust Moth King';
  if (type === 'gate') return 'Gate to the Next Act';
  return type;
}
