import { useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { Sheet, ui } from '../components/Sheet';
import { addEvidence, dayKey, formatDay, removeEvidence } from '../lib/journal';
import type { AppData } from '../types';

type Props = { data: AppData; update: (fn: (d: AppData) => AppData) => void; onClose: () => void; onBack: () => void };

export function EvidenceScreen({ data, update, onClose, onBack }: Props) {
  const [text, setText] = useState('');
  // Tarihe göre grupla.
  const groups = new Map<string, typeof data.evidence>();
  for (const e of data.evidence) {
    const k = dayKey(new Date(e.at));
    groups.set(k, [...(groups.get(k) ?? []), e]);
  }

  return (
    <Sheet title="Kanıt defteri" onClose={onClose} onBack={onBack}>
      <View style={ui.card}>
        <Text style={ui.title}>Bugün hangi güzellik gerçekleşti?</Text>
        <Text style={[ui.hint, { marginBottom: 10 }]}>
          Küçük ya da büyük; bir tesadüf, bir iyilik, bir fırsat. Not ettikçe zihnin güzel olanı daha çok fark eder.
        </Text>
        <TextInput
          style={ui.input}
          value={text}
          onChangeText={setText}
          placeholder="Ör. Eski bir dostum tam da onu düşünürken aradı."
          multiline
          maxLength={500}
        />
        <Pressable
          onPress={() => {
            update((d) => addEvidence(d, text));
            setText('');
          }}
          style={ui.primary}
          accessibilityRole="button"
        >
          <Text style={ui.primaryText}>Deftere ekle</Text>
        </Pressable>
      </View>

      <Text style={[ui.title, { marginTop: 6 }]}>
        {data.evidence.length > 0 ? `${data.evidence.length} kanıt biriktirdin ✨` : ''}
      </Text>
      {data.evidence.length === 0 ? (
        <Text style={ui.empty}>Defterin henüz boş.{'\n'}İlk güzel anını yukarıya yaz.</Text>
      ) : (
        [...groups.entries()].map(([day, list]) => (
          <View key={day} style={ui.card}>
            <Text style={[ui.hint, { fontWeight: '700', marginBottom: 6 }]}>{formatDay(day)}</Text>
            {list.map((e) => (
              <Pressable
                key={e.id}
                onLongPress={() =>
                  Alert.alert('Silinsin mi?', e.text, [
                    { text: 'Vazgeç', style: 'cancel' },
                    { text: 'Sil', style: 'destructive', onPress: () => update((d) => removeEvidence(d, e.id)) },
                  ])
                }
                style={{ paddingVertical: 6 }}
              >
                <Text style={ui.body}>• {e.text}</Text>
              </Pressable>
            ))}
          </View>
        ))
      )}
      {data.evidence.length > 0 ? <Text style={ui.hint}>Silmek için bir notun üzerine basılı tut.</Text> : null}
    </Sheet>
  );
}
