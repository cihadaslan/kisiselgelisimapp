import { describe, expect, it } from '@jest/globals';
import { defaultAppData } from '../defaults';
import { routineNotifications } from '../reminders';
import { completeRoutine, dailyPick, routineDone, setGratitude, suggestedRoutine, todayGratitude } from '../routine';

const at = (s: string) => new Date(s);

describe('rutinler', () => {
  it('saate göre sabah/akşam önerilir', () => {
    expect(suggestedRoutine(at('2026-12-11T08:00:00'))).toBe('sabah');
    expect(suggestedRoutine(at('2026-12-11T19:00:00'))).toBe('aksam');
  });

  it('rutin günde bir kez sayılır', () => {
    const now = at('2026-12-11T08:00:00');
    let d = completeRoutine(defaultAppData(), 'sabah', now);
    d = completeRoutine(d, 'sabah', now);
    expect(routineDone(d, 'sabah', now)).toBe(true);
    expect(routineDone(d, 'aksam', now)).toBe(false);
    expect(d.activity['2026-12-11']).toEqual({ sabah: 1 });
  });

  it('şükran kaydedilir ve boşlar atılır', () => {
    const now = at('2026-12-11T21:00:00');
    let d = setGratitude(defaultAppData(), ['Ailem', ' ', 'Güneş'], now);
    d = setGratitude(d, ['Ailem', 'Çay', 'Güneş'], now);
    expect(todayGratitude(d, now)).toEqual(['Ailem', 'Çay', 'Güneş']);
    expect(d.gratitude).toHaveLength(1);
    expect(d.activity['2026-12-11']).toEqual({ sukran: 1 });
  });

  it('günlük seçim gün içinde sabittir', () => {
    const list = ['a', 'b', 'c', 'd', 'e'];
    expect(dailyPick(list, at('2026-12-11T08:00:00'))).toBe(dailyPick(list, at('2026-12-11T22:00:00')));
    expect(dailyPick([], at('2026-12-11T08:00:00'))).toBeUndefined();
  });

  it('rutin ve haftalık özet bildirimleri planlanır', () => {
    const s = { ...defaultAppData().settings };
    const now = at('2026-12-11T09:00:00'); // Cuma
    const list = routineNotifications(s, now, 7);
    expect(list[0].open).toBe('aksam'); // bugünün sabahı geçti
    expect(list.filter((n) => n.open === 'ozet')).toHaveLength(1);
    expect(list.find((n) => n.open === 'ozet')!.date.getDay()).toBe(0);
    expect(routineNotifications({ ...s, routineReminders: false, weeklySummary: false }, now, 7)).toHaveLength(0);
  });
});
