import journeysJson from '../content/journeys.json';
import type { AppData } from '../types';
import { dayKey } from './journal';

export type JourneyDay = { task: string; thought: string };
export type Journey = { categoryId: string; title: string; intro: string; days: JourneyDay[] };

export const JOURNEYS: Journey[] = journeysJson.journeys;
export const JOURNEY_LENGTH = 21;

function daysBetween(a: string, b: string): number {
  const [y1, m1, d1] = a.split('-').map(Number);
  const [y2, m2, d2] = b.split('-').map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000);
}

/** Bugün açık olan gün (1–21). Her takvim günü bir gün açılır. */
export function unlockedDay(start: string, now = new Date()): number {
  return Math.max(1, Math.min(JOURNEY_LENGTH, daysBetween(start, dayKey(now)) + 1));
}

export function startJourney(data: AppData, categoryId: string, now = new Date()): AppData {
  return { ...data, journeys: { ...data.journeys, [categoryId]: { start: dayKey(now), done: [] } } };
}

export function stopJourney(data: AppData, categoryId: string): AppData {
  const rest = { ...data.journeys };
  delete rest[categoryId];
  return { ...data, journeys: rest };
}

export function toggleJourneyDay(data: AppData, categoryId: string, day: number): AppData {
  const p = data.journeys[categoryId];
  if (!p) return data;
  const done = p.done.includes(day) ? p.done.filter((d) => d !== day) : [...p.done, day].sort((a, b) => a - b);
  return { ...data, journeys: { ...data.journeys, [categoryId]: { ...p, done } } };
}
