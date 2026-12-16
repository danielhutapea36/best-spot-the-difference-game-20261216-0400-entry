// Game state and rules: scenes, timer, score, hints, streaks, win and time-up.
// Pure logic — no drawing, no DOM — so the self-test can drive it directly.
import { CONFIG } from './config.js';
import { SCENES, diffPosition } from './scenes.js';
import { firstUnfound } from './random.js';

export const PHASE = {
  TITLE: 'title',
  PLAY: 'play',
  CLEAR: 'clear',
  TIMEUP: 'timeup',
  DONE: 'done',
};

export function newWorld() {
  return {
    phase: PHASE.TITLE,
    sceneIndex: 0,
    // found[i] per scene, hinted[i] marks a difference the hint rang for.
    found: CONFIG.scenes.map((s) => new Array(s.differences).fill(false)),
    hinted: CONFIG.scenes.map((s) => new Array(s.differences).fill(false)),
    hintsLeft: CONFIG.scenes.map(() => CONFIG.hintsPerScene),
    score: 0,
    streak: 0,
    bestStreak: 0,
    // Seconds left in the current scene; elapsed drives the moving animals.
    timeLeft: CONFIG.scenes[0].seconds,
    elapsed: 0,
    totalFound: 0,
    totalDifferences: CONFIG.scenes.reduce((n, s) => n + s.differences, 0),
    scenesCleared: 0,
    timeBonus: 0,
    // Last event, for the renderer's feedback line and the self-test.
    lastEvent: null,
    muted: false,
    // Hint ring shown until the next click; -1 means none.
    hintRing: -1,
    // Flash markers for wrong clicks, in panel coordinates.
    missMarks: [],
  };
}

export function startScene(world, index) {
  world.sceneIndex = index;
  world.phase = PHASE.PLAY;
  world.timeLeft = CONFIG.scenes[index].seconds;
  world.elapsed = 0;
  world.hintRing = -1;
  world.missMarks = [];
  world.lastEvent = { kind: 'scene', scene: index };
}

export function startGame(world) {
  world.found = CONFIG.scenes.map((s) => new Array(s.differences).fill(false));
  world.hinted = CONFIG.scenes.map((s) => new Array(s.differences).fill(false));
  world.hintsLeft = CONFIG.scenes.map(() => CONFIG.hintsPerScene);
  world.score = 0;
  world.streak = 0;
  world.bestStreak = 0;
  world.totalFound = 0;
  world.scenesCleared = 0;
  world.timeBonus = 0;
  startScene(world, 0);
}

export function sceneDiffCount(world) {
  return CONFIG.scenes[world.sceneIndex].differences;
}

export function sceneFoundCount(world) {
  return world.found[world.sceneIndex].filter(Boolean).length;
}

export function sceneRemaining(world) {
  return sceneDiffCount(world) - sceneFoundCount(world);
}

// Advance the clock by dt seconds. Returns 'timeup' when the timer hits zero.
export function tick(world, dt) {
  if (world.phase !== PHASE.PLAY) return null;
  world.elapsed += dt;
  world.timeLeft = Math.max(0, world.timeLeft - dt);
  if (world.timeLeft <= 0) {
    world.phase = PHASE.TIMEUP;
    world.streak = 0;
    world.lastEvent = { kind: 'timeup' };
    return 'timeup';
  }
  return null;
}

// A click at panel coordinates (x, y) in either panel. A moving difference
// counts at the spot its animal stands on right now, in that panel.
export function clickAt(world, panel, x, y) {
  if (world.phase !== PHASE.PLAY) return null;
  const scene = SCENES[world.sceneIndex];
  const found = world.found[world.sceneIndex];
  // A click on a difference already found is free: no penalty, no event.
  for (let i = 0; i < scene.diffs.length; i++) {
    if (!found[i]) continue;
    const pos = diffPosition(world.sceneIndex, i, world.elapsed, panel === 'right');
    const d = scene.diffs[i];
    const dx = x - pos.x;
    const dy = y - pos.y;
    if (dx * dx + dy * dy <= d.r * d.r) return null;
  }
  for (let i = 0; i < scene.diffs.length; i++) {
    if (found[i]) continue;
    const pos = diffPosition(world.sceneIndex, i, world.elapsed, panel === 'right');
    const d = scene.diffs[i];
    const dx = x - pos.x;
    const dy = y - pos.y;
    if (dx * dx + dy * dy <= d.r * d.r) {
      found[i] = true;
      world.totalFound++;
      world.streak++;
      world.bestStreak = Math.max(world.bestStreak, world.streak);
      const gained = CONFIG.score.find + (world.streak - 1) * CONFIG.score.streakStep;
      world.score += gained;
      world.hintRing = -1;
      world.lastEvent = { kind: 'found', index: i, name: d.name, gained, streak: world.streak };
      if (sceneRemaining(world) === 0) {
        const bonus = Math.round(world.timeLeft) * CONFIG.score.timeBonusPerSecond;
        world.score += bonus;
        world.timeBonus += bonus;
        world.scenesCleared++;
        world.lastEvent = { kind: 'clear', bonus, scene: world.sceneIndex };
        world.phase = world.sceneIndex + 1 >= CONFIG.scenes.length ? PHASE.DONE : PHASE.CLEAR;
      }
      return world.lastEvent;
    }
  }
  // A miss: 5 seconds off the clock, the streak breaks, a small grey mark stays.
  world.timeLeft = Math.max(0, world.timeLeft - CONFIG.miss.seconds);
  world.streak = 0;
  world.missMarks.push({ x, y, panel, at: world.elapsed });
  if (world.missMarks.length > 6) world.missMarks.shift();
  world.lastEvent = { kind: 'miss', penalty: CONFIG.miss.seconds };
  if (world.timeLeft <= 0) {
    world.phase = PHASE.TIMEUP;
    world.lastEvent = { kind: 'timeup' };
  }
  return world.lastEvent;
}

// Spend a hint: ring the first difference still unfound, for 25 points.
export function useHint(world) {
  if (world.phase !== PHASE.PLAY) return null;
  if (world.hintsLeft[world.sceneIndex] <= 0) {
    world.lastEvent = { kind: 'nohint' };
    return world.lastEvent;
  }
  const index = firstUnfound(world.found[world.sceneIndex], sceneDiffCount(world));
  if (index < 0) {
    world.lastEvent = { kind: 'nohint' };
    return world.lastEvent;
  }
  world.hintsLeft[world.sceneIndex]--;
  world.score = Math.max(0, world.score - CONFIG.score.hintCost);
  world.hinted[world.sceneIndex][index] = true;
  world.hintRing = index;
  world.lastEvent = { kind: 'hint', index, name: SCENES[world.sceneIndex].diffs[index].name };
  return world.lastEvent;
}

// Advance after a cleared scene, or back to the title after the last one.
export function advance(world) {
  if (world.phase === PHASE.CLEAR) {
    startScene(world, world.sceneIndex + 1);
    return true;
  }
  if (world.phase === PHASE.TIMEUP || world.phase === PHASE.DONE) {
    world.phase = PHASE.TITLE;
    return true;
  }
  return false;
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
