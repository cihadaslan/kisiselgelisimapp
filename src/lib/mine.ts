import type { AppData, FavoriteFolder } from '../types';

const newId = (prefix: string, now: Date) => `${prefix}-${now.getTime().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;

// ---------- Favori klasörleri ----------

export function addFolder(data: AppData, name: string, emoji = '📁', now = new Date()): AppData {
  const n = name.trim();
  if (!n) return data;
  const f: FavoriteFolder = { id: newId('kl', now), name: n, emoji: emoji || '📁', itemIds: [] };
  return { ...data, folders: [...data.folders, f] };
}

export function removeFolder(data: AppData, id: string): AppData {
  return { ...data, folders: data.folders.filter((f) => f.id !== id) };
}

export function renameFolder(data: AppData, id: string, name: string): AppData {
  const n = name.trim();
  if (!n) return data;
  return { ...data, folders: data.folders.map((f) => (f.id === id ? { ...f, name: n } : f)) };
}

/** İçeriği klasöre ekler ya da çıkarır. Klasöre eklenen içerik favori de olur. */
export function toggleInFolder(data: AppData, folderId: string, itemId: string): AppData {
  const folders = data.folders.map((f) =>
    f.id !== folderId ? f : { ...f, itemIds: f.itemIds.includes(itemId) ? f.itemIds.filter((i) => i !== itemId) : [itemId, ...f.itemIds] },
  );
  const favorites = data.favorites.includes(itemId) ? data.favorites : [itemId, ...data.favorites];
  return { ...data, folders, favorites };
}

/** Favoriden çıkarılan içerik klasörlerden de çıkar. */
export function removeFromAllFolders(data: AppData, itemId: string): AppData {
  return { ...data, folders: data.folders.map((f) => ({ ...f, itemIds: f.itemIds.filter((i) => i !== itemId) })) };
}

// ---------- Kendi olumlamalarım ----------

export const AFFIRMATION_IDEAS = [
  'Ben sevgiyi ve bolluğu hak ediyorum.',
  'Her gün biraz daha güçlü ve huzurluyum.',
  'Kendime güveniyorum; doğru kararlar veriyorum.',
  'Hayatıma güzel fırsatlar akıyor.',
  'Olduğum gibi yeterliyim.',
];

export function addAffirmation(data: AppData, text: string, now = new Date()): AppData {
  const t = text.trim();
  if (!t) return data;
  return { ...data, affirmations: [{ id: newId('ol', now), text: t, createdAt: now.toISOString() }, ...data.affirmations] };
}

export function editAffirmation(data: AppData, id: string, text: string): AppData {
  const t = text.trim();
  if (!t) return removeAffirmation(data, id);
  return { ...data, affirmations: data.affirmations.map((a) => (a.id === id ? { ...a, text: t } : a)) };
}

export function removeAffirmation(data: AppData, id: string): AppData {
  return { ...data, affirmations: data.affirmations.filter((a) => a.id !== id) };
}

/** Sesli seans adımları: her olumlama `repeat` kez, aralarında tekrar etmek için sessizlik. */
export function affirmationSteps(texts: string[], repeat = 1, pause = 4): { text: string; pause: number }[] {
  const out: { text: string; pause: number }[] = [];
  for (const t of texts) for (let i = 0; i < repeat; i++) out.push({ text: t, pause });
  return out;
}
