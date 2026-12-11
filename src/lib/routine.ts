import type { AppData, ContentItem } from '../types';
import { logActivity } from './activity';
import { dayKey } from './dates';

export type RoutineKind = 'sabah' | 'aksam';

/** Saat 15:00'ten önce sabah, sonra akşam rutini önerilir. */
export function suggestedRoutine(now = new Date()): RoutineKind {
  return now.getHours() < 15 ? 'sabah' : 'aksam';
}

export function routineDone(data: AppData, kind: RoutineKind, now = new Date()): boolean {
  return (data.activity[dayKey(now)]?.[kind] ?? 0) > 0;
}

/** Rutini bugün için tamamlandı olarak işaretler (günde bir kez sayılır). */
export function completeRoutine(data: AppData, kind: RoutineKind, now = new Date()): AppData {
  return routineDone(data, kind, now) ? data : logActivity(data, kind, now);
}

/** Bugünün şükran listesini kaydeder (boş satırlar atılır). */
export function setGratitude(data: AppData, items: string[], now = new Date()): AppData {
  const date = dayKey(now);
  const clean = items.map((s) => s.trim()).filter(Boolean);
  const rest = data.gratitude.filter((g) => g.date !== date);
  if (clean.length === 0) return { ...data, gratitude: rest };
  const had = data.gratitude.some((g) => g.date === date);
  const next = { ...data, gratitude: [{ date, items: clean }, ...rest].slice(0, 400) };
  return had ? next : logActivity(next, 'sukran', now);
}

export function todayGratitude(data: AppData, now = new Date()): string[] {
  return data.gratitude.find((g) => g.date === dayKey(now))?.items ?? [];
}

/** Olumlama olarak okunabilecek kısa içerikler (olumlama görselleri ve kısa sözler). */
export function affirmationPool(items: ContentItem[], enabledCategoryIds: Set<string>): ContentItem[] {
  const on = items.filter((i) => enabledCategoryIds.has(i.categoryId));
  const affirm = on.filter((i) => i.type === 'image');
  if (affirm.length > 0) return affirm;
  return on.filter((i) => i.type === 'quote' && i.text.length <= 160);
}

export function affirmationText(item: ContentItem): string {
  if (item.type === 'image' || item.type === 'quote') return item.text;
  if (item.type === 'text') return item.title;
  return '';
}

/** Güne göre sabit, gün içinde değişmeyen bir seçim (aynı gün tekrar açınca aynı olumlama). */
export function dailyPick<T>(list: T[], now = new Date(), salt = 0): T | undefined {
  if (list.length === 0) return undefined;
  const k = dayKey(now);
  let h = salt;
  for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0;
  return list[h % list.length];
}
