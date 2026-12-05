import { Pressable, Text, View } from 'react-native';
import { Sheet, ui } from '../components/Sheet';
import { todayIntention } from '../lib/journal';
import { baseItems } from '../lib/remote';
import type { AppData } from '../types';

export type SheetName =
  | 'menu' | 'categories' | 'reminders' | 'favorites' | 'intention' | 'evidence' | 'backup'
  | 'breath' | 'frequency' | 'dreams' | 'journeys';

export function MenuScreen({ data, go, onClose }: { data: AppData; go: (s: SheetName) => void; onClose: () => void }) {
  const intention = todayIntention(data);
  const items: { key: SheetName; icon: string; title: string; sub: string }[] = [
    { key: 'intention', icon: '🎯', title: 'Günün niyeti', sub: intention ? intention.text : 'Bugün için bir niyet belirle' },
    { key: 'journeys', icon: '🗺️', title: '21 günlük yolculuklar', sub: `${Object.keys(data.journeys).length} aktif yolculuk` },
    { key: 'frequency', icon: '🎚️', title: 'Frekans kontrolü', sub: 'Şu an nasıl hissediyorsun? Bir basamak yüksel' },
    { key: 'breath', icon: '🌬️', title: 'Nefes molası', sub: '1, 3 ya da 5 dakikalık sakinleşme' },
    { key: 'dreams', icon: '🌠', title: 'Hayal panosu', sub: `${data.dreams.length} hayal` },
    { key: 'evidence', icon: '📔', title: 'Kanıt defteri', sub: `${data.evidence.length} güzel an biriktirdin` },
    { key: 'favorites', icon: '♥', title: 'Favorilerim', sub: `${data.favorites.length} içerik` },
    { key: 'reminders', icon: '🔔', title: 'Hatırlatıcılar', sub: data.reminders.enabled ? 'Açık' : 'Kapalı' },
    { key: 'categories', icon: '🗂️', title: 'Kategoriler', sub: `${data.categories.filter((c) => c.enabled).length} açık kategori` },
    { key: 'backup', icon: '💾', title: 'Yedekleme', sub: 'Verilerini dosyaya kaydet ya da geri yükle' },
  ];
  return (
    <Sheet title="Menü" onClose={onClose}>
      {items.map((i) => (
        <Pressable
          key={i.key}
          onPress={() => go(i.key)}
          style={({ pressed }) => [ui.card, ui.row, pressed && { opacity: 0.7 }]}
          accessibilityRole="button"
        >
          <Text style={{ fontSize: 26, width: 36, textAlign: 'center' }}>{i.icon}</Text>
          <View style={{ flex: 1 }}>
            <Text style={[ui.title, { marginBottom: 2 }]}>{i.title}</Text>
            <Text style={ui.hint} numberOfLines={1}>
              {i.sub}
            </Text>
          </View>
          <Text style={[ui.hint, { fontSize: 22 }]}>›</Text>
        </Pressable>
      ))}
      <Text style={[ui.hint, { textAlign: 'center', marginTop: 16, fontSize: 12 }]}>
        {`${baseItems(data).length} hazır içerik · `}
        {data.remote
          ? `içerikler güncellendi: ${new Date(data.remote.fetchedAt).toLocaleDateString('tr-TR')}`
          : 'içerik tablosuna henüz bağlanılmadı'}
      </Text>
    </Sheet>
  );
}
