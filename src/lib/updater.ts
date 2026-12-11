import Constants from 'expo-constants';
import { Directory, File, Paths } from 'expo-file-system';
import { getContentUriAsync } from 'expo-file-system/legacy';
import * as IntentLauncher from 'expo-intent-launcher';
import { Linking, Platform } from 'react-native';
import { RELEASES_API, parseRelease, type UpdateInfo } from './updateCheck';

export const currentVersion = (): string => Constants.expoConfig?.version ?? '0.0.0';

/** GitHub'da daha yeni bir sürüm var mı? İnternet yoksa ya da hata olursa null. */
export async function checkForUpdate(): Promise<UpdateInfo | null> {
  if (Platform.OS !== 'android') return null;
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(RELEASES_API, { signal: ctrl.signal, headers: { Accept: 'application/vnd.github+json' } });
    if (!res.ok) return null;
    return parseRelease(await res.json(), currentVersion());
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

/**
 * APK'yı indirir ve Android'in kurulum ekranını açar.
 * İlk seferde Android "Bu kaynaktan yüklemeye izin ver" ayarını sorar.
 */
export async function downloadAndInstall(info: UpdateInfo, onProgress: (ratio: number) => void): Promise<void> {
  const dir = new Directory(Paths.cache, 'guncelleme');
  if (dir.exists) dir.delete();
  dir.create();
  const target = new File(dir, `Ilham-v${info.version}.apk`);
  const file = await File.downloadFileAsync(info.apkUrl, target, {
    idempotent: true,
    onProgress: ({ bytesWritten, totalBytes }) => {
      const total = totalBytes > 0 ? totalBytes : info.sizeBytes;
      if (total > 0) onProgress(Math.min(1, bytesWritten / total));
    },
  });
  onProgress(1);
  const uri = await getContentUriAsync(file.uri);
  await IntentLauncher.startActivityAsync('android.intent.action.VIEW', {
    data: uri,
    flags: 1, // FLAG_GRANT_READ_URI_PERMISSION
    type: 'application/vnd.android.package-archive',
  });
}

/** Yedek yol: APK bağlantısını tarayıcıda aç (tarayıcı indirir). */
export function openInBrowser(info: UpdateInfo): void {
  Linking.openURL(info.apkUrl).catch(() => undefined);
}
