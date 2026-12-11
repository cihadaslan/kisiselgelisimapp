/** GitHub'daki son sürüm bilgisi (uygulama içi güncelleme). */
export const RELEASES_API = 'https://api.github.com/repos/cihadaslan/kisiselgelisimapp/releases/latest';

/** En fazla bu sıklıkta denetlenir. */
export const CHECK_EVERY_MS = 6 * 60 * 60 * 1000;

export type UpdateInfo = { version: string; notes: string; apkUrl: string; sizeBytes: number; publishedAt: string };

/** "v0.10.2" → [0,10,2]. Geçersizse null. */
export function parseVersion(v: string): number[] | null {
  const m = /^v?(\d+)\.(\d+)\.(\d+)/.exec(v.trim());
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}

/** a > b ise 1, eşitse 0, küçükse -1. */
export function compareVersions(a: string, b: string): number {
  const x = parseVersion(a);
  const y = parseVersion(b);
  if (!x || !y) return 0;
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i] ? 1 : -1;
  return 0;
}

type Release = {
  tag_name?: string;
  body?: string;
  draft?: boolean;
  prerelease?: boolean;
  published_at?: string;
  assets?: { name?: string; browser_download_url?: string; size?: number }[];
};

/** GitHub yanıtından güncelleme bilgisini çıkarır; mevcut sürümden yeni değilse null. */
export function parseRelease(json: unknown, currentVersion: string): UpdateInfo | null {
  const r = json as Release;
  if (!r || typeof r.tag_name !== 'string' || r.draft || r.prerelease) return null;
  if (compareVersions(r.tag_name, currentVersion) <= 0) return null;
  const apk = (r.assets ?? []).find((a) => typeof a.name === 'string' && a.name.endsWith('.apk') && a.browser_download_url);
  if (!apk) return null;
  return {
    version: r.tag_name.replace(/^v/, ''),
    notes: turkishNotes(r.body ?? ''),
    apkUrl: apk.browser_download_url!,
    sizeBytes: apk.size ?? 0,
    publishedAt: r.published_at ?? '',
  };
}

/** Sürüm notlarından yalnızca Türkçe bölümü alır (yoksa tamamını, kısaltılmış). */
export function turkishNotes(body: string): string {
  const start = body.indexOf('### 🇹🇷');
  let text = body;
  if (start >= 0) {
    const after = body.slice(start).replace(/^### .*\n/, '');
    const end = after.search(/\n### |\n---/);
    text = end >= 0 ? after.slice(0, end) : after;
  }
  return text
    .replace(/\*\*/g, '')
    .replace(/^\s*-\s+/gm, '• ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, 2500);
}

export function formatMB(bytes: number): string {
  return `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;
}
