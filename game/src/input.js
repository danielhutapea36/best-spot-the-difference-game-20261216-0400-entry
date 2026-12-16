// Mouse and keyboard input: clicks map to panel coordinates, keys drive the
// menus. Panel geometry lives here alone so clicks and rendering never drift.
import { CONFIG } from './config.js';
import { PANEL_W, PANEL_H } from './scenes.js';
import { PHASE, clickAt, useHint, advance, startGame, startScene } from './world.js';

const LEFT_X = 28;
const RIGHT_X = LEFT_X + PANEL_W + CONFIG.panel.gap;
const PANEL_TOP = CONFIG.panel.top;

export function panelFromPoint(x, y) {
  if (y < PANEL_TOP || y > PANEL_TOP + PANEL_H) return null;
  if (x >= LEFT_X && x <= LEFT_X + PANEL_W) return { panel: 'left', x: x - LEFT_X, y: y - PANEL_TOP };
  if (x >= RIGHT_X && x <= RIGHT_X + PANEL_W) return { panel: 'right', x: x - RIGHT_X, y: y - PANEL_TOP };
  return null;
}

export function attachInput(canvas, world, audio) {
  function handleClick(clientX, clientY) {
    audio.unlock();
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;
    if (world.phase === PHASE.TITLE) {
      startGame(world);
      audio.found();
      return;
    }
    if (world.phase === PHASE.CLEAR || world.phase === PHASE.TIMEUP || world.phase === PHASE.DONE) {
      advance(world);
      return;
    }
    const hit = panelFromPoint(x, y);
    if (!hit) return;
    const event = clickAt(world, hit.panel, hit.x, hit.y);
    if (!event) return;
    if (event.kind === 'found') audio.found();
    else if (event.kind === 'miss') audio.miss();
    else if (event.kind === 'clear') audio.clear();
    else if (event.kind === 'timeup') audio.timeup();
  }

  canvas.addEventListener('click', (e) => handleClick(e.clientX, e.clientY));

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const key = e.key.toLowerCase();
    audio.unlock();
    if (key === 'enter' || key === ' ') {
      e.preventDefault();
      if (world.phase === PHASE.TITLE) startGame(world);
      else advance(world);
      return;
    }
    if (key === 'm') {
      world.muted = !world.muted;
      audio.setMuted(world.muted);
      return;
    }
    if (world.phase !== PHASE.PLAY) return;
    if (key === 'h') {
      const event = useHint(world);
      if (event && event.kind === 'hint') audio.hint();
    } else if (key === 'r') {
      startScene(world, world.sceneIndex);
    } else if (key === '1' || key === '2' || key === '3') {
      startScene(world, Number(key) - 1);
    } else if (key === 'escape') {
      world.phase = PHASE.TITLE;
    }
  });
}
