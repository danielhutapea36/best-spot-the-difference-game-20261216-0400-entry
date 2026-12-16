[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/danielhutapea36/best-spot-the-difference-game-20261216-0400-entry/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/danielhutapea36/best-spot-the-difference-game-20261216-0400-entry/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Entry for the [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400) bounty on make.fun.

# Harbour Lights — Spot the Difference

A spot-the-difference hunt in three original scenes, drawn entirely in code
(no image or audio files, no libraries, no network at play time).

## The game

Two near-identical pictures side by side. Click a difference in either
picture to ring it in gold. A wrong click costs 5 seconds and breaks your
streak; a hint (H) rings the first difference still unfound for 25 points.

- **Harbour Dawn** — 7 differences, 3:00. A fishing harbour at first light.
  The gull over the harbour commutes between the mast top and the buoy: catch
  it where it stands, in either picture.
- **The Old Bookshop** — 8 differences, 2:30. Shelves, a cat asleep on the
  sill, a clock, a teapot, a ladder.
- **Snow Cabin** — 9 differences, 2:30. A cabin in the snow at night. The fox
  pads between the pine and the cabin door; the snow keeps falling.

Scoring: +100 per find, +10 per streak step, +2 per second left as a time
bonus when a scene clears. Three hints per scene. Keyboard: Enter start /
advance, H hint, R restart scene, M mute, 1/2/3 jump to a scene, Esc title.
Sounds are synthesised with WebAudio — no audio files.

## How it is built

Plain static files under `game/`, ES modules, no build step. One module per
concern, named for what it does:

- `game/src/config.js` — every number the game plays by
- `game/src/random.js` — seeded RNG (`?seed=`), so a scene renders the same
  way every run
- `game/src/scenes.js` — the three scenes, each one draw function painting
  both panels, plus the moving gull and fox
- `game/src/world.js` — state and rules only: timer, score, hints, streaks,
  win / time-up flow
- `game/src/render.js` — header, panels (pre-rendered once, moving animals
  drawn live on top), markers, HUD, overlays
- `game/src/input.js` — mouse + keyboard, panel geometry in one place
- `game/src/audio.js` — synthesised sounds
- `game/src/shots.js` — deterministic screenshot scenes, driven through the
  real rules (`?shot=cover|second|third|win&seed=N`)
- `game/src/main.js` — boot, 60 Hz loop, and a 15-check self-test
  (`?selftest=1&seed=N`)

`main.ts` (Node 22, stdlib only) copies `game/` and `screenshots/` to
`/output` and writes `dossier.json` with the kit's vendored
`vendor/makefun-game.ts` (unchanged). `serve.ts` is a tiny static server for
local play: `node serve.ts`, then http://localhost:8080.

## Verification (this session)

- `?selftest=1&seed=7` — **SELFTEST 15/15 PASS** (title boot, find, free
  re-click, miss −5s, moving gull and fox, hint, clear + time bonus, advance,
  7/8/9 differences, timer countdown, time-up, full game to DONE with 24
  finds, deterministic pre-render).
- Real-click play test (Playwright + system Chrome): Enter starts, a real
  mouse click on the sun marks Found 1/7, a wrong click leaves the counter,
  H spends a hint. No console or page errors.
- Screenshots — fresh renders from this build, 1280×720 JPEG, **byte-identical
  across two runs**:
  - `1-cover.jpg` (70,620 bytes) — Harbour Dawn, 3 of 7 found, 4 remain
  - `2-second.jpg` (77,362 bytes) — Bookshop, 5 of 8 found, 3 remain
  - `3-third.jpg` (73,072 bytes) — Snow Cabin, 2 of 9 found + teal hint ring
  - `4-win.jpg` (49,220 bytes) — Harbour Dawn, all 7 found, "Scene clear!"
- `MAKEFUN_OUTPUT_DIR=out node main.ts` — exit 0, dossier written; two runs
  byte-identical: dossier sha256
  `40404c18e63fd3f1fb55640a7493a4e144051a52a15d5a0413974f1f244202d7`,
  411,694 bytes, 4 screenshots.

## Fixes made during verification (this session)

1. Clicking an already-found difference counted as a miss (−5s). The rules
   now return it free before the miss branch.
2. The hint ring pulsed off `performance.now()`, so the cabin screenshot
   varied run to run. It now pulses off the game clock, which is fixed in
   screenshot mode — all four shots are byte-identical across runs.

## Sources and decisions

- Original work, written fresh in this session from the kit's RULES.txt and
  the competition requirements. No previous edition's entry was read or
  copied; the three scenes, names and art are new.
- No libraries: the game is small enough that hand-rolled canvas code keeps
  the dossier short and every line authored.
- The moving differences (gull, fox) exist so the hunt stays alive after the
  static differences are learned, and so a screenshot can show a difference
  that is a moment in time, not just a missing object.
- Determinism was treated as a feature, not a test nicety: seeded RNG, no
  `Math.random` in anything the player sees, a fixed clock in screenshot
  mode, and the hint ring on the game clock.
