import { smartMinutes } from '../lib/smart';
import { formatTime } from '../lib/reminders';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, Text, TextInput, View } from 'react-native';
import { Sheet, ui } from '../components/Sheet';
import { currentStreak } from '../lib/activity';
import { addEvidence, setIntention, todayIntention, toggleIntentionDone } from '../lib/journal';
import { ensurePermission } from '../lib/notifications';
import { baseItems } from '../lib/remote';
import {
  affirmationPool,
  affirmationText,
  completeRoutine,
  dailyPick,
  setGratitude,
  todayGratitude,
  type RoutineKind,
} from '../lib/routine';
import type { AppData } from '../types';

type Props = {
  kind: RoutineKind;
  data: AppData;
  update: (fn: (d: AppData) => AppData) => void;
  onClose: () => void;
  onBack: () => void;
  /** Olumlamayı sesli okuma (varsa). */
  speak?: (text: string) => void;
};

const IDEAS = [
  'Bugün kendime nazik davranacağım.',
  'Bugün elimdekilere şükredeceğim.',
  'Bugün korktuğum küçük bir adımı atacağım.',
  'Bugün bir kişiyi içtenlikle takdir edeceğim.',
];

const MORNING_TIMES = ['06:30', '07:00', '07:30', '08:00', '08:30', '09:00', '10:00'];
const EVENING_TIMES = ['20:30', '21:00', '21:30', '22:00', '22:30', '23:00'];

