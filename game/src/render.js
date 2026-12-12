// Clockwork Garden — render.js
// One job: everything the player sees. Canvas 2D drawing for the title, map,
// combat, reward, rest and run-end screens, plus the click zones each frame
// registers for main.js. No game logic lives here.
import { VIEW, COLOURS, turnKind } from './config.js';
import { cardName, cardText, cardCost, cardDef } from './cards.js';
import { nodeLabel, RELICS } from './map.js';

export const hitZones = [];
let hover = { x: -1, y: -1 };

export function setHover(x, y) {
  hover = { x, y };
}

function zone(id, x, y, w, h, data) {
  hitZones.push({ id, x, y, w, h, data });
}

export function zoneAt(x, y) {
  for (let i = hitZones.length - 1; i >= 0; i -= 1) {
    const z = hitZones[i];
    if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) return z;
  }
  return null;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, colour, align = 'left', bold = false) {
  ctx.fillStyle = colour;
  ctx.font = `${bold ? 'bold ' : ''}${size}px sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function wrapText(ctx, str, maxWidth) {
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

/** Enemy screen position, deterministic from index and count. */
export function enemyPos(index, count) {
  const gap = 240;
  const total = (count - 1) * gap;
  return { x: VIEW.width / 2 - total / 2 + index * gap, y: 252 };
}

/** A small drawn icon for a card's art band. */
function drawCardIcon(ctx, id, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#f2ead8';
  ctx.fillStyle = '#f2ead8';
  if (id === 'shear' || id === 'ironpetal') {
    ctx.beginPath(); ctx.moveTo(-s, -s); ctx.lineTo(s, s); ctx.moveTo(s, -s); ctx.lineTo(-s, s); ctx.stroke();
    ctx.beginPath(); ctx.arc(-s * 0.6, -s * 0.6, s * 0.3, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.6, -s * 0.6, s * 0.3, 0, Math.PI * 2); ctx.stroke();
  } else if (id === 'seedling' || id === 'clockbloom' || id === 'bloom') {
    ctx.beginPath(); ctx.arc(0, s * 0.4, s * 0.45, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, s * 0.1); ctx.quadraticCurveTo(0, -s * 0.7, -s * 0.5, -s * 0.9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, s * 0.1); ctx.quadraticCurveTo(0, -s * 0.7, s * 0.5, -s * 0.9); ctx.stroke();
  } else if (id === 'geartoss' || id === 'gearshift') {
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * s * 0.55, Math.sin(a) * s * 0.55);
      ctx.lineTo(Math.cos(a) * s * 0.95, Math.sin(a) * s * 0.95);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(0, 0, s * 0.5, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, s * 0.18, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'sunpetal' || id === 'sunflower' || id === 'photo') {
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath(); ctx.ellipse(Math.cos(a) * s * 0.6, Math.sin(a) * s * 0.6, s * 0.35, s * 0.18, a, 0, Math.PI * 2); ctx.fill();
    }
    ctx.beginPath(); ctx.arc(0, 0, s * 0.35, 0, Math.PI * 2); ctx.fillStyle = '#e8c15a'; ctx.fill();
  } else if (id === 'pollen' || id === 'spore') {
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(Math.cos(a) * s * 0.55, Math.sin(a) * s * 0.55, s * 0.22, 0, Math.PI * 2); ctx.fill();
    }
    ctx.beginPath(); ctx.arc(0, 0, s * 0.25, 0, Math.PI * 2); ctx.fill();
  } else if (id === 'thorn' || id === 'snare' || id === 'bramble') {
    ctx.beginPath(); ctx.moveTo(-s * 0.8, s * 0.7); ctx.quadraticCurveTo(0, -s * 0.9, s * 0.8, s * 0.7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -s * 0.2); ctx.lineTo(-s * 0.35, s * 0.25); ctx.lineTo(s * 0.35, s * 0.25); ctx.closePath(); ctx.fill();
  } else if (id === 'watering' || id === 'compost') {
    ctx.beginPath(); ctx.moveTo(-s * 0.4, -s * 0.8); ctx.lineTo(s * 0.4, -s * 0.8); ctx.lineTo(s * 0.2, s * 0.8); ctx.lineTo(-s * 0.2, s * 0.8); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.4, -s * 0.3); ctx.lineTo(-s * 0.9, -s * 0.7); ctx.stroke();
  } else if (id === 'mothbane' || id === 'repellent') {
    ctx.beginPath(); ctx.moveTo(-s * 0.5, s * 0.6); ctx.lineTo(s * 0.5, -s * 0.6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.5, s * 0.6); ctx.lineTo(-s * 0.5, -s * 0.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, s * 0.85, 0, Math.PI * 2); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(0, 0, s * 0.6, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.4, 0); ctx.lineTo(s * 0.4, 0); ctx.moveTo(0, -s * 0.4); ctx.lineTo(0, s * 0.4); ctx.stroke();
  }
  ctx.restore();
}

function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const def = cardDef(card);
  const hovered = hover.x >= x && hover.x <= x + w && hover.y >= y && hover.y <= y + h;
  const lift = opts.lift && hovered ? -18 : 0;
  const yy = y + lift;
  const playable = opts.playable !== false;
  ctx.save();
  rr(ctx, x, yy, w, h, 10);
  ctx.fillStyle = playable ? COLOURS.cardBack : '#2c2c2c';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = card.upgraded ? COLOURS.gold : COLOURS.cardEdge;
  ctx.stroke();
  // Cost orb.
  ctx.beginPath(); ctx.arc(x + 22, yy + 22, 17, 0, Math.PI * 2);
  ctx.fillStyle = '#2b6cb0'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#f2ead8'; ctx.stroke();
  text(ctx, String(cardCost(card)), x + 22, yy + 23, 20, '#ffffff', 'center', true);
  // Name, shifted right of the cost orb so long names never overlap it.
  text(ctx, cardName(card), x + w / 2 + 12, yy + 24, 13, COLOURS.ink, 'center', true);
  // Art band (proportional so shrunken hands still lay out cleanly).
  const artY = yy + Math.round(h * 0.22);
  const artH = Math.round(h * 0.31);
  rr(ctx, x + 10, artY, w - 20, artH, 6);
  ctx.fillStyle = def.type === 'Attack' ? '#5a2e2e' : '#2e4a5a';
  ctx.fill();
  drawCardIcon(ctx, card.id, x + w / 2, artY + artH / 2, Math.min(20, artH * 0.32));
  // Type.
  text(ctx, def.type.toUpperCase(), x + w / 2, yy + Math.round(h * 0.62), 11, COLOURS.dim, 'center', true);
  // Rules text (smaller in shrunken hands so three lines still fit).
  const ruleSize = h < 180 ? 12 : 13;
  const ruleGap = h < 180 ? 15 : 17;
  ctx.font = `${ruleSize}px sans-serif`;
  const lines = wrapText(ctx, cardText(card), w - 24);
  lines.forEach((line, i) => text(ctx, line, x + w / 2, yy + Math.round(h * 0.72) + i * ruleGap, ruleSize, COLOURS.ink, 'center'));
  ctx.restore();
  return { x, y: yy, w, h };
}

/** Draw one enemy creature, flat original art, by kind. */
function drawEnemyBody(ctx, enemy, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = 3;
  if (enemy.kind === 'moth') {
    ctx.fillStyle = '#8a6d4b';
    ctx.beginPath(); ctx.ellipse(-s * 0.75, -s * 0.2, s * 0.7, s * 0.5, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(s * 0.75, -s * 0.2, s * 0.7, s * 0.5, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5d4830'; ctx.stroke();
    ctx.fillStyle = '#c9a06a';
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.35, s * 0.7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5d4830';
    ctx.beginPath(); ctx.moveTo(-s * 0.15, -s * 0.65); ctx.quadraticCurveTo(-s * 0.4, -s * 1.1, -s * 0.6, -s * 1.2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s * 0.15, -s * 0.65); ctx.quadraticCurveTo(s * 0.4, -s * 1.1, s * 0.6, -s * 1.2); ctx.stroke();
    ctx.fillStyle = '#2b1f14';
    ctx.beginPath(); ctx.arc(-s * 0.12, -s * 0.35, s * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.12, -s * 0.35, s * 0.07, 0, Math.PI * 2); ctx.fill();
    if (enemy.boss) {
      ctx.fillStyle = '#e8c15a';
      for (let i = -1; i <= 1; i += 1) {
        ctx.beginPath(); ctx.moveTo(i * s * 0.25 - s * 0.12, -s * 0.7); ctx.lineTo(i * s * 0.25, -s * 1.05); ctx.lineTo(i * s * 0.25 + s * 0.12, -s * 0.7); ctx.closePath(); ctx.fill();
      }
    }
  } else if (enemy.kind === 'beetle') {
    ctx.fillStyle = '#7a6a3f';
    ctx.beginPath(); ctx.arc(0, s * 0.1, s * 0.8, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#4a3f22'; ctx.stroke();
    ctx.strokeStyle = '#4a3f22';
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath(); ctx.moveTo(i * s * 0.3, s * 0.7); ctx.lineTo(i * s * 0.45, s * 1.05); ctx.stroke();
    }
    ctx.fillStyle = '#c99a3f';
    ctx.beginPath(); ctx.arc(0, -s * 0.25, s * 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2b1f14';
    ctx.beginPath(); ctx.arc(-s * 0.1, -s * 0.3, s * 0.06, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.1, -s * 0.3, s * 0.06, 0, Math.PI * 2); ctx.fill();
  } else if (enemy.kind === 'wasp') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.4, s * 0.75, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3a2c12';
    for (let i = -1; i <= 1; i += 1) ctx.fillRect(-s * 0.4, i * s * 0.45 - s * 0.08, s * 0.8, s * 0.16);
    ctx.fillStyle = '#e8f0f5';
    ctx.globalAlpha = 0.7;
    ctx.beginPath(); ctx.ellipse(-s * 0.55, -s * 0.5, s * 0.45, s * 0.25, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(s * 0.55, -s * 0.5, s * 0.45, s * 0.25, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#3a2c12';
    ctx.beginPath(); ctx.moveTo(s * 0.3, s * 0.7); ctx.lineTo(s * 0.55, s * 1.05); ctx.lineTo(s * 0.15, s * 0.85); ctx.closePath(); ctx.fill();
  } else if (enemy.kind === 'golem') {
    ctx.fillStyle = '#6d7a6d';
    rr(ctx, -s * 0.7, -s * 0.5, s * 1.4, s * 1.1, 12); ctx.fill();
    ctx.strokeStyle = '#3f4a3f'; ctx.stroke();
    ctx.fillStyle = '#8fa08f';
    rr(ctx, -s * 0.5, -s * 0.9, s, s * 0.5, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#9be15d';
    ctx.beginPath(); ctx.arc(-s * 0.2, -s * 0.65, s * 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.2, -s * 0.65, s * 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5a7a4a';
    ctx.beginPath(); ctx.moveTo(-s * 0.5, -s * 0.9); ctx.lineTo(-s * 0.8, -s * 1.3); ctx.lineTo(-s * 0.2, -s * 1.0); ctx.closePath(); ctx.fill();
  } else {
    // sprout: a clock-faced sprout
    ctx.strokeStyle = '#7fd08a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, s * 0.9); ctx.quadraticCurveTo(0, 0, 0, -s * 0.3); ctx.stroke();
    ctx.fillStyle = '#7fd08a';
    ctx.beginPath(); ctx.ellipse(-s * 0.45, -s * 0.1, s * 0.45, s * 0.2, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(s * 0.45, -s * 0.1, s * 0.45, s * 0.2, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8c15a';
    ctx.beginPath(); ctx.arc(0, -s * 0.55, s * 0.55, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3a2c12'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -s * 0.55); ctx.lineTo(0, -s * 0.85); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -s * 0.55); ctx.lineTo(s * 0.25, -s * 0.45); ctx.stroke();
  }
  ctx.restore();
}

function intentLabel(intent) {
  if (!intent) return '';
  if (intent.type === 'attack') return `ATK ${intent.value}`;
  if (intent.type === 'swarm') return `ATK ${intent.value}x${intent.hits || 2}`;
  if (intent.type === 'block') return `BLOCK ${intent.value}`;
  if (intent.type === 'poison') return `POISON ${intent.value}`;
  return intent.type.toUpperCase();
}

function drawTopBar(ctx, run) {
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, 0, VIEW.width, 44);
  text(ctx, `CLOCKWORK GARDEN  ·  ACT ${run.act}  ·  FLOOR ${run.map.floor + 1}/${run.map.floors.length}`, 16, 23, 16, COLOURS.ink, 'left', true);
  text(ctx, `HP ${Math.max(0, run.hp)}/${run.maxHp}`, 560, 23, 16, run.hp <= run.maxHp * 0.3 ? COLOURS.red : COLOURS.ink, 'left', true);
  text(ctx, `GOLD ${run.gold}`, 760, 23, 16, COLOURS.gold, 'left', true);
  text(ctx, `DECK ${run.deck.length}`, 900, 23, 16, COLOURS.dim, 'left', true);
  if (run.relics.length > 0) text(ctx, `RELICS: ${run.relics.length}`, 1030, 23, 16, COLOURS.teal, 'left', true);
  zone('deck-view', 880, 6, 130, 32, {});
}

function drawBackground(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  g.addColorStop(0, COLOURS.bgTop);
  g.addColorStop(1, COLOURS.bg);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // Greenhouse glass panes, faint.
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= VIEW.width; x += 160) {
    ctx.beginPath(); ctx.moveTo(x, 44); ctx.lineTo(x - 60, VIEW.height); ctx.stroke();
  }
}

function drawTitle(ctx, run) {
  drawBackground(ctx);
  text(ctx, 'CLOCKWORK GARDEN', VIEW.width / 2, 190, 64, COLOURS.gold, 'center', true);
  text(ctx, 'A roguelike deckbuilder in a clockwork greenhouse', VIEW.width / 2, 250, 22, COLOURS.ink, 'center');
  text(ctx, 'Plant Seeds. Mind the Gears. Prune the rust-moths.', VIEW.width / 2, 284, 18, COLOURS.dim, 'center');
  rr(ctx, VIEW.width / 2 - 150, 350, 300, 64, 12);
  ctx.fillStyle = COLOURS.brass; ctx.fill();
  text(ctx, 'BEGIN THE RUN', VIEW.width / 2, 383, 24, '#1d2b1f', 'center', true);
  zone('start', VIEW.width / 2 - 150, 350, 300, 64, {});
  text(ctx, 'Click a card to play it · 1-7 plays cards · E ends turn · D views your deck', VIEW.width / 2, 470, 16, COLOURS.dim, 'center');
  text(ctx, 'Seeds bloom after 2 turns into Bloom Burst. GEAR (even) turns favour gears,', VIEW.width / 2, 500, 15, COLOURS.dim, 'center');
  text(ctx, 'BLOOM (odd) turns favour petals. Beat the Rust Moth King in Act 3 to win.', VIEW.width / 2, 524, 15, COLOURS.dim, 'center');
  text(ctx, '3 acts · elites · relics · card rewards · every run a new road', VIEW.width / 2, 570, 15, COLOURS.teal, 'center');
}

function drawMap(ctx, run) {
  drawBackground(ctx);
  drawTopBar(ctx, run);
  text(ctx, `ACT ${run.act} — THE GREENHOUSE ROAD`, VIEW.width / 2, 84, 30, COLOURS.ink, 'center', true);
  text(ctx, 'Choose a room. The road ahead is yours.', VIEW.width / 2, 116, 16, COLOURS.dim, 'center');
  const map = run.map;
  const x0 = 190;
  const xStep = 150;
  const yRow = [230, 380, 530];
  const typeColour = { combat: '#c96a4a', elite: '#b48ce0', rest: '#7fd08a', boss: '#e05d4d', gate: '#6fc7b8' };
  // Roads between floors.
  ctx.strokeStyle = 'rgba(242,234,216,0.35)';
  ctx.lineWidth = 2;
  for (let f = 0; f < map.floors.length - 1; f += 1) {
    for (const a of map.floors[f]) {
      for (const b of map.floors[f + 1]) {
        ctx.beginPath();
        ctx.moveTo(x0 + f * xStep, yRow[a.col]);
        ctx.lineTo(x0 + (f + 1) * xStep, yRow[b.col]);
        ctx.stroke();
      }
    }
  }
  // Nodes.
  map.floors.forEach((floor, f) => {
    floor.forEach((node) => {
      const x = x0 + f * xStep;
      const y = yRow[node.col];
      const isCurrent = f === map.floor;
      const isPast = f < map.floor;
      const colour = typeColour[node.type] || '#888';
      ctx.beginPath(); ctx.arc(x, y, isCurrent ? 34 : 28, 0, Math.PI * 2);
      ctx.fillStyle = isPast ? '#3a4a3a' : colour;
      ctx.fill();
      ctx.lineWidth = isCurrent ? 4 : 2;
      ctx.strokeStyle = isCurrent ? '#ffffff' : 'rgba(0,0,0,0.4)';
      ctx.stroke();
      text(ctx, node.type === 'combat' ? 'FIGHT' : node.type === 'elite' ? 'ELITE' : node.type === 'rest' ? 'REST' : node.type === 'boss' ? 'BOSS' : 'GATE', x, y, 12, '#ffffff', 'center', true);
      text(ctx, nodeLabel(node.type), x, y + 52, 13, isPast ? COLOURS.dim : COLOURS.ink, 'center');
      if (isCurrent) zone('map-node', x - 36, y - 36, 72, 72, { col: node.col });
      if (isPast) text(ctx, '✓', x, y - 46, 16, COLOURS.green, 'center', true);
    });
  });
  text(ctx, 'FIGHT: moth nest combat   ·   ELITE: tougher foe, earns a relic   ·   REST: heal or upgrade   ·   BOSS/GATE: end of act', VIEW.width / 2, 650, 15, COLOURS.dim, 'center');
}

function drawCombat(ctx, run) {
  const combat = run.combat;
  drawBackground(ctx);
  drawTopBar(ctx, run);
  const kind = turnKind(combat.turn);
  text(ctx, `TURN ${combat.turn} — ${kind} TURN`, VIEW.width / 2, 76, 22, kind === 'GEAR' ? COLOURS.gold : COLOURS.green, 'center', true);
  text(ctx, kind === 'GEAR' ? 'Gear cards hit harder on even turns' : 'Petal cards bloom stronger on odd turns', VIEW.width / 2, 104, 14, COLOURS.dim, 'center');

  // Enemies with intents.
  combat.enemies.forEach((enemy, i) => {
    const pos = enemyPos(i, combat.enemies.length);
    const selected = combat.selectedEnemy === i;
    // Intent bubble above the enemy — readable before the hit.
    const label = intentLabel(enemy.intent);
    rr(ctx, pos.x - 62, pos.y - 132, 124, 34, 8);
    ctx.fillStyle = enemy.intent && enemy.intent.type === 'block' ? '#2e4a5a' : enemy.intent && enemy.intent.type === 'poison' ? '#4a5a2e' : '#5a2e2e';
    ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#f2ead8'; ctx.stroke();
    text(ctx, `INTENT: ${label}`, pos.x, pos.y - 114, 14, '#ffffff', 'center', true);
    if (selected) {
      ctx.beginPath(); ctx.arc(pos.x, pos.y, 78, 0, Math.PI * 2);
      ctx.strokeStyle = COLOURS.gold; ctx.lineWidth = 3; ctx.setLineDash([8, 6]); ctx.stroke(); ctx.setLineDash([]);
    }
    drawEnemyBody(ctx, enemy, pos.x, pos.y, enemy.boss ? 62 : 48);
    text(ctx, enemy.name, pos.x, pos.y + 92, 16, COLOURS.ink, 'center', true);
    // HP bar.
    rr(ctx, pos.x - 60, pos.y + 106, 120, 14, 7);
    ctx.fillStyle = '#1a241a'; ctx.fill();
    rr(ctx, pos.x - 60, pos.y + 106, 120 * Math.max(0, enemy.hp / enemy.maxHp), 14, 7);
    ctx.fillStyle = COLOURS.enemyHp; ctx.fill();
    text(ctx, `${Math.max(0, enemy.hp)} / ${enemy.maxHp}`, pos.x, pos.y + 113, 12, '#ffffff', 'center', true);
    // Block / poison / weak pips.
    let pipY = pos.y + 138;
    if (enemy.block > 0) { text(ctx, `BLK ${enemy.block} Block`, pos.x, pipY, 13, COLOURS.block, 'center', true); pipY += 18; }
    if (enemy.poison > 0) { text(ctx, `PSN ${enemy.poison} Poison`, pos.x, pipY, 13, COLOURS.poison, 'center', true); pipY += 18; }
    if (enemy.weak > 0) { text(ctx, `Weak ${enemy.weak}`, pos.x, pipY, 13, COLOURS.purple, 'center', true); }
    zone('enemy', pos.x - 80, pos.y - 90, 160, 200, { index: i });
  });

  // The gardener: HP, block, poison, seeds.
  const px = 120;
  const py = 470;
  ctx.fillStyle = '#33503a';
  ctx.beginPath(); ctx.arc(px, py, 46, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = COLOURS.cardEdge; ctx.lineWidth = 3; ctx.stroke();
  // The gardener: straw hat, face, shoulders.
  ctx.fillStyle = '#e8c15a';
  ctx.beginPath(); ctx.arc(px, py - 8, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c99a3f';
  ctx.beginPath(); ctx.ellipse(px, py - 20, 34, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(px, py - 20, 18, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2e4a2e';
  ctx.beginPath(); ctx.ellipse(px, py + 26, 30, 16, 0, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'YOU — THE GARDENER', px, py + 66, 14, COLOURS.ink, 'center', true);
  rr(ctx, px - 70, py + 80, 140, 16, 8);
  ctx.fillStyle = '#1a241a'; ctx.fill();
  rr(ctx, px - 70, py + 80, 140 * Math.max(0, run.hp / run.maxHp), 16, 8);
  ctx.fillStyle = run.hp <= run.maxHp * 0.3 ? COLOURS.red : COLOURS.green; ctx.fill();
  text(ctx, `${Math.max(0, run.hp)} / ${run.maxHp} HP`, px, py + 88, 13, '#ffffff', 'center', true);
  let statusY = py + 116;
  if (run.block > 0) { text(ctx, `BLK ${run.block} Block`, px, statusY, 14, COLOURS.block, 'center', true); statusY += 20; }
  if ((run.poison || 0) > 0) { text(ctx, `PSN ${run.poison} Poison`, px, statusY, 14, COLOURS.poison, 'center', true); statusY += 20; }
  // Planted seeds with bloom countdowns.
  if (combat.deckState.seeds.length > 0) {
    text(ctx, 'SEEDS PLANTED', px, statusY + 6, 13, COLOURS.seed, 'center', true);
    combat.deckState.seeds.forEach((seed, i) => {
      const sx = px - 30 + i * 30;
      const sy = statusY + 30;
      ctx.fillStyle = COLOURS.seed;
      ctx.beginPath(); ctx.arc(sx, sy, 11, 0, Math.PI * 2); ctx.fill();
      text(ctx, String(seed.turnsLeft), sx, sy + 1, 13, '#1d2b1f', 'center', true);
    });
  }

  // Energy orb.
  ctx.beginPath(); ctx.arc(1080, 470, 44, 0, Math.PI * 2);
  ctx.fillStyle = '#2b6cb0'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = '#f2ead8'; ctx.stroke();
  text(ctx, String(combat.energy), 1080, 471, 34, '#ffffff', 'center', true);
  text(ctx, 'ENERGY', 1080, 530, 14, COLOURS.ink, 'center', true);
  text(ctx, `Draw ${combat.deckState.drawPile.length} · Discard ${combat.deckState.discardPile.length}`, 1080, 552, 12, COLOURS.dim, 'center');

  // End Turn button.
  rr(ctx, 1080, 590, 150, 52, 10);
  ctx.fillStyle = COLOURS.brass; ctx.fill();
  text(ctx, 'END TURN  [E]', 1155, 617, 18, '#1d2b1f', 'center', true);
  zone('end-turn', 1080, 590, 150, 52, {});

  // Hand of cards. It must fit between the gardener (left) and the energy
  // column (right), so wide hands shrink their cards instead of overlapping.
  const hand = combat.deckState.hand;
  const gap = 10;
  const handSpace = 830;
  const cw = Math.max(96, Math.min(150, Math.floor((handSpace - (hand.length - 1) * gap) / Math.max(1, hand.length))));
  const ch = Math.round(cw * 1.31);
  const totalW = hand.length * cw + (hand.length - 1) * gap;
  let hx = 200 + (handSpace - totalW) / 2;
  const hy = VIEW.height - ch - 8;
  hand.forEach((card, i) => {
    const rect = drawCard(ctx, card, hx, hy, cw, ch, { lift: true, playable: cardCost(card) <= combat.energy });
    zone('card', rect.x, rect.y, rect.w, rect.h, { index: i });
    text(ctx, `[${i + 1}]`, hx + cw / 2, hy - 10, 11, COLOURS.dim, 'center');
    hx += cw + gap;
  });

  // Combat log, last lines, top-right.
  ctx.font = '13px sans-serif';
  combat.log.slice(-3).forEach((line, i) => text(ctx, line, VIEW.width - 16, 70 + i * 18, 13, COLOURS.dim, 'right'));

  // Floating damage numbers.
  for (const f of combat.floats) {
    if (!f.enemy || f.enemy.hp === undefined) continue;
    const idx = combat.enemies.indexOf(f.enemy);
    if (idx < 0) continue;
    const pos = enemyPos(idx, combat.enemies.length);
    ctx.globalAlpha = Math.max(0, f.life);
    text(ctx, f.text, pos.x, pos.y - 60 - (1 - f.life) * 30, 26, f.colour, 'center', true);
    ctx.globalAlpha = 1;
  }
}

function drawReward(ctx, run) {
  drawBackground(ctx);
  drawTopBar(ctx, run);
  text(ctx, 'THE MOTH FALLS — CHOOSE A CARD', VIEW.width / 2, 90, 30, COLOURS.gold, 'center', true);
  text(ctx, 'One card joins your deck. Choose well: runs differ by what you draw.', VIEW.width / 2, 124, 16, COLOURS.dim, 'center');
  const choices = run.reward.choices;
  const cw = 170;
  const ch = 220;
  const gap = 30;
  const totalW = choices.length * cw + (choices.length - 1) * gap;
  let x = (VIEW.width - totalW) / 2;
  const y = 170;
  choices.forEach((card, i) => {
    drawCard(ctx, card, x, y, cw, ch, {});
    zone('reward-card', x, y, cw, ch, { index: i });
    x += cw + gap;
  });
  if (run.reward.relic) {
    text(ctx, `RELIC EARNED: ${run.reward.relic.name} — ${run.reward.relic.text}`, VIEW.width / 2, 430, 18, COLOURS.teal, 'center', true);
  }
  rr(ctx, VIEW.width / 2 - 90, 470, 180, 50, 10);
  ctx.fillStyle = '#3a4a3a'; ctx.fill();
  text(ctx, 'SKIP', VIEW.width / 2, 496, 18, COLOURS.ink, 'center', true);
  zone('reward-skip', VIEW.width / 2 - 90, 470, 180, 50, {});
  // Your deck, listed so the reward choice is an informed one.
  text(ctx, `YOUR DECK (${run.deck.length} cards)`, VIEW.width / 2, 560, 15, COLOURS.dim, 'center', true);
  const counts = {};
  for (const c of run.deck) counts[c.id] = (counts[c.id] || 0) + 1;
  const names = Object.entries(counts).map(([id, n]) => `${cardDef({ id }).name}${n > 1 ? ' x' + n : ''}`);
  ctx.font = '14px sans-serif';
  const perRow = 5;
  for (let r = 0; r < Math.ceil(names.length / perRow); r += 1) {
    const row = names.slice(r * perRow, (r + 1) * perRow).join('   ·   ');
    text(ctx, row, VIEW.width / 2, 588 + r * 22, 14, COLOURS.ink, 'center');
  }
}

function drawRest(ctx, run) {
  drawBackground(ctx);
  drawTopBar(ctx, run);
  text(ctx, 'THE POTTING SHED', VIEW.width / 2, 110, 32, COLOURS.green, 'center', true);
  text(ctx, 'A quiet room between the moths. Rest, or tend your tools.', VIEW.width / 2, 148, 16, COLOURS.dim, 'center');
  const heal = Math.round(run.maxHp * 0.3);
  rr(ctx, 300, 230, 320, 130, 12);
  ctx.fillStyle = COLOURS.panel; ctx.fill();
  ctx.strokeStyle = COLOURS.panelEdge; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'TEND WOUNDS', 460, 272, 22, COLOURS.green, 'center', true);
  text(ctx, `Heal ${heal} HP`, 460, 306, 16, COLOURS.ink, 'center');
  text(ctx, `(${Math.max(0, run.hp)} → ${Math.min(run.maxHp, run.hp + heal)})`, 460, 330, 14, COLOURS.dim, 'center');
  zone('rest-heal', 300, 230, 320, 130, {});
  rr(ctx, 660, 230, 320, 130, 12);
  ctx.fillStyle = COLOURS.panel; ctx.fill();
  ctx.strokeStyle = COLOURS.panelEdge; ctx.stroke();
  text(ctx, 'SHARPEN SHEARS', 820, 272, 22, COLOURS.gold, 'center', true);
  text(ctx, 'Upgrade a random card', 820, 306, 16, COLOURS.ink, 'center');
  text(ctx, '(stronger damage, block or effect)', 820, 330, 14, COLOURS.dim, 'center');
  zone('rest-upgrade', 660, 230, 320, 130, {});
  text(ctx, 'Then the road goes on.', VIEW.width / 2, 430, 16, COLOURS.dim, 'center');
}

function drawEnd(ctx, run) {
  drawBackground(ctx);
  const won = run.end.victory;
  text(ctx, won ? 'THE GARDEN BLOOMS' : 'THE GARDEN WILTS', VIEW.width / 2, 200, 56, won ? COLOURS.gold : COLOURS.red, 'center', true);
  text(ctx, won ? 'The Rust Moth King is pruned. The greenhouse is yours.' : 'The rust-moths overrun the greenhouse… this time.', VIEW.width / 2, 258, 20, COLOURS.ink, 'center');
  text(ctx, `Acts cleared: ${run.end.actsCleared}  ·  Turns fought: ${run.end.turns}  ·  Gold earned: ${run.end.goldEarned}  ·  Cards in deck: ${run.deck.length}`, VIEW.width / 2, 330, 18, COLOURS.dim, 'center');
  if (run.relics.length > 0) text(ctx, `Relics: ${run.relics.map((r) => RELICS[r].name).join(', ')}`, VIEW.width / 2, 366, 16, COLOURS.teal, 'center');
  rr(ctx, VIEW.width / 2 - 150, 420, 300, 60, 12);
  ctx.fillStyle = COLOURS.brass; ctx.fill();
  text(ctx, 'PLAY AGAIN  [R]', VIEW.width / 2, 451, 22, '#1d2b1f', 'center', true);
  zone('again', VIEW.width / 2 - 150, 420, 300, 60, {});
}

function drawDeckOverlay(ctx, run) {
  ctx.fillStyle = 'rgba(10,16,10,0.92)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  text(ctx, `YOUR DECK — ${run.deck.length} CARDS`, VIEW.width / 2, 70, 28, COLOURS.ink, 'center', true);
  const counts = {};
  const order = [];
  for (const c of run.deck) {
    if (!counts[c.id]) { counts[c.id] = 0; order.push(c.id); }
    counts[c.id] += 1;
    if (c.upgraded) counts[`${c.id}+`] = (counts[`${c.id}+`] || 0);
  }
  const entries = [];
  for (const c of run.deck) entries.push(c);
  const cw = 150;
  const ch = 196;
  const perRow = 7;
  const gap = 14;
  const totalW = perRow * cw + (perRow - 1) * gap;
  let x0 = (VIEW.width - totalW) / 2;
  let y0 = 110;
  entries.forEach((card, i) => {
    const col = i % perRow;
    const row = Math.floor(i / perRow);
    drawCard(ctx, card, x0 + col * (cw + gap), y0 + row * (ch + 14), cw, ch, {});
  });
  text(ctx, 'Press D or click anywhere to close', VIEW.width / 2, 680, 15, COLOURS.dim, 'center');
  zone('deck-close', 0, 0, VIEW.width, VIEW.height, {});
}

/** Draw the whole game for this frame. */
export function draw(ctx, run, ui) {
  hitZones.length = 0;
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (run.screen === 'title') drawTitle(ctx, run);
  else if (run.screen === 'map') drawMap(ctx, run);
  else if (run.screen === 'combat') drawCombat(ctx, run);
  else if (run.screen === 'reward') drawReward(ctx, run);
  else if (run.screen === 'rest') drawRest(ctx, run);
  else if (run.screen === 'end') drawEnd(ctx, run);
  if (ui.showDeck && run.screen !== 'title') drawDeckOverlay(ctx, run);
}
