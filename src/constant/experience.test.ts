import { describe, expect, it } from 'vitest';
import { experience, tenure } from './experience';

// Expected values are what x.com shows for the same roles in Dec 2026.
describe('tenure', () => {
  const dec2026 = new Date(2026, 11, 13);
  const at = (company: string) =>
    experience.find((role) => role.company === company)!;
  it('counts a current role up to this month', () => {
    expect(tenure(at('Pixelwand'), dec2026)).toBe('4 yrs 4 mos');
    expect(tenure(at('Timebase'), dec2026)).toBe('5 yrs 11 mos');
  });
  it('includes the last month of a finished role', () => {
    expect(tenure(at('ValueMetrix'), dec2026)).toBe('1 yr 9 mos');
  });
});
