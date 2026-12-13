import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BellyBreath } from './BellyBreath';

type Pattern = { key: string; name: string; desc: string; phases: { label: string; sec: number; scale: number }[] };

const PATTERNS: Pattern[] = [
  {
    key: 'karin',
    name: '🎧 Karın nefesi',
    desc: '',
    phases: [{ label: '', sec: 1, scale: 1 }],
  },
  {
    key: 'kutu',
    name: 'Kutu nefesi',
    desc: '4 al · 4 tut · 4 ver · 4 bekle. Zihni dengeler.',
    phases: [
      { label: 'Nefes al', sec: 4, scale: 1 },
      { label: 'Tut', sec: 4, scale: 1 },
      { label: 'Nefes ver', sec: 4, scale: 0.55 },
      { label: 'Bekle', sec: 4, scale: 0.55 },
    ],
  },
  {
    key: '478',
    name: '4-7-8 nefesi',
    desc: '4 al · 7 tut · 8 ver. Gevşemeye ve uykuya yardımcı olur.',
    phases: [
      { label: 'Nefes al', sec: 4, scale: 1 },
      { label: 'Tut', sec: 7, scale: 1 },
      { label: 'Nefes ver', sec: 8, scale: 0.55 },
    ],
  },
  {
    key: 'sakin',
    name: 'Sakin nefes',
    desc: '5 al · 5 ver. En basit ve yumuşak ritim.',
    phases: [
      { label: 'Nefes al', sec: 5, scale: 1 },
      { label: 'Nefes ver', sec: 5, scale: 0.55 },
    ],
  },
];
const DURATIONS = [1, 3, 5];
const nowMs = () => Date.now();
const CLOSINGS = [
  'Bedenim sakin, zihnim berrak.',
  'Şu an, tam olarak olmam gereken yerdeyim.',
  'Her nefeste biraz daha hafifliyorum.',
  'Huzur, bir nefes uzağımda.',
];

