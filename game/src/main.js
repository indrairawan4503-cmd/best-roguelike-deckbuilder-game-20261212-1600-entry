// Clockwork Garden — main.js
// One job: glue. The run state, screen flow (title → map → combat → reward /
// rest → run end), mouse and keyboard input, the frame loop, and the ?shot=
// hook the screenshots are taken through.
import { VIEW, PLAYER, ACTS } from './config.js';
import { mulberry32 } from './random.js';
import { starterDeck, rewardChoices } from './cards.js';
import { generateMap, currentNode, RELICS } from './map.js';
import { combatEncounter, eliteEncounter, bossEncounter } from './enemies.js';
import { startCombat, playCard, endTurn } from './combat.js';
import { draw, setHover, zoneAt, hitZones } from './render.js';
import { sfx } from './audio.js';
import { stageShot } from './shots.js';

/** A fresh run. Seed defaults to the clock; screenshots pass a fixed one. */
export function newRun(seed) {
  const rng = mulberry32(seed === undefined ? (Date.now() % 2147483647) : seed);
  return {
    seed,
    rng,
    hp: PLAYER.maxHp,
    maxHp: PLAYER.maxHp,
    block: 0,
    poison: 0,
    gold: PLAYER.startGold,
    goldEarned: 0,
    act: 1,
    deck: starterDeck(),
    relics: [],
    map: generateMap(1, rng),
    screen: 'title',
    combat: null,
    reward: null,
    end: null,
    totalTurns: 0,
    showDeck: false,
  };
}

/** Enter the chosen room on the current floor. */
export function enterNode(run, col) {
  run.map.chosenCol = col;
  const node = currentNode(run.map);
  if (!node) return;
  node.cleared = true;
  sfx.click();
  if (node.type === 'combat') {
    run.combat = startCombat(run, combatEncounter(run.act, run.rng));
    run.screen = 'combat';
  } else if (node.type === 'elite') {
    run.combat = startCombat(run, eliteEncounter(run.act, run.rng));
    run.screen = 'combat';
  } else if (node.type === 'boss') {
    run.combat = startCombat(run, bossEncounter(run.act, run.rng));
    run.screen = 'combat';
  } else if (node.type === 'rest') {
    run.screen = 'rest';
  } else if (node.type === 'gate') {
    advanceAct(run);
  }
}

/** Move to the next act with a fresh map. */
function advanceAct(run) {
  run.act += 1;
  run.map = generateMap(run.act, run.rng);
  run.screen = 'map';
}

/** What happens the moment a combat ends (win or loss). */
export function combatOverFlow(run) {
  const combat = run.combat;
  if (!combat || !combat.over) return;
  run.totalTurns += combat.turn;
  run.goldEarned += combat.goldEarned || 0;
  const node = currentNode(run.map);
  if (!combat.won) {
    run.end = { victory: false, actsCleared: run.act - 1, turns: run.totalTurns, goldEarned: run.goldEarned };
    run.screen = 'end';
    sfx.lose();
    return;
  }
  sfx.win();
  if (node && node.type === 'boss') {
    run.end = { victory: true, actsCleared: ACTS, turns: run.totalTurns, goldEarned: run.goldEarned };
    run.screen = 'end';
    return;
  }
  if (node && node.type === 'gate') {
    advanceAct(run);
    return;
  }
  // A normal or elite win pays a card reward; an elite win also pays a relic.
  let relic = null;
  if (node && node.type === 'elite') {
    const owned = new Set(run.relics);
    const available = Object.keys(RELICS).filter((id) => !owned.has(id));
    if (available.length > 0) {
      const id = available[Math.floor(run.rng() * available.length)];
      run.relics.push(id);
      relic = { id, ...RELICS[id] };
    }
  }
  run.reward = { choices: rewardChoices(run.rng), relic };
  run.screen = 'reward';
}

/** Take reward card i (or -1 to skip) and return to the map. */
export function chooseReward(run, i) {
  if (i >= 0 && run.reward && run.reward.choices[i]) {
    run.deck.push({ ...run.reward.choices[i] });
  }
  run.reward = null;
  run.map.floor += 1;
  run.map.chosenCol = null;
  run.screen = 'map';
  sfx.click();
}

