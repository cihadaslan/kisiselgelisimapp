import { describe, expect, it } from '@jest/globals';
import { builtInCategories, builtInItems, defaultAppData } from '../defaults';
import { makeDiscoverItem, pickRandom } from '../random';
import type { Category } from '../../types';

const seq = (...values: number[]) => {
  let i = 0;
  return () => values[i++ % values.length];
};

describe('pickRandom', () => {
  it('her zaman açık bir kategoriden içerik seçer', () => {
    const categories = builtInCategories.map((c, idx) => ({ ...c, enabled: idx === 0 }));
    for (let n = 0; n < 50; n++) {
      const pick = pickRandom({ categories, builtInItems, userItems: [] });
      expect(pick?.category.id).toBe(categories[0].id);
      expect(pick?.item.categoryId).toBe(categories[0].id);
    }
  });

  it('odak kategorisi verildiğinde yalnızca ondan seçer', () => {
    const { categories } = defaultAppData();
    const focus = categories[3].id;
    for (let n = 0; n < 30; n++) {
      expect(pickRandom({ categories, builtInItems, userItems: [], focusId: focus })?.category.id).toBe(focus);
    }
  });

  it('açık kategori yoksa null döner', () => {
    const categories = builtInCategories.map((c) => ({ ...c, enabled: false }));
    expect(pickRandom({ categories, builtInItems, userItems: [] })).toBeNull();
  });

  it('bir önceki içeriği tekrar göstermez', () => {
    const cat: Category = { id: 'x', name: 'X', emoji: '⭐', color: '#000000', keywords: [], enabled: true, builtIn: false };
    const items = [
      { id: 'a', categoryId: 'x', type: 'quote' as const, text: 'A' },
      { id: 'b', categoryId: 'x', type: 'quote' as const, text: 'B' },
    ];
    for (let n = 0; n < 20; n++) {
      expect(pickRandom({ categories: [cat], builtInItems: items, userItems: [], previousId: 'a' })?.item.id).toBe('b');
    }
  });

  it('içeriği olmayan yeni kategori için anahtar kelimeyle keşif kartı üretir', () => {
    const cat: Category = { id: 'sabir', name: 'Sabır', emoji: '🌱', color: '#16A34A', keywords: ['sabır'], enabled: true, builtIn: false };
    const pick = pickRandom({ categories: [cat], builtInItems, userItems: [], rand: seq(0.1) });
    expect(pick?.item.type).toBe('discover');
    expect(makeDiscoverItem({ ...cat, keywords: [] }, Math.random)).toBeNull();
  });
});

describe('varsayılan içerik', () => {
  it('her kategoride en az bir video ve bir yazı vardır', () => {
    for (const c of builtInCategories) {
      const items = builtInItems.filter((i) => i.categoryId === c.id);
      expect(items.some((i) => i.type === 'youtube')).toBe(true);
      expect(items.some((i) => i.type === 'quote' || i.type === 'text')).toBe(true);
    }
  });
});
