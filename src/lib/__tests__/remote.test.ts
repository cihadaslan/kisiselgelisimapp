import { describe, expect, it } from '@jest/globals';
import { defaultAppData } from '../defaults';
import { applyRemote, baseItems, needsRefresh, parseCategories, parseCsv, parseItems } from '../remote';

const ITEMS = `id,kategori,tur,baslik,metin,yazar,video_id,kisa,gorsel,aktif,eklenme,kaynak
q1,oz-sevgi,soz,,"Bir söz, virgüllü ve ""tırnaklı""",Yazar,,,,EVET,2026-12-05,otomatik
t1,oz-sevgi,yazi,Başlık,"İki
satır",,,,,EVET,,
a1,oz-sevgi,olumlama,,Olumlama,,,,sea-sun,,,
a2,oz-sevgi,olumlama,,Görselli,,,,https://example.com/a.jpg,EVET,,
v1,oz-sevgi,video,Konuşma,,TED,fLJsdqxnZb0,EVET,,EVET,,
v2,oz-sevgi,video,Bozuk,,TED,kisa,,,EVET,,
off,oz-sevgi,soz,,Kapalı,,,,,HAYIR,,
q1,oz-sevgi,soz,,Tekrar,,,,,EVET,,
`;

describe('remote content', () => {
  it('parses quoted CSV cells', () => {
    expect(parseCsv('a,"b,c","d""e"\r\n1,2,3\n')).toEqual([
      ['a', 'b,c', 'd"e'],
      ['1', '2', '3'],
    ]);
  });

  it('maps rows to items and skips invalid, inactive and duplicate ones', () => {
    const items = parseItems(ITEMS);
    expect(items.map((i) => i.id)).toEqual(['q1', 't1', 'a1', 'a2', 'v1']);
    expect(items[0]).toMatchObject({ type: 'quote', text: 'Bir söz, virgüllü ve "tırnaklı"', author: 'Yazar' });
    expect(items[1]).toMatchObject({ type: 'text', body: 'İki\nsatır' });
    expect(items[2]).toMatchObject({ type: 'image', imageSeed: 'sea-sun' });
    expect(items[3]).toMatchObject({ type: 'image', imageUrl: 'https://example.com/a.jpg' });
    expect(items[4]).toMatchObject({ type: 'youtube', videoId: 'fLJsdqxnZb0', short: true, speaker: 'TED' });
  });

  it('adds new categories but keeps deleted ones out', () => {
    const cats = parseCategories(
      'id,ad,emoji,renk,anahtar_kelimeler,aktif\nyeni,Yeni,🌟,#123456,"a, b",EVET\nsilinen,Silinen,,,,\noz-sevgi,Öz sevgi,💗,#E11D48,,EVET\n',
    );
    expect(cats[0]).toEqual({ id: 'yeni', name: 'Yeni', emoji: '🌟', color: '#123456', keywords: ['a', 'b'] });
    const data = { ...defaultAppData(), deletedBuiltInIds: ['silinen'] };
    const next = applyRemote(data, { fetchedAt: '2026-12-05T10:00:00Z', items: parseItems(ITEMS), categories: cats });
    expect(next.categories.map((c) => c.id)).toContain('yeni');
    expect(next.categories.map((c) => c.id)).not.toContain('silinen');
    expect(next.categories.filter((c) => c.id === 'oz-sevgi')).toHaveLength(1);
    expect(baseItems(next)).toHaveLength(5);
  });

  it('falls back to built-in items and refreshes when stale', () => {
    const data = defaultAppData();
    expect(baseItems(data).length).toBeGreaterThan(40);
    expect(needsRefresh(data)).toBe(true);
    const fresh = { ...data, remote: { fetchedAt: new Date(1_000_000).toISOString(), items: [], categories: [] } };
    expect(needsRefresh(fresh, 1_000_000 + 60_000)).toBe(false);
    expect(needsRefresh(fresh, 1_000_000 + 4 * 3600_000)).toBe(true);
    expect(baseItems(fresh).length).toBeGreaterThan(40);
  });
});