/** Sabah (nefes + niyet + olumlama) ve akşam (niyet kontrolü + kanıt + şükran) rutini: 2 dakikalık adım adım akış. */
export function RoutineScreen({ kind, data, update, onClose, onBack, speak }: Props) {
  const intention = todayIntention(data);
  const steps: string[] = kind === 'sabah' ? ['nefes', 'niyet', 'olumlama'] : [...(intention ? ['kontrol'] : []), 'kanit', 'sukran'];
  const [step, setStep] = useState(0);
  const [niyet, setNiyet] = useState(intention?.text ?? '');
  const [kanit, setKanit] = useState('');
  const [sukran, setSukran] = useState<string[]>(() => {
    const t = todayGratitude(data);
    return [t[0] ?? '', t[1] ?? '', t[2] ?? ''];
  });
  const finished = step >= steps.length;

  const next = () => {
    Haptics.selectionAsync().catch(() => undefined);
    if (step + 1 >= steps.length) {
      update((d) => completeRoutine(d, kind));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    }
    setStep((s) => s + 1);
  };

  const enabled = new Set(data.categories.filter((c) => c.enabled).map((c) => c.id));
  const affirmation = dailyPick(affirmationPool([...baseItems(data), ...data.userItems], enabled));
  const title = kind === 'sabah' ? '☀️ Sabah rutini' : '🌙 Akşam rutini';

  if (finished) {
    const streak = currentStreak(data.activity);
    return (
      <Sheet title={title} onClose={onClose} onBack={onBack}>
        <View style={[ui.card, { alignItems: 'center', paddingVertical: 28 }]}>
          <Text style={{ fontSize: 56 }}>{kind === 'sabah' ? '🌅' : '🌙'}</Text>
          <Text style={[ui.title, { fontSize: 22, textAlign: 'center', marginTop: 8 }]}>
            {kind === 'sabah' ? 'Güne hazırsın!' : 'Günü güzel kapattın.'}
          </Text>
          <Text style={[ui.body, { textAlign: 'center' }]}>
            {kind === 'sabah'
              ? 'Niyetin seninle. Gün içinde ona küçük adımlarla döneceksin.'
              : 'Zihnin bugünün güzelliklerini hatırlayarak dinlenecek. İyi geceler.'}
          </Text>
          {streak > 0 ? <Text style={[ui.title, { marginTop: 14 }]}>🔥 {streak} günlük seri</Text> : null}
        </View>
        <ReminderSettings data={data} update={update} />
        <Pressable onPress={onClose} style={ui.primary} accessibilityRole="button">
          <Text style={ui.primaryText}>Tamam</Text>
        </Pressable>
      </Sheet>
    );
  }

  const current = steps[step];
  return (
    <Sheet title={title} onClose={onClose} onBack={onBack}>
      <Dots total={steps.length} at={step} />
      {current === 'nefes' ? (
        <View style={ui.card}>
          <Text style={ui.title}>🌬️ Üç derin nefes</Text>
          <Text style={[ui.hint, { marginBottom: 6 }]}>Daire büyürken burnundan al, küçülürken ağzından yavaşça ver.</Text>
          <BreathCircle onDone={next} />
        </View>
      ) : null}
      {current === 'niyet' ? (
        <View style={ui.card}>
          <Text style={ui.title}>🎯 Bugünün niyeti</Text>
          <Text style={[ui.hint, { marginBottom: 10 }]}>Güne tek bir cümleyle yön ver.</Text>
          <TextInput style={ui.input} value={niyet} onChangeText={setNiyet} placeholder="Bugün ..." multiline maxLength={200} accessibilityLabel="Bugünün niyeti" />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
            {IDEAS.map((idea) => (
              <Pressable key={idea} onPress={() => setNiyet(idea)} style={chip} accessibilityRole="button">
                <Text style={{ color: '#075985', fontWeight: '600' }}>{idea}</Text>
              </Pressable>
            ))}
          </View>
          <Pressable
            onPress={() => {
              if (niyet.trim()) update((d) => setIntention(d, niyet));
              next();
            }}
            style={ui.primary}
            accessibilityRole="button"
          >
            <Text style={ui.primaryText}>{niyet.trim() ? 'Kaydet ve devam et' : 'Atla'}</Text>
          </Pressable>
        </View>
      ) : null}
      {current === 'olumlama' ? (
        <View style={ui.card}>
          <Text style={ui.title}>✨ Günün olumlaması</Text>
          <Text style={[ui.body, { fontSize: 22, lineHeight: 32, fontWeight: '700', marginVertical: 14 }]}>
            {affirmation ? affirmationText(affirmation) : 'Ben değerliyim ve bugün kendime iyi davranıyorum.'}
          </Text>
          <Text style={ui.hint}>Gözlerini kapat ve üç kez, içinden ya da sesli söyle. Her seferinde biraz daha hisset.</Text>
          {speak ? (
            <Pressable
              onPress={() => speak(affirmation ? affirmationText(affirmation) : 'Ben değerliyim ve bugün kendime iyi davranıyorum.')}
              style={ui.secondary}
              accessibilityRole="button"
            >
              <Text style={ui.secondaryText}>🔊 Sesli dinle</Text>
            </Pressable>
          ) : null}
          <Pressable onPress={next} style={ui.primary} accessibilityRole="button">
            <Text style={ui.primaryText}>Söyledim ✓</Text>
          </Pressable>
        </View>
      ) : null}
      {current === 'kontrol' && intention ? (
        <View style={ui.card}>
          <Text style={ui.title}>🎯 Bugünkü niyetin</Text>
          <Text style={[ui.body, { marginVertical: 10, fontWeight: '600' }]}>{intention.text}</Text>
          <Text style={ui.hint}>Ona bugün yaklaştın mı? Küçük bir adım bile sayılır.</Text>
          <Pressable
            onPress={() => {
              if (!intention.done) update((d) => toggleIntentionDone(d, intention.date));
              next();
            }}
            style={ui.primary}
            accessibilityRole="button"
          >
            <Text style={ui.primaryText}>✓ Evet, gerçekleştirdim</Text>
          </Pressable>
          <Pressable onPress={next} style={ui.secondary} accessibilityRole="button">
            <Text style={ui.secondaryText}>Yarın yeniden denerim</Text>
          </Pressable>
        </View>
      ) : null}
      {current === 'kanit' ? (
        <View style={ui.card}>
          <Text style={ui.title}>📔 Bugün olan güzel bir şey</Text>
          <Text style={[ui.hint, { marginBottom: 10 }]}>Bir tesadüf, bir iyilik, küçük bir başarı. Kanıt defterine eklenecek.</Text>
          <TextInput style={ui.input} value={kanit} onChangeText={setKanit} placeholder="Ör. Bugün beklemediğim bir yardım aldım." multiline maxLength={500} accessibilityLabel="Bugün olan güzel şey" />
          <Pressable
            onPress={() => {
              if (kanit.trim()) update((d) => addEvidence(d, kanit));
              next();
            }}
            style={ui.primary}
            accessibilityRole="button"
          >
            <Text style={ui.primaryText}>{kanit.trim() ? 'Kaydet ve devam et' : 'Atla'}</Text>
          </Pressable>
        </View>
      ) : null}
      {current === 'sukran' ? (
        <View style={ui.card}>
          <Text style={ui.title}>🙏 Minnettar olduğun 3 şey</Text>
          <Text style={[ui.hint, { marginBottom: 10 }]}>Bir insan, bir an, bir his. Basit şeyler de olur.</Text>
          {sukran.map((v, i) => (
            <TextInput
              key={i}
              style={[ui.input, { minHeight: 44, marginBottom: 8 }]}
              value={v}
              onChangeText={(t) => setSukran((arr) => arr.map((x, j) => (j === i ? t : x)))}
              placeholder={`${i + 1}.`}
              maxLength={200}
              accessibilityLabel={`Şükran ${i + 1}`}
            />
          ))}
          <Pressable
            onPress={() => {
              update((d) => setGratitude(d, sukran));
              next();
            }}
            style={ui.primary}
            accessibilityRole="button"
          >
            <Text style={ui.primaryText}>Günü kapat 🌙</Text>
          </Pressable>
        </View>
      ) : null}
    </Sheet>
  );
}

