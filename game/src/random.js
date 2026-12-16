// Seeded randomness (mulberry32) so a scene renders the same way every run.
// The seed comes from ?seed= in the URL and defaults to 7; the game never uses
// Math.random for anything the player can see, so screenshots are reproducible.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seedFromUrl(search) {
  const params = new URLSearchParams(search);
  const raw = Number(params.get('seed'));
  return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 7;
}

// A tiny deterministic pick: the first item of a list, never a random one, so a
// hint always rings the same (first unfound) difference.
export function firstUnfound(found, total) {
  for (let i = 0; i < total; i++) if (!found[i]) return i;
  return -1;
}
