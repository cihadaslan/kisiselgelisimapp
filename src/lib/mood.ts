import type { MoodEntry } from '../types';
import { addDays, dayKey, WEEKDAYS_SHORT } from './dates';

/** Ana ekrandaki hızlı ruh hali seçimi → frekans basamağı (1–9). */
export const QUICK_MOODS = [
  { emoji: '😢', label: 'Zor', level: 2 },
  { emoji: '😕', label: 'Durgun', level: 4 },
  { emoji: '😐', label: 'İdare eder', level: 6 },
  { emoji: '🙂', label: 'İyi', level: 7 },
  { emoji: '😄', label: 'Harika', level: 9 },
];

export function moodEmoji(level: number): string {
  let best = QUICK_MOODS[0];
  for (const m of QUICK_MOODS) if (Math.abs(m.level - level) < Math.abs(best.level - level)) best = m;
  return best.emoji;
}

export function moodToday(moods: MoodEntry[], now = new Date()): MoodEntry | undefined {
  const k = dayKey(now);
  return moods.find((m) => dayKey(new Date(m.at)) === k);
}

export type MoodDay = { key: string; label: string; avg: number | null };

/** Son `days` günün günlük ortalama ruh hali (kayıt yoksa null), eskiden yeniye. */
export function moodSeries(moods: MoodEntry[], days: number, now = new Date()): MoodDay[] {
  const sums = new Map<string, { t: number; n: number }>();
  for (const m of moods) {
    const k = dayKey(new Date(m.at));
    const v = sums.get(k) ?? { t: 0, n: 0 };
    sums.set(k, { t: v.t + m.level, n: v.n + 1 });
  }
  const out: MoodDay[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = addDays(now, -i);
    const k = dayKey(d);
    const v = sums.get(k);
    out.push({ key: k, label: days <= 7 ? WEEKDAYS_SHORT[d.getDay()] : String(d.getDate()), avg: v ? v.t / v.n : null });
  }
  return out;
}

/** Ortalama ve eğilim yorumu. */
export function moodInsight(series: MoodDay[]): string {
  const vals = series.map((d) => d.avg).filter((v): v is number => v !== null);
  if (vals.length < 2) return 'Birkaç gün kayıt tuttukça burada ruh halinin nasıl değiştiğini göreceksin.';
  const half = Math.floor(vals.length / 2);
  const first = vals.slice(0, half).reduce((a, b) => a + b, 0) / half;
  const second = vals.slice(half).reduce((a, b) => a + b, 0) / (vals.length - half);
  if (second - first >= 0.75) return 'Ruh halin yükselişte. Sana iyi gelen şeyleri sürdür. 🌱';
  if (first - second >= 0.75) return 'Son günler biraz daha zor geçmiş. Kendine nazik ol; kısa bir nefes molası ya da sesli meditasyon iyi gelebilir.';
  return 'Ruh halin dengeli. Küçük güzel anları kanıt defterine yazmaya devam et.';
}
