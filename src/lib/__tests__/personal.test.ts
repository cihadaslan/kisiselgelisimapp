import { describe, expect, it, jest } from '@jest/globals';

jest.mock('expo-speech', () => ({ speak: jest.fn(), stop: jest.fn() }));

import { builtInCategories, builtInItems } from '../defaults';
import { QUICK_MOODS, moodEmoji, moodInsight, moodSeries, moodToday } from '../mood';
import { pickWeights, prefOf } from '../personal';
import { pickRandom } from '../random';
import { cleanForSpeech, speechTextFor } from '../speech';

const at = (s: string) => new Date(s);

describe('ruh hali', () => {
  it('günlük ortalama ve bugünkü kayıt', () => {
    const moods = [
      { at: at('2026-12-11T09:00:00').toISOString(), level: 9 },
      { at: at('2026-12-11T20:00:00').toISOString(), level: 7 },
      { at: at('2026-12-09T20:00:00').toISOString(), level: 2 },
    ];
    const s = moodSeries(moods, 7, at('2026-12-11T21:00:00'));
    expect(s).toHaveLength(7);
    expect(s[6].avg).toBe(8);
    expect(s[4].avg).toBe(2);
    expect(s[5].avg).toBeNull();
    expect(moodToday(moods, at('2026-12-11T21:00:00'))?.level).toBe(9);
    expect(moodToday(moods, at('2026-12-12T08:00:00'))).toBeUndefined();
    expect(moodInsight(s)).toContain('yükselişte');
  });

  it('emoji en yakın basamağa göre seçilir', () => {
    expect(moodEmoji(9)).toBe('😄');
    expect(moodEmoji(1)).toBe(QUICK_MOODS[0].emoji);
  });
});

describe('kişiselleştirme', () => {
  it('tercih yoksa ağırlık yok', () => {
    expect(pickWeights({ moods: [] })).toBeUndefined();
  });

  it('odak kategorisi daha sık gelir', () => {
    const focus = builtInCategories[0].id;
    const weights = pickWeights({ moods: [], profile: { focus: [focus], types: [], at: '' } });
    let hits = 0;
    let seed = 1;
    const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < 400; i++) {
      const p = pickRandom({ categories: builtInCategories, builtInItems, userItems: [], weights, rand });
      if (p?.category.id === focus) hits++;
    }
    const fair = 400 / builtInCategories.length;
    expect(hits).toBeGreaterThan(fair * 1.8);
  });

  it('içerik türü eşlemesi', () => {
    expect(prefOf({ id: 'a', categoryId: 'x', type: 'quote', text: 't' })).toBe('yazi');
    expect(prefOf({ id: 'a', categoryId: 'x', type: 'youtube', videoId: 'v', title: 't' })).toBe('video');
  });
});

describe('sesli okuma', () => {
  it('metni temizler', () => {
    expect(cleanForSpeech('✨ “Ben  değerliyim” 🌟')).toBe('Ben değerliyim');
    expect(speechTextFor({ id: 'a', categoryId: 'x', type: 'quote', text: 'Söz', author: 'Rumi' })).toBe('Söz. Rumi.');
    expect(speechTextFor({ id: 'a', categoryId: 'x', type: 'youtube', videoId: 'v', title: 't' })).toBeNull();
  });
});
