import { useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ensurePermission, scheduledCount, sendTestNotification } from '../lib/notifications';
import { dailyMinutes, formatTime, parseTime } from '../lib/reminders';
import type { AppData, ReminderSettings as ReminderPrefs } from '../types';
import { ReminderSettings } from './RoutineScreen';

const ACCENT = '#0284C7';
const INTERVALS = [0, 1, 2, 3, 4, 6];

type Props = {
  data: AppData;
  update: (fn: (prev: AppData) => AppData) => void;
  onClose: () => void;
};

export function RemindersScreen({ data, update, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const r = data.reminders;
  const [newTime, setNewTime] = useState(12 * 60);
  const [note, setNote] = useState<string | null>(null);
  const [count, setCount] = useState<number | null>(null);

  const set = (patch: Partial<ReminderPrefs>) =>
    update((d) => ({ ...d, reminders: { ...d.reminders, ...patch } }));

  useEffect(() => {
    // Planlama App içinde yapılır; burada yalnızca sayıyı göstermek için kısa süre sonra okunur.
    const t = setTimeout(() => scheduledCount().then(setCount).catch(() => undefined), 1500);
    return () => clearTimeout(t);
  }, [data.reminders]);

  const toggle = async (on: boolean) => {
    if (on && !(await ensurePermission())) {
      setNote('Bildirim izni kapalı. Telefon ayarlarından İlham için bildirimlere izin ver.');
      return;
    }
    setNote(null);
    set({ enabled: on });
  };

  const addTime = () => {
    const t = formatTime(newTime);
    if (!r.times.includes(t)) set({ times: [...r.times, t].sort() });
  };

  const perDay = dailyMinutes(r).length;

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <Text style={styles.h1}>Hatırlatıcılar</Text>
        <Pressable onPress={onClose} style={styles.headerBtn} accessibilityRole="button">
          <Text style={styles.headerBtnText}>Bitti</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 40 }]}>
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Bildirim gönder</Text>
              <Text style={styles.hint}>Her bildirimde açık kategorilerden farklı bir söz, yazı ya da olumlama gelir.</Text>
            </View>
            <Switch value={r.enabled} onValueChange={toggle} />
          </View>
          {note ? (
            <Pressable onPress={() => Linking.openSettings()}>
              <Text style={styles.warn}>{note} Ayarları açmak için dokun.</Text>
            </Pressable>
          ) : null}
        </View>

        <ReminderSettings data={data} update={update} />

        <View style={[styles.card, !r.enabled && styles.dim]}>
          <Text style={styles.title}>Her gün şu saatlerde</Text>
          <View style={styles.wrap}>
            {r.times.length === 0 ? <Text style={styles.hint}>Saat eklenmedi.</Text> : null}
            {r.times.map((t) => (
              <Pressable
                key={t}
                onPress={() => set({ times: r.times.filter((x) => x !== t) })}
                style={styles.timeChip}
                accessibilityLabel={`${t} saatini kaldır`}
              >
                <Text style={styles.timeChipText}>{t}  ✕</Text>
              </Pressable>
            ))}
          </View>
          <View style={[styles.rowBetween, { marginTop: 14 }]}>
            <Stepper value={newTime} onChange={setNewTime} />
            <Pressable onPress={addTime} style={styles.addBtn} accessibilityRole="button">
              <Text style={styles.addBtnText}>+ Ekle</Text>
            </Pressable>
          </View>
        </View>

        <View style={[styles.card, !r.enabled && styles.dim]}>
          <Text style={styles.title}>Ya da belirli aralıklarla</Text>
          <View style={styles.wrap}>
            {INTERVALS.map((h) => (
              <Pressable
                key={h}
                onPress={() => set({ intervalHours: h })}
                style={[styles.seg, r.intervalHours === h && styles.segOn]}
                accessibilityState={{ selected: r.intervalHours === h }}
              >
                <Text style={[styles.segText, r.intervalHours === h && styles.segTextOn]}>
                  {h === 0 ? 'Kapalı' : `${h} saatte bir`}
                </Text>
              </Pressable>
            ))}
          </View>
          {r.intervalHours > 0 ? (
            <>
              <Text style={[styles.hint, { marginTop: 12 }]}>Sadece bu saatler arasında:</Text>
              <View style={[styles.rowBetween, { marginTop: 8 }]}>
                <Stepper value={parseTime(r.windowStart) ?? 540} onChange={(v) => set({ windowStart: formatTime(v) })} />
                <Text style={styles.title}>–</Text>
                <Stepper value={parseTime(r.windowEnd) ?? 1320} onChange={(v) => set({ windowEnd: formatTime(v) })} />
              </View>
            </>
          ) : null}
        </View>

        <Text style={styles.summary}>
          {r.enabled
            ? `Günde ${perDay} bildirim${count !== null ? ` · ${count} bildirim planlandı` : ''}`
            : 'Bildirimler kapalı'}
        </Text>
        <Text style={styles.hint}>
          Plan, uygulamayı her açtığında önümüzdeki günler için tazelenir. Uzun süre açmazsan birkaç hafta sonra
          bildirimler durabilir; uygulamayı bir kez açman yeterli.
        </Text>

        <Pressable
          onPress={async () => setNote((await sendTestNotification(data)) ? null : 'Bildirim izni kapalı.')}
          style={styles.testBtn}
          accessibilityRole="button"
        >
          <Text style={styles.testBtnText}>Deneme bildirimi gönder</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

