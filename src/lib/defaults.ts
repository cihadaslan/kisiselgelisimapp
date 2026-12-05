import categoriesJson from '../content/categories.json';
import itemsJson from '../content/items.json';
import type { AppData, Category, ContentItem } from '../types';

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
  };
}
