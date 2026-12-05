import { Directory, File, Paths } from 'expo-file-system';

function dir(): Directory {
  const d = new Directory(Paths.document, 'hayal-panosu');
  if (!d.exists) d.create({ intermediates: true });
  return d;
}

/** Galeriden/dosyalardan bir görsel seçtirir ve uygulamanın kendi klasörüne kopyalar. */
export async function pickDreamImage(id: string): Promise<string | null> {
  const picked = await File.pickFileAsync({ mimeTypes: ['image/*'] });
  if (picked.canceled || !picked.result) return null;
  const ext = (picked.result.name.split('.').pop() || 'jpg').toLowerCase().slice(0, 5);
  const target = new File(dir(), `${id}.${ext}`);
  if (target.exists) target.delete();
  await picked.result.copy(target);
  return target.uri;
}

export function deleteDreamImage(uri?: string) {
  if (!uri) return;
  try {
    const f = new File(uri);
    if (f.exists) f.delete();
  } catch {
    // yoksay
  }
}

