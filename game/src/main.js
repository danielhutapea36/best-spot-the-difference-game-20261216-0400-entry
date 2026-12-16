// Boot, the fixed-step loop, and the built-in self-test (?selftest=1&seed=N).
// The loop steps the world at 60 Hz from real time; the self-test drives the
// same world object with scripted clicks and prints PASS/FAIL lines to the
// console, so a headless browser can verify the whole game end to end.
import { CONFIG } from './config.js';
import { seedFromUrl } from './random.js';
import { SCENES, diffPosition } from './scenes.js';
import { newWorld, startGame, startScene, tick, clickAt, useHint, advance, PHASE, sceneFoundCount, sceneDiffCount } from './world.js';
import { createRenderer } from './render.js';
import { attachInput } from './input.js';
import { createAudio } from './audio.js';
import { applyShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = seedFromUrl(location.search);
const canvas = document.getElementById('game');
canvas.width = CONFIG.canvas.width;
canvas.height = CONFIG.canvas.height;
const ctx = canvas.getContext('2d');

const world = newWorld();
const renderer = createRenderer();
const audio = createAudio();
attachInput(canvas, world, audio);

// Deterministic screenshot mode: paint one shot and stop the clock.
const shot = params.get('shot');
if (shot) {
  const ok = applyShot(world, shot);
  renderer.draw(ctx, world, world.elapsed);
  document.title = ok ? `shot:${shot}:ok` : `shot:${shot}:FAIL`;
} else {
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    const dt = Math.min(0.25, (now - last) / 1000);
    last = now;
    acc += dt;
    while (acc >= 1 / 60) {
      tick(world, 1 / 60);
      acc -= 1 / 60;
    }
    renderer.draw(ctx, world, world.elapsed);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

// --- Self-test: 14 checks over the real rules, run with ?selftest=1 ---------
export function selftest() {
  const results = [];
  const check = (name, ok) => results.push({ name, ok: !!ok });
  const clickDiff = (w, scene, index, panel) => {
    const pos = diffPosition(scene, index, w.elapsed, panel === 'right');
    return clickAt(w, panel, pos.x, pos.y);
  };

  // 1. Title boots, Enter starts scene 1 in play.
  let w = newWorld();
  check('title boots', w.phase === PHASE.TITLE);
  startGame(w);
  check('start enters play', w.phase === PHASE.PLAY && w.sceneIndex === 0 && w.timeLeft === 180);

  // 2. A real find marks the counter and pays 100.
  let ev = clickDiff(w, 0, 0, 'left');
  check('find marks and pays', ev && ev.kind === 'found' && sceneFoundCount(w) === 1 && w.score === 100);

  // 3. The same difference again is free: no double count, no penalty.
  const before = w.score;
  ev = clickDiff(w, 0, 0, 'left');
  check('already-found is free', ev === null && w.score === before && sceneFoundCount(w) === 1);

  // 4. A miss costs 5 seconds and breaks the streak.
  w.streak = 2;
  const t0 = w.timeLeft;
  ev = clickAt(w, 'left', 590, 490);
  check('miss costs 5s and streak', ev && ev.kind === 'miss' && w.timeLeft === t0 - 5 && w.streak === 0);

  // 5. The moving gull counts at the spot it stands on, in either panel.
  w.elapsed = 5;
  ev = clickDiff(w, 0, 6, 'right');
  check('moving gull counts at its spot', ev && ev.kind === 'found' && ev.name === 'flying gull');

  // 6. A hint spends one and rings the first unfound difference.
  const hints0 = w.hintsLeft[0];
  ev = useHint(w);
  check('hint spends and rings', ev && ev.kind === 'hint' && w.hintsLeft[0] === hints0 - 1 && w.hintRing === ev.index);

  // 7. Clearing scene 1 pays a time bonus and opens the next scene.
  for (let i = 1; i < 7; i++) clickDiff(w, 0, i, 'left');
  check('clear pays time bonus', w.phase === PHASE.CLEAR && w.timeBonus > 0);
  advance(w);
  check('advance opens scene 2', w.phase === PHASE.PLAY && w.sceneIndex === 1 && w.timeLeft === 150);

  // 8. All three scenes carry their differences: 7, 8 and 9.
  check('scenes carry 7/8/9', SCENES[0].diffs.length === 7 && SCENES[1].diffs.length === 8 && SCENES[2].diffs.length === 9);

  // 9. Scene 3's fox counts at its spot too.
  startScene(w, 2);
  w.elapsed = 45;
  ev = clickDiff(w, 2, 8, 'left');
  check('moving fox counts at its spot', ev && ev.kind === 'found' && ev.name === 'fox');

  // 10. The timer counts down and time-up ends the scene.
  startScene(w, 1);
  tick(w, 149);
  check('timer counts down', w.timeLeft === 1 && w.phase === PHASE.PLAY);
  tick(w, 1);
  check('time-up ends the scene', w.phase === PHASE.TIMEUP);

  // 11. A full game: three clears reach DONE with the right totals.
  startGame(w);
  for (let s = 0; s < 3; s++) {
    for (let i = 0; i < sceneDiffCount(w); i++) clickDiff(w, s, i, 'left');
    if (w.phase === PHASE.CLEAR) advance(w);
  }
  check('full game reaches DONE', w.phase === PHASE.DONE && w.totalFound === 24 && w.scenesCleared === 3);

  // 12. Deterministic pre-render: two renders of the same scene match pixel for pixel.
  const a = document.createElement('canvas');
  a.width = 600; a.height = 500;
  const b = document.createElement('canvas');
  b.width = 600; b.height = 500;
  SCENES[1].draw(a.getContext('2d'), false, 0, false);
  SCENES[1].draw(b.getContext('2d'), false, 0, false);
  const da = a.getContext('2d').getImageData(0, 0, 600, 500).data;
  const db = b.getContext('2d').getImageData(0, 0, 600, 500).data;
  let same = da.length === db.length;
  for (let i = 0; same && i < da.length; i++) if (da[i] !== db[i]) same = false;
  check('deterministic pre-render', same);

  const passed = results.filter((r) => r.ok).length;
  const lines = results.map((r) => `${r.ok ? 'PASS' : 'FAIL'} ${r.name}`);
  lines.push(`SELFTEST ${passed}/${results.length} ${passed === results.length ? 'PASS' : 'FAIL'}`);
  console.log(lines.join('\n'));
  document.title = `selftest:${passed}/${results.length}`;
  window.__selftest = lines.join('\n');
  return passed === results.length;
}

if (params.get('selftest') === '1') {
  // Let the first frame paint, then run the checks.
  requestAnimationFrame(() => setTimeout(selftest, 50));
}