export function BreathScreen({
  onClose,
  onBack,
  initial,
  onComplete,
  autoStart,
}: {
  onClose: () => void;
  onBack: () => void;
  initial?: string;
  /** Seans tamamlanınca (seri sayacı için) çağrılır. */
  onComplete?: () => void;
  /** Widget'tan gelince seçilen nefes hemen başlar. */
  autoStart?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const [pattern, setPattern] = useState(() => PATTERNS.find((x) => x.key === initial) ?? PATTERNS[1]);
  const [bellyRunning, setBellyRunning] = useState(false);
  const [minutes, setMinutes] = useState(1);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState(0);
  const [left, setLeft] = useState(0);
  const [finished, setFinished] = useState<string | null>(null);
  const [scale] = useState(() => new Animated.Value(0.55));
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const endAt = useRef(0);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const runPhase = (i: number) => {
    const p = pattern.phases[i % pattern.phases.length];
    setPhase(i % pattern.phases.length);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    Animated.timing(scale, {
      toValue: p.scale,
      duration: p.sec * 1000,
      easing: Easing.inOut(Easing.sin),
      useNativeDriver: true,
    }).start();
    setLeft(Math.max(0, Math.ceil((endAt.current - nowMs()) / 1000)));
    timer.current = setTimeout(() => {
      if (nowMs() >= endAt.current && (i + 1) % pattern.phases.length === 0) {
        stop(true);
      } else {
        runPhase(i + 1);
      }
    }, p.sec * 1000);
  };

  const start = () => {
    setFinished(null);
    setRunning(true);
    endAt.current = nowMs() + minutes * 60_000;
    scale.setValue(0.55);
    runPhase(0);
  };

  useEffect(() => {
    if (!autoStart) return;
    const t = setTimeout(() => start(), 600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stop = (done = false) => {
    if (timer.current) clearTimeout(timer.current);
    scale.stopAnimation();
    Animated.timing(scale, { toValue: 0.55, duration: 600, useNativeDriver: true }).start();
    setRunning(false);
    if (done) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
      setFinished(CLOSINGS[Math.floor(Math.random() * CLOSINGS.length)]);
      onComplete?.();
    }
  };

  const p = pattern.phases[phase];
  const chips = (
    <View style={styles.wrap}>
      {PATTERNS.map((x) => (
        <Pressable key={x.key} onPress={() => setPattern(x)} style={[styles.chip, pattern.key === x.key && styles.chipOn]}>
          <Text style={[styles.chipText, pattern.key === x.key && styles.chipTextOn]}>{x.name}</Text>
        </Pressable>
      ))}
    </View>
  );

  if (pattern.key === 'karin') {
    return (
      <LinearGradient colors={['#0EA5E9', '#0C4A6E']} style={{ flex: 1 }}>
        {bellyRunning ? null : (
          <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
            <Pressable onPress={onBack} style={styles.hb}><Text style={styles.hbt}>‹ Menü</Text></Pressable>
            <Text style={styles.title}>Nefes molası</Text>
            <Pressable onPress={onClose} style={styles.hb}><Text style={styles.hbt}>Bitti</Text></Pressable>
          </View>
        )}
        <View style={{ flex: 1, paddingHorizontal: bellyRunning ? 0 : 20, paddingBottom: bellyRunning ? 0 : insets.bottom + 20, gap: 12 }}>
          {bellyRunning ? null : chips}
          <BellyBreath onRunningChange={setBellyRunning} onComplete={onComplete} />
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={['#0EA5E9', '#0C4A6E']} style={{ flex: 1 }}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => { stop(); onBack(); }} style={styles.hb}><Text style={styles.hbt}>‹ Menü</Text></Pressable>
        <Text style={styles.title}>Nefes molası</Text>
        <Pressable onPress={() => { stop(); onClose(); }} style={styles.hb}><Text style={styles.hbt}>Bitti</Text></Pressable>
      </View>

      <View style={styles.center}>
        <Animated.View style={[styles.circle, { transform: [{ scale }] }]}>
          <Text style={styles.phase}>{running ? p.label : finished ? '✓' : 'Hazır'}</Text>
          {running ? <Text style={styles.left}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</Text> : null}
        </Animated.View>
        {finished ? <Text style={styles.closing}>{finished}</Text> : null}
      </View>

      {!running ? (
        <View style={[styles.controls, { paddingBottom: insets.bottom + 20 }]}>
          {chips}
          <Text style={styles.desc}>{pattern.desc}</Text>
          <View style={styles.wrap}>
            {DURATIONS.map((m) => (
              <Pressable key={m} onPress={() => setMinutes(m)} style={[styles.chip, minutes === m && styles.chipOn]}>
                <Text style={[styles.chipText, minutes === m && styles.chipTextOn]}>{m} dk</Text>
              </Pressable>
            ))}
          </View>
          <Pressable onPress={start} style={styles.start} accessibilityRole="button">
            <Text style={styles.startText}>{finished ? 'Tekrar başla' : 'Başla'}</Text>
          </Pressable>
        </View>
      ) : (
        <View style={[styles.controls, { paddingBottom: insets.bottom + 20 }]}>
          <Pressable onPress={() => stop()} style={[styles.start, styles.stopBtn]} accessibilityRole="button">
            <Text style={[styles.startText, { color: '#fff' }]}>Durdur</Text>
          </Pressable>
        </View>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16 },
  hb: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 4 },
  hbt: { color: '#fff', fontWeight: '700', fontSize: 17 },
  title: { color: '#fff', fontWeight: '800', fontSize: 18 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  circle: {
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  phase: { color: '#fff', fontSize: 30, fontWeight: '800' },
  left: { color: '#fff', opacity: 0.85, marginTop: 6, fontSize: 16, fontVariant: ['tabular-nums'] },
  closing: { color: '#fff', fontSize: 22, fontWeight: '700', textAlign: 'center', marginTop: 36, paddingHorizontal: 30, lineHeight: 30 },
  controls: { paddingHorizontal: 20, gap: 12 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  chip: { borderRadius: 999, paddingHorizontal: 14, paddingVertical: 9, backgroundColor: 'rgba(255,255,255,0.18)' },
  chipOn: { backgroundColor: '#fff' },
  chipText: { color: '#fff', fontWeight: '700' },
  chipTextOn: { color: '#0C4A6E' },
  desc: { color: '#fff', opacity: 0.9, textAlign: 'center' },
  start: { backgroundColor: '#fff', borderRadius: 999, paddingVertical: 18, alignItems: 'center', marginTop: 6 },
  stopBtn: { backgroundColor: 'rgba(255,255,255,0.2)' },
  startText: { color: '#0C4A6E', fontWeight: '800', fontSize: 19 },
});
