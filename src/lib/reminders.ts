import type { Category, ContentItem, ReminderSettings } from '../types';

/** "HH:MM" → gün içindeki dakika. Geçersizse null. */
export function parseTime(t: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(t.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return h * 60 + min;
}

export function formatTime(minutes: number): string {
  const m = ((minutes % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

/** Ayarlara göre bir gün içindeki bildirim dakikalarını (sıralı, tekrarsız) verir. */
export function dailyMinutes(s: ReminderSettings): number[] {
  const set = new Set<number>();
  for (const t of s.times) {
    const v = parseTime(t);
    if (v !== null) set.add(v);
  }
  if (s.intervalHours > 0) {
    const start = parseTime(s.windowStart) ?? 9 * 60;
    let end = parseTime(s.windowEnd) ?? 22 * 60;
    if (end < start) end += 1440; // gece yarısını geçen pencere
    for (let v = start; v <= end; v += s.intervalHours * 60) set.add(v % 1440);
  }
  return [...set].sort((a, b) => a - b);
}

/** Şimdiden sonraki bildirim zamanlarını, en fazla `max` adet ve `days` gün içinde üretir. */
export function upcomingDates(s: ReminderSettings, now: Date, days = 30, max = 120): Date[] {
  if (!s.enabled) return [];
  const mins = dailyMinutes(s);
  if (mins.length === 0) return [];
  const out: Date[] = [];
  for (let d = 0; d <= days && out.length < max; d++) {
    for (const m of mins) {
      const t = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, Math.floor(m / 60), m % 60, 0, 0);
      if (t.getTime() > now.getTime() + 30_000) out.push(t);
      if (out.length >= max) break;
    }
  }
  return out;
}

/** Bildirimde gösterilebilecek (yazı tabanlı) içerikler: açık kategorilerden söz, yazı ve olumlamalar. */
export function notifiableItems(categories: Category[], builtIn: ContentItem[], user: ContentItem[]): ContentItem[] {
  const on = new Set(categories.filter((c) => c.enabled).map((c) => c.id));
  return [...builtIn, ...user].filter(
    (i) => on.has(i.categoryId) && (i.type === 'quote' || i.type === 'text' || i.type === 'image'),
  );
}

/**
 * `count` adet içerik seçer: liste karıştırılır ve sırayla kullanılır, bitince yeniden karıştırılır.
 * Böylece tüm içerikler görülmeden aynı içerik tekrar gelmez ve arka arkaya aynısı çıkmaz.
 */
export function rotation<T extends { id: string }>(items: T[], count: number, rand: () => number = Math.random): T[] {
  if (items.length === 0) return [];
  const out: T[] = [];
  let deck: T[] = [];
  while (out.length < count) {
    if (deck.length === 0) {
      deck = [...items];
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
      if (out.length && deck.length > 1 && deck[0].id === out[out.length - 1].id) deck.push(deck.shift()!);
    }
    out.push(deck.shift()!);
  }
  return out;
}

/** Bildirim metni. */
export function notificationText(item: ContentItem, category?: Category): { title: string; body: string } {
  const title = category ? `${category.emoji} ${category.name}` : '✨ İlham';
  switch (item.type) {
    case 'quote':
      return { title, body: item.author ? `“${item.text}” — ${item.author}` : `“${item.text}”` };
    case 'text':
      return { title: `${title} · ${item.title}`, body: item.body };
    case 'image':
      return { title, body: item.text };
    default:
      return { title, body: 'Bugün için sana bir ilham var. Açmak için dokun.' };
  }
}
