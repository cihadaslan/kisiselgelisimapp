import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { appearance, Sheet, ui } from '../components/Sheet';
import { dayKey } from '../lib/dates';
import {
  addGoal, addGoalStep, addHabit, goalProgress, HABIT_SUGGESTIONS, habitBest, habitStreak, habitWeek, removeGoal, removeGoalStep,
  removeHabit, toggleGoalDone, toggleGoalStep, toggleHabitDay,
} from '../lib/habits';
import type { AppData, Goal } from '../types';

type Props = { data: AppData; update: (fn: (d: AppData) => AppData) => void; onClose: () => void; onBack: () => void };

const EMOJIS = ['✅', '💧', '🚶', '📖', '🧘', '🙏', '😴', '🍎', '🏃', '✍️', '📵', '💬'];

/** Hedefler ve alışkanlıklar: günlük işaretleme, alışkanlık başına seri, hedef adımları. */
export function HabitsScreen({ data, update, onClose, onBack }: Props) {
  const [tab, setTab] = useState<'aliskanlik' | 'hedef'>('aliskanlik');
  return (
    <Sheet title="Hedefler ve alışkanlıklar" onClose={onClose} onBack={onBack}>
      <View style={[ui.row, { gap: 8 }]}>
        <Seg label="✅ Alışkanlıklar" on={tab === 'aliskanlik'} onPress={() => setTab('aliskanlik')} />
        <Seg label="🏁 Hedefler" on={tab === 'hedef'} onPress={() => setTab('hedef')} />
      </View>
      {tab === 'aliskanlik' ? <Habits data={data} update={update} /> : <Goals data={data} update={update} />}
    </Sheet>
  );
}

