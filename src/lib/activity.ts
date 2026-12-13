import type { ActivityKind, AppData, DayActivity, Evidence, Intention, MoodEntry } from '../types';
import { addDays, dayKey, WEEKDAYS_SHORT } from './dates';

/** Bugünün etkinliğine bir sayı ekler. */
export function logActivity(data: AppData, kind: ActivityKind, now = new Date(), amount = 1): AppData {
  const key = dayKey(now);
  const day = data.activity[key] ?? {};
  return { ...data, activity: { ...data.activity, [key]: { ...day, [kind]: (day[kind] ?? 0) + amount } } };
}

/** Eski sürümlerden gelen kayıtlardan (kanıt, niyet, frekans) etkinlik geçmişi çıkarır. */
export function backfillActivity(evidence: Evidence[], intentions: Intention[], moods: MoodEntry[]): Record<string, DayActivity> {
  const out: Record<string, DayActivity> = {};
  const add = (key: string, kind: ActivityKind) => {
    const day = (out[key] ??= {});
    day[kind] = (day[kind] ?? 0) + 1;
  };
  for (const e of evidence) add(dayKey(new Date(e.at)), 'kanit');
  for (const i of intentions) add(i.date, 'niyet');
  for (const m of moods) add(dayKey(new Date(m.at)), 'frekans');
  return out;
}

const isActive = (d?: DayActivity) => !!d && Object.values(d).some((v) => (v ?? 0) > 0);

/** Kesintisiz gün serisi. Bugün henüz bir şey yapılmadıysa dünden geriye sayar (seri bozulmamış sayılır). */
export function currentStreak(activity: Record<string, DayActivity>, now = new Date()): number {
  let start = 0;
  if (!isActive(activity[dayKey(now)])) start = 1;
  let n = 0;
  for (let i = start; i < 3660; i++) {
    if (!isActive(activity[dayKey(addDays(now, -i))])) break;
    n++;
  }
  return n;
}

/** Şimdiye kadarki en uzun seri. */
export function bestStreak(activity: Record<string, DayActivity>): number {
  const keys = Object.keys(activity).filter((k) => isActive(activity[k])).sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const k of keys) {
    const [y, m, d] = k.split('-').map(Number);
    const expected = prev ? dayKey(addDays(new Date(y, m - 1, d), -1)) : null;
    run = prev && expected === prev ? run + 1 : 1;
    best = Math.max(best, run);
    prev = k;
  }
  return best;
}

export type WeekDay = { key: string; label: string; active: boolean; total: number };
export type WeekSummary = {
  days: WeekDay[];
  activeDays: number;
  totals: Record<ActivityKind, number>;
  streak: number;
  best: number;
  message: string;
};

const KINDS: ActivityKind[] = ['ilham', 'nefes', 'niyet', 'kanit', 'sukran', 'frekans', 'sabah', 'aksam', 'dinle', 'uyku', 'seri', 'gunluk', 'aliskanlik', 'program', 'hedef'];

/** Son 7 günün (bugün dahil) özeti. */
export function weekSummary(activity: Record<string, DayActivity>, now = new Date()): WeekSummary {
  const totals = Object.fromEntries(KINDS.map((k) => [k, 0])) as Record<ActivityKind, number>;
  const days: WeekDay[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = addDays(now, -i);
    const key = dayKey(d);
    const a = activity[key] ?? {};
    let total = 0;
    for (const k of KINDS) {
      totals[k] += a[k] ?? 0;
      total += a[k] ?? 0;
    }
    days.push({ key, label: WEEKDAYS_SHORT[d.getDay()], active: total > 0, total });
  }
  const activeDays = days.filter((d) => d.active).length;
  const streak = currentStreak(activity, now);
  return { days, activeDays, totals, streak, best: Math.max(bestStreak(activity), streak), message: summaryMessage(activeDays, streak) };
}

function summaryMessage(activeDays: number, streak: number): string {
  if (activeDays === 7) return 'Muhteşem bir hafta! Her gün kendine zaman ayırdın. 🌟';
  if (streak >= 3) return `${streak} gündür kesintisiz devam ediyorsun. Bu ritim sende kalıcı oluyor.`;
  if (activeDays >= 4) return 'Haftanın çoğunda kendine döndün. Küçük adımlar büyük değişimler yaratır.';
  if (activeDays >= 1) return 'Her başlangıç değerli. Yarın 2 dakikalık sabah rutiniyle seriyi büyütebilirsin.';
  return 'Bu hafta yeni bir başlangıç için harika bir zaman. Bugün tek bir küçük adım yeter.';
}

/** Haftalık özette gösterilecek satırlar (sıfır olanlar gizlenir). */
export function summaryLines(t: Record<ActivityKind, number>): string[] {
  const lines: [number, string][] = [
    [t.sabah, `☀️ ${t.sabah} sabah rutini`],
    [t.program, `📅 ${t.program} program günü tamamladın`],
    [t.aliskanlik, `✅ ${t.aliskanlik} alışkanlık işaretledin`],
    [t.hedef, `🏁 ${t.hedef} hedef adımı attın`],
    [t.gunluk, `✍️ ${t.gunluk} günlük yazdın`],
    [t.aksam, `🌙 ${t.aksam} akşam rutini`],
    [t.nefes, `🌬️ ${t.nefes} kez nefes egzersizi`],
    [t.seri, `📚 ${t.seri} seri bölümü okudun`],
    [t.dinle, `🔊 ${t.dinle} sesli seans`],
    [t.uyku, `😴 ${t.uyku} kez uyku modu`],
    [t.kanit, `📔 ${t.kanit} kanıt yazdın`],
    [t.sukran, `🙏 ${t.sukran} şükran`],
    [t.niyet, `🎯 ${t.niyet} niyet belirledin`],
    [t.frekans, `🎚️ ${t.frekans} kez ruh halini kontrol ettin`],
    [t.ilham, `✨ ${t.ilham} ilham içeriği`],
  ];
  return lines.filter(([n]) => n > 0).map(([, s]) => s);
}
