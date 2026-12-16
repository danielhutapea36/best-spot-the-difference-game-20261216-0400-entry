// Harbour Lights — every number the game plays by. One place to tune the hunt.
export const CONFIG = {
  canvas: { width: 1280, height: 720 },
  // Two picture panels, side by side, with a header above and a footer below.
  panel: { width: 600, height: 500, gap: 24, top: 96 },
  header: { height: 72 },
  footer: { height: 56 },
  // Points: a find is worth 100, each step of a no-miss streak adds 10 more.
  score: { find: 100, streakStep: 10, hintCost: 25, timeBonusPerSecond: 2 },
  // Wrong clicks cost 5 seconds and break the streak.
  miss: { seconds: 5 },
  hintsPerScene: 3,
  // A found difference gets a warm gold ring; a hint ring is teal and pulses.
  mark: { radius: 26, lineWidth: 5 },
  scenes: [
    { id: 'harbour', name: 'Harbour Dawn', differences: 7, seconds: 180 },
    { id: 'bookshop', name: 'The Old Bookshop', differences: 8, seconds: 150 },
    { id: 'cabin', name: 'Snow Cabin', differences: 9, seconds: 150 },
  ],
  // Screenshot driver scenes: which finds each shot shows, and the fixed clock.
  shots: {
    cover: { scene: 0, found: [0, 1, 2], elapsed: 42, hint: -1 },
    second: { scene: 1, found: [0, 1, 2, 3, 4], elapsed: 61, hint: -1 },
    third: { scene: 2, found: [0, 1], elapsed: 33, hint: 2 },
    win: { scene: 0, found: [0, 1, 2, 3, 4, 5, 6], elapsed: 118, hint: -1 },
  },
};
