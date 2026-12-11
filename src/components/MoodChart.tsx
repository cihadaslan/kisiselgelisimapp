import { Text, View } from 'react-native';
import { moodEmoji, type MoodDay } from '../lib/mood';
import { ui } from './Sheet';

/** Günlük ruh hali çubuk grafiği (1–9 basamak). */
export function MoodChart({ series }: { series: MoodDay[] }) {
  const H = 110;
  const step = series.length > 14 ? 3 : 1;
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: H + 26, gap: 3 }}>
        {series.map((d) => (
          <View
            key={d.key}
            style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end' }}
            accessibilityLabel={d.avg === null ? `${d.key}: kayıt yok` : `${d.key}: ${d.avg.toFixed(1)} / 9`}
          >
            {d.avg !== null && series.length <= 14 ? <Text style={{ fontSize: 13 }}>{moodEmoji(d.avg)}</Text> : null}
            <View
              style={{
                width: '80%',
                height: d.avg === null ? 3 : Math.max(6, (d.avg / 9) * H),
                borderRadius: 4,
                backgroundColor: d.avg === null ? '#E2E8F0' : d.avg >= 7 ? '#22C55E' : d.avg >= 5 ? '#0EA5E9' : d.avg >= 3 ? '#F59E0B' : '#EF4444',
              }}
            />
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 3, marginTop: 4 }}>
        {series.map((d, i) => (
          <Text key={d.key} style={[ui.hint, { flex: 1, textAlign: 'center', fontSize: 10 }]}>
            {i % step === 0 ? d.label : ''}
          </Text>
        ))}
      </View>
    </View>
  );
}
