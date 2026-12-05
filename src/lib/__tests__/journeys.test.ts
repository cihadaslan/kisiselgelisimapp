import { describe, expect, it } from '@jest/globals';
import { defaultAppData } from '../defaults';
import { JOURNEYS, JOURNEY_LENGTH, startJourney, stopJourney, toggleJourneyDay, unlockedDay } from '../journeys';
import { dailyItem, widgetProps } from '../../widget/widgetContent';

describe('journeys', () => {
  it('has 21 days for every built-in category', () => {
    const data = defaultAppData();
    expect(JOURNEYS).toHaveLength(data.categories.length);
    for (const j of JOURNEYS) {
      expect(j.days).toHaveLength(JOURNEY_LENGTH);
      expect(data.categories.some((c) => c.id === j.categoryId)).toBe(true);
    }
  });

  it('unlocks one day per calendar day, capped at 21', () => {
    expect(unlockedDay('2026-12-01', new Date(2026, 11, 1, 23))).toBe(1);
    expect(unlockedDay('2026-12-01', new Date(2026, 11, 3, 8))).toBe(3);
    expect(unlockedDay('2026-12-01', new Date(2027, 1, 1))).toBe(21);
  });

  it('starts, toggles and stops a journey', () => {
    let data = startJourney(defaultAppData(), 'oz-sevgi', new Date(2026, 11, 5));
    expect(data.journeys['oz-sevgi']).toEqual({ start: '2026-12-05', done: [] });
    data = toggleJourneyDay(data, 'oz-sevgi', 2);
    data = toggleJourneyDay(data, 'oz-sevgi', 1);
    expect(data.journeys['oz-sevgi'].done).toEqual([1, 2]);
    data = toggleJourneyDay(data, 'oz-sevgi', 2);
    expect(data.journeys['oz-sevgi'].done).toEqual([1]);
    expect(stopJourney(data, 'oz-sevgi').journeys).toEqual({});
  });
});

describe('widget content', () => {
  it('keeps the same item through a day and gives text', () => {
    const data = defaultAppData();
    const a = dailyItem(data, new Date(2026, 11, 5, 8));
    const b = dailyItem(data, new Date(2026, 11, 5, 22));
    expect(a?.id).toBe(b?.id);
    expect(widgetProps(data, a).text.length).toBeGreaterThan(0);
    expect(dailyItem(data, new Date(2026, 11, 5), 1)?.id).not.toBe(a?.id);
  });

  it('handles no enabled categories', () => {
    const data = defaultAppData();
    const off = { ...data, categories: data.categories.map((c) => ({ ...c, enabled: false })) };
    expect(dailyItem(off)).toBeNull();
    expect(widgetProps(off, null).text).toMatch(/kategori/);
  });
});