function Seg({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={{ flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center', backgroundColor: on ? '#0284C7' : appearance.p.card }}
      accessibilityRole="tab"
      accessibilityState={{ selected: on }}
    >
      <Text style={{ color: on ? '#fff' : appearance.p.text, fontWeight: '800' }}>{label}</Text>
    </Pressable>
  );
}

function Habits({ data, update }: { data: AppData; update: Props['update'] }) {
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('✅');
  const today = dayKey();
  const doneToday = data.habits.filter((h) => h.days.includes(today)).length;

  const add = (n: string, e: string) => {
    update((d) => addHabit(d, n, e));
    setName('');
  };

  return (
    <>
      {data.habits.length > 0 ? (
        <Text style={ui.hint}>
          Bugün {doneToday}/{data.habits.length} alışkanlık tamam. Kutucuğa dokunarak işaretle; geçmiş günleri haftalık şeritten düzeltebilirsin.
        </Text>
      ) : (
        <Text style={ui.hint}>Küçük, her gün yapılabilir alışkanlıklar seç. Her biri kendi serisini tutar. 🔥</Text>
      )}
      {data.habits.map((h) => {
        const done = h.days.includes(today);
        const streak = habitStreak(h);
        return (
          <View key={h.id} style={ui.card}>
            <View style={ui.row}>
              <Pressable
                onPress={() => {
                  Haptics.selectionAsync().catch(() => undefined);
                  update((d) => toggleHabitDay(d, h.id, today));
                }}
                style={{
                  width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center',
                  backgroundColor: done ? '#16A34A' : 'transparent', borderWidth: 2, borderColor: done ? '#16A34A' : appearance.p.border,
                }}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: done }}
                accessibilityLabel={`${h.name} bugün`}
              >
                <Text style={{ fontSize: 20, color: '#fff' }}>{done ? '✓' : h.emoji}</Text>
              </Pressable>
              <View style={{ flex: 1 }}>
                <Text style={[ui.title, { marginBottom: 0 }]}>{h.emoji} {h.name}</Text>
                <Text style={ui.hint}>
                  🔥 {streak} gün seri · en uzun {Math.max(habitBest(h), streak)} · toplam {h.days.length}
                </Text>
              </View>
              <Pressable
                onPress={() =>
                  Alert.alert('Alışkanlık silinsin mi?', h.name, [
                    { text: 'Vazgeç', style: 'cancel' },
                    { text: 'Sil', style: 'destructive', onPress: () => update((d) => removeHabit(d, h.id)) },
                  ])
                }
                hitSlop={10}
                accessibilityLabel={`${h.name} sil`}
              >
                <Text style={ui.hint}>✕</Text>
              </Pressable>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 }}>
              {habitWeek(h).map((d) => (
                <Pressable
                  key={d.key}
                  onPress={() => update((x) => toggleHabitDay(x, h.id, d.key))}
                  style={{ alignItems: 'center', gap: 4 }}
                  accessibilityLabel={`${d.label} ${d.done ? 'yapıldı' : 'yapılmadı'}`}
                >
                  <View
                    style={{
                      width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center',
                      backgroundColor: d.done ? '#22C55E' : appearance.dark ? '#334155' : '#E2E8F0',
                    }}
                  >
                    <Text style={{ color: '#fff', fontWeight: '800', fontSize: 13 }}>{d.done ? '✓' : ''}</Text>
                  </View>
                  <Text style={[ui.hint, { fontSize: 11 }]}>{d.label}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        );
      })}

      <View style={ui.card}>
        <Text style={ui.title}>Yeni alışkanlık</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
          {EMOJIS.map((e) => (
            <Pressable
              key={e}
              onPress={() => setEmoji(e)}
              style={{ padding: 6, borderRadius: 10, backgroundColor: e === emoji ? '#BAE6FD' : 'transparent' }}
              accessibilityLabel={`Simge ${e}`}
            >
              <Text style={{ fontSize: 20 }}>{e}</Text>
            </Pressable>
          ))}
        </View>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Örn. Her sabah 10 dakika yürü"
          placeholderTextColor={appearance.p.hint}
          style={[ui.input, { minHeight: 48 }]}
          onSubmitEditing={() => add(name, emoji)}
        />
        <Pressable onPress={() => add(name, emoji)} style={ui.primary} accessibilityRole="button">
          <Text style={ui.primaryText}>+ Ekle</Text>
        </Pressable>
        <Text style={[ui.hint, { marginTop: 12 }]}>Ya da hazır bir öneriye dokun:</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
          {HABIT_SUGGESTIONS.filter((s) => !data.habits.some((h) => h.name === s.name)).map((s) => (
            <Pressable key={s.name} onPress={() => add(s.name, s.emoji)} style={chip} accessibilityRole="button">
              <Text style={chipText}>
                {s.emoji} {s.name}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </>
  );
}

function Goals({ data, update }: { data: AppData; update: Props['update'] }) {
  const [text, setText] = useState('');
  const [why, setWhy] = useState('');
  const active = data.goals.filter((g) => !g.doneAt);
  const done = data.goals.filter((g) => g.doneAt);
  return (
    <>
      <Text style={ui.hint}>Bir hedef yaz, onu küçük adımlara böl. Her adım seri sayacına ve aylık karnene eklenir.</Text>
      {active.map((g) => (
        <GoalCard key={g.id} goal={g} update={update} />
      ))}
      <View style={ui.card}>
        <Text style={ui.title}>Yeni hedef</Text>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Örn. Bu yıl 12 kitap okumak"
          placeholderTextColor={appearance.p.hint}
          style={[ui.input, { minHeight: 48 }]}
        />
        <TextInput
          value={why}
          onChangeText={setWhy}
          placeholder="Neden önemli? (isteğe bağlı)"
          placeholderTextColor={appearance.p.hint}
          style={[ui.input, { minHeight: 48, marginTop: 8 }]}
        />
        <Pressable
          onPress={() => {
            update((d) => addGoal(d, text, why));
            setText('');
            setWhy('');
          }}
          style={ui.primary}
          accessibilityRole="button"
        >
          <Text style={ui.primaryText}>+ Hedef ekle</Text>
        </Pressable>
      </View>
      {done.length ? <Text style={[ui.title, { marginTop: 8 }]}>🎉 Tamamlanan hedefler</Text> : null}
      {done.map((g) => (
        <GoalCard key={g.id} goal={g} update={update} />
      ))}
    </>
  );
}

function GoalCard({ goal: g, update }: { goal: Goal; update: Props['update'] }) {
  const [step, setStep] = useState('');
  const [open, setOpen] = useState(!g.doneAt);
  const p = goalProgress(g);
  return (
    <View style={[ui.card, g.doneAt && ui.successCard]}>
      <Pressable onPress={() => setOpen(!open)} accessibilityRole="button">
        <Text style={[ui.title, { marginBottom: 2 }]}>
          {g.doneAt ? '🏆 ' : '🏁 '}
          {g.text}
        </Text>
        {g.why ? <Text style={ui.hint}>Neden: {g.why}</Text> : null}
        <View style={{ height: 8, borderRadius: 4, backgroundColor: appearance.dark ? '#334155' : '#E2E8F0', marginTop: 8 }}>
          <View style={{ width: `${Math.round(p * 100)}%`, height: 8, borderRadius: 4, backgroundColor: '#22C55E' }} />
        </View>
        <Text style={[ui.hint, { marginTop: 4 }]}>
          %{Math.round(p * 100)} · {g.steps.filter((s) => s.done).length}/{g.steps.length} adım {open ? '▲' : '▼'}
        </Text>
      </Pressable>
      {open ? (
        <>
          {g.steps.map((s) => (
            <View key={s.id} style={[ui.row, { paddingVertical: 6 }]}>
              <Pressable
                onPress={() => update((d) => toggleGoalStep(d, g.id, s.id))}
                style={[ui.row, { flex: 1 }]}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: s.done }}
              >
                <Text style={{ fontSize: 20 }}>{s.done ? '✅' : '⬜️'}</Text>
                <Text style={[ui.body, { flex: 1 }, s.done && { textDecorationLine: 'line-through', opacity: 0.6 }]}>{s.text}</Text>
              </Pressable>
              <Pressable onPress={() => update((d) => removeGoalStep(d, g.id, s.id))} hitSlop={10} accessibilityLabel="Adımı sil">
                <Text style={ui.hint}>✕</Text>
              </Pressable>
            </View>
          ))}
          <View style={[ui.row, { marginTop: 6 }]}>
            <TextInput
              value={step}
              onChangeText={setStep}
              placeholder="Yeni adım ekle"
              placeholderTextColor={appearance.p.hint}
              style={[ui.input, { minHeight: 44, flex: 1, paddingVertical: 8 }]}
              onSubmitEditing={() => {
                update((d) => addGoalStep(d, g.id, step));
                setStep('');
              }}
            />
            <Pressable
              onPress={() => {
                update((d) => addGoalStep(d, g.id, step));
                setStep('');
              }}
              style={[chip, { paddingVertical: 12 }]}
              accessibilityRole="button"
            >
              <Text style={chipText}>+ Adım</Text>
            </Pressable>
          </View>
          <View style={[ui.row, { justifyContent: 'space-between', marginTop: 12 }]}>
            <Pressable onPress={() => update((d) => toggleGoalDone(d, g.id))} hitSlop={8} accessibilityRole="button">
              <Text style={{ color: '#16A34A', fontWeight: '800' }}>{g.doneAt ? '↺ Yeniden aç' : '🏆 Hedefe ulaştım'}</Text>
            </Pressable>
            <Pressable
              onPress={() =>
                Alert.alert('Hedef silinsin mi?', g.text, [
                  { text: 'Vazgeç', style: 'cancel' },
                  { text: 'Sil', style: 'destructive', onPress: () => update((d) => removeGoal(d, g.id)) },
                ])
              }
              hitSlop={8}
            >
              <Text style={ui.danger}>Sil</Text>
            </Pressable>
          </View>
        </>
      ) : null}
    </View>
  );
}

const chip = { backgroundColor: '#E0F2FE', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 } as const;
const chipText = { color: '#075985', fontWeight: '700' } as const;
