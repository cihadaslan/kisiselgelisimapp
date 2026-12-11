import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ensurePermission } from '../lib/notifications';
import { PREF_OPTIONS, makeProfile } from '../lib/personal';
import type { AppData, ContentPref } from '../types';

type When = 'sabah' | 'aksam' | 'ikisi' | 'yok';
const WHEN: { key: When; label: string }[] = [
  { key: 'sabah', label: '☀️ Sabahları' },
  { key: 'aksam', label: '🌙 Akşamları' },
  { key: 'ikisi', label: '🌗 İkisi de' },
  { key: 'yok', label: '🔕 Hatırlatma istemem' },
];
const MAX_FOCUS = 3;

/** İlk açılışta 3 soru: odak, içerik türü, rutin zamanı. Ana sayfa buna göre kişiselleşir. */
export function OnboardingScreen({ data, update, onDone }: { data: AppData; update: (fn: (d: AppData) => AppData) => void; onDone: () => void }) {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const [focus, setFocus] = useState<string[]>(data.profile?.focus ?? []);
  const [types, setTypes] = useState<ContentPref[]>(data.profile?.types ?? []);
  const [when, setWhen] = useState<When>(
    data.settings.routineReminders ? (data.settings.routineWhich ?? 'ikisi') : data.profile ? 'yok' : 'ikisi',
  );
  const cats = data.categories.filter((c) => c.enabled);

  const toggleFocus = (id: string) =>
    setFocus((f) => (f.includes(id) ? f.filter((x) => x !== id) : f.length >= MAX_FOCUS ? [...f.slice(1), id] : [...f, id]));
  const toggleType = (t: ContentPref) => setTypes((a) => (a.includes(t) ? a.filter((x) => x !== t) : [...a, t]));

  const finish = async () => {
    if (when !== 'yok') await ensurePermission().catch(() => false);
    update((d) => ({
      ...d,
      profile: makeProfile(focus, types),
      settings: { ...d.settings, routineReminders: when !== 'yok', routineWhich: when === 'yok' ? d.settings.routineWhich : when },
    }));
    onDone();
  };
  const skip = () => {
    update((d) => ({ ...d, profile: { ...makeProfile([], []), skipped: true } }));
    onDone();
  };

  const questions = [
    {
      q: 'Şu an en çok neye odaklanmak istiyorsun?',
      hint: `En fazla ${MAX_FOCUS} tane seç. Ana sayfada bunlar daha sık gelir.`,
      body: (
        <View style={styles.wrap}>
          {cats.map((c) => (
            <Option key={c.id} label={`${c.emoji} ${c.name}`} on={focus.includes(c.id)} onPress={() => toggleFocus(c.id)} />
          ))}
        </View>
      ),
    },
    {
      q: 'Hangi içerikler sana daha iyi gelir?',
      hint: 'Birden fazla seçebilirsin. Hiçbirini seçmezsen hepsi eşit gelir.',
      body: (
        <View style={styles.col}>
          {PREF_OPTIONS.map((o) => (
            <Option key={o.key} label={`${o.emoji} ${o.label}`} on={types.includes(o.key)} onPress={() => toggleType(o.key)} wide />
          ))}
        </View>
      ),
    },
    {
      q: 'Kendine ne zaman 2 dakika ayırmak istersin?',
      hint: 'Seçtiğin zamanda sabah ya da akşam rutini için nazik bir hatırlatma gelir.',
      body: (
        <View style={styles.col}>
          {WHEN.map((o) => (
            <Option key={o.key} label={o.label} on={when === o.key} onPress={() => setWhen(o.key)} wide />
          ))}
        </View>
      ),
    },
  ];
  const cur = questions[step];

  return (
    <LinearGradient colors={['#0EA5E9', '#075985']} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
        <Text style={styles.small}>{step === 0 ? '✨ Seni biraz tanıyalım' : `Soru ${step + 1} / 3`}</Text>
        <Text style={styles.q} accessibilityRole="header">
          {cur.q}
        </Text>
        <Text style={styles.hint}>{cur.hint}</Text>
        {cur.body}
        <Pressable
          onPress={() => (step < questions.length - 1 ? setStep(step + 1) : finish())}
          style={styles.next}
          accessibilityRole="button"
        >
          <Text style={styles.nextText}>{step < questions.length - 1 ? 'Devam' : 'Başlayalım ✨'}</Text>
        </Pressable>
        <View style={styles.row}>
          {step > 0 ? (
            <Pressable onPress={() => setStep(step - 1)} style={styles.link} accessibilityRole="button">
              <Text style={styles.linkText}>‹ Geri</Text>
            </Pressable>
          ) : (
            <View />
          )}
          <Pressable onPress={data.profile ? onDone : skip} style={styles.link} accessibilityRole="button">
            <Text style={styles.linkText}>{data.profile ? 'Vazgeç' : 'Şimdilik atla'}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

function Option({ label, on, onPress, wide }: { label: string; on: boolean; onPress: () => void; wide?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.opt, wide && styles.optWide, on && styles.optOn]}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on }}
    >
      <Text style={[styles.optText, on && styles.optTextOn]}>
        {on ? '✓ ' : ''}
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { padding: 24, gap: 14, flexGrow: 1 },
  small: { color: '#E0F2FE', fontWeight: '700', fontSize: 15 },
  q: { color: '#fff', fontSize: 28, fontWeight: '800', lineHeight: 36 },
  hint: { color: '#E0F2FE', fontSize: 15, lineHeight: 21, marginBottom: 6 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  col: { gap: 10 },
  opt: { backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: 999, paddingHorizontal: 16, paddingVertical: 12, minHeight: 44 },
  optWide: { borderRadius: 16, paddingVertical: 16 },
  optOn: { backgroundColor: '#fff' },
  optText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  optTextOn: { color: '#075985' },
  next: { backgroundColor: '#fff', borderRadius: 999, paddingVertical: 18, alignItems: 'center', marginTop: 16 },
  nextText: { color: '#075985', fontWeight: '800', fontSize: 19 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  link: { paddingVertical: 12, paddingHorizontal: 4, minHeight: 44 },
  linkText: { color: '#E0F2FE', fontWeight: '700', fontSize: 16 },
});
