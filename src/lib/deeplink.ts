/** ilham://nefes gibi bağlantılardan açılacak bölümü çıkarır (widget düğmeleri için). */
const ROUTES: Record<string, string> = {
  nefes: 'breath',
  'hizli-nefes': 'quickbreath',
  gunluk: 'gunluk',
  aliskanlik: 'hedefler',
  program: 'programlar',
};

export function routeFromUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const m = /^ilham:\/\/\/?([a-z-]+)/i.exec(url.trim());
  if (!m) return null;
  return ROUTES[m[1].toLowerCase()] ?? null;
}