function Dots({ total, at }: { total: number; at: number }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8 }} accessibilityLabel={`Adım ${at + 1} / ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <View key={i} style={{ width: i === at ? 26 : 10, height: 10, borderRadius: 5, backgroundColor: i <= at ? '#0284C7' : '#CBD5E1' }} />
      ))}
    </View>
  );
}

/** 3 nefeslik yumuşak animasyon (4 sn al, 6 sn ver). */
function BreathCircle({ onDone }: { onDone: () => void }) {
  const [scale] = useState(() => new Animated.Value(0.5));
  const [label, setLabel] = useState('Hazır');
  const [round, setRound] = useState(0);
  const [running, setRunning] = useState(false);
  const alive = useRef(true);
  useEffect(
    () => () => {
      alive.current = false;
      scale.stopAnimation();
    },
    [scale],
  );

  const run = (r: number) => {
    if (!alive.current) return;
    if (r >= 3) {
      setLabel('Güzel ✓');
      setRunning(false);
      setTimeout(() => alive.current && onDone(), 700);
      return;
    }
    setRound(r + 1);
    setLabel('Nefes al');
    Animated.timing(scale, { toValue: 1, duration: 4000, easing: Easing.inOut(Easing.quad), useNativeDriver: true }).start(() => {
      if (!alive.current) return;
      setLabel('Nefes ver');
      Animated.timing(scale, { toValue: 0.5, duration: 6000, easing: Easing.inOut(Easing.quad), useNativeDriver: true }).start(() => run(r + 1));
    });
  };

  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{ height: 200, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View
          style={{ width: 180, height: 180, borderRadius: 90, backgroundColor: '#BAE6FD', transform: [{ scale }], alignItems: 'center', justifyContent: 'center' }}
        />
        <Text style={{ position: 'absolute', fontSize: 20, fontWeight: '800', color: '#075985' }} accessibilityLiveRegion="polite">
          {label}
        </Text>
      </View>
      {running ? (
        <Text style={ui.hint}>{round} / 3</Text>
      ) : (
        <Pressable
          onPress={() => {
            setRunning(true);
            run(0);
          }}
          style={[ui.primary, { alignSelf: 'stretch' }]}
          accessibilityRole="button"
        >
          <Text style={ui.primaryText}>Başla</Text>
        </Pressable>
      )}
      {!running ? (
        <Pressable onPress={onDone} style={{ paddingVertical: 12 }} accessibilityRole="button">
          <Text style={ui.hint}>Atla</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function smartHint(usage: number[]): string {
  const { minutes, learned } = smartMinutes(usage);
  return learned
    ? `Uygulamayı en çok ${formatTime(minutes - 15)} civarında açıyorsun. O gün henüz bir şey yapmadıysan ${formatTime(minutes)}'te nazikçe hatırlatırım.`
    : `Uygulamayı kullandıkça en uygun saatini öğreneceğim. Şimdilik ${formatTime(minutes)}'de, o gün henüz bir şey yapmadıysan hatırlatırım.`;
}

