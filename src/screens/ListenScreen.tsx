import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Sheet, ui } from '../components/Sheet';
import { MEDITATIONS } from '../lib/meditations';
import { baseItems } from '../lib/remote';
import { rotation } from '../lib/reminders';
import { affirmationPool, affirmationText } from '../lib/routine';
import { speakSequence } from '../lib/speech';
import type { AppData } from '../types';

type Props = { data: AppData; onClose: () => void; onBack: () => void; onComplete: () => void };
type Session = { title: string; steps: { text: string; pause: number }[] };

const COUNTS = [5, 10, 20];
const KEEP_AWAKE_TAG = 'ilham-dinle';

/** Sesli olumlamalar ve kısa meditasyonlar (telefonun Türkçe sesiyle). */
export function ListenScreen({ data, onClose, onBack, onComplete }: Props) {
  const [count, setCount] = useState(10);
  const [playing, setPlaying] = useState<Session | null>(null);
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState(false);
  const stopRef = useRef<(() => void) | null>(null);

  const stop = () => {
    stopRef.current?.();
    stopRef.current = null;
    deactivateKeepAwake(KEEP_AWAKE_TAG).catch(() => undefined);
    setPlaying(null);
  };
  useEffect(() => () => stop(), []);

  const start = (session: Session) => {
    stop();
    setDone(false);
    setIndex(0);
    setPlaying(session);
    activateKeepAwakeAsync(KEEP_AWAKE_TAG).catch(() => undefined);
    stopRef.current = speakSequence(session.steps, {
      onStep: setIndex,
      onEnd: () => {
        stop();
        setDone(true);
        onComplete();
      },
    });
  };

  const affirmations = () => {
    const focus = new Set(data.profile?.focus ?? []);
    const enabled = new Set(data.categories.filter((c) => c.enabled).map((c) => c.id));
    const pool = affirmationPool([...baseItems(data), ...data.userItems], enabled);
    const preferred = pool.filter((i) => focus.has(i.categoryId));
    const list = rotation(preferred.length >= count ? preferred : pool, Math.min(count, pool.length));
    start({
      title: `${list.length} olumlama`,
      steps: [
        { text: 'Rahat bir pozisyon al. Her olumlamayı dinle, ardından içinden tekrar et.', pause: 3 },
        ...list.map((i) => ({ text: affirmationText(i), pause: 6 })),
        { text: 'Bu sözler artık seninle. Güzel bir gün geçir.', pause: 0 },
      ],
    });
  };

  if (playing) {
    const step = playing.steps[index];
    return (
      <View style={styles.dark}>
        <Text style={styles.small}>{playing.title}</Text>
        <Text style={styles.big} accessibilityLiveRegion="polite">
          {step?.text}
        </Text>
        <Text style={styles.small}>
          {index + 1} / {playing.steps.length}
        </Text>
        <Pressable onPress={stop} style={styles.stop} accessibilityRole="button">
          <Text style={styles.stopText}>Durdur</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <Sheet title="Sesli dinle" onClose={onClose} onBack={onBack}>
      {done ? (
        <View style={[ui.card, { backgroundColor: '#ECFDF5' }]}>
          <Text style={ui.title}>✓ Seans tamamlandı</Text>
          <Text style={ui.hint}>Kendine ayırdığın bu zaman için teşekkürler.</Text>
        </View>
      ) : null}
      <View style={ui.card}>
        <Text style={ui.title}>✨ Sesli olumlamalar</Text>
        <Text style={[ui.hint, { marginBottom: 8 }]}>
          Olumlamalar tek tek okunur, aralarında tekrar etmen için sessizlik bırakılır. Odak kategorilerin önceliklidir.
        </Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {COUNTS.map((c) => (
            <Pressable
              key={c}
              onPress={() => setCount(c)}
              style={[styles.chip, count === c && styles.chipOn]}
              accessibilityRole="button"
              accessibilityState={{ selected: count === c }}
            >
              <Text style={[styles.chipText, count === c && styles.chipTextOn]}>{c} olumlama</Text>
            </Pressable>
          ))}
        </View>
        <Pressable onPress={affirmations} style={ui.primary} accessibilityRole="button">
          <Text style={ui.primaryText}>▶ Başlat</Text>
        </Pressable>
      </View>

      <Text style={[ui.title, { marginTop: 6 }]}>🧘 Kısa meditasyonlar</Text>
      {MEDITATIONS.map((m) => (
        <Pressable
          key={m.id}
          onPress={() => start({ title: m.title, steps: m.steps })}
          style={({ pressed }) => [ui.card, ui.row, pressed && { opacity: 0.7 }]}
          accessibilityRole="button"
          accessibilityLabel={`${m.title}, yaklaşık ${m.minutes} dakika. Başlat`}
        >
          <Text style={{ fontSize: 28 }}>{m.emoji}</Text>
          <View style={{ flex: 1 }}>
            <Text style={[ui.title, { marginBottom: 2 }]}>{m.title}</Text>
            <Text style={ui.hint}>
              ~{m.minutes} dk · {m.desc}
            </Text>
          </View>
          <Text style={[ui.hint, { fontSize: 22 }]}>▶</Text>
        </Pressable>
      ))}
      <Text style={[ui.hint, { paddingHorizontal: 4 }]}>
        Ses, telefonun metin okuma (Google Konuşma Hizmetleri) Türkçe sesiyle çalışır. Ses gelmezse telefon Ayarlar › Erişilebilirlik ›
        Metin okuma çıkışı bölümünden Türkçe dilini indir.
      </Text>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  dark: { flex: 1, backgroundColor: '#0B1120', alignItems: 'center', justifyContent: 'center', padding: 32, gap: 24 },
  small: { color: '#64748B', fontWeight: '700' },
  big: { color: '#CBD5E1', fontSize: 26, lineHeight: 36, fontWeight: '600', textAlign: 'center' },
  stop: { marginTop: 20, borderRadius: 999, paddingVertical: 14, paddingHorizontal: 40, backgroundColor: '#1E293B' },
  stopText: { color: '#94A3B8', fontWeight: '700', fontSize: 17 },
  chip: { backgroundColor: '#E0F2FE', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 },
  chipOn: { backgroundColor: '#0284C7' },
  chipText: { color: '#075985', fontWeight: '700' },
  chipTextOn: { color: '#fff' },
});
