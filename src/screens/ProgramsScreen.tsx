import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { appearance, Sheet, ui } from '../components/Sheet';
import {
  completeProgramDay, isProgramComplete, PROGRAM_LENGTH, PROGRAMS, programToday, saveProgramAnswer, startProgram, stopProgram, type Program,
} from '../lib/programs';
import { speak, stopSpeaking } from '../lib/speech';
import type { AppData } from '../types';

type Props = { data: AppData; update: (fn: (d: AppData) => AppData) => void; onClose: () => void; onBack: () => void };

/** 30 günlük programlar: her gün kısa bir içerik, bir görev ve bir soru. */
export function ProgramsScreen({ data, update, onClose, onBack }: Props) {
  const [openId, setOpenId] = useState<string | null>(null);
  const program = PROGRAMS.find((p) => p.id === openId);
  if (program) return <ProgramDetail program={program} data={data} update={update} onClose={onClose} onBack={() => setOpenId(null)} />;

  return (
    <Sheet title="30 günlük programlar" onClose={onClose} onBack={onBack}>
      <Text style={ui.hint}>
        Her gün 5 dakika: kısa bir yazı, küçük bir görev ve günlüğüne yazacağın bir soru. Bir günü kaçırırsan program bozulmaz; kaldığın yerden devam edersin.
      </Text>
      {PROGRAMS.map((p) => {
        const cat = data.categories.find((c) => c.id === p.categoryId);
        const color = cat?.color ?? '#0284C7';
        const prog = data.programs[p.id];
        return (
          <Pressable key={p.id} onPress={() => setOpenId(p.id)} style={[ui.card, ui.row]} accessibilityRole="button">
            <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: color, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 24 }}>{p.emoji}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[ui.title, { marginBottom: 2 }]}>{p.title}</Text>
              {prog ? (
                <>
                  <View style={{ height: 6, borderRadius: 3, backgroundColor: appearance.dark ? '#334155' : '#E2E8F0', marginTop: 4 }}>
                    <View style={{ width: `${(prog.done.length / PROGRAM_LENGTH) * 100}%`, height: 6, borderRadius: 3, backgroundColor: color }} />
                  </View>
                  <Text style={[ui.hint, { marginTop: 4 }]}>
                    {isProgramComplete(prog) ? '🎉 Tamamlandı' : `${prog.done.length}/${PROGRAM_LENGTH} gün · sıradaki: ${programToday(prog)}. gün`}
                  </Text>
                </>
              ) : (
                <Text style={ui.hint} numberOfLines={2}>
                  {p.intro}
                </Text>
              )}
            </View>
            <Text style={ui.hint}>›</Text>
          </Pressable>
        );
      })}
    </Sheet>
  );
}

