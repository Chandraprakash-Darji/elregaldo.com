import { expect, test } from 'vitest';
import { commandScore } from '../src/lib/command-score';

// Expected values come from cmdk 1.1.1's own commandScore, which this replaces.
test('ranks like cmdk', () => {
  expect(commandScore('Kubernetes finally clicked', 'Kube')).toBe(0.99);
  expect(commandScore('Learn Vim motions', 'vim')).toBeCloseTo(0.8909109, 7);
  expect(commandScore('writings', 'wrt')).toBeCloseTo(0.1681317, 7);
  expect(commandScore('abc', 'acb')).toBe(0.1);
  expect(commandScore('frames', 'xyz')).toBe(0);
});