/** Rutin hatırlatıcı ayarları. */
export function ReminderSettings({ data, update }: { data: AppData; update: (fn: (d: AppData) => AppData) => void }) {
  const s = data.settings;
  const [note, setNote] = useState('');
  const set = async (patch: Partial<AppData['settings']>) => {
    if (patch.routineReminders || patch.weeklySummary || patch.smartReminder) {
      const ok = await ensurePermission();
      setNote(ok ? '' : 'Bildirim izni verilmedi. Telefonun Ayarlar › Uygulamalar › İlham › Bildirimler bölümünden açabilirsin.');
    }
    update((d) => ({ ...d, settings: { ...d.settings, ...patch } }));
  };
  return (
    <View style={ui.card}>
      <Text style={ui.title}>⏰ Rutin hatırlatıcıları</Text>
      <Toggle label="Her gün sabah ve akşam hatırlat" value={s.routineReminders} onChange={(v) => set({ routineReminders: v })} />
      {s.routineReminders ? (
        <>
          <Text style={[ui.hint, { marginTop: 8 }]}>Sabah</Text>
          <Times options={MORNING_TIMES} value={s.morningTime} onChange={(t) => set({ morningTime: t })} />
          <Text style={[ui.hint, { marginTop: 8 }]}>Akşam</Text>
          <Times options={EVENING_TIMES} value={s.eveningTime} onChange={(t) => set({ eveningTime: t })} />
        </>
      ) : null}
      <Toggle label="Pazar akşamı haftalık özet" value={s.weeklySummary} onChange={(v) => set({ weeklySummary: v })} />
      <Toggle label="🧠 Akıllı hatırlatıcı" value={!!s.smartReminder} onChange={(v) => set({ smartReminder: v })} />
      {s.smartReminder ? <Text style={ui.hint}>{smartHint(data.usage)}</Text> : null}
      {note ? <Text style={[ui.hint, { color: '#B45309', marginTop: 6 }]}>{note}</Text> : null}
    </View>
  );
}

export function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <Pressable
      onPress={() => onChange(!value)}
      style={[ui.row, { paddingVertical: 10 }]}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
    >
      <Text style={[ui.body, { flex: 1 }]}>{label}</Text>
      <View style={{ width: 50, height: 30, borderRadius: 15, backgroundColor: value ? '#0284C7' : '#CBD5E1', padding: 3, alignItems: value ? 'flex-end' : 'flex-start' }}>
        <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff' }} />
      </View>
    </Pressable>
  );
}

function Times({ options, value, onChange }: { options: string[]; value: string; onChange: (t: string) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
      {options.map((t) => (
        <Pressable
          key={t}
          onPress={() => onChange(t)}
          style={[chip, t === value && { backgroundColor: '#0284C7' }]}
          accessibilityRole="button"
          accessibilityState={{ selected: t === value }}
        >
          <Text style={{ color: t === value ? '#fff' : '#075985', fontWeight: '700' }}>{t}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const chip = { backgroundColor: '#E0F2FE', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 } as const;
