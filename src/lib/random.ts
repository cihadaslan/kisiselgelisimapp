import type { Category, ContentItem, DiscoverItem } from '../types';
import { itemsForCategory } from './data';

export type Pick = { category: Category; item: ContentItem };

export type RandomFn = () => number;

function pickOne<T>(list: T[], rand: RandomFn): T {
  return list[Math.floor(rand() * list.length)];
}

/** Ağırlıklı seçim (ağırlık fonksiyonu yoksa eşit olasılık). */
function pickWeighted<T>(list: T[], rand: RandomFn, weight?: (x: T) => number): T {
  if (!weight) return pickOne(list, rand);
  const ws = list.map((x) => Math.max(0, weight(x)));
  const total = ws.reduce((a, b) => a + b, 0);
  if (total <= 0) return pickOne(list, rand);
  let r = rand() * total;
  for (let i = 0; i < list.length; i++) {
    r -= ws[i];
    if (r < 0) return list[i];
  }
  return list[list.length - 1];
}

/** Kişiselleştirme: kategori ve içerik ağırlıkları. */
export type PickWeights = { category?: (c: Category) => number; item?: (i: ContentItem) => number };

/** Kategorinin anahtar kelimelerinden internette keşif kartı üretir. */
export function makeDiscoverItem(category: Category, rand: RandomFn): DiscoverItem | null {
  if (category.keywords.length === 0) return null;
  const keyword = pickOne(category.keywords, rand);
  return {
    id: `discover:${category.id}:${keyword}`,
    categoryId: category.id,
    type: 'discover',
    keyword,
    imageSeed: `${category.id}-${keyword}-${Math.floor(rand() * 1000)}`,
  };
}

/**
 * Rastgele bir kategori ve o kategoriden rastgele bir içerik seçer.
 * - Yalnızca açık (enabled) kategoriler kullanılır; focusId verilirse yalnızca o kategori.
 * - Her kategoride ayrıca anahtar kelimeye dayalı bir "keşif" kartı da şansa dahildir,
 *   böylece içeriği olmayan yeni kategoriler de çalışır.
 * - Bir önceki içerik (mümkünse) tekrar gösterilmez.
 */
export function pickRandom(params: {
  categories: Category[];
  builtInItems: ContentItem[];
  userItems: ContentItem[];
  focusId?: string | null;
  previousId?: string | null;
  rand?: RandomFn;
  weights?: PickWeights;
}): Pick | null {
  const { builtInItems, userItems, focusId, previousId } = params;
  const rand = params.rand ?? Math.random;
  let pool = params.categories.filter((c) => c.enabled);
  if (focusId) pool = params.categories.filter((c) => c.id === focusId);

  const candidates = pool
    .map((category) => {
      const items = itemsForCategory(category.id, builtInItems, userItems);
      const discover = makeDiscoverItem(category, rand);
      return { category, items: discover ? [...items, discover] : items };
    })
    .filter((c) => c.items.length > 0);
  if (candidates.length === 0) return null;

  const w = params.weights ?? {};
  const catW = w.category ? (c: { category: Category }) => w.category!(c.category) : undefined;
  for (let attempt = 0; attempt < 6; attempt++) {
    const { category, items } = pickWeighted(candidates, rand, catW);
    const fresh = items.filter((i) => i.id !== previousId);
    if (fresh.length > 0) return { category, item: pickWeighted(fresh, rand, w.item) };
  }
  const { category, items } = pickWeighted(candidates, rand, catW);
  return { category, item: pickWeighted(items, rand, w.item) };
}
