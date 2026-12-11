import { Pressable, Text, View } from 'react-native';
import { Sheet, ui } from '../components/Sheet';
import type { AppData, AppSettings } from '../types';

type Props = { data: AppData; update: (fn: (d: AppData) => AppData) => void; onClose: () => void; onBack: () => void };

const SIZES: { v: number; label: string }[] = [
  { v: 1, label: 'Normal' },
  { v: 1.15, label: 'Büyük' },
  { v: 1.3, label: 'Çok büyük' },
];
const THEMES: { v: NonNullable<AppSettings['theme']>; label: string }[] = [
  { v: 'acik', label: '☀️ Açık' },
  { v: 'koyu', label: '🌙 Koyu' },
  { v: 'sistem', label: '📱 Telefona göre' },
];

/** Erişilebilirlik: yazı boyutu ve koyu tema. */
export function AppearanceScreen({ data, update, onClose, onBack }: Props) {
  const scale = data.settings.fontScale ?? 1;
  const theme = data.settings.theme ?? 'acik';
  const set = (patch: Partial<AppSettings>) => update((d) => ({ ...d, settings: { ...d.settings, ...patch } }));

  return (
    <Sheet title="Görünüm" onClose={onClose} onBack={onBack}>
      <View style={ui.card}>
        <Text style={ui.title}>🔠 Yazı boyutu</Text>
        <Seg options={SIZES} value={scale} onPick={(v) => set({ fontScale: v })} />
        <Text style={[ui.body, { marginTop: 12 }]}>Örnek: Bugün kendime nazik davranıyorum.</Text>
        <Text style={[ui.hint, { marginTop: 6 }]}>Telefonun kendi yazı boyutu ayarı da ayrıca uygulanır.</Text>
      </View>
      <View style={ui.card}>
        <Text style={ui.title}>🌓 Tema</Text>
        <Seg options={THEMES} value={theme} onPick={(v) => set({ theme: v })} />
        <Text style={[ui.hint, { marginTop: 8 }]}>Koyu tema menü ve sayfalarda göz yorgunluğunu azaltır. Ana ekran her zaman renklidir.</Text>
      </View>
      <View style={ui.card}>
        <Text style={ui.title}>🗣️ Ekran okuyucu</Text>
        <Text style={ui.hint}>
          Düğmeler TalkBack ile okunacak şekilde etiketlidir. Yazıları sesli dinlemek için içeriklerdeki 🔊 Dinle düğmesini kullanabilirsin.
        </Text>
      </View>
    </Sheet>
  );
}

function Seg<T extends string | number>({ options, value, onPick }: { options: { v: T; label: string }[]; value: T; onPick: (v: T) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
      {options.map((o) => {
        const on = o.v === value;
        return (
          <Pressable
            key={String(o.v)}
            onPress={() => onPick(o.v)}
            style={{ paddingHorizontal: 14, paddingVertical: 10, borderRadius: 999, backgroundColor: on ? '#0284C7' : '#E0F2FE', minHeight: 44, justifyContent: 'center' }}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
          >
            <Text style={{ color: on ? '#fff' : '#075985', fontWeight: '700' }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
