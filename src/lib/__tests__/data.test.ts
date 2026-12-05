import { describe, expect, it } from '@jest/globals';
import { extractYouTubeId, mergeWithDefaults, parseKeywords, slugify, uniqueId } from '../data';
import { defaultAppData } from '../defaults';

describe('yardımcılar', () => {
  it('Türkçe isimden kimlik üretir', () => {
    expect(slugify('Öz Güven ve Çekim')).toBe('oz-guven-ve-cekim');
    expect(slugify('   ')).toBe('kategori');
    expect(uniqueId('a', ['a', 'a-2'])).toBe('a-3');
  });

  it('anahtar kelimeleri ayrıştırır ve tekrarları atar', () => {
    expect(parseKeywords('sabır,  Dinginlik ,sabır,\nkabul')).toEqual(['sabır', 'Dinginlik', 'kabul']);
  });

  it('YouTube bağlantılarından kimlik çıkarır', () => {
    expect(extractYouTubeId('https://www.youtube.com/watch?v=iCvmsMzlF7o')).toBe('iCvmsMzlF7o');
    expect(extractYouTubeId('https://youtu.be/iCvmsMzlF7o?si=abc')).toBe('iCvmsMzlF7o');
    expect(extractYouTubeId('https://www.youtube.com/shorts/xmQVy2w3FyQ')).toBe('xmQVy2w3FyQ');
    expect(extractYouTubeId('https://m.youtube.com/watch?feature=share&v=_X0mgOOSpLU')).toBe('_X0mgOOSpLU');
    expect(extractYouTubeId('merhaba')).toBeNull();
  });
});

describe('mergeWithDefaults', () => {
  it('kayıt yoksa varsayılanları döner', () => {
    expect(mergeWithDefaults(null, defaultAppData()).categories).toHaveLength(8);
  });

  it('kullanıcı düzenlemelerini korur, silinenleri geri getirmez, yenileri ekler', () => {
    const defaults = defaultAppData();
    const saved = defaultAppData();
    saved.categories = saved.categories.slice(1).map((c) => ({ ...c, name: c.name + '!' }));
    saved.deletedBuiltInIds = [defaults.categories[0].id];
    const withNew = { ...defaults, categories: [...defaults.categories, { ...defaults.categories[0], id: 'yeni' }] };
    const merged = mergeWithDefaults(saved, withNew);
    expect(merged.categories.find((c) => c.id === defaults.categories[0].id)).toBeUndefined();
    expect(merged.categories[0].name.endsWith('!')).toBe(true);
    expect(merged.categories.some((c) => c.id === 'yeni')).toBe(true);
  });
});
