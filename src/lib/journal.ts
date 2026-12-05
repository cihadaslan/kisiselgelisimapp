import type { AppData, Category, ContentItem, Dream } from '../types';
import { mergeWithDefaults } from './data';
import { defaultAppData } from './defaults';

/** Yerel tarihe göre "YYYY-MM-DD". */
export function dayKey(d: Date = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
/** "2026-12-05" → "5 Aralık 2026" */
export function formatDay(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  return `${d} ${MONTHS[m - 1] ?? ''} ${y}`;
}

export function toggleFavorite(data: AppData, itemId: string): AppData {
  const has = data.favorites.includes(itemId);
  return { ...data, favorites: has ? data.favorites.filter((f) => f !== itemId) : [itemId, ...data.favorites] };
}

export function todayIntention(data: AppData, now = new Date()) {
  return data.intentions.find((i) => i.date === dayKey(now)) ?? null;
}

export function setIntention(data: AppData, text: string, now = new Date()): AppData {
  const date = dayKey(now);
  const rest = data.intentions.filter((i) => i.date !== date);
  const t = text.trim();
  if (!t) return { ...data, intentions: rest };
  const prev = data.intentions.find((i) => i.date === date);
  return { ...data, intentions: [{ date, text: t, done: prev?.done ?? false }, ...rest].sort((a, b) => b.date.localeCompare(a.date)) };
}

export function toggleIntentionDone(data: AppData, date: string): AppData {
  return { ...data, intentions: data.intentions.map((i) => (i.date === date ? { ...i, done: !i.done } : i)) };
}

export function addEvidence(data: AppData, text: string, now = new Date()): AppData {
  const t = text.trim();
  if (!t) return data;
  return { ...data, evidence: [{ id: `ev-${now.getTime().toString(36)}`, at: now.toISOString(), text: t }, ...data.evidence] };
}

export function removeEvidence(data: AppData, id: string): AppData {
  return { ...data, evidence: data.evidence.filter((e) => e.id !== id) };
}

/** Paylaşım metni. */
export function shareText(item: ContentItem, category?: Category): string {
  const tag = category ? `${category.emoji} ${category.name}` : '';
  const footer = `\n\n${tag ? tag + ' · ' : ''}İlham uygulamasından ✨`;
  switch (item.type) {
    case 'quote':
      return `“${item.text}”${item.author ? `\n— ${item.author}` : ''}${footer}`;
    case 'text':
      return `${item.title}\n\n${item.body}${footer}`;
    case 'image':
      return `${item.text}${footer}`;
    case 'youtube':
      return `${item.title}${item.speaker ? ` (${item.speaker})` : ''}\nhttps://www.youtube.com/watch?v=${item.videoId}${footer}`;
    case 'discover':
      return `Bugün “${item.keyword}” üzerine düşünüyorum.${footer}`;
  }
}

export type Backup = { app: 'ilham'; format: 1; exportedAt: string; data: AppData };

export function makeBackup(data: AppData, now = new Date()): Backup {
  return { app: 'ilham', format: 1, exportedAt: now.toISOString(), data };
}

/** Yedek metnini doğrular ve uygulama verisine çevirir. Hatalıysa açıklayıcı bir hata fırlatır. */
export function parseBackup(text: string): AppData {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('Dosya okunamadı. Lütfen İlham uygulamasından alınmış bir yedek dosyası seç.');
  }
  const b = raw as Partial<Backup>;
  if (!b || b.app !== 'ilham' || !b.data || !Array.isArray(b.data.categories)) {
    throw new Error('Bu dosya bir İlham yedeği değil.');
  }
  return mergeWithDefaults({ ...b.data, schemaVersion: 1 } as AppData, defaultAppData());
}

export function addDream(data: AppData, text: string, imageUri: string | undefined, now = new Date()): AppData {
  const t = text.trim();
  if (!t && !imageUri) return data;
  const dream: Dream = { id: `dr-${now.getTime().toString(36)}`, text: t, imageUri, createdAt: now.toISOString() };
  return { ...data, dreams: [dream, ...data.dreams] };
}

export function removeDream(data: AppData, id: string): AppData {
  return { ...data, dreams: data.dreams.filter((d) => d.id !== id) };
}
