import { describe, expect, it } from 'vitest';

import { byteRange } from '../src/lib/byte-range';

describe('byteRange', () => {
  it.each([
    [null, null],
    ['bytes=0-1', [0, 1]], // Safari's first request
    ['bytes=0-', [0, 99]],
    ['bytes=90-500', [90, 99]],
    ['bytes=-10', [90, 99]],
    ['bytes=-500', [0, 99]],
    ['bytes=100-', 'invalid'],
    ['bytes=-0', 'invalid'],
    ['bytes=5-2', null],
    ['bytes=-', null],
    ['bytes=0-1,4-5', null],
  ])('%s of 100 bytes', (header, expected) => {
    expect(byteRange(header, 100)).toEqual(expected);
  });
});
