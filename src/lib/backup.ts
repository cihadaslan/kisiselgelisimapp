import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import type { AppData } from '../types';
import { backupDate, dayKey, makeBackup, parseBackup } from './journal';

/** Yedeği bir .json dosyasına yazar ve paylaşım menüsünü açar (Drive, WhatsApp, Dosyalar...). */
export async function exportBackup(data: AppData): Promise<void> {
  const file = new File(Paths.cache, `ilham-yedek-${dayKey()}.json`);
  if (file.exists) file.delete();
  file.create();
  await file.write(JSON.stringify(makeBackup(data), null, 2));
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'İlham yedeğini kaydet' });
}

/** Kullanıcının seçtiği yedek dosyasını okur. İptal edilirse null. */
export async function pickBackup(): Promise<{ data: AppData; exportedAt: string | null } | null> {
  const picked = await File.pickFileAsync({ mimeTypes: ['application/json', 'text/plain', '*/*'] });
  if (picked.canceled || !picked.result) return null;
  const text = await picked.result.text();
  return { data: parseBackup(text), exportedAt: backupDate(text) };
}

/** Son yedekten bu yana geçen gün (hiç yedek yoksa null). */
export function daysSinceBackup(lastBackupAt: string | undefined, now = new Date()): number | null {
  if (!lastBackupAt) return null;
  return Math.floor((now.getTime() - new Date(lastBackupAt).getTime()) / 86_400_000);
}