/** Rest-room choice: heal 30% or upgrade a random card, then back to the map. */
export function restChoice(run, kind) {
  if (kind === 'heal') {
    run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.3));
  } else {
    const upgradable = run.deck.filter((c) => !c.upgraded);
    if (upgradable.length > 0) {
      const card = upgradable[Math.floor(run.rng() * upgradable.length)];
      card.upgraded = true;
    }
  }
  run.map.floor += 1;
  run.map.chosenCol = null;
  run.screen = 'map';
  sfx.click();
}

/** End the player's turn from the UI. */
export function endTurnFlow(run) {
  if (run.screen !== 'combat' || !run.combat || run.combat.over) return;
  endTurn(run, run.combat);
  if (run.combat.over) combatOverFlow(run);
}

/** Start a fresh run from the title or the run-end screen. */
function freshRun() {
  return newRun();
}

// ---------------------------------------------------------------------------
// Browser wiring below. The game state above is also imported by shots.js.
// ---------------------------------------------------------------------------

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

let run = null;
const ui = { showDeck: false };

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.style.width = `${Math.floor(VIEW.width * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.height * scale)}px`;
}

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

function handleClick(event) {
  const { x, y } = toGameCoords(event);
  if (ui.showDeck) {
    ui.showDeck = false;
    return;
  }
  const z = zoneAt(x, y);
  if (!z) return;
  if (z.id === 'start' || z.id === 'again') {
    run = freshRun();
    run.screen = 'map';
    sfx.click();
  } else if (z.id === 'map-node') {
    enterNode(run, z.data.col);
  } else if (z.id === 'enemy') {
    if (run.combat) run.combat.selectedEnemy = z.data.index;
    sfx.click();
  } else if (z.id === 'card') {
    if (run.screen === 'combat' && run.combat && !run.combat.over) {
      const result = playCard(run, run.combat, z.data.index);
      if (result === 'ok') sfx.play();
      else if (result) sfx.block();
      if (run.combat.over) combatOverFlow(run);
    }
  } else if (z.id === 'end-turn') {
    endTurnFlow(run);
    sfx.click();
  } else if (z.id === 'reward-card') {
    chooseReward(run, z.data.index);
  } else if (z.id === 'reward-skip') {
    chooseReward(run, -1);
  } else if (z.id === 'rest-heal') {
    restChoice(run, 'heal');
  } else if (z.id === 'rest-upgrade') {
    restChoice(run, 'upgrade');
  } else if (z.id === 'deck-view') {
    ui.showDeck = true;
  } else if (z.id === 'deck-close') {
    ui.showDeck = false;
    run.showDeck = false;
  }
}

function handleKey(event) {
  const key = event.key.toLowerCase();
  if (key === 'd') {
    ui.showDeck = !ui.showDeck;
    return;
  }
  if (key === 'r' && (run.screen === 'end' || run.screen === 'title')) {
    run = freshRun();
    run.screen = 'map';
    return;
  }
  if (key === 'enter' && run.screen === 'title') {
    run.screen = 'map';
    return;
  }
  if (run.screen !== 'combat' || !run.combat || run.combat.over) return;
  if (key === 'e' || key === ' ') {
    endTurnFlow(run);
    return;
  }
  const n = parseInt(key, 10);
  if (n >= 1 && n <= 9) {
    const i = n - 1;
    if (i < run.combat.deckState.hand.length) {
      const result = playCard(run, run.combat, i);
      if (result === 'ok') sfx.play();
      if (run.combat.over) combatOverFlow(run);
    }
  }
}

let last = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000 || 0);
  last = now;
  if (run && run.combat) {
    for (const f of run.combat.floats) f.life -= dt * 1.4;
    run.combat.floats = run.combat.floats.filter((f) => f.life > 0);
  }
  draw(ctx, run, ui);
  requestAnimationFrame(frame);
}

function init() {
  fitCanvas();
  window.addEventListener('resize', fitCanvas);
  canvas.addEventListener('click', handleClick);
  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = toGameCoords(event);
    setHover(x, y);
  });
  window.addEventListener('keydown', handleKey);
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) {
    const seed = parseInt(params.get('seed') || '7', 10);
    run = stageShot(shot, seed);
    ui.showDeck = !!run.showDeck;
  } else {
    run = newRun();
  }
  requestAnimationFrame(frame);
}

init();
