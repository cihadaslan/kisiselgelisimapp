import { describe, expect, it } from '@jest/globals';
import { defaultAppData } from '../defaults';
import { parseItems } from '../remote';
import { SERIES, completePart, isSeriesComplete, unlockedPart } from '../series';

const at = (s: string) => new Date(s);

describe('mini seriler', () => {
  it('her seri 5-7 bölüm ve dolu metin', () => {
    expect(SERIES.length).toBeGreaterThanOrEqual(4);
    for (const s of SERIES) {
      expect(s.parts.length).toBeGreaterThanOrEqual(5);
      expect(s.parts.length).toBeLessThanOrEqual(7);
      for (const p of s.parts) expect(p.title && p.body && p.exercise).toBeTruthy();
    }
  });

  it('günde bir bölüm açılır', () => {
    const s = SERIES[0];
    const d1 = at('2026-12-11T09:00:00');
    expect(unlockedPart(s, undefined, d1)).toBe(0);
    let d = completePart(defaultAppData(), s.id, 0, d1);
    expect(unlockedPart(s, d.series[s.id], d1)).toBe(0);
    expect(unlockedPart(s, d.series[s.id], at('2026-12-12T07:00:00'))).toBe(1);
    // sırayı atlayamaz
    expect(completePart(d, s.id, 2, d1)).toBe(d);
    for (let i = 1; i < s.parts.length; i++) d = completePart(d, s.id, i, d1);
    expect(isSeriesComplete(s, d.series[s.id])).toBe(true);
    expect(d.activity['2026-12-11'].seri).toBe(s.parts.length);
  });
});

describe('taslak ve tekrar ayıklama', () => {
  it('TASLAK satırlar ve tekrarlar gösterilmez', () => {
    const csv = [
      'id,kategori,tur,baslik,metin,yazar,video_id,kisa,gorsel,aktif,eklenme,kaynak',
      'a,oz-deger,soz,,Ben değerliyim.,,,,,EVET,,',
      'b,oz-deger,soz,,ben DEĞERLİYİM,,,,,,,',
      'c,oz-deger,soz,,Yeni söz,,,,,TASLAK,,otomatik',
      'd,oz-deger,soz,,Başka söz,,,,,,,',
    ].join('\n');
    expect(parseItems(csv).map((i) => i.id)).toEqual(['a', 'd']);
  });
});
