import type { AppData, ContentItem, ContentPref, Profile } from '../types';
import { nextLevel } from './frequency';
import { moodToday } from './mood';
import type { PickWeights } from './random';

export const PREF_OPTIONS: { key: ContentPref; emoji: string; label: string }[] = [
  { key: 'yazi', emoji: '📝', label: 'Sözler ve yazılar' },
  { key: 'gorsel', emoji: '🖼️', label: 'Olumlama görselleri' },
  { key: 'video', emoji: '🎬', label: 'Videolar' },
];

export function prefOf(item: ContentItem): ContentPref | null {
  if (item.type === 'quote' || item.type === 'text') return 'yazi';
  if (item.type === 'image') return 'gorsel';
  if (item.type === 'youtube') return 'video';
  return null;
}

/**
 * Ana sayfa seçimini kişiselleştirir:
 * - Odak kategorileri 3 kat, bugünkü ruh haline iyi gelecek kategori 2 kat daha sık gelir.
 * - Tercih edilen içerik türleri 3 kat daha sık gelir.
 */
export function pickWeights(data: Pick<AppData, 'profile' | 'moods'>, now = new Date()): PickWeights | undefined {
  const p: Profile | undefined = data.profile;
  const mood = moodToday(data.moods, now);
  const moodCat = mood ? nextLevel(mood.level).categoryId : null;
  const focus = new Set(p && !p.skipped ? p.focus : []);
  const types = new Set(p && !p.skipped ? p.types : []);
  if (focus.size === 0 && types.size === 0 && !moodCat) return undefined;
  return {
    category: (c) => (focus.has(c.id) ? 3 : 1) * (c.id === moodCat ? 2 : 1),
    item: (i) => {
      if (types.size === 0 || types.size === PREF_OPTIONS.length) return 1;
      const t = prefOf(i);
      return t && types.has(t) ? 3 : 1;
    },
  };
}

export function makeProfile(focus: string[], types: ContentPref[], now = new Date()): Profile {
  return { focus, types, at: now.toISOString() };
}
