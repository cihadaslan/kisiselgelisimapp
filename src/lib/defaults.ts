import categoriesJson from '../content/categories.json';
import itemsJson from '../content/items.json';
import type { AppData, AppSettings, Category, ContentItem, ReminderSettings } from '../types';

type RawCategory = Omit<Category, 'enabled' | 'builtIn'>;

export const builtInCategories: Category[] = (categoriesJson.categories as RawCategory[]).map(
  (c) => ({ ...c, enabled: true, builtIn: true }),
);

export const builtInItems: ContentItem[] = itemsJson.items as ContentItem[];

export function defaultAppData(): AppData {
  return {
    schemaVersion: 1,
    categories: builtInCategories.map((c) => ({ ...c, keywords: [...c.keywords] })),
    userItems: [],
    deletedBuiltInIds: [],
    reminders: defaultReminders(),
    favorites: [],
    intentions: [],
    evidence: [],
    moods: [],
    dreams: [],
    journeys: {},
    activity: {},
    gratitude: [],
    series: {},
    settings: defaultSettings(),
  };
}

export function defaultSettings(): AppSettings {
  return { routineReminders: true, morningTime: '08:00', eveningTime: '21:30', weeklySummary: true };
}

export function defaultReminders(): ReminderSettings {
  return { enabled: false, times: ['09:00', '21:00'], intervalHours: 0, windowStart: '09:00', windowEnd: '22:00' };
}
