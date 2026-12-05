import { describe, expect, it } from '@jest/globals';
import { builtInCategories } from '../defaults';
import { LEVELS, levelOf, nextLevel } from '../frequency';

describe('frekans basamakları', () => {
  it('sıralı ve eksiksiz', () => {
    expect(LEVELS.map((l) => l.level)).toEqual(LEVELS.map((_, i) => i + 1));
  });
  it('bir üst basamağı verir, en üstte kalır', () => {
    expect(nextLevel(2).level).toBe(3);
    expect(nextLevel(LEVELS.length).level).toBe(LEVELS.length);
    expect(levelOf(99)).toBeUndefined();
  });
  it('önerilen kategoriler mevcut', () => {
    const ids = new Set(builtInCategories.map((c) => c.id));
    expect(LEVELS.every((l) => ids.has(l.categoryId))).toBe(true);
  });
});
