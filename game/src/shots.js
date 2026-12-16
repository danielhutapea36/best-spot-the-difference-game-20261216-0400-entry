// Deterministic screenshot scenes, driven through the real rules: start a
// scene, set its clock, click the differences through clickAt, and let the
// renderer paint the result. ?shot=cover|second|third|win&seed=N picks one;
// the driver screenshots the canvas right after. No Math.random anywhere, so
// two runs of the same shot render byte-identical pixels.
import { CONFIG } from './config.js';
import { SCENES, diffPosition } from './scenes.js';
import { startGame, clickAt, useHint } from './world.js';

export function applyShot(world, name) {
  const shot = CONFIG.shots[name];
  if (!shot) return false;
  startGame(world);
  // Jump straight to the shot's scene (a fresh game starts on scene 0).
  if (shot.scene > 0) {
    world.sceneIndex = shot.scene;
    world.phase = 'play';
    world.timeLeft = CONFIG.scenes[shot.scene].seconds;
    world.elapsed = 0;
  }
  world.elapsed = shot.elapsed;
  world.timeLeft = CONFIG.scenes[shot.scene].seconds - shot.elapsed;
  const found = [];
  for (const index of shot.found) {
    // Click the left panel's copy of the difference, exactly as a player would.
    const pos = diffPosition(shot.scene, index, world.elapsed, false);
    const event = clickAt(world, 'left', pos.x, pos.y);
    if (event && (event.kind === 'found' || event.kind === 'clear')) found.push(index);
  }
  if (shot.hint >= 0) useHint(world);
  return found.length === shot.found.length;
}

// The shot names, in the order the screenshots/ files are taken.
export function shotNames() {
  return ['cover', 'second', 'third', 'win'];
}
