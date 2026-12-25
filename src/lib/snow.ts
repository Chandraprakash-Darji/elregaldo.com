/** December 1 to January 6, India time. */
export function isSnowSeason(now: Date): boolean {
  const ist = new Date(now.getTime() + 5.5 * 3_600_000);
  const month = ist.getUTCMonth();
  return month === 11 || (month === 0 && ist.getUTCDate() <= 6);
}

/** One pass of snow sliding off steep spots into the lower neighbour. Changes `depth`, keeps its total. */
export function settle(depth: Float32Array, maxStep = 2): void {
  for (let i = 0; i < depth.length - 1; i++) {
    const diff = depth[i] - depth[i + 1];
    if (Math.abs(diff) <= maxStep) continue;
    const move = (diff - Math.sign(diff) * maxStep) / 2;
    depth[i] -= move;
    depth[i + 1] += move;
  }
}
