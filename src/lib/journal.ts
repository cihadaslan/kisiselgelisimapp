import type { AppData, Category, ContentItem, Dream } from '../types';
import { mergeWithDefaults } from './data';
import { defaultAppData } from './defaults';

import { logActivity } from './activity';
import { dayKey } from './dates';

export { dayKey };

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
  const next = { ...data, intentions: [{ date, text: t, done: prev?.done ?? false }, ...rest].sort((a, b) => b.date.localeCompare(a.date)) };
  return prev ? next : logActivity(next, 'niyet', now);
}

export function toggleIntentionDone(data: AppData, date: string): AppData {
  return { ...data, intentions: data.intentions.map((i) => (i.date === date ? { ...i, done: !i.done } : i)) };
}

export function addEvidence(data: AppData, text: string, now = new Date()): AppData {
  const t = text.trim();
  if (!t) return data;
  return logActivity({ ...data, evidence: [{ id: `ev-${now.getTime().toString(36)}`, at: now.toISOString(), text: t }, ...data.evidence] }, 'kanit', now);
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

/**
 * Yedek dosyasının içeriği. İnternetten tekrar indirilebilen içerik önbelleği ve
 * uygulama kilidi (PIN) yedeğe girmez.
 */
export function makeBackup(data: AppData, now = new Date()): Backup {
  const { remote: _remote, ...rest } = data;
  const { lock: _lock, ...settings } = data.settings;
  return { app: 'ilham', format: 1, exportedAt: now.toISOString(), data: { ...rest, settings } as AppData };
}

/** Geri yüklenen veriye bu telefondaki kilidi, içerik önbelleğini ve kullanım saatlerini korur. */
export function restoreInto(current: AppData, restored: AppData): AppData {
  return {
    ...restored,
    ...(current.remote ? { remote: current.remote } : {}),
    settings: { ...restored.settings, lock: current.settings.lock },
  };
}

export type BackupSummary = { label: string; count: number }[];

/** Yedekte neler var? (geri yüklemeden önce gösterilir) */
export function backupSummary(d: AppData): BackupSummary {
  return [
    { label: 'Favori', count: d.favorites.length },
    { label: 'Klasör', count: d.folders.length },
    { label: 'Eklediğin içerik', count: d.userItems.length },
    { label: 'Olumlaman', count: d.affirmations.length },
    { label: 'Günlük yazısı', count: d.diary.length },
    { label: 'Alışkanlık', count: d.habits.length },
    { label: 'Hedef', count: d.goals.length },
    { label: 'Kanıt', count: d.evidence.length },
    { label: 'Niyet', count: d.intentions.length },
    { label: 'Hayal', count: d.dreams.length },
    { label: 'Ruh hali kaydı', count: d.moods.length },
    { label: 'Aktif gün', count: Object.keys(d.activity).length },
    { label: 'Program', count: Object.keys(d.programs).length + Object.keys(d.journeys).length },
  ].filter((x) => x.count > 0);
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

/** Yedek dosyasındaki tarih (yoksa null). */
export function backupDate(text: string): string | null {
  try {
    const b = JSON.parse(text) as Partial<Backup>;
    return typeof b.exportedAt === 'string' ? b.exportedAt : null;
  } catch {
    return null;
  }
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
