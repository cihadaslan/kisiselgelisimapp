import type { AppData, Goal, Habit } from '../types';
import { logActivity } from './activity';
import { addDays, dayKey, WEEKDAYS_SHORT } from './dates';

const newId = (prefix: string, now: Date) => `${prefix}-${now.getTime().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;

/** Hazır alışkanlık önerileri (tek dokunuşla eklenir). */
export const HABIT_SUGGESTIONS: { name: string; emoji: string }[] = [
  { name: '8 bardak su iç', emoji: '💧' },
  { name: '10 dakika yürü', emoji: '🚶' },
  { name: '10 sayfa kitap oku', emoji: '📖' },
  { name: 'Sabah telefona bakmadan 15 dk', emoji: '📵' },
  { name: '5 dakika meditasyon', emoji: '🧘' },
  { name: '3 şeye şükret', emoji: '🙏' },
  { name: 'Erken yat (23:00)', emoji: '😴' },
  { name: 'Birine güzel bir söz söyle', emoji: '💬' },
];

export function addHabit(data: AppData, name: string, emoji = '✅', now = new Date()): AppData {
  const n = name.trim();
  if (!n) return data;
  const habit: Habit = { id: newId('al', now), name: n, emoji: emoji || '✅', createdAt: now.toISOString(), days: [] };
  return { ...data, habits: [...data.habits, habit] };
}

export function removeHabit(data: AppData, id: string): AppData {
  return { ...data, habits: data.habits.filter((h) => h.id !== id) };
}

export function renameHabit(data: AppData, id: string, name: string, emoji?: string): AppData {
  const n = name.trim();
  if (!n) return data;
  return { ...data, habits: data.habits.map((h) => (h.id === id ? { ...h, name: n, emoji: emoji || h.emoji } : h)) };
}

/** Bir günü işaretler ya da işareti kaldırır. İlk işaret seri sayacına eklenir. */
export function toggleHabitDay(data: AppData, id: string, key = dayKey(), now = new Date()): AppData {
  const h = data.habits.find((x) => x.id === id);
  if (!h) return data;
  const has = h.days.includes(key);
  const days = has ? h.days.filter((d) => d !== key) : [...h.days, key].sort();
  const next = { ...data, habits: data.habits.map((x) => (x.id === id ? { ...x, days } : x)) };
  return has || key !== dayKey(now) ? next : logActivity(next, 'aliskanlik', now);
}

/** Alışkanlığın kesintisiz serisi. Bugün henüz işaretlenmediyse dünden geriye sayılır. */
export function habitStreak(h: Habit, now = new Date()): number {
  const set = new Set(h.days);
  let n = 0;
  for (let i = set.has(dayKey(now)) ? 0 : 1; i < 3660; i++) {
    if (!set.has(dayKey(addDays(now, -i)))) break;
    n++;
  }
  return n;
}

export function habitBest(h: Habit): number {
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const k of [...h.days].sort()) {
    const [y, m, d] = k.split('-').map(Number);
    run = prev && dayKey(addDays(new Date(y, m - 1, d), -1)) === prev ? run + 1 : 1;
    best = Math.max(best, run);
    prev = k;
  }
  return best;
}

/** Son 7 gün (eskiden yeniye). */
export function habitWeek(h: Habit, now = new Date()): { key: string; label: string; done: boolean }[] {
  const set = new Set(h.days);
  const out = [];
  for (let i = 6; i >= 0; i--) {
    const d = addDays(now, -i);
    out.push({ key: dayKey(d), label: WEEKDAYS_SHORT[d.getDay()], done: set.has(dayKey(d)) });
  }
  return out;
}

/** Belirli bir aydaki tamamlanma oranı (0–1). Alışkanlık o aydan sonra eklendiyse başlangıcından itibaren sayılır. */
export function habitMonthRate(h: Habit, year: number, month: number, now = new Date()): number | null {
  const first = new Date(year, month, 1, 12);
  const last = new Date(year, month + 1, 0, 12);
  const created = new Date(h.createdAt);
  const startDay = created > first ? new Date(created.getFullYear(), created.getMonth(), created.getDate(), 12) : first;
  const endDay = last > now ? new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12) : last;
  const total = Math.round((endDay.getTime() - startDay.getTime()) / 86_400_000) + 1;
  if (total <= 0) return null;
  const prefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
  const done = h.days.filter((d) => d.startsWith(prefix)).length;
  return Math.min(1, done / total);
}

// ---------- Hedefler ----------

export function addGoal(data: AppData, text: string, why = '', due = '', now = new Date()): AppData {
  const t = text.trim();
  if (!t) return data;
  const goal: Goal = { id: newId('hd', now), text: t, why: why.trim() || undefined, due: due.trim() || undefined, steps: [], createdAt: now.toISOString() };
  return { ...data, goals: [goal, ...data.goals] };
}

export function removeGoal(data: AppData, id: string): AppData {
  return { ...data, goals: data.goals.filter((g) => g.id !== id) };
}

function mapGoal(data: AppData, id: string, fn: (g: Goal) => Goal): AppData {
  return { ...data, goals: data.goals.map((g) => (g.id === id ? fn(g) : g)) };
}

export function addGoalStep(data: AppData, goalId: string, text: string, now = new Date()): AppData {
  const t = text.trim();
  if (!t) return data;
  return mapGoal(data, goalId, (g) => ({ ...g, steps: [...g.steps, { id: newId('ad', now), text: t, done: false }] }));
}

export function removeGoalStep(data: AppData, goalId: string, stepId: string): AppData {
  return mapGoal(data, goalId, (g) => ({ ...g, steps: g.steps.filter((s) => s.id !== stepId) }));
}

export function toggleGoalStep(data: AppData, goalId: string, stepId: string, now = new Date()): AppData {
  const g = data.goals.find((x) => x.id === goalId);
  const s = g?.steps.find((x) => x.id === stepId);
  if (!g || !s) return data;
  const next = mapGoal(data, goalId, (x) => ({ ...x, steps: x.steps.map((y) => (y.id === stepId ? { ...y, done: !y.done } : y)) }));
  return s.done ? next : logActivity(next, 'hedef', now);
}

export function toggleGoalDone(data: AppData, goalId: string, now = new Date()): AppData {
  const g = data.goals.find((x) => x.id === goalId);
  if (!g) return data;
  const next = mapGoal(data, goalId, (x) => ({ ...x, doneAt: x.doneAt ? undefined : now.toISOString() }));
  return g.doneAt ? next : logActivity(next, 'hedef', now);
}

export function goalProgress(g: Goal): number {
  if (g.doneAt) return 1;
  if (g.steps.length === 0) return 0;
  return g.steps.filter((s) => s.done).length / g.steps.length;
}
