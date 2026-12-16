// Everything the player sees: header, the two panels, markers, HUD and overlays.
// Each scene's two panels are pre-rendered once to offscreen canvases (the moving
// animals and the falling snow are drawn per frame on top, so they stay alive).
import { CONFIG } from './config.js';
import { PANEL_W, PANEL_H, SCENES, diffPosition, drawMoving } from './scenes.js';
import { PHASE, sceneFoundCount, sceneDiffCount, sceneRemaining, formatTime } from './world.js';

const LEFT_X = 28;
const RIGHT_X = LEFT_X + PANEL_W + CONFIG.panel.gap;
const PANEL_TOP = CONFIG.panel.top;

export function createRenderer() {
  const cache = new Map(); // sceneIndex -> { left, right } offscreen panels
  function panels(sceneIndex) {
    let entry = cache.get(sceneIndex);
    if (!entry) {
      entry = { left: null, right: null };
      for (const [key, variant] of [['left', false], ['right', true]]) {
        const canvas = document.createElement('canvas');
        canvas.width = PANEL_W;
        canvas.height = PANEL_H;
        const ctx = canvas.getContext('2d');
        SCENES[sceneIndex].draw(ctx, variant, 0, false);
        entry[key] = canvas;
      }
      cache.set(sceneIndex, entry);
    }
    return entry;
  }

  function drawMarker(ctx, x, y, color, pulse, t) {
    const r = CONFIG.mark.radius + (pulse ? Math.sin(t * 4) * 3 : 0);
    ctx.strokeStyle = color;
    ctx.lineWidth = CONFIG.mark.lineWidth;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawPanels(ctx, world, t) {
    const sceneIndex = world.sceneIndex;
    const { left, right } = panels(sceneIndex);
    ctx.drawImage(left, LEFT_X, PANEL_TOP);
    ctx.drawImage(right, RIGHT_X, PANEL_TOP);
    // Moving animals and snow, drawn live over the pre-rendered panels.
    for (const [variant, originX] of [[false, LEFT_X], [true, RIGHT_X]]) {
      ctx.save();
      ctx.translate(originX, PANEL_TOP);
      drawMoving(ctx, sceneIndex, variant, t);
      ctx.restore();
    }
    // Panel frames and captions.
    for (const [x, label] of [[LEFT_X, 'Picture 1'], [RIGHT_X, 'Picture 2']]) {
      ctx.strokeStyle = '#f3ead8';
      ctx.lineWidth = 3;
      ctx.strokeRect(x, PANEL_TOP, PANEL_W, PANEL_H);
      ctx.fillStyle = '#f3ead8';
      ctx.font = '600 15px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(label, x + 4, PANEL_TOP - 8);
    }
    // Found markers on both panels, at each difference's current spot.
    const found = world.found[sceneIndex];
    for (let i = 0; i < found.length; i++) {
      if (!found[i]) continue;
      for (const [variant, originX] of [[false, LEFT_X], [true, RIGHT_X]]) {
        const pos = diffPosition(sceneIndex, i, t, variant);
        drawMarker(ctx, originX + pos.x, PANEL_TOP + pos.y, '#f2b13c', false, t);
      }
    }
    // Hint ring, pulsing teal, on the first difference still unfound.
    if (world.hintRing >= 0 && !found[world.hintRing]) {
      for (const [variant, originX] of [[false, LEFT_X], [true, RIGHT_X]]) {
        const pos = diffPosition(sceneIndex, world.hintRing, t, variant);
        drawMarker(ctx, originX + pos.x, PANEL_TOP + pos.y, '#2ec4b6', true, t);
      }
    }
    // Grey crosses where a click missed.
    for (const mark of world.missMarks) {
      const originX = mark.panel === 'right' ? RIGHT_X : LEFT_X;
      const x = originX + mark.x;
      const y = PANEL_TOP + mark.y;
      ctx.strokeStyle = 'rgba(240, 240, 240, 0.75)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x - 9, y - 9); ctx.lineTo(x + 9, y + 9);
      ctx.moveTo(x + 9, y - 9); ctx.lineTo(x - 9, y + 9);
      ctx.stroke();
    }
  }

  function drawHeader(ctx, world) {
    ctx.fillStyle = '#1d2b3a';
    ctx.fillRect(0, 0, CONFIG.canvas.width, CONFIG.header.height);
    ctx.fillStyle = '#f3ead8';
    ctx.font = '700 26px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('Harbour Lights', 28, 32);
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillStyle = '#c9b183';
    ctx.fillText('Spot the Difference', 28, 56);
    const scene = CONFIG.scenes[world.sceneIndex];
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f3ead8';
    ctx.font = '600 20px system-ui, sans-serif';
    ctx.fillText(scene.name, 640, 32);
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillStyle = '#c9b183';
    ctx.fillText(`Scene ${world.sceneIndex + 1} of ${CONFIG.scenes.length}`, 640, 56);
    // Timer: turns red and grows under 30 seconds.
    const urgent = world.phase === PHASE.PLAY && world.timeLeft <= 30;
    ctx.textAlign = 'right';
    ctx.fillStyle = urgent ? '#ff6b5e' : '#f3ead8';
    ctx.font = `700 ${urgent ? 30 : 26}px system-ui, sans-serif`;
    ctx.fillText(formatTime(world.timeLeft), 1000, 36);
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillStyle = '#c9b183';
    ctx.fillText('left', 1000, 58);
    ctx.fillStyle = '#f3ead8';
    ctx.font = '700 22px system-ui, sans-serif';
    ctx.fillText(`Score ${world.score}`, 1252, 32);
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillStyle = '#c9b183';
    ctx.fillText(`Hints ${world.hintsLeft[world.sceneIndex]}  ·  Streak ${world.streak}`, 1252, 56);
  }

  function drawFooter(ctx, world) {
    const y = 640;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f3ead8';
    ctx.font = '700 24px system-ui, sans-serif';
    const found = sceneFoundCount(world);
    const total = sceneDiffCount(world);
    const remain = sceneRemaining(world);
    ctx.fillText(
      `Found ${found} / ${total}  —  ${remain} ${remain === 1 ? 'difference' : 'differences'} remain`,
      640, y,
    );
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillStyle = '#c9b183';
    const event = world.lastEvent;
    let line = 'Click a difference in either picture  ·  H hint  ·  R restart  ·  M mute';
    if (event && event.kind === 'found') line = `Found: ${event.name}! +${event.gained} points (streak ${event.streak})`;
    else if (event && event.kind === 'miss') line = `Not there — ${event.penalty} seconds lost. Look closer!`;
    else if (event && event.kind === 'hint') line = `Hint: look inside the teal ring — ${event.name}.`;
    else if (event && event.kind === 'nohint') line = 'No hints left in this scene.';
    ctx.fillText(line, 640, y + 26);
  }

  function overlay(ctx, title, lines, accent) {
    ctx.fillStyle = 'rgba(16, 24, 36, 0.82)';
    ctx.fillRect(0, 0, CONFIG.canvas.width, CONFIG.canvas.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = accent;
    ctx.font = '700 44px Georgia, serif';
    ctx.fillText(title, 640, 300);
    ctx.fillStyle = '#f3ead8';
    ctx.font = '20px system-ui, sans-serif';
    lines.forEach((text, i) => ctx.fillText(text, 640, 350 + i * 32));
  }

  function drawTitle(ctx) {
    ctx.fillStyle = '#1d2b3a';
    ctx.fillRect(0, 0, CONFIG.canvas.width, CONFIG.canvas.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f2b13c';
    ctx.font = '700 58px Georgia, serif';
    ctx.fillText('Harbour Lights', 640, 170);
    ctx.fillStyle = '#f3ead8';
    ctx.font = '24px Georgia, serif';
    ctx.fillText('A spot-the-difference hunt in three hand-drawn scenes', 640, 216);
    ctx.font = '19px system-ui, sans-serif';
    ctx.fillStyle = '#c9d8e6';
    const lines = [
      'Two pictures side by side. Seven, eight, then nine differences hide between them.',
      'Click a difference in either picture to mark it. A wrong click costs 5 seconds.',
      'Some things move — the gull over the harbour, the fox in the snow — catch them where they stand.',
      'H spends a hint (−25 points), R restarts the scene, M mutes the sounds.',
    ];
    lines.forEach((text, i) => ctx.fillText(text, 640, 290 + i * 34));
    ctx.fillStyle = '#f2b13c';
    ctx.font = '700 22px system-ui, sans-serif';
    ctx.fillText('Press Enter or click to start  ·  1 / 2 / 3 jumps to a scene', 640, 480);
    ctx.fillStyle = '#c9b183';
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('Harbour Dawn  ·  The Old Bookshop  ·  Snow Cabin', 640, 520);
  }

  function draw(ctx, world, t) {
    ctx.fillStyle = '#24344a';
    ctx.fillRect(0, 0, CONFIG.canvas.width, CONFIG.canvas.height);
    if (world.phase === PHASE.TITLE) {
      drawTitle(ctx);
      return;
    }
    drawHeader(ctx, world);
    drawPanels(ctx, world, t);
    drawFooter(ctx, world);
    if (world.phase === PHASE.CLEAR) {
      const bonus = world.lastEvent && world.lastEvent.bonus ? world.lastEvent.bonus : 0;
      overlay(ctx, 'Scene clear!', [
        `${CONFIG.scenes[world.sceneIndex].name} — all differences found.`,
        `Time bonus +${bonus} points.  Score ${world.score}.`,
        'Press Enter for the next scene.',
      ], '#f2b13c');
    } else if (world.phase === PHASE.TIMEUP) {
      overlay(ctx, "Time's up!", [
        `You found ${sceneFoundCount(world)} of ${sceneDiffCount(world)} differences in ${CONFIG.scenes[world.sceneIndex].name}.`,
        `Score ${world.score}  ·  Best streak ${world.bestStreak}.`,
        'Press Enter to try again.',
      ], '#ff6b5e');
    } else if (world.phase === PHASE.DONE) {
      overlay(ctx, 'All scenes cleared!', [
        `${world.totalFound} of ${world.totalDifferences} differences found across three scenes.`,
        `Final score ${world.score}  ·  Best streak ${world.bestStreak}  ·  Time bonuses +${world.timeBonus}.`,
        'Press Enter to play again.',
      ], '#f2b13c');
    }
  }

  return { draw, panels };
}
