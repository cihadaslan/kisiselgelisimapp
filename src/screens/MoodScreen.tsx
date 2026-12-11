import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { MoodChart } from '../components/MoodChart';
import { Sheet, ui } from '../components/Sheet';
import { nextLevel } from '../lib/frequency';
import { QUICK_MOODS, moodInsight, moodSeries, moodToday } from '../lib/mood';
import type { AppData } from '../types';

type Props = {
  data: AppData;
  onPick: (level: number) => void;
  onClose: () => void;
  onBack: () => void;
  onFrequency: () => void;
  onSuggest: (categoryId: string) => void;
};

/** Ruh hali takibi: günde bir emoji, 7/30 günlük grafik ve ruh haline uygun öneri. */
export function MoodScreen({ data, onPick, onClose, onBack, onFrequency, onSuggest }: Props) {
  const [range, setRange] = useState<7 | 30>(7);
  const series = moodSeries(data.moods, range);
  const today = moodToday(data.moods);
  const target = today ? nextLevel(today.level) : null;
  const cat = target ? data.categories.find((c) => c.id === target.categoryId) : undefined;

  return (
    <Sheet title="Ruh hali" onClose={onClose} onBack={onBack}>
      <View style={ui.card}>
        <Text style={ui.title}>Bugün nasılsın?</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
          {QUICK_MOODS.map((m) => {
            const on = today && Math.abs(today.level - m.level) < 1;
            return (
              <Pressable
                key={m.level}
                onPress={() => onPick(m.level)}
                style={{ alignItems: 'center', padding: 6, borderRadius: 14, backgroundColor: on ? '#E0F2FE' : 'transparent', minWidth: 56 }}
                accessibilityRole="button"
                accessibilityLabel={m.label}
                accessibilityState={{ selected: !!on }}
              >
                <Text style={{ fontSize: 34 }}>{m.emoji}</Text>
                <Text style={[ui.hint, { fontSize: 12 }]}>{m.label}</Text>
              </Pressable>
            );
          })}
        </View>
        {today && cat ? (
          <Pressable onPress={() => onSuggest(cat.id)} style={ui.primary} accessibilityRole="button">
            <Text style={ui.primaryText}>
              Sana iyi gelebilir: {cat.emoji} {cat.name} ›
            </Text>
          </Pressable>
        ) : null}
      </View>

      <View style={ui.card}>
        <View style={[ui.row, { justifyContent: 'space-between', marginBottom: 10 }]}>
          <Text style={[ui.title, { marginBottom: 0 }]}>Grafik</Text>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {([7, 30] as const).map((r) => (
              <Pressable
                key={r}
                onPress={() => setRange(r)}
                style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: range === r ? '#0284C7' : '#E0F2FE' }}
                accessibilityRole="button"
                accessibilityState={{ selected: range === r }}
              >
                <Text style={{ color: range === r ? '#fff' : '#075985', fontWeight: '700' }}>{r} gün</Text>
              </Pressable>
            ))}
          </View>
        </View>
        <MoodChart series={series} />
        <Text style={[ui.body, { marginTop: 12 }]}>{moodInsight(series)}</Text>
      </View>

      <Pressable onPress={onFrequency} style={ui.secondary} accessibilityRole="button">
        <Text style={ui.secondaryText}>🎚️ Daha ayrıntılı: Frekans kontrolü</Text>
      </Pressable>
      <Text style={[ui.hint, { paddingHorizontal: 4 }]}>Frekans kontrolündeki seçimlerin de bu grafiğe eklenir.</Text>
    </Sheet>
  );
}
