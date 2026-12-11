import { Pressable, Share, Text, View } from 'react-native';
import { Sheet, ui } from '../components/Sheet';
import { summaryLines, weekSummary } from '../lib/activity';
import type { AppData } from '../types';
import { ReminderSettings } from './RoutineScreen';

type Props = { data: AppData; update: (fn: (d: AppData) => AppData) => void; onClose: () => void; onBack: () => void };

/** Seri sayacı ve haftalık özet. */
export function StatsScreen({ data, update, onClose, onBack }: Props) {
  const w = weekSummary(data.activity);
  const lines = summaryLines(w.totals);
  const share = () =>
    Share.share({
      message: `Bu hafta kendime ${w.activeDays} gün zaman ayırdım 🔥\n${lines.join('\n')}\n\nİlham uygulamasından ✨`,
    }).catch(() => undefined);

  return (
    <Sheet title="Haftalık özet" onClose={onClose} onBack={onBack}>
      <View style={[ui.card, { alignItems: 'center', paddingVertical: 22 }]}>
        <Text style={{ fontSize: 54 }} accessibilityElementsHidden>
          🔥
        </Text>
        <Text style={[ui.title, { fontSize: 26, marginTop: 4 }]}>{w.streak} günlük seri</Text>
        <Text style={ui.hint}>En uzun serin: {w.best} gün</Text>
      </View>

      <View style={ui.card}>
        <Text style={ui.title}>Son 7 gün</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
          {w.days.map((d) => (
            <View key={d.key} style={{ alignItems: 'center', gap: 6 }} accessibilityLabel={`${d.label}: ${d.active ? 'aktif' : 'boş'}`}>
              <View
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  backgroundColor: d.active ? '#F97316' : '#E2E8F0',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text style={{ color: d.active ? '#fff' : '#94A3B8', fontWeight: '800' }}>{d.active ? '✓' : ''}</Text>
              </View>
              <Text style={[ui.hint, { fontSize: 12 }]}>{d.label}</Text>
            </View>
          ))}
        </View>
        <Text style={[ui.body, { marginTop: 14 }]}>{w.message}</Text>
      </View>

      <View style={ui.card}>
        <Text style={ui.title}>Bu hafta</Text>
        {lines.length ? (
          lines.map((l) => (
            <Text key={l} style={[ui.body, { paddingVertical: 3 }]}>
              {l}
            </Text>
          ))
        ) : (
          <Text style={ui.hint}>Henüz kayıt yok. Sabah rutiniyle başlayabilirsin.</Text>
        )}
        {lines.length ? (
          <Pressable onPress={share} style={ui.secondary} accessibilityRole="button">
            <Text style={ui.secondaryText}>↗ Özeti paylaş</Text>
          </Pressable>
        ) : null}
      </View>

      <Text style={[ui.hint, { paddingHorizontal: 4 }]}>
        Bir günü “aktif” saymak için tek bir şey yeter: rutin, nefes, niyet, kanıt, şükran ya da bir ilham içeriği.
      </Text>
      <ReminderSettings data={data} update={update} />
    </Sheet>
  );
}
