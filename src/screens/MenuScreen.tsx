import Constants from 'expo-constants';
import { Pressable, Text, View } from 'react-native';
import { Sheet, ui } from '../components/Sheet';
import { currentStreak } from '../lib/activity';
import { todayIntention } from '../lib/journal';
import { routineDone } from '../lib/routine';
import { baseItems } from '../lib/remote';
import type { AppData } from '../types';

export type SheetName =
  | 'menu' | 'categories' | 'reminders' | 'favorites' | 'intention' | 'evidence' | 'backup'
  | 'breath' | 'belly' | 'frequency' | 'dreams' | 'journeys' | 'sabah' | 'aksam' | 'ozet' | 'guncelleme' | 'dinle' | 'uyku' | 'ruhhali' | 'tercihler' | 'seriler' | 'gorunum';

export function MenuScreen({
  data,
  go,
  onClose,
  hasUpdate,
}: {
  data: AppData;
  go: (s: SheetName) => void;
  onClose: () => void;
  hasUpdate?: boolean;
}) {
  const intention = todayIntention(data);
  const streak = currentStreak(data.activity);
  const items: { key: SheetName; icon: string; title: string; sub: string }[] = [
    { key: 'sabah', icon: '☀️', title: 'Sabah rutini', sub: `Nefes, niyet, olumlama · 2 dk${routineDone(data, 'sabah') ? ' · bugün ✓' : ''}` },
    { key: 'aksam', icon: '🌙', title: 'Akşam rutini', sub: `Kanıt defteri ve şükran · 2 dk${routineDone(data, 'aksam') ? ' · bugün ✓' : ''}` },
    { key: 'dinle', icon: '🔊', title: 'Sesli dinle', sub: 'Sesli olumlamalar ve kısa meditasyonlar' },
    { key: 'ruhhali', icon: '😊', title: 'Ruh hali', sub: 'Günde bir emoji, zaman içinde grafiğin' },
    { key: 'uyku', icon: '😴', title: 'Uyku modu', sub: 'Karanlık ekran, yavaş nefes, kendiliğinden kapanır' },
    { key: 'ozet', icon: '🔥', title: 'Seri ve haftalık özet', sub: `${streak} günlük seri` },
    { key: 'intention', icon: '🎯', title: 'Günün niyeti', sub: intention ? intention.text : 'Bugün için bir niyet belirle' },
    { key: 'seriler', icon: '📚', title: 'Mini seriler', sub: 'Günde bir bölüm: Öz değer haftası ve daha fazlası' },
    { key: 'journeys', icon: '🗺️', title: '21 günlük yolculuklar', sub: `${Object.keys(data.journeys).length} aktif yolculuk` },
    { key: 'frequency', icon: '🎚️', title: 'Frekans kontrolü', sub: 'Şu an nasıl hissediyorsun? Bir basamak yüksel' },
    { key: 'belly', icon: '🎧', title: 'Karın nefesi', sub: 'Gözler kapalı, sesle 30 dakikalık nefes meditasyonu' },
    { key: 'breath', icon: '🌬️', title: 'Nefes molası', sub: 'Kutu, 4-7-8 ve sakin nefes' },
    { key: 'dreams', icon: '🌠', title: 'Hayal panosu', sub: `${data.dreams.length} hayal` },
    { key: 'evidence', icon: '📔', title: 'Kanıt defteri', sub: `${data.evidence.length} güzel an biriktirdin` },
    { key: 'favorites', icon: '♥', title: 'Favorilerim', sub: `${data.favorites.length} içerik` },
    { key: 'reminders', icon: '🔔', title: 'Hatırlatıcılar', sub: data.reminders.enabled ? 'Açık' : 'Kapalı' },
    { key: 'categories', icon: '🗂️', title: 'Kategoriler', sub: `${data.categories.filter((c) => c.enabled).length} açık kategori` },
    { key: 'backup', icon: '💾', title: 'Yedekleme', sub: 'Verilerini dosyaya kaydet ya da geri yükle' },
    { key: 'gorunum', icon: '🔠', title: 'Görünüm', sub: 'Yazı boyutu ve koyu tema' },
    { key: 'tercihler', icon: '🧭', title: 'Tercihlerim', sub: 'Odak alanların ve içerik türlerin' },
    { key: 'guncelleme', icon: '⬆️', title: 'Güncelleme', sub: hasUpdate ? '🎉 Yeni sürüm hazır' : 'Yeni sürümü denetle' },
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
        {`İlham v${Constants.expoConfig?.version ?? '?'} · ${baseItems(data).length} hazır içerik · `}
        {data.remote
          ? `içerikler güncellendi: ${new Date(data.remote.fetchedAt).toLocaleDateString('tr-TR')}`
          : 'içerik tablosuna henüz bağlanılmadı'}
      </Text>
    </Sheet>
  );
}
