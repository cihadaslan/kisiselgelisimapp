import type { AppData, DayActivity } from '../types';
import { currentStreak } from './activity';
import { dayKey } from './dates';

/** Uygulamanın açıldığı saati sayar (akıllı hatırlatıcı için). Aynı saat içinde tekrar açılış bir kez sayılır. */
export function recordUsage(data: AppData, now = new Date(), lastRecorded?: Date): AppData {
  if (lastRecorded && dayKey(lastRecorded) === dayKey(now) && lastRecorded.getHours() === now.getHours()) return data;
  const usage = data.usage.length === 24 ? [...data.usage] : new Array(24).fill(0);
  usage[now.getHours()] += 1;
  return { ...data, usage };
}

export const MIN_SAMPLES = 5;
export const FALLBACK_MINUTES = 20 * 60;

/**
 * En sık kullanılan saat (gün içindeki dakika). Yeterli veri yoksa 20:00.
 * Gece saatleri (00–06) önerilmez; o saatlere düşerse ertesi uygun saate kaydırılır.
 */
export function smartMinutes(usage: number[]): { minutes: number; learned: boolean } {
  const total = usage.reduce((a, b) => a + b, 0);
  if (total < MIN_SAMPLES) return { minutes: FALLBACK_MINUTES, learned: false };
  let best = -1;
  let bestScore = -1;
  for (let h = 7; h <= 22; h++) {
    // Komşu saatlerin de etkisi olsun (yumuşatma).
    const score = usage[h] * 2 + (usage[h - 1] ?? 0) + (usage[h + 1] ?? 0);
    if (score > bestScore) {
      bestScore = score;
      best = h;
    }
  }
  if (bestScore <= 0) return { minutes: FALLBACK_MINUTES, learned: false };
  // Kullanıcının genelde açtığı saatin 15 dakika sonrası: hatırlatıcı, alışkanlığa yapışsın.
  return { minutes: best * 60 + 15, learned: true };
}

const isActive = (d?: DayActivity) => !!d && Object.values(d).some((v) => (v ?? 0) > 0);

export type SmartNotification = { date: Date; title: string; body: string };

/**
 * Önümüzdeki günler için akıllı hatırlatıcılar. O gün zaten bir şey yapıldıysa bugünkü atlanır
 * (uygulama her açılışta planı yeniden kurar).
 */
export function smartNotifications(data: AppData, now: Date, days = 14): SmartNotification[] {
  if (!data.settings.smartReminder) return [];
  const { minutes } = smartMinutes(data.usage);
  const streak = currentStreak(data.activity, now);
  const out: SmartNotification[] = [];
  for (let d = 0; d <= days; d++) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, Math.floor(minutes / 60), minutes % 60, 0, 0);
    if (date.getTime() <= now.getTime() + 30_000) continue;
    if (d === 0 && isActive(data.activity[dayKey(now)])) continue;
    const s = d === 0 ? streak : 0;
    out.push({
      date,
      title: s >= 2 ? `🔥 ${s} günlük serini koru` : '✨ Kendine 2 dakika',
      body: LINES[(date.getDate() + d) % LINES.length],
    });
  }
  return out;
}

const LINES = [
  'Genelde bu saatlerde uğruyorsun. Bugünün ilhamı seni bekliyor.',
  'Bir nefes, bir söz, bir niyet. Hepsi 2 dakika.',
  'Bugün kendin için küçük bir şey yaptın mı? Şimdi tam zamanı.',
  'Günlüğün bugünün sorusunu bekliyor.',
  'Alışkanlıklarını işaretlemeyi unutma. ✅',
];
