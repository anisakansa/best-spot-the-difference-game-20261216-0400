// Deterministic seeded randomness (mulberry32). The whole game state — which
// differences a level hides, where the stars sit, how the crowd is dressed —
// derives from seeds, never from Math.random or the clock, so every level is
// reproducible and fair to replay.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffleSeeded(items, seed) {
  const rand = mulberry32(seed);
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

// Pick `count` differences for a level, spread across the scene so markers
// never clump: greedy over a seeded shuffle with a minimum separation that
// relaxes only if the pool runs dry.
export function pickSpread(pool, count, seed) {
  const order = shuffleSeeded(pool, seed);
  for (const minDist of [120, 95, 70, 0]) {
    const picked = [];
    for (const item of order) {
      if (picked.length >= count) break;
      const far = picked.every((p) => Math.hypot(p.x - item.x, p.y - item.y) >= minDist);
      if (far) picked.push(item);
    }
    if (picked.length >= count) return picked;
  }
  return order.slice(0, count);
}
