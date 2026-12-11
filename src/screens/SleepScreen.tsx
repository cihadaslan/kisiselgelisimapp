import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect, useRef, useState } from 'react';
import { Animated, AppState, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { cycleSound } from '../lib/breathSounds';
import { SLEEP_GUIDE } from '../lib/meditations';
import { speakSequence } from '../lib/speech';

const KEY = 'kisiselgelisim:uyku:v1';
const DURATIONS = [10, 20, 30, 45];
const FADE_MS = 3 * 60_000;
const VOLUME = 0.55;
const TAG = 'ilham-uyku';
type Settings = { minutes: number; guide: boolean };
const DEFAULTS: Settings = { minutes: 20, guide: true };

/**
 * Uyku modu: karanlık ekran, yavaş nefes sesi (4 sn al, 8 sn ver), isteğe bağlı sesli rehber,
 * son 3 dakikada yavaşça kısılan ses ve otomatik kapanma.
 */
export function SleepScreen({ onClose, onComplete }: { onClose: () => void; onComplete: () => void }) {
  const insets = useSafeAreaInsets();
  const [s, setS] = useState<Settings>(DEFAULTS);
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState<'rehber' | 'nefes'>('nefes');
  const [left, setLeft] = useState(0);
  const [ended, setEnded] = useState(false);
  const [pulse] = useState(() => new Animated.Value(0.6));
  const player = useRef<AudioPlayer | null>(null);
  const stopGuide = useRef<(() => void) | null>(null);
  const endAt = useRef(0);
  const tick = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => v && setS({ ...DEFAULTS, ...JSON.parse(v) }))
      .catch(() => undefined);
  }, []);

  const change = (patch: Partial<Settings>) => {
    const next = { ...s, ...patch };
    setS(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => undefined);
  };

  const release = () => {
    stopGuide.current?.();
    stopGuide.current = null;
    if (tick.current) clearInterval(tick.current);
    tick.current = null;
    player.current?.pause();
    player.current?.remove();
    player.current = null;
    pulse.stopAnimation();
    deactivateKeepAwake(TAG).catch(() => undefined);
  };

  const finish = (completed: boolean) => {
    release();
    setRunning(false);
    if (completed) {
      setEnded(true);
      onComplete();
    }
  };
  const finishRef = useRef(finish);
  useEffect(() => {
    finishRef.current = finish;
  });

  /** Kalan süreyi günceller, son dakikalarda sesi kısar, süre dolunca bitirir. */
  const update = () => {
    const rest = endAt.current - Date.now();
    if (rest <= 0) return finishRef.current(true);
    setLeft(Math.ceil(rest / 1000));
    if (player.current) player.current.volume = rest < FADE_MS ? VOLUME * Math.max(0.05, rest / FADE_MS) : VOLUME;
  };
  const updateRef = useRef(update);
  useEffect(() => {
    updateRef.current = update;
  });

  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => st === 'active' && endAt.current && updateRef.current());
    return () => {
      sub.remove();
      release();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startBreath = () => {
    setPhase('nefes');
    deactivateKeepAwake(TAG).catch(() => undefined);
    const p = createAudioPlayer(cycleSound(4, 8), { updateInterval: 1000 });
    p.loop = true;
    p.volume = VOLUME;
    player.current = p;
    try {
      p.setActiveForLockScreen(true, { title: 'Uyku modu', artist: 'İlham' }, { showSeekForward: false, showSeekBackward: false });
    } catch {
      // desteklenmiyorsa ses yine çalar
    }
    // Ekran kapalıyken de süre ve ses kısma ses güncellemeleriyle ilerler.
    p.addListener('playbackStatusUpdate', () => updateRef.current());
    p.play();
  };

  const start = async () => {
    setEnded(false);
    setRunning(true);
    endAt.current = Date.now() + s.minutes * 60_000;
    setLeft(s.minutes * 60);
    await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(() => undefined);
    tick.current = setInterval(() => updateRef.current(), 1000);
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 4000, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.6, duration: 8000, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ]),
    ).start();
    if (s.guide) {
      setPhase('rehber');
      // Rehber okunurken ekran açık kalsın; sonra ekran kendiliğinden kapanabilir, nefes sesi sürer.
      activateKeepAwakeAsync(TAG).catch(() => undefined);
      stopGuide.current = speakSequence(SLEEP_GUIDE, { rate: 0.8, onEnd: () => {
          stopGuide.current = null;
          startBreath();
        },
      });
    } else startBreath();
  };

  if (running) {
    return (
      <View style={[styles.dark, { paddingBottom: insets.bottom + 30 }]}>
        <Animated.View style={[styles.moon, { transform: [{ scale: pulse }], opacity: pulse.interpolate({ inputRange: [0.6, 1], outputRange: [0.08, 0.2] }) }]} />
        <Text style={styles.soft}>{phase === 'rehber' ? 'Dinle ve gevşe…' : 'Sesle birlikte yavaşça nefes al ve bırak'}</Text>
        <Text style={styles.time}>
          {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
        </Text>
        <Pressable onPress={() => finish(false)} style={styles.stop} accessibilityRole="button">
          <Text style={styles.stopText}>Durdur</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.dark, { paddingTop: insets.top + 20, paddingBottom: insets.bottom + 30, justifyContent: 'flex-start' }]}>
      <View style={styles.header}>
        <Text style={styles.title}>😴 Uyku modu</Text>
        <Pressable onPress={onClose} style={styles.close} accessibilityRole="button">
          <Text style={styles.closeText}>Kapat</Text>
        </Pressable>
      </View>
      <View style={{ flex: 1, justifyContent: 'center', gap: 18, alignSelf: 'stretch' }}>
        {ended ? <Text style={[styles.soft, { fontSize: 18 }]}>İyi uykular. 🌙</Text> : null}
        <Text style={styles.soft}>
          Karanlık ekran, yavaş bir nefes sesi (4 sn al · 8 sn ver) ve yumuşak bir rehber. Ses son 3 dakikada yavaşça kısılır ve kendiliğinden
          kapanır. Ekranı kapatabilirsin.
        </Text>
        <Text style={styles.label}>Süre</Text>
        <View style={styles.chips}>
          {DURATIONS.map((m) => (
            <Pressable
              key={m}
              onPress={() => change({ minutes: m })}
              style={[styles.chip, s.minutes === m && styles.chipOn]}
              accessibilityRole="button"
              accessibilityState={{ selected: s.minutes === m }}
            >
              <Text style={[styles.chipText, s.minutes === m && styles.chipTextOn]}>{m} dk</Text>
            </Pressable>
          ))}
        </View>
        <Pressable
          onPress={() => change({ guide: !s.guide })}
          style={styles.chips}
          accessibilityRole="switch"
          accessibilityState={{ checked: s.guide }}
        >
          <Text style={[styles.chipText, { flex: 1 }]}>🗣️ Başta sesli gevşeme rehberi</Text>
          <Text style={[styles.chipText, { color: s.guide ? '#A5B4FC' : '#475569' }]}>{s.guide ? 'Açık' : 'Kapalı'}</Text>
        </Pressable>
      </View>
      <Pressable onPress={start} style={styles.start} accessibilityRole="button">
        <Text style={styles.startText}>Başla</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  dark: { flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center', padding: 28, gap: 22 },
  header: { flexDirection: 'row', alignSelf: 'stretch', justifyContent: 'space-between', alignItems: 'center' },
  title: { color: '#A5B4FC', fontSize: 26, fontWeight: '800' },
  close: { paddingVertical: 8, paddingHorizontal: 4, minHeight: 44, justifyContent: 'center' },
  closeText: { color: '#818CF8', fontSize: 17, fontWeight: '700' },
  moon: { width: 220, height: 220, borderRadius: 110, backgroundColor: '#6366F1' },
  soft: { color: '#64748B', textAlign: 'center', lineHeight: 22, fontSize: 15 },
  time: { color: '#334155', fontSize: 40, fontWeight: '300', fontVariant: ['tabular-nums'] },
  label: { color: '#94A3B8', fontWeight: '800' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  chip: { borderRadius: 999, paddingHorizontal: 16, paddingVertical: 10, backgroundColor: '#0F172A' },
  chipOn: { backgroundColor: '#312E81' },
  chipText: { color: '#94A3B8', fontWeight: '700', fontSize: 15 },
  chipTextOn: { color: '#E0E7FF' },
  start: { alignSelf: 'stretch', backgroundColor: '#1E1B4B', borderRadius: 999, paddingVertical: 18, alignItems: 'center' },
  startText: { color: '#C7D2FE', fontWeight: '800', fontSize: 19 },
  stop: { marginTop: 10, borderRadius: 999, paddingVertical: 14, paddingHorizontal: 40, backgroundColor: '#0F172A' },
  stopText: { color: '#64748B', fontWeight: '700', fontSize: 17 },
});
