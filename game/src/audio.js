// Clockwork Garden — audio.js
// One job: tiny synthesized sounds via WebAudio. No sound files, no network.
let ctx = null;
let muted = false;

function ensure() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

function blip(freq, dur, type, gain) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain || 0.08, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur);
  } catch {
    // Sound is garnish; a failure must never break the game.
  }
}

export const sfx = {
  play() { blip(520, 0.12, 'triangle', 0.07); },
  hit() { blip(180, 0.15, 'square', 0.06); },
  block() { blip(320, 0.1, 'sine', 0.05); },
  bloom() { blip(880, 0.25, 'sine', 0.07); blip(1320, 0.3, 'sine', 0.04); },
  win() { [523, 659, 784].forEach((f, i) => setTimeout(() => blip(f, 0.25, 'triangle', 0.07), i * 120)); },
  lose() { [330, 262, 196].forEach((f, i) => setTimeout(() => blip(f, 0.3, 'sine', 0.06), i * 150)); },
  click() { blip(660, 0.06, 'sine', 0.04); },
};

export function toggleMute() {
  muted = !muted;
  return muted;
}
