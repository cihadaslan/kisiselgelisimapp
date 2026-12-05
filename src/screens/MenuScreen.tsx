import { Pressable, Text, View } from 'react-native';
import { Sheet, ui } from '../components/Sheet';
import { todayIntention } from '../lib/journal';
import type { AppData } from '../types';

export type SheetName = 'menu' | 'categories' | 'reminders' | 'favorites' | 'intention' | 'evidence' | 'backup';

export function MenuScreen({ data, go, onClose }: { data: AppData; go: (s: SheetName) => void; onClose: () => void }) {
  const intention = todayIntention(data);
  const items: { key: SheetName; icon: string; title: string; sub: string }[] = [
    { key: 'intention', icon: '🎯', title: 'Günün niyeti', sub: intention ? intention.text : 'Bugün için bir niyet belirle' },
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
    </Sheet>
  );
}
