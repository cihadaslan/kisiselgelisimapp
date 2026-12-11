import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Sheet, ui } from '../components/Sheet';
import { SERIES, completePart, isSeriesComplete, unlockedPart } from '../lib/series';
import { speak, stopSpeaking } from '../lib/speech';
import type { AppData } from '../types';

type Props = { data: AppData; update: (fn: (d: AppData) => AppData) => void; onClose: () => void; onBack: () => void };

/** Mini seriler: 5–7 bölümlük, günde bir bölüm açılan kısa okuma dizileri. */
export function SeriesScreen({ data, update, onClose, onBack }: Props) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [partIdx, setPartIdx] = useState<number | null>(null);
  const cats = new Map(data.categories.map((c) => [c.id, c]));
  const series = openId ? SERIES.find((s) => s.id === openId) : null;

  if (series && partIdx !== null) {
    const part = series.parts[partIdx];
    const p = data.series[series.id];
    const done = !!p?.done.includes(partIdx);
    return (
      <Sheet
        title={`${partIdx + 1}. bölüm`}
        onClose={() => {
          stopSpeaking();
          onClose();
        }}
        onBack={() => {
          stopSpeaking();
          setPartIdx(null);
        }}
      >
        <View style={ui.card}>
          <Text style={ui.hint}>
            {series.emoji} {series.title} · {partIdx + 1}/{series.parts.length}
          </Text>
          <Text style={[ui.title, { fontSize: 22, marginTop: 6 }]} accessibilityRole="header">
            {part.title}
          </Text>
          <Text style={[ui.body, { fontSize: 17, lineHeight: 26 }]}>{part.body}</Text>
          <Pressable onPress={() => speak(`${part.title}. ${part.body} Bugünün uygulaması: ${part.exercise}`)} style={ui.secondary} accessibilityRole="button">
            <Text style={ui.secondaryText}>🔊 Sesli dinle</Text>
          </Pressable>
        </View>
        <View style={[ui.card, ui.noteCard]}>
          <Text style={ui.title}>✍️ Bugünün uygulaması</Text>
          <Text style={ui.body}>{part.exercise}</Text>
        </View>
        {!done ? (
          <Pressable
            onPress={() => {
              update((d) => completePart(d, series.id, partIdx));
              stopSpeaking();
              setPartIdx(null);
            }}
            style={ui.primary}
            accessibilityRole="button"
          >
            <Text style={ui.primaryText}>✓ Okudum, uygulayacağım</Text>
          </Pressable>
        ) : (
          <Text style={[ui.hint, { textAlign: 'center' }]}>✓ Bu bölümü tamamladın.</Text>
        )}
      </Sheet>
    );
  }

  if (series) {
    const p = data.series[series.id];
    const open = unlockedPart(series, p);
    const complete = isSeriesComplete(series, p);
    const cat = cats.get(series.categoryId);
    return (
      <Sheet title={series.title} onClose={onClose} onBack={() => setOpenId(null)}>
        <View style={[ui.card, { backgroundColor: cat?.color ?? '#0284C7' }]}>
          <Text style={{ color: '#fff', fontSize: 15, fontWeight: '700' }}>{cat ? `${cat.emoji} ${cat.name}` : series.emoji}</Text>
          <Text style={{ color: '#fff', fontSize: 16, marginTop: 6, lineHeight: 23 }}>{series.intro}</Text>
          <Text style={{ color: '#fff', fontWeight: '800', marginTop: 10 }}>
            {complete ? '🎉 Seriyi tamamladın!' : `${p?.done.length ?? 0}/${series.parts.length} bölüm tamamlandı`}
          </Text>
        </View>
        {series.parts.map((part, i) => {
          const done = !!p?.done.includes(i);
          const locked = i > open;
          const waiting = locked && i === (p?.done.length ?? 0);
          return (
            <Pressable
              key={i}
              disabled={locked}
              onPress={() => setPartIdx(i)}
              style={[ui.card, ui.row, { opacity: locked ? 0.5 : 1 }, i === open && !done && { borderWidth: 2, borderColor: '#0EA5E9' }]}
              accessibilityRole="button"
              accessibilityState={{ disabled: locked }}
            >
              <Text style={{ fontSize: 22 }}>{done ? '✅' : locked ? '🔒' : '📖'}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[ui.hint, { fontWeight: '700' }]}>{i + 1}. bölüm</Text>
                <Text style={[ui.body, { fontWeight: '600' }]}>{locked ? (waiting ? 'Yarın açılacak' : 'Önceki bölümleri tamamla') : part.title}</Text>
              </View>
            </Pressable>
          );
        })}
      </Sheet>
    );
  }

  return (
    <Sheet title="Mini seriler" onClose={onClose} onBack={onBack}>
      <Text style={[ui.hint, { paddingHorizontal: 4 }]}>
        Her seri 5–7 kısa bölümden oluşur. Günde bir bölüm oku, küçük uygulamasını yap. Ertesi gün yeni bölüm açılır.
      </Text>
      {SERIES.map((s) => {
        const p = data.series[s.id];
        const n = p?.done.length ?? 0;
        return (
          <Pressable
            key={s.id}
            onPress={() => setOpenId(s.id)}
            style={({ pressed }) => [ui.card, ui.row, pressed && { opacity: 0.7 }]}
            accessibilityRole="button"
          >
            <Text style={{ fontSize: 30 }}>{s.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={[ui.title, { marginBottom: 2 }]}>{s.title}</Text>
              <Text style={ui.hint}>
                {n === 0 ? `${s.parts.length} bölüm` : n >= s.parts.length ? '🎉 Tamamlandı' : `${n}/${s.parts.length} bölüm`}
              </Text>
              <View style={{ height: 5, borderRadius: 3, backgroundColor: '#E2E8F0', marginTop: 8 }}>
                <View style={{ width: `${(n / s.parts.length) * 100}%`, height: 5, borderRadius: 3, backgroundColor: '#0EA5E9' }} />
              </View>
            </View>
            <Text style={[ui.hint, { fontSize: 22 }]}>›</Text>
          </Pressable>
        );
      })}
    </Sheet>
  );
}
