import type { AppData, Category, ContentItem } from '../types';
import { builtInItems } from './defaults';

/** Google E-Tablolar'daki içerik tablosu (bağlantıya sahip herkes okuyabilir). */
export const SHEET_ID = '142MZwj20p5d3y-HhYA8HTxdBejbPbM8UeWZ-X2FuBqE';
export const SHEET_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/edit`;
export const ITEMS_CSV = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=0`;
export const CATEGORIES_CSV = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=1`;

/** Uygulama en fazla bu sıklıkta tabloyu yeniden indirir. */
export const REFRESH_MS = 3 * 60 * 60 * 1000;

export type RemoteCategory = Omit<Category, 'enabled' | 'builtIn'>;
export type RemoteContent = { fetchedAt: string; items: ContentItem[]; categories: RemoteCategory[] };

/** RFC 4180 uyumlu basit CSV ayrıştırıcı (tırnak, virgül ve satır sonu içeren hücreler). */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  const src = text.replace(/^﻿/, '');
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"') {
        if (src[i + 1] === '"') {
          cell += '"';
          i++;
        } else quoted = false;
      } else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && src[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += ch;
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

function toRecords(text: string): Record<string, string>[] {
  const [header, ...rows] = parseCsv(text);
  if (!header) return [];
  const keys = header.map((h) => h.trim().toLowerCase());
  return rows.map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? '').trim()])));
}

const yes = (v: string) => /^(evet|e|yes|true|1|x)$/i.test(v);
const isActive = (v: string) => v === '' || yes(v);

export function parseCategories(csv: string): RemoteCategory[] {
  const seen = new Set<string>();
  const out: RemoteCategory[] = [];
  for (const r of toRecords(csv)) {
    const id = r.id;
    if (!id || !r.ad || seen.has(id) || !isActive(r.aktif ?? '')) continue;
    seen.add(id);
    out.push({
      id,
      name: r.ad,
      emoji: r.emoji || '✨',
      color: /^#[0-9a-f]{6}$/i.test(r.renk ?? '') ? r.renk : '#0284C7',
      keywords: (r.anahtar_kelimeler ?? '').split(',').map((k) => k.trim()).filter(Boolean),
    });
  }
  return out;
}

/** Tekrar ayıklama anahtarı: büyük/küçük harf, noktalama ve boşluk farkı gözetmez. */
export function dedupeKey(item: ContentItem): string {
  const norm = (t: string) =>
    t
      .toLocaleLowerCase('tr')
      .replace(/[^\p{L}\p{N}]+/gu, ' ')
      .trim();
  switch (item.type) {
    case 'youtube':
      return `v:${item.videoId}`;
    case 'text':
      return `t:${norm(item.title)}|${norm(item.body).slice(0, 80)}`;
    case 'quote':
    case 'image':
      return `m:${norm(item.text)}`;
    default:
      return `x:${item.id}`;
  }
}

export function parseItems(csv: string): ContentItem[] {
  const seen = new Set<string>();
  const seenContent = new Set<string>();
  const out: ContentItem[] = [];
  for (const r of toRecords(csv)) {
    const id = r.id;
    const categoryId = r.kategori;
    if (!id || !categoryId || seen.has(id) || !isActive(r.aktif ?? '')) continue;
    const tur = (r.tur ?? '').toLocaleLowerCase('tr');
    let item: ContentItem | null = null;
    if (tur === 'soz' || tur === 'söz') {
      if (r.metin) item = { id, categoryId, type: 'quote', text: r.metin, ...(r.yazar ? { author: r.yazar } : {}) };
    } else if (tur === 'yazi' || tur === 'yazı') {
      if (r.baslik && r.metin) item = { id, categoryId, type: 'text', title: r.baslik, body: r.metin };
    } else if (tur === 'olumlama') {
      if (r.metin) {
        const g = r.gorsel ?? '';
        item = /^https:\/\//.test(g)
          ? { id, categoryId, type: 'image', text: r.metin, imageSeed: id, imageUrl: g }
          : { id, categoryId, type: 'image', text: r.metin, imageSeed: g || id };
      }
    } else if (tur === 'video') {
      const vid = r.video_id ?? '';
      if (/^[A-Za-z0-9_-]{11}$/.test(vid)) {
        item = {
          id,
          categoryId,
          type: 'youtube',
          videoId: vid,
          title: r.baslik || 'Video',
          ...(r.yazar ? { speaker: r.yazar } : {}),
          ...(yes(r.kisa ?? '') ? { short: true } : {}),
        };
      }
    }
    if (item) {
      // Aynı içerik (ör. otomatik eklenen bir tekrar) ikinci kez gösterilmez.
      const key = dedupeKey(item);
      if (seenContent.has(key)) continue;
      seenContent.add(key);
      seen.add(id);
      out.push(item);
    }
  }
  return out;
}

/** Uygulamanın kullanacağı hazır içerikler: tablodan gelenler, yoksa uygulamayla gelenler. */
export function baseItems(data: Pick<AppData, 'remote'>): ContentItem[] {
  return data.remote && data.remote.items.length > 0 ? data.remote.items : builtInItems;
}

/** Tablodan gelen içeriği veriye işler; yeni kategorileri ekler (kullanıcının sildiklerini geri getirmez). */
export function applyRemote(data: AppData, remote: RemoteContent): AppData {
  const known = new Set(data.categories.map((c) => c.id));
  const deleted = new Set(data.deletedBuiltInIds);
  const added: Category[] = remote.categories
    .filter((c) => !known.has(c.id) && !deleted.has(c.id))
    .map((c) => ({ ...c, enabled: true, builtIn: true }));
  return { ...data, categories: [...data.categories, ...added], remote };
}

export function needsRefresh(data: AppData, now = Date.now()): boolean {
  if (!data.remote) return true;
  return now - Date.parse(data.remote.fetchedAt) > REFRESH_MS;
}

async function getText(url: string): Promise<string> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { Accept: 'text/csv' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    if (/^\s*</.test(text)) throw new Error('CSV değil');
    return text;
  } finally {
    clearTimeout(t);
  }
}

/** Tabloyu indirir. Başarısız olursa null döner (uygulama son veriyle çalışmaya devam eder). */
export async function fetchRemote(now = new Date()): Promise<RemoteContent | null> {
  try {
    const [itemsCsv, catsCsv] = await Promise.all([getText(ITEMS_CSV), getText(CATEGORIES_CSV)]);
    const items = parseItems(itemsCsv);
    if (items.length === 0) return null;
    return { fetchedAt: now.toISOString(), items, categories: parseCategories(catsCsv) };
  } catch {
    return null;
  }
}

/** Çevrimdışı kullanım için olumlama görsellerinin adreslerini verir (en fazla `max`). */
export function imageUrlsToCache(items: ContentItem[], max = 60): string[] {
  const urls: string[] = [];
  for (const i of items) {
    if (i.type !== 'image') continue;
    urls.push(i.imageUrl || `https://picsum.photos/seed/${encodeURIComponent(i.imageSeed)}/900/1200`);
    if (urls.length >= max) break;
  }
  return urls;
}
