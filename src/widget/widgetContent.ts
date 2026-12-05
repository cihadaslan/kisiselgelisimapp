import type { AppData, ContentItem } from '../types';
import { builtInItems } from '../lib/defaults';
import { dayKey } from '../lib/journal';
import { notifiableItems } from '../lib/reminders';
import type { QuoteWidgetProps } from './QuoteWidget';

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Günün sözü: aynı gün içinde hep aynı, ertesi gün farklı. `offset` ile sıradaki seçilir. */
export function dailyItem(data: AppData, now = new Date(), offset = 0): ContentItem | null {
  const items = notifiableItems(data.categories, builtInItems, data.userItems).filter((i) => i.type === 'quote' || i.type === 'image');
  if (items.length === 0) return null;
  return items[(hash(dayKey(now)) + offset) % items.length];
}

export function widgetProps(data: AppData, item: ContentItem | null): QuoteWidgetProps {
  if (!item) return { label: 'Günün sözü', text: 'Uygulamadan en az bir kategoriyi aç.' };
  const cat = data.categories.find((c) => c.id === item.categoryId);
  const label = cat ? `Günün sözü · ${cat.name}` : 'Günün sözü';
  if (item.type === 'quote') return { label, text: `“${item.text}”`, author: item.author || undefined };
  if (item.type === 'image') return { label, text: item.text };
  if (item.type === 'text') return { label, text: item.title };
  return { label, text: 'Bugün için sana bir ilham var.' };
}
