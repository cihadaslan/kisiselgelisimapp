import seriesJson from '../content/series.json';
import type { AppData, SeriesProgress } from '../types';
import { logActivity } from './activity';
import { dayKey } from './dates';

export type SeriesPart = { title: string; body: string; exercise: string };
export type Series = { id: string; categoryId: string; emoji: string; title: string; intro: string; parts: SeriesPart[] };

export const SERIES: Series[] = seriesJson.series;

/**
 * Açık olan son bölüm (0 tabanlı). Bir sonraki bölüm, öncekiler tamamlanınca ve
 * son tamamlamadan sonra yeni bir gün başlayınca açılır (günde bir bölüm).
 */
export function unlockedPart(series: Series, p: SeriesProgress | undefined, now = new Date()): number {
  if (!p || p.done.length === 0) return 0;
  const next = p.done.length;
  if (next >= series.parts.length) return series.parts.length - 1;
  return p.lastDay === dayKey(now) ? next - 1 : next;
}

export function isSeriesComplete(series: Series, p: SeriesProgress | undefined): boolean {
  return !!p && p.done.length >= series.parts.length;
}

/** Bölümü tamamlandı olarak işaretler (sırayla). */
export function completePart(data: AppData, seriesId: string, index: number, now = new Date()): AppData {
  const p = data.series[seriesId] ?? { done: [] as number[] };
  if (p.done.includes(index) || index !== p.done.length) return data;
  const next = { ...data, series: { ...data.series, [seriesId]: { done: [...p.done, index], lastDay: dayKey(now) } } };
  return logActivity(next, 'seri', now);
}
