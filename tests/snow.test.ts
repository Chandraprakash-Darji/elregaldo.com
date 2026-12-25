import { describe, expect, it } from 'vitest';

import { isSnowSeason, settle } from '../src/lib/snow';

describe('isSnowSeason', () => {
  it.each([
    ['2026-11-30T18:00:00Z', false],
    ['2026-11-30T19:00:00Z', true], // already December 1 in India
    ['2026-12-25T12:00:00Z', true],
    ['2026-12-31T18:29:00Z', true],
    ['2026-12-31T18:30:00Z', false],
    ['2027-01-03T12:00:00Z', false],
    ['2027-07-01T00:00:00Z', false],
  ])('%s -> %s', (date, expected) => {
    expect(isSnowSeason(new Date(date))).toBe(expected);
  });
});

describe('settle', () => {
  it('flattens a spike without losing snow', () => {
    const depth = new Float32Array([0, 0, 12, 0, 0]);
    for (let i = 0; i < 50; i++) settle(depth);
    expect(depth.reduce((a, b) => a + b)).toBeCloseTo(12, 3);
    for (let i = 0; i < 4; i++)
      expect(Math.abs(depth[i] - depth[i + 1])).toBeLessThan(2.1);
  });
});
