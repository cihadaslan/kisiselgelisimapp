import type { AppData, Category, ContentItem } from '../types';
import { backfillActivity } from './activity';

/**
 * Kayıtlı veriyi, uygulamanın yeni sürümüyle gelen varsayılan kategorilerle birleştirir.
 * Kullanıcının düzenlemeleri korunur; yeni eklenen varsayılan kategoriler listeye eklenir;
 * kullanıcının sildiği varsayılan kategoriler geri gelmez.
 */
export function mergeWithDefaults(saved: AppData | null, defaults: AppData): AppData {
  if (!saved || saved.schemaVersion !== 1 || !Array.isArray(saved.categories)) {
    return defaults;
  }
  const known = new Set(saved.categories.map((c) => c.id));
  const deleted = new Set(saved.deletedBuiltInIds ?? []);
  const added = defaults.categories.filter((c) => !known.has(c.id) && !deleted.has(c.id));
  return {
    schemaVersion: 1,
    categories: [...saved.categories, ...added],
    userItems: Array.isArray(saved.userItems) ? saved.userItems : [],
    deletedBuiltInIds: [...deleted],
    reminders: { ...defaults.reminders, ...(saved.reminders ?? {}) },
    favorites: Array.isArray(saved.favorites) ? saved.favorites : [],
    intentions: Array.isArray(saved.intentions) ? saved.intentions : [],
    evidence: Array.isArray(saved.evidence) ? saved.evidence : [],
    moods: Array.isArray(saved.moods) ? saved.moods : [],
    dreams: Array.isArray(saved.dreams) ? saved.dreams : [],
    journeys: saved.journeys && typeof saved.journeys === 'object' ? saved.journeys : {},
    ...(saved.remote && Array.isArray(saved.remote.items) ? { remote: saved.remote } : {}),
    activity:
      saved.activity && typeof saved.activity === 'object'
        ? saved.activity
        : backfillActivity(saved.evidence ?? [], saved.intentions ?? [], saved.moods ?? []),
    gratitude: Array.isArray(saved.gratitude) ? saved.gratitude : [],
    series: saved.series && typeof saved.series === 'object' ? saved.series : {},
    settings: { ...defaults.settings, ...(saved.settings ?? {}) },
    ...(saved.profile && Array.isArray(saved.profile.focus) ? { profile: saved.profile } : {}),
    habits: Array.isArray(saved.habits) ? saved.habits : [],
    goals: Array.isArray(saved.goals) ? saved.goals : [],
    diary: Array.isArray(saved.diary) ? saved.diary : [],
    programs: saved.programs && typeof saved.programs === 'object' ? saved.programs : {},
    folders: Array.isArray(saved.folders) ? saved.folders : [],
    affirmations: Array.isArray(saved.affirmations) ? saved.affirmations : [],
    usage: Array.isArray(saved.usage) && saved.usage.length === 24 ? saved.usage : new Array(24).fill(0),
  };
}

/** Türkçe karakterleri sadeleştirerek benzersiz bir kimlik üretir. */
export function slugify(name: string): string {
  const map: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', İ: 'i', ö: 'o', ş: 's', ü: 'u' };
  return (
    name
      .trim()
      .toLocaleLowerCase('tr')
      .replace(/[çğıİöşü]/g, (ch) => map[ch] ?? ch)
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'kategori'
  );
}

export function uniqueId(base: string, taken: Iterable<string>): string {
  const set = new Set(taken);
  if (!set.has(base)) return base;
  let i = 2;
  while (set.has(`${base}-${i}`)) i++;
  return `${base}-${i}`;
}

/** "a, b ,c" gibi metni temiz bir anahtar kelime listesine çevirir. */
export function parseKeywords(input: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of input.split(/[,\n]/)) {
    const k = raw.trim();
    const key = k.toLocaleLowerCase('tr');
    if (k && !seen.has(key)) {
      seen.add(key);
      out.push(k);
    }
  }
  return out;
}

/** YouTube bağlantısından video kimliğini çıkarır (watch, youtu.be, shorts, embed). */
export function extractYouTubeId(input: string): string | null {
  const s = input.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
  const m = s.match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/,
  );
  return m ? m[1] : null;
}

export function itemsForCategory(
  categoryId: string,
  builtIn: ContentItem[],
  user: ContentItem[],
): ContentItem[] {
  return [...builtIn, ...user].filter((i) => i.categoryId === categoryId);
}

export function activeCategories(categories: Category[]): Category[] {
  return categories.filter((c) => c.enabled);
}
