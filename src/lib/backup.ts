import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import type { AppData } from '../types';
import { dayKey, makeBackup, parseBackup } from './journal';

/** Yedeği bir .json dosyasına yazar ve paylaşım menüsünü açar (Drive, WhatsApp, Dosyalar...). */
export async function exportBackup(data: AppData): Promise<void> {
  const file = new File(Paths.cache, `ilham-yedek-${dayKey()}.json`);
  if (file.exists) file.delete();
  file.create();
  await file.write(JSON.stringify(makeBackup(data), null, 2));
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'İlham yedeğini kaydet' });
}

/** Kullanıcının seçtiği yedek dosyasını okur. İptal edilirse null. */
export async function pickBackup(): Promise<AppData | null> {
  const picked = await File.pickFileAsync({ mimeTypes: ['application/json', 'text/plain', '*/*'] });
  if (picked.canceled || !picked.result) return null;
  return parseBackup(await picked.result.text());
}
