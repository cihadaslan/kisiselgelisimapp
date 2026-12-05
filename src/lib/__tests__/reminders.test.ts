import { describe, expect, it } from '@jest/globals';
import { builtInCategories, builtInItems, defaultReminders } from '../defaults';
import { dailyMinutes, formatTime, notifiableItems, notificationText, parseTime, rotation, upcomingDates } from '../reminders';

describe('saat yardımcıları', () => {
  it('saatleri ayrıştırır ve biçimlendirir', () => {
    expect(parseTime('09:30')).toBe(570);
    expect(parseTime('24:00')).toBeNull();
    expect(parseTime('abc')).toBeNull();
    expect(formatTime(570)).toBe('09:30');
    expect(formatTime(-15)).toBe('23:45');
  });

  it('belirli saatleri ve aralıkları birleştirir', () => {
    const s = { ...defaultReminders(), enabled: true, times: ['21:00', '09:00'], intervalHours: 3, windowStart: '09:00', windowEnd: '18:00' };
    expect(dailyMinutes(s).map(formatTime)).toEqual(['09:00', '12:00', '15:00', '18:00', '21:00']);
  });

  it('gece yarısını geçen pencereyi destekler', () => {
    const s = { ...defaultReminders(), times: [], intervalHours: 2, windowStart: '22:00', windowEnd: '02:00' };
    expect(dailyMinutes(s).map(formatTime)).toEqual(['00:00', '02:00', '22:00']);
  });
});

describe('upcomingDates', () => {
  const now = new Date(2026, 11, 5, 10, 0, 0);
  it('kapalıyken boş döner', () => {
    expect(upcomingDates({ ...defaultReminders(), enabled: false }, now)).toEqual([]);
  });
  it('geçmiş saatleri atlar ve sıralı üretir', () => {
    const d = upcomingDates({ ...defaultReminders(), enabled: true, times: ['09:00', '21:00'] }, now, 2);
    expect(d.map((x) => `${x.getDate()} ${formatTime(x.getHours() * 60 + x.getMinutes())}`)).toEqual([
      '5 21:00', '6 09:00', '6 21:00', '7 09:00', '7 21:00',
    ]);
  });
  it('en fazla sınırı uygular', () => {
    expect(upcomingDates({ ...defaultReminders(), enabled: true, times: [], intervalHours: 1, windowStart: '00:00', windowEnd: '23:00' }, now, 30, 50)).toHaveLength(50);
  });
});

describe('içerik seçimi', () => {
  const cats = builtInCategories.map((c) => ({ ...c }));
  const items = notifiableItems(cats, builtInItems, []);

  it('yalnızca yazı tabanlı içerikleri alır', () => {
    expect(items.length).toBeGreaterThan(10);
    expect(items.every((i) => ['quote', 'text', 'image'].includes(i.type))).toBe(true);
  });

  it('kapalı kategorileri dışarıda bırakır', () => {
    const off = cats.map((c, i) => ({ ...c, enabled: i === 0 }));
    expect(notifiableItems(off, builtInItems, []).every((i) => i.categoryId === cats[0].id)).toBe(true);
  });

  it('tümü gösterilmeden tekrar etmez ve arka arkaya aynısı gelmez', () => {
    const r = rotation(items, items.length * 3);
    expect(new Set(r.slice(0, items.length).map((i) => i.id)).size).toBe(items.length);
    for (let i = 1; i < r.length; i++) expect(r[i].id).not.toBe(r[i - 1].id);
  });

  it('bildirim metni üretir', () => {
    const q = items.find((i) => i.type === 'quote')!;
    const t = notificationText(q, cats.find((c) => c.id === q.categoryId));
    expect(t.title).toContain(cats.find((c) => c.id === q.categoryId)!.name);
    expect(t.body.length).toBeGreaterThan(5);
  });
});
