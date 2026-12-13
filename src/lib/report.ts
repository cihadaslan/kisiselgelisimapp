import type { ActivityKind, AppData } from '../types';
import { habitMonthRate } from './habits';
import { moodEmoji } from './mood';

export const MONTH_NAMES = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

export type MonthReport = {
  year: number;
  month: number;
  label: string;
  /** Ayın gün sayısı (içinde bulunulan ay için bugüne kadar). */
  days: number;
  activeDays: number;
  totals: Record<ActivityKind, number>;
  routines: number;
  moodAvg: number | null;
  moodCount: number;
  evidence: number;
  diary: number;
  gratitude: number;
  /** Alışkanlıkların ortalama tamamlanma oranı (0–1). */
  habitRate: number | null;
  goalsDone: number;
  bestHabit?: { name: string; emoji: string; rate: number };
  highlight?: string;
};

const KINDS: ActivityKind[] = ['ilham', 'nefes', 'niyet', 'kanit', 'sukran', 'frekans', 'sabah', 'aksam', 'dinle', 'uyku', 'seri', 'gunluk', 'aliskanlik', 'program', 'hedef'];

const prefixOf = (y: number, m: number) => `${y}-${String(m + 1).padStart(2, '0')}-`;

/** Bir ayın gelişim karnesi. `month` 0 tabanlıdır (0 = Ocak). */
export function monthReport(data: AppData, year: number, month: number, now = new Date()): MonthReport {
  const prefix = prefixOf(year, month);
  const isCurrent = now.getFullYear() === year && now.getMonth() === month;
  const days = isCurrent ? now.getDate() : new Date(year, month + 1, 0).getDate();
  const totals = Object.fromEntries(KINDS.map((k) => [k, 0])) as Record<ActivityKind, number>;
  let activeDays = 0;
  for (const [key, a] of Object.entries(data.activity)) {
    if (!key.startsWith(prefix)) continue;
    let any = false;
    for (const k of KINDS) {
      const v = a[k] ?? 0;
      totals[k] += v;
      if (v > 0) any = true;
    }
    if (any) activeDays++;
  }
  const inMonth = (iso: string) => {
    const d = new Date(iso);
    return d.getFullYear() === year && d.getMonth() === month;
  };
  const moods = data.moods.filter((m) => inMonth(m.at));
  const moodAvg = moods.length ? moods.reduce((a, m) => a + m.level, 0) / moods.length : null;
  const rates = data.habits
    .map((h) => ({ h, r: habitMonthRate(h, year, month, now) }))
    .filter((x): x is { h: (typeof data.habits)[number]; r: number } => x.r !== null);
  const habitRate = rates.length ? rates.reduce((a, x) => a + x.r, 0) / rates.length : null;
  const best = rates.sort((a, b) => b.r - a.r)[0];
  const evidenceList = data.evidence.filter((e) => inMonth(e.at));
  return {
    year,
    month,
    label: `${MONTH_NAMES[month]} ${year}`,
    days,
    activeDays,
    totals,
    routines: totals.sabah + totals.aksam,
    moodAvg,
    moodCount: moods.length,
    evidence: evidenceList.length,
    diary: data.diary.filter((e) => e.date.startsWith(prefix)).length,
    gratitude: data.gratitude.filter((g) => g.date.startsWith(prefix)).length,
    habitRate,
    goalsDone: data.goals.filter((g) => g.doneAt && inMonth(g.doneAt)).length,
    bestHabit: best && best.r > 0 ? { name: best.h.name, emoji: best.h.emoji, rate: best.r } : undefined,
    highlight: evidenceList.length ? evidenceList[evidenceList.length - 1].text : undefined,
  };
}

export function previousMonth(year: number, month: number): { year: number; month: number } {
  return month === 0 ? { year: year - 1, month: 11 } : { year, month: month - 1 };
}

export type Compare = { label: string; now: string; diff: number | null; better: boolean | null };

const pct = (v: number | null) => (v === null ? '–' : `%${Math.round(v * 100)}`);

/** Bu ay ile geçen ayın kıyası (sayılar ve yön). */
export function compareMonths(cur: MonthReport, prev: MonthReport): Compare[] {
  const row = (label: string, a: number | null, b: number | null, fmt: (v: number | null) => string): Compare => ({
    label,
    now: fmt(a),
    diff: a !== null && b !== null ? a - b : null,
    better: a !== null && b !== null && a !== b ? a > b : null,
  });
  const num = (v: number | null) => (v === null ? '–' : String(Math.round(v * 10) / 10));
  return [
    row('Aktif gün', cur.activeDays, prev.activeDays, num),
    row('Rutin', cur.routines, prev.routines, num),
    row('Ruh hali (1–9)', cur.moodAvg, prev.moodAvg, num),
    row('Alışkanlık', cur.habitRate, prev.habitRate, pct),
    row('Kanıt', cur.evidence, prev.evidence, num),
    row('Günlük', cur.diary, prev.diary, num),
    row('Program günü', cur.totals.program, prev.totals.program, num),
  ];
}

/** Karnenin altındaki kısa yorum. */
export function reportComment(cur: MonthReport, prev: MonthReport): string {
  const parts: string[] = [];
  const ratio = cur.days ? cur.activeDays / cur.days : 0;
  if (cur.activeDays === 0) return 'Bu ay için henüz kayıt yok. Bugün tek küçük bir adım yeni bir sayfa açar.';
  if (ratio >= 0.8) parts.push('Ayın neredeyse her günü kendine zaman ayırdın. Bu artık bir yaşam biçimi. 🌟');
  else if (ratio >= 0.5) parts.push('Ayın yarısından fazlasında kendine döndün. Ritmin oturuyor.');
  else parts.push('Her adım sayılır. Küçük ama düzenli adımlar en kalıcı olanlardır.');
  if (prev.activeDays > 0 && cur.activeDays > prev.activeDays) parts.push(`Geçen aya göre ${cur.activeDays - prev.activeDays} gün daha aktiftin.`);
  if (cur.moodAvg !== null && prev.moodAvg !== null && cur.moodAvg - prev.moodAvg >= 0.5) parts.push('Ruh halin geçen aya göre yükselmiş. 🌱');
  if (cur.bestHabit) parts.push(`En istikrarlı alışkanlığın: ${cur.bestHabit.emoji} ${cur.bestHabit.name}.`);
  return parts.join(' ');
}

/** Paylaşım metni. */
export function reportShareText(r: MonthReport): string {
  const lines = [
    `📊 ${r.label} gelişim karnem`,
    `🔥 ${r.activeDays}/${r.days} aktif gün`,
    r.routines ? `☀️🌙 ${r.routines} rutin` : '',
    r.moodAvg !== null ? `${moodEmoji(r.moodAvg)} Ortalama ruh hali ${Math.round(r.moodAvg * 10) / 10}/9` : '',
    r.habitRate !== null ? `✅ Alışkanlıklar %${Math.round(r.habitRate * 100)}` : '',
    r.evidence ? `📔 ${r.evidence} güzel an` : '',
    r.diary ? `✍️ ${r.diary} günlük` : '',
    r.goalsDone ? `🏁 ${r.goalsDone} hedef tamamlandı` : '',
  ].filter(Boolean);
  return `${lines.join('\n')}\n\nİlham uygulamasından ✨`;
}
