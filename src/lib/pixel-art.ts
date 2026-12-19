// Helpers for the seeded pixel scenes (hero sky, footer lake). Same seed, same drawing on every build.

/** A filled pixel circle: one rect per row. */
const disc = (cx: number, cy: number, r: number) =>
  Array.from({ length: r * 2 + 1 }, (_, i) => {
    const dy = i - r;
    const half = Math.round(Math.sqrt(r * r - dy * dy));
    return { x: cx - half, y: cy + dy, w: half * 2 + 1 };
  });

export function pixelArt(seed: number) {
  let s = seed;
  // mulberry32
  const rand = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (min: number, max: number) =>
    min + Math.floor(rand() * (max - min + 1));

  /** A ridge from a random walk, drawn as a staircase so it stays crisp. `bottom` is where the fill ends. */
  const ridge = (
    width: number,
    bottom: number,
    step: number,
    start: number,
    min: number,
    max: number,
  ) => {
    let h = start;
    const tops: number[] = [];
    let d = `M0 ${bottom}`;
    for (let x = 0; x <= width; x += step) {
      h = Math.min(max, Math.max(min, h + int(-2, 2)));
      tops.push(h);
      d += ` V${h} H${x + step}`;
    }
    return { d: `${d} V${bottom} Z`, tops };
  };

  return { rand, int, disc, ridge };
}
