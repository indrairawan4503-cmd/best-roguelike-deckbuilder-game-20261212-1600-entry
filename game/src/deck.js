// Clockwork Garden — deck.js
// One job: the draw pile, hand, discard pile and exhaust pile of a combat,
// plus the planted Seeds that bloom into cards.
import { shuffle } from './random.js';
import { SEED_BLOOM_TURNS } from './config.js';
import { makeCard } from './cards.js';

/** A fresh combat deck state from the run's deck. */
export function newCombatDeck(deck, rng) {
  const drawPile = shuffle(rng, deck.map((c) => ({ ...c })));
  return { drawPile, hand: [], discardPile: [], exhaustPile: [], seeds: [] };
}

/** Draw n cards, reshuffling the discard pile when the draw pile runs out. */
export function drawCards(state, rng, n) {
  for (let i = 0; i < n; i += 1) {
    if (state.drawPile.length === 0) {
      if (state.discardPile.length === 0) return;
      state.drawPile = shuffle(rng, state.discardPile);
      state.discardPile = [];
    }
    state.hand.push(state.drawPile.pop());
  }
}

/** Discard the whole hand at end of turn. */
export function discardHand(state) {
  while (state.hand.length > 0) state.discardPile.push(state.hand.pop());
}

/** Plant a seed that blooms after SEED_BLOOM_TURNS of the player's turns. */
export function plantSeed(state, turns = SEED_BLOOM_TURNS) {
  state.seeds.push({ turnsLeft: turns });
}

/**
 * Tick seeds at the start of the player's turn. Seeds at zero bloom: a
 * Bloom Burst joins the hand. Returns how many bloomed.
 */
export function tickSeeds(state) {
  let bloomed = 0;
  for (const seed of state.seeds) seed.turnsLeft -= 1;
  const still = [];
  for (const seed of state.seeds) {
    if (seed.turnsLeft <= 0) {
      state.hand.push(makeCard('bloom'));
      bloomed += 1;
    } else still.push(seed);
  }
  state.seeds = still;
  return bloomed;
}

/** Hurry every planted seed by n turns (Watering Can, Brass Watering Can relic). */
export function hastenSeeds(state, n = 1) {
  for (const seed of state.seeds) seed.turnsLeft = Math.max(1, seed.turnsLeft - n);
}