/** Saat seçici: saat ve dakika (15'er dk) için − / + butonları. */
function Stepper({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const h = Math.floor(value / 60);
  const m = value % 60;
  const btn = (label: string, delta: number, a11y: string) => (
    <Pressable
      onPress={() => onChange((value + delta + 1440) % 1440)}
      style={styles.stepBtn}
      accessibilityLabel={a11y}
      hitSlop={6}
    >
      <Text style={styles.stepBtnText}>{label}</Text>
    </Pressable>
  );
  return (
    <View style={styles.stepper}>
      <View style={styles.stepCol}>
        {btn('▲', 60, 'Saati artır')}
        <Text style={styles.stepVal}>{String(h).padStart(2, '0')}</Text>
        {btn('▼', -60, 'Saati azalt')}
      </View>
      <Text style={styles.stepVal}>:</Text>
      <View style={styles.stepCol}>
        {btn('▲', 15, 'Dakikayı artır')}
        <Text style={styles.stepVal}>{String(m).padStart(2, '0')}</Text>
        {btn('▼', -15, 'Dakikayı azalt')}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F2F8FC' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 8 },
  h1: { fontSize: 28, fontWeight: '800', color: '#0F172A' },
  headerBtn: { paddingVertical: 8, paddingHorizontal: 4 },
  headerBtnText: { color: ACCENT, fontSize: 17, fontWeight: '700' },
  list: { padding: 16, gap: 12 },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 16 },
  dim: { opacity: 0.5 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  title: { fontSize: 17, fontWeight: '700', color: '#0F172A', marginBottom: 6 },
  hint: { fontSize: 14, color: '#64748B', lineHeight: 20 },
  warn: { marginTop: 10, color: '#DC2626', fontWeight: '600' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  timeChip: { backgroundColor: '#E0F2FE', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 9 },
  timeChipText: { color: '#075985', fontWeight: '800', fontSize: 16 },
  addBtn: { backgroundColor: ACCENT, borderRadius: 14, paddingHorizontal: 20, paddingVertical: 14 },
  addBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  seg: { borderRadius: 999, paddingHorizontal: 14, paddingVertical: 9, backgroundColor: '#E2E8F0' },
  segOn: { backgroundColor: ACCENT },
  segText: { color: '#334155', fontWeight: '700' },
  segTextOn: { color: '#fff' },
  summary: { fontSize: 15, fontWeight: '700', color: '#0F172A', marginTop: 4 },
  testBtn: { borderWidth: 1, borderColor: ACCENT, borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  testBtnText: { color: ACCENT, fontWeight: '800', fontSize: 16 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  stepCol: { alignItems: 'center' },
  stepBtn: { width: 44, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: '#F1F5F9' },
  stepBtnText: { color: '#334155', fontSize: 14 },
  stepVal: { fontSize: 28, fontWeight: '800', color: '#0F172A', fontVariant: ['tabular-nums'], marginVertical: 4 },
});
