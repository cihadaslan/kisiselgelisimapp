import { describe, expect, it } from '@jest/globals';
import { builtInItems, defaultAppData } from '../defaults';
import {
  addDream, addEvidence, dayKey, removeDream, formatDay, makeBackup, parseBackup, removeEvidence, setIntention, shareText,
  todayIntention, toggleFavorite, toggleIntentionDone,
} from '../journal';

const now = new Date(2026, 11, 5, 9, 30);

describe('günlük', () => {
  it('tarih anahtarı ve biçimi', () => {
    expect(dayKey(now)).toBe('2026-12-05');
    expect(formatDay('2026-12-05')).toBe('5 Aralık 2026');
  });

  it('favori ekler ve çıkarır', () => {
    let d = toggleFavorite(defaultAppData(), 'a');
    d = toggleFavorite(d, 'b');
    expect(d.favorites).toEqual(['b', 'a']);
    expect(toggleFavorite(d, 'a').favorites).toEqual(['b']);
  });

  it('günün niyetini kaydeder, günceller ve işaretler', () => {
    let d = setIntention(defaultAppData(), '  Nazik olacağım ', now);
    expect(todayIntention(d, now)?.text).toBe('Nazik olacağım');
    d = toggleIntentionDone(d, '2026-12-05');
    d = setIntention(d, 'Şükredeceğim', now);
    expect(d.intentions).toHaveLength(1);
    expect(d.intentions[0]).toEqual({ date: '2026-12-05', text: 'Şükredeceğim', done: true });
    expect(setIntention(d, '', now).intentions).toHaveLength(0);
  });

  it('kanıt ekler ve siler', () => {
    let d = addEvidence(defaultAppData(), 'Güzel bir şey oldu', now);
    d = addEvidence(d, '   ', now);
    expect(d.evidence).toHaveLength(1);
    expect(removeEvidence(d, d.evidence[0].id).evidence).toHaveLength(0);
  });

  it('paylaşım metni üretir', () => {
    const q = builtInItems.find((i) => i.type === 'quote')!;
    expect(shareText(q)).toContain('İlham uygulamasından');
    const y = builtInItems.find((i) => i.type === 'youtube')!;
    expect(shareText(y)).toContain('youtube.com/watch?v=');
  });
});

describe('yedekleme', () => {
  it('yedeği geri yükler', () => {
    const d = addEvidence(toggleFavorite(defaultAppData(), 'x'), 'not', now);
    const back = parseBackup(JSON.stringify(makeBackup(d, now)));
    expect(back.favorites).toEqual(['x']);
    expect(back.evidence[0].text).toBe('not');
    expect(back.categories).toHaveLength(8);
  });

  it('geçersiz dosyaları reddeder', () => {
    expect(() => parseBackup('bozuk')).toThrow('okunamadı');
    expect(() => parseBackup('{"a":1}')).toThrow('İlham yedeği değil');
  });

  it('eski yedeklerde eksik alanları tamamlar', () => {
    const old = defaultAppData() as unknown as Record<string, unknown>;
    delete old.favorites;
    delete old.evidence;
    const back = parseBackup(JSON.stringify({ app: 'ilham', format: 1, exportedAt: '', data: old }));
    expect(back.favorites).toEqual([]);
    expect(back.evidence).toEqual([]);
  });
});

describe('hayal panosu', () => {
  it('ekler ve siler; boş hayal eklemez', () => {
    let d = addDream(defaultAppData(), 'Deniz kenarında evim', undefined, now);
    d = addDream(d, '  ', undefined, now);
    expect(d.dreams).toHaveLength(1);
    expect(removeDream(d, d.dreams[0].id).dreams).toHaveLength(0);
  });
});
