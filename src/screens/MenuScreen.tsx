import Constants from 'expo-constants';
import { Pressable, Text, View } from 'react-native';
import { Sheet, ui } from '../components/Sheet';
import { currentStreak } from '../lib/activity';
import { todayIntention } from '../lib/journal';
import { routineDone } from '../lib/routine';
import { baseItems } from '../lib/remote';
import type { AppData } from '../types';
import { daysSinceBackup } from '../lib/backup';
import { dayKey } from '../lib/dates';
import { promptFor } from '../lib/diary';

export type SheetName =
  | 'menu' | 'categories' | 'reminders' | 'favorites' | 'intention' | 'evidence' | 'backup'
  | 'breath' | 'belly' | 'frequency' | 'dreams' | 'journeys' | 'sabah' | 'aksam' | 'ozet' | 'guncelleme' | 'dinle' | 'uyku' | 'ruhhali' | 'tercihler' | 'seriler' | 'gorunum'
  | 'hedefler' | 'gunluk' | 'karne' | 'programlar' | 'olumlamalar' | 'kart' | 'kilit' | 'quickbreath';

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
  const habitsToday = data.habits.filter((h) => h.days.includes(dayKey())).length;
  const wroteToday = data.diary.some((e) => e.date === dayKey());
  const activePrograms = Object.values(data.programs).filter((p) => p.done.length < 30).length;
  const backupDays = daysSinceBackup(data.settings.lastBackupAt);
  type Row = { key: SheetName; icon: string; title: string; sub: string };
  const sections: { title: string; rows: Row[] }[] = [
    {
      title: 'Her gün',
      rows: [
        { key: 'sabah', icon: '☀️', title: 'Sabah rutini', sub: `Nefes, niyet, olumlama · 2 dk${routineDone(data, 'sabah') ? ' · bugün ✓' : ''}` },
        { key: 'aksam', icon: '🌙', title: 'Akşam rutini', sub: `Kanıt defteri ve şükran · 2 dk${routineDone(data, 'aksam') ? ' · bugün ✓' : ''}` },
        { key: 'gunluk', icon: '✍️', title: 'Günlük', sub: wroteToday ? 'Bugün yazdın ✓' : `Günün sorusu: ${promptFor()}` },
        { key: 'hedefler', icon: '✅', title: 'Hedefler ve alışkanlıklar', sub: data.habits.length ? `Bugün ${habitsToday}/${data.habits.length} alışkanlık · ${data.goals.filter((g) => !g.doneAt).length} hedef` : 'Alışkanlık serileri ve hedef adımları' },
        { key: 'intention', icon: '🎯', title: 'Günün niyeti', sub: intention ? intention.text : 'Bugün için bir niyet belirle' },
        { key: 'ruhhali', icon: '😊', title: 'Ruh hali', sub: 'Günde bir emoji, zaman içinde grafiğin' },
      ],
    },
    {
      title: 'Gelişim',
      rows: [
        { key: 'programlar', icon: '📅', title: '30 günlük programlar', sub: activePrograms ? `${activePrograms} aktif program` : 'Öz değer, bolluk bilinci, sakin zihin' },
        { key: 'karne', icon: '📊', title: 'Aylık gelişim karnesi', sub: 'Bu ay ve geçen ayla kıyas' },
        { key: 'ozet', icon: '🔥', title: 'Seri ve haftalık özet', sub: `${streak} günlük seri` },
        { key: 'seriler', icon: '📚', title: 'Mini seriler', sub: 'Günde bir bölüm: Öz değer haftası ve daha fazlası' },
        { key: 'journeys', icon: '🗺️', title: '21 günlük yolculuklar', sub: `${Object.keys(data.journeys).length} aktif yolculuk` },
        { key: 'evidence', icon: '📔', title: 'Kanıt defteri', sub: `${data.evidence.length} güzel an biriktirdin` },
        { key: 'dreams', icon: '🌠', title: 'Hayal panosu', sub: `${data.dreams.length} hayal` },
      ],
    },
    {
      title: 'Rahatla',
      rows: [
        { key: 'breath', icon: '🌬️', title: 'Nefes molası', sub: 'Kutu, 4-7-8 ve sakin nefes' },
        { key: 'belly', icon: '🎧', title: 'Karın nefesi', sub: 'Gözler kapalı, sesle 30 dakikalık nefes meditasyonu' },
        { key: 'dinle', icon: '🔊', title: 'Sesli dinle', sub: 'Sesli olumlamalar ve kısa meditasyonlar' },
        { key: 'uyku', icon: '😴', title: 'Uyku modu', sub: 'Karanlık ekran, yavaş nefes, kendiliğinden kapanır' },
        { key: 'frequency', icon: '🎚️', title: 'Frekans kontrolü', sub: 'Şu an nasıl hissediyorsun? Bir basamak yüksel' },
      ],
    },
    {
      title: 'İçeriklerim',
      rows: [
        { key: 'favorites', icon: '♥', title: 'Favorilerim', sub: `${data.favorites.length} içerik · ${data.folders.length} klasör` },
        { key: 'olumlamalar', icon: '💬', title: 'Olumlamalarım', sub: `${data.affirmations.length} kendi olumlaman · sesli dinle` },
        { key: 'categories', icon: '🗂️', title: 'Kategoriler', sub: `${data.categories.filter((c) => c.enabled).length} açık kategori` },
      ],
    },
    {
      title: 'Ayarlar',
      rows: [
        { key: 'reminders', icon: '🔔', title: 'Hatırlatıcılar', sub: `${data.reminders.enabled ? 'İçerik bildirimleri açık' : 'İçerik bildirimleri kapalı'}${data.settings.smartReminder ? ' · akıllı hatırlatıcı açık' : ''}` },
        { key: 'kilit', icon: '🔒', title: 'Uygulama kilidi', sub: data.settings.lock?.enabled ? 'Açık' : 'PIN ya da parmak izi ile koru' },
        { key: 'backup', icon: '💾', title: 'Yedekleme', sub: backupDays === null ? '⚠️ Henüz yedek yok' : `Son yedek: ${backupDays === 0 ? 'bugün' : `${backupDays} gün önce`}` },
        { key: 'gorunum', icon: '🔠', title: 'Görünüm', sub: 'Yazı boyutu ve koyu tema' },
        { key: 'tercihler', icon: '🧭', title: 'Tercihlerim', sub: 'Odak alanların ve içerik türlerin' },
        { key: 'guncelleme', icon: '⬆️', title: 'Güncelleme', sub: hasUpdate ? '🎉 Yeni sürüm hazır' : 'Yeni sürümü denetle' },
      ],
    },
  ];
  return (
    <Sheet title="Menü" onClose={onClose}>
      {sections.map((sec) => (
        <View key={sec.title} style={{ gap: 10 }}>
          <Text style={[ui.hint, { fontWeight: '800', marginTop: 8, marginLeft: 4, textTransform: 'uppercase', letterSpacing: 1 }]}>{sec.title}</Text>
          {sec.rows.map((i) => (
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
        </View>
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
