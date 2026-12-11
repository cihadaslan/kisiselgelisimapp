import AsyncStorage from '@react-native-async-storage/async-storage';
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { useEffect, useRef, useState } from 'react';
import { AppState, Pressable, StyleSheet, Text, View } from 'react-native';
import { BELL, EXHALE_OPTIONS, INHALE_OPTIONS, PEAK_SEC, cycleSound } from '../lib/breathSounds';

const KEY = 'kisiselgelisim:karin:v1';
const DURATIONS = [10, 20, 30];
const BELL_LEAD_MS = 4000;
const nowMs = () => Date.now();

type Settings = { inhale: number; exhale: number; minutes: number };
const DEFAULTS: Settings = { inhale: 4, exhale: 6, minutes: 30 };

/** Karın nefesi: gözler kapalı, sadece sesle takip edilen nefes meditasyonu. */
export function BellyBreath({ onRunningChange, onComplete }: { onRunningChange: (running: boolean) => void; onComplete?: () => void }) {
  const [s, setS] = useState<Settings>(DEFAULTS);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [done, setDone] = useState(false);
  const loop = useRef<AudioPlayer | null>(null);
  const bell = useRef<AudioPlayer | null>(null);
  const startAt = useRef(0);
  const endAt = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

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

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const release = () => {
    clearTimers();
    loop.current?.pause();
    loop.current?.remove();
    loop.current = null;
  };

  const ringBell = () => {
    if (!bell.current) bell.current = createAudioPlayer(BELL);
    bell.current.seekTo(0).catch(() => undefined);
    bell.current.play();
  };

  const finish = (completed: boolean) => {
    if (!loop.current && !running) return;
    release();
    if (completed) ringBell();
    setRunning(false);
    setDone(completed);
    if (completed) onComplete?.();
    onRunningChange(false);
  };
  const finishRef = useRef(finish);
  useEffect(() => {
    finishRef.current = finish;
  });

  const check = () => {
    const t = nowMs();
    if (endAt.current && t >= endAt.current) finishRef.current(true);
    else if (startAt.current) setElapsed(Math.floor((t - startAt.current) / 1000));
  };

  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => st === 'active' && check());
    return () => {
      sub.remove();
      release();
      bell.current?.remove();
      bell.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const start = async () => {
    setDone(false);
    setElapsed(0);
    setRunning(true);
    onRunningChange(true);
    await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(
      () => undefined,
    );
    ringBell();
    const player = createAudioPlayer(cycleSound(s.inhale, s.exhale), { updateInterval: 1000 });
    player.loop = true;
    loop.current = player;
    try {
      player.setActiveForLockScreen(true, { title: 'Karın nefesi', artist: 'İlham' }, { showSeekForward: false, showSeekBackward: false });
    } catch {
      // kilit ekranı kontrolleri desteklenmiyorsa ses yine çalar
    }
    player.addListener('playbackStatusUpdate', check);
    timers.current.push(
      setTimeout(() => {
        startAt.current = nowMs();
        endAt.current = startAt.current + s.minutes * 60_000;
        player.play();
      }, BELL_LEAD_MS),
    );
    // Yedek: uygulama öndeyken süre dolunca kesin bitir.
    timers.current.push(setTimeout(() => check(), BELL_LEAD_MS + s.minutes * 60_000 + 500));
  };

  const cycle = s.inhale + PEAK_SEC + s.exhale;
  const perMin = (60 / cycle).toFixed(1).replace('.', ',');
  const left = Math.max(0, s.minutes * 60 - elapsed);

  if (running) {
    return (
      <View style={styles.dark}>
        <Text style={styles.big}>Gözlerini kapat</Text>
        <Text style={styles.soft}>Sesle birlikte nefesini karnına, göbeğinin birkaç parmak altına doldur; veriş sesiyle yavaşça süzülerek bırak.</Text>
        <Text style={styles.time}>
          {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
        </Text>
        <Text style={styles.soft}>Ekranı kapatabilirsin, ses devam eder.</Text>
        <Pressable onPress={() => finish(false)} style={styles.stop} accessibilityRole="button">
          <Text style={styles.stopText}>Durdur</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.outer}>
      <View style={styles.wrapCol}>
      {done ? <Text style={styles.closing}>Bedenin sakin, nefesin karnında. Güzel bir seanstı.</Text> : null}
      <Text style={styles.desc}>
        🎧 Gözler kapalı, sesle takip. Alış sesiyle karnını doldur, kısa bir yumuşak geçişten sonra veriş sesiyle süzülerek bırak. Başta ve
        sonda çan çalar.
      </Text>
      <Row label="Alış" options={INHALE_OPTIONS} value={s.inhale} unit="sn" onPick={(inhale) => change({ inhale })} />
      <Row label="Veriş" options={EXHALE_OPTIONS} value={s.exhale} unit="sn" onPick={(exhale) => change({ exhale })} />
      <Row label="Süre" options={DURATIONS} value={s.minutes} unit="dk" onPick={(minutes) => change({ minutes })} />
      <Text style={styles.hint}>
        Bir nefes {cycle} sn · dakikada yaklaşık {perMin} nefes
      </Text>
      <Pressable onPress={start} style={styles.start} accessibilityRole="button">
        <Text style={styles.startText}>{done ? 'Tekrar başla' : 'Başla'}</Text>
      </Pressable>
      </View>
    </View>
  );
}

function Row({ label, options, value, unit, onPick }: { label: string; options: number[]; value: number; unit: string; onPick: (n: number) => void }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={styles.rowChips}>
        {options.map((o) => (
          <Pressable key={o} onPress={() => onPick(o)} style={[styles.chip, value === o && styles.chipOn]} accessibilityLabel={`${label} ${o} ${unit}`}>
            <Text style={[styles.chipText, value === o && styles.chipTextOn]}>
              {o}
              {unit === 'dk' ? ' dk' : ''}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { flex: 1, justifyContent: 'flex-end' },
  wrapCol: { gap: 10 },
  desc: { color: '#fff', opacity: 0.92, textAlign: 'center', lineHeight: 20 },
  closing: { color: '#fff', fontSize: 18, fontWeight: '700', textAlign: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rowLabel: { color: '#fff', fontWeight: '800', width: 52 },
  rowChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, flex: 1 },
  chip: { borderRadius: 999, minWidth: 40, alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, backgroundColor: 'rgba(255,255,255,0.18)' },
  chipOn: { backgroundColor: '#fff' },
  chipText: { color: '#fff', fontWeight: '700' },
  chipTextOn: { color: '#0C4A6E' },
  hint: { color: '#fff', opacity: 0.8, textAlign: 'center', fontSize: 13 },
  start: { backgroundColor: '#fff', borderRadius: 999, paddingVertical: 18, alignItems: 'center', marginTop: 4 },
  startText: { color: '#0C4A6E', fontWeight: '800', fontSize: 19 },
  dark: { flex: 1, backgroundColor: '#020617', alignItems: 'center', justifyContent: 'center', padding: 32, gap: 18 },
  big: { color: '#94A3B8', fontSize: 26, fontWeight: '700' },
  soft: { color: '#64748B', textAlign: 'center', lineHeight: 21 },
  time: { color: '#475569', fontSize: 40, fontWeight: '300', fontVariant: ['tabular-nums'] },
  stop: { marginTop: 20, borderRadius: 999, paddingVertical: 14, paddingHorizontal: 40, backgroundColor: '#0F172A' },
  stopText: { color: '#94A3B8', fontWeight: '700', fontSize: 17 },
});
