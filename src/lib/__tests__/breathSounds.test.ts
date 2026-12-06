import { describe, expect, it } from '@jest/globals';
import { EXHALE_OPTIONS, INHALE_OPTIONS, cycleSound } from '../breathSounds';

describe('belly breath sounds', () => {
  it('has a sound for every inhale/exhale combination', () => {
    for (const a of INHALE_OPTIONS) for (const v of EXHALE_OPTIONS) expect(cycleSound(a, v)).toBeDefined();
  });
  it('falls back to 4-6 for unknown values', () => {
    expect(cycleSound(9, 9)).toBe(cycleSound(4, 6));
  });
});
