import { describe, expect, it } from '@jest/globals';
import { backfillActivity, bestStreak, currentStreak, logActivity, summaryLines, weekSummary } from '../activity';
import { defaultAppData } from '../defaults';
import { mergeWithDefaults } from '../data';

const day = (s: string) => new Date(`${s}T10:00:00`);

describe('etkinlik ve seri', () => {
  it('etkinlik günlük olarak sayılır', () => {
    let d = logActivity(defaultAppData(), 'nefes', day('2026-12-10'));
    d = logActivity(d, 'nefes', day('2026-12-10'));
    d = logActivity(d, 'ilham', day('2026-12-11'));
    expect(d.activity['2026-12-10']).toEqual({ nefes: 2 });
    expect(d.activity['2026-12-11']).toEqual({ ilham: 1 });
  });

  it('seri bugün boşsa dünden sayar, boşlukta kırılır', () => {
    const a = { '2026-12-07': { ilham: 1 }, '2026-12-09': { nefes: 1 }, '2026-12-10': { kanit: 1 } };
    expect(currentStreak(a, day('2026-12-10'))).toBe(2);
    expect(currentStreak(a, day('2026-12-11'))).toBe(2);
    expect(currentStreak(a, day('2026-12-12'))).toBe(0);
    expect(bestStreak(a)).toBe(2);
  });

  it('ay sonu geçişinde seri devam eder', () => {
    const a = { '2026-11-30': { ilham: 1 }, '2026-12-01': { ilham: 1 } };
    expect(currentStreak(a, day('2026-12-01'))).toBe(2);
    expect(bestStreak(a)).toBe(2);
  });

  it('haftalık özet son 7 günü toplar', () => {
    const a = { '2026-12-04': { nefes: 5 }, '2026-12-05': { nefes: 1, kanit: 2 }, '2026-12-11': { sabah: 1 } };
    const w = weekSummary(a, day('2026-12-11'));
    expect(w.days).toHaveLength(7);
    expect(w.days[6].key).toBe('2026-12-11');
    expect(w.activeDays).toBe(2);
    expect(w.totals.nefes).toBe(1);
    expect(w.totals.kanit).toBe(2);
    expect(summaryLines(w.totals)).toEqual(['☀️ 1 sabah rutini', '🌬️ 1 kez nefes egzersizi', '📔 2 kanıt yazdın']);
  });

  it('eski veriden geçmiş çıkarılır', () => {
    const a = backfillActivity([{ id: 'e', at: day('2026-12-01').toISOString(), text: 'x' }], [{ date: '2026-12-02', text: 'n', done: false }], []);
    expect(a['2026-12-01']).toEqual({ kanit: 1 });
    expect(a['2026-12-02']).toEqual({ niyet: 1 });
    const { activity, gratitude, settings, ...old } = defaultAppData();
    void activity;
    void gratitude;
    void settings;
    const merged = mergeWithDefaults({ ...old, evidence: [{ id: 'e', at: day('2026-12-01').toISOString(), text: 'x' }] } as never, defaultAppData());
    expect(merged.activity['2026-12-01']).toEqual({ kanit: 1 });
    expect(merged.settings.routineReminders).toBe(true);
  });
});
