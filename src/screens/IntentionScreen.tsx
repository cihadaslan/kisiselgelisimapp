import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Sheet, ui } from '../components/Sheet';
import { dayKey, formatDay, setIntention, todayIntention, toggleIntentionDone } from '../lib/journal';
import type { AppData } from '../types';

const IDEAS = [
  'Bugün kendime nazik davranacağım.',
  'Bugün elimdekilere şükredeceğim.',
  'Bugün bir kişiyi içtenlikle takdir edeceğim.',
  'Bugün korktuğum küçük bir adımı atacağım.',
  'Bugün bedenime iyi bakacağım.',
];

type Props = { data: AppData; update: (fn: (d: AppData) => AppData) => void; onClose: () => void; onBack: () => void };

export function IntentionScreen({ data, update, onClose, onBack }: Props) {
  const today = todayIntention(data);
  const [text, setText] = useState(today?.text ?? '');
  const past = data.intentions.filter((i) => i.date !== dayKey()).slice(0, 30);
  const done = data.intentions.filter((i) => i.done).length;

  return (
    <Sheet title="Günün niyeti" onClose={onClose} onBack={onBack}>
      <View style={ui.card}>
        <Text style={ui.title}>Bugün, {formatDay(dayKey())}</Text>
        <Text style={[ui.hint, { marginBottom: 10 }]}>
          Güne tek bir cümleyle yön ver. Niyet, dikkatini neye vereceğini seçmektir.
        </Text>
        <TextInput
          style={ui.input}
          value={text}
          onChangeText={setText}
          placeholder="Bugün ..."
          multiline
          maxLength={200}
        />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
          {IDEAS.map((idea) => (
            <Pressable key={idea} onPress={() => setText(idea)} style={chip}>
              <Text style={{ color: '#075985', fontWeight: '600' }}>{idea}</Text>
            </Pressable>
          ))}
        </View>
        <Pressable onPress={() => update((d) => setIntention(d, text))} style={ui.primary} accessibilityRole="button">
          <Text style={ui.primaryText}>{today ? 'Niyeti güncelle' : 'Niyetimi kaydet'}</Text>
        </Pressable>
        {today ? (
          <Pressable onPress={() => update((d) => toggleIntentionDone(d, today.date))} style={ui.secondary}>
            <Text style={ui.secondaryText}>{today.done ? '✓ Gerçekleştirdim' : 'Gün sonunda: gerçekleştirdim mi?'}</Text>
          </Pressable>
        ) : null}
      </View>

      {past.length > 0 ? (
        <View style={ui.card}>
          <Text style={ui.title}>Geçmiş niyetlerin</Text>
          <Text style={[ui.hint, { marginBottom: 8 }]}>{done} niyetini gerçekleştirdin.</Text>
          {past.map((i) => (
            <Pressable key={i.date} onPress={() => update((d) => toggleIntentionDone(d, i.date))} style={[ui.row, { paddingVertical: 8 }]}>
              <Text style={{ fontSize: 20 }}>{i.done ? '✅' : '⬜️'}</Text>
              <View style={{ flex: 1 }}>
                <Text style={ui.body}>{i.text}</Text>
                <Text style={ui.hint}>{formatDay(i.date)}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      ) : null}
    </Sheet>
  );
}

const chip = { backgroundColor: '#E0F2FE', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 } as const;