function ProgramDetail({ program, data, update, onClose, onBack }: { program: Program } & Omit<Props, 'onBack'> & { onBack: () => void }) {
  const prog = data.programs[program.id];
  const cat = data.categories.find((c) => c.id === program.categoryId);
  const color = cat?.color ?? '#0284C7';
  const today = programToday(prog);
  const [view, setView] = useState(today);
  const day = program.days[view - 1];
  const [answer, setAnswer] = useState(prog?.answers[String(view)] ?? '');
  const [speaking, setSpeaking] = useState(false);
  const done = !!prog?.done.includes(view);
  const locked = !prog || view > today;
  const waiting = !!prog && !done && view === prog.done.length + 1 && view > today;

  const goTo = (n: number) => {
    stopSpeaking();
    setSpeaking(false);
    setView(n);
    setAnswer(prog?.answers[String(n)] ?? '');
  };

  if (!prog) {
    return (
      <Sheet title={program.title} onClose={onClose} onBack={onBack}>
        <View style={[ui.card, { backgroundColor: color }]}>
          <Text style={{ fontSize: 40 }}>{program.emoji}</Text>
          <Text style={{ color: '#fff', fontSize: 22, fontWeight: '800', marginTop: 6 }}>{program.title}</Text>
          <Text style={{ color: '#fff', fontSize: 16, lineHeight: 23, marginTop: 8 }}>{program.intro}</Text>
        </View>
        {program.days.slice(0, 3).map((d, i) => (
          <View key={i} style={ui.card}>
            <Text style={[ui.hint, { fontWeight: '700' }]}>{i + 1}. gün</Text>
            <Text style={ui.title}>{d.title}</Text>
          </View>
        ))}
        <Text style={[ui.hint, { textAlign: 'center' }]}>… ve 27 gün daha</Text>
        <Pressable onPress={() => update((d) => startProgram(d, program.id))} style={ui.primary} accessibilityRole="button">
          <Text style={ui.primaryText}>Programa bugün başla</Text>
        </Pressable>
      </Sheet>
    );
  }

  return (
    <Sheet title={program.title} onClose={onClose} onBack={onBack}>
      <View style={[ui.row, { justifyContent: 'space-between' }]}>
        <Pressable onPress={() => goTo(Math.max(1, view - 1))} disabled={view <= 1} hitSlop={10} style={{ padding: 8, opacity: view <= 1 ? 0.3 : 1 }}>
          <Text style={[ui.title, { marginBottom: 0 }]}>‹</Text>
        </Pressable>
        <Text style={[ui.title, { marginBottom: 0 }]}>
          {view}. gün / {PROGRAM_LENGTH}
        </Text>
        <Pressable
          onPress={() => goTo(Math.min(PROGRAM_LENGTH, view + 1))}
          disabled={view >= Math.min(PROGRAM_LENGTH, prog.done.length + 1)}
          hitSlop={10}
          style={{ padding: 8, opacity: view >= Math.min(PROGRAM_LENGTH, prog.done.length + 1) ? 0.3 : 1 }}
        >
          <Text style={[ui.title, { marginBottom: 0 }]}>›</Text>
        </Pressable>
      </View>

      {waiting || locked ? (
        <View style={[ui.card, { alignItems: 'center', paddingVertical: 30 }]}>
          <Text style={{ fontSize: 40 }}>🌙</Text>
          <Text style={[ui.title, { textAlign: 'center', marginTop: 8 }]}>Bugünün adımını tamamladın</Text>
          <Text style={[ui.hint, { textAlign: 'center' }]}>{view}. gün yarın açılacak. Görüşmek üzere!</Text>
        </View>
      ) : (
        <>
          <View style={[ui.card, { backgroundColor: color }]}>
            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>
              {program.emoji} {view}. GÜN
            </Text>
            <Text style={{ color: '#fff', fontSize: 22, fontWeight: '800', marginTop: 6 }}>{day.title}</Text>
            <Text style={{ color: '#fff', fontSize: 17, lineHeight: 25, marginTop: 8 }}>{day.text}</Text>
            <Pressable
              onPress={() => {
                if (speaking) {
                  stopSpeaking();
                  setSpeaking(false);
                } else {
                  setSpeaking(true);
                  speak(`${day.title}. ${day.text}. Bugünün görevi: ${day.task}`, { onDone: () => setSpeaking(false) });
                }
              }}
              style={{ marginTop: 12, alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 }}
              accessibilityRole="button"
            >
              <Text style={{ color: '#fff', fontWeight: '800' }}>{speaking ? '■ Durdur' : '🔊 Dinle'}</Text>
            </Pressable>
          </View>
          <View style={ui.card}>
            <Text style={ui.title}>🎯 Bugünün görevi</Text>
            <Text style={ui.body}>{day.task}</Text>
          </View>
          <View style={ui.card}>
            <Text style={ui.title}>✍️ {day.question}</Text>
            <TextInput
              value={answer}
              onChangeText={setAnswer}
              onEndEditing={() => update((d) => saveProgramAnswer(d, program.id, view, answer))}
              multiline
              placeholder="Cevabını yaz (isteğe bağlı)"
              placeholderTextColor={appearance.p.hint}
              style={[ui.input, { minHeight: 100 }]}
            />
          </View>
          {done ? (
            <View style={[ui.card, ui.successCard, { alignItems: 'center' }]}>
              <Text style={[ui.title, { marginBottom: 0 }]}>✅ Bu gün tamamlandı</Text>
            </View>
          ) : (
            <Pressable
              onPress={() => {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
                update((d) => completeProgramDay(saveProgramAnswer(d, program.id, view, answer), program.id, view));
              }}
              style={ui.primary}
              accessibilityRole="button"
            >
              <Text style={ui.primaryText}>Günü tamamla ✓</Text>
            </Pressable>
          )}
        </>
      )}

      {isProgramComplete(prog) ? (
        <View style={[ui.card, ui.noteCard, { alignItems: 'center' }]}>
          <Text style={{ fontSize: 40 }}>🎉</Text>
          <Text style={[ui.title, { textAlign: 'center' }]}>30 günü tamamladın! Kendinle gurur duy.</Text>
        </View>
      ) : null}

      <Pressable
        onPress={() =>
          Alert.alert('Program sıfırlansın mı?', 'İlerlemen ve cevapların silinecek.', [
            { text: 'Vazgeç', style: 'cancel' },
            { text: 'Sıfırla', style: 'destructive', onPress: () => update((d) => stopProgram(d, program.id)) },
          ])
        }
        style={{ alignItems: 'center', paddingVertical: 14 }}
      >
        <Text style={ui.danger}>Programı sıfırla</Text>
      </Pressable>
    </Sheet>
  );
}
