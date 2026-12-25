import { describe, expect, it } from 'vitest';

import { drops, DROPS_END, timeLeft } from '../src/data/drops';
import { isSnowSeason } from '../src/lib/snow';

const india = (ms: number) =>
  new Date(ms).toLocaleString('en-GB', { timeZone: 'Asia/Kolkata' });

describe('christmas drops', () => {
  it('opens one a day at 8:30 pm in India, December 25 to 29', () => {
    expect(drops.map((d) => india(d.opensAt))).toEqual(
      [25, 26, 27, 28, 29].map((day) => `${day}/12/2026, 20:30:00`),
    );
  });

  it('ends together with the snow, at midnight after the last drop', () => {
    expect(india(DROPS_END)).toBe('30/12/2026, 00:00:00');
    expect(isSnowSeason(new Date(DROPS_END - 1))).toBe(true);
    expect(isSnowSeason(new Date(DROPS_END))).toBe(false);
  });

  it('formats the time left', () => {
    expect(timeLeft(11_109_000)).toBe('3h 05m 09s');
    expect(timeLeft(-5)).toBe('0h 00m 00s');
  });
});
