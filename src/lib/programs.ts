import programsJson from '../content/programs.json';
import type { AppData, ProgramProgress } from '../types';
import { logActivity } from './activity';
import { dayKey } from './dates';

export type ProgramDay = { title: string; text: string; task: string; question: string };
export type Program = { id: string; categoryId: string; emoji: string; title: string; intro: string; days: ProgramDay[] };

export const PROGRAMS: Program[] = programsJson.programs;
export const PROGRAM_LENGTH = 30;

/**
 * Bugün açık olan gün (1 tabanlı). Bir gün tamamlanınca bir sonraki, ertesi takvim gününde açılır.
 * Böylece bir gün kaçırılırsa program bozulmaz, kaldığın yerden devam edersin.
 */
export function programToday(p: ProgramProgress | undefined, now = new Date()): number {
  if (!p) return 1;
  const done = p.done.length;
  if (done >= PROGRAM_LENGTH) return PROGRAM_LENGTH;
  const last = p.lastDay;
  return last === dayKey(now) ? done : done + 1;
}

export function isProgramComplete(p: ProgramProgress | undefined): boolean {
  return !!p && p.done.length >= PROGRAM_LENGTH;
}

export function startProgram(data: AppData, id: string, now = new Date()): AppData {
  return { ...data, programs: { ...data.programs, [id]: { start: dayKey(now), done: [], answers: {} } } };
}

export function stopProgram(data: AppData, id: string): AppData {
  const rest = { ...data.programs };
  delete rest[id];
  return { ...data, programs: rest };
}

export function saveProgramAnswer(data: AppData, id: string, day: number, text: string): AppData {
  const p = data.programs[id];
  if (!p) return data;
  const answers = { ...p.answers };
  if (text.trim()) answers[String(day)] = text.trim();
  else delete answers[String(day)];
  return { ...data, programs: { ...data.programs, [id]: { ...p, answers } } };
}

/** Günü tamamlar (yalnızca sıradaki gün). */
export function completeProgramDay(data: AppData, id: string, day: number, now = new Date()): AppData {
  const p = data.programs[id];
  if (!p || p.done.includes(day) || day !== p.done.length + 1 || day > programToday(p, now)) return data;
  const next = { ...data, programs: { ...data.programs, [id]: { ...p, done: [...p.done, day], lastDay: dayKey(now) } } };
  return logActivity(next, 'program', now);
}
