import { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { appearance, Sheet, ui } from '../components/Sheet';
import { addAffirmation, AFFIRMATION_IDEAS, affirmationSteps, editAffirmation, removeAffirmation } from '../lib/mine';
import { speak, speakSequence, stopSpeaking } from '../lib/speech';
import type { AppData } from '../types';

type Props = {
  data: AppData;
  update: (fn: (d: AppData) => AppData) => void;
  onClose: () => void;
  onBack: () => void;
  onListened: () => void;
  onShareCard: (text: string) => void;
};

/** Kendi olumlamalarım: yaz, düzenle, tek tek ya da hepsini sesli dinle. */
export function AffirmationsScreen({ data, update, onClose, onBack, onListened, onShareCard }: Props) {
  const [text, setText] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [repeat, setRepeat] = useState(3);
  const [playing, setPlaying] = useState<number | null>(null);
  const [single, setSingle] = useState<string | null>(null);
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => () => {
    stopRef.current?.();
    stopSpeaking();
  }, []);

  const playAll = () => {
    if (playing !== null) {
      stopRef.current?.();
      setPlaying(null);
      return;
    }
    const texts = data.affirmations.map((a) => a.text);
    if (!texts.length) return;
    const steps = affirmationSteps(texts, repeat, 4);
    setSingle(null);
    stopRef.current = speakSequence(steps, {
      rate: 0.85,
      onStep: (i) => setPlaying(Math.floor(i / repeat)),
      onEnd: () => {
        setPlaying(null);
        onListened();
      },
    });
  };

  const playOne = (id: string, t: string) => {
    stopRef.current?.();
    setPlaying(null);
    if (single === id) {
      stopSpeaking();
      setSingle(null);
      return;
    }
    setSingle(id);
    speak(t, { rate: 0.85, onDone: () => setSingle(null) });
  };

  return (
    <Sheet title="Olumlamalarım" onClose={onClose} onBack={onBack}>
      <Text style={ui.hint}>
        Kendi cümlelerin, en güçlü olumlamalardır. Şimdiki zamanla ve olumlu yaz: “Ben … ediyorum / …yım.”
      </Text>

      {data.affirmations.length > 0 ? (
        <View style={[ui.card, { backgroundColor: '#0EA5E9' }]}>
          <Text style={{ color: '#fff', fontWeight: '800', fontSize: 17 }}>🔊 Hepsini sesli dinle</Text>
          <Text style={{ color: '#E0F2FE', marginTop: 4 }}>
            Her olumlama {repeat} kez okunur, aralarda içinden tekrar etmen için sessizlik bırakılır.
          </Text>
          <View style={[ui.row, { marginTop: 10, gap: 8 }]}>
            {[1, 3, 5].map((n) => (
              <Pressable
                key={n}
                onPress={() => setRepeat(n)}
                style={{ paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999, backgroundColor: n === repeat ? '#fff' : 'rgba(255,255,255,0.25)' }}
                accessibilityState={{ selected: n === repeat }}
              >
                <Text style={{ color: n === repeat ? '#0369A1' : '#fff', fontWeight: '800' }}>{n}×</Text>
              </Pressable>
            ))}
          </View>
          <Pressable
            onPress={playAll}
            style={{ marginTop: 12, backgroundColor: '#fff', borderRadius: 14, paddingVertical: 12, alignItems: 'center' }}
            accessibilityRole="button"
          >
            <Text style={{ color: '#0369A1', fontWeight: '800', fontSize: 16 }}>{playing !== null ? '■ Durdur' : '▶ Başlat'}</Text>
          </Pressable>
        </View>
      ) : null}

      {data.affirmations.map((a, i) => (
        <View key={a.id} style={[ui.card, playing === i && { borderWidth: 2, borderColor: '#0EA5E9' }]}>
          {editing === a.id ? (
            <>
              <TextInput value={editText} onChangeText={setEditText} multiline style={ui.input} autoFocus />
              <Pressable
                onPress={() => {
                  update((d) => editAffirmation(d, a.id, editText));
                  setEditing(null);
                }}
                style={ui.primary}
              >
                <Text style={ui.primaryText}>Kaydet</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Text style={[ui.body, { fontSize: 18, fontWeight: '600' }]}>“{a.text}”</Text>
              <View style={[ui.row, { justifyContent: 'flex-end', gap: 18, marginTop: 10, flexWrap: 'wrap' }]}>
                <Pressable onPress={() => playOne(a.id, a.text)} hitSlop={8} accessibilityRole="button">
                  <Text style={{ color: appearance.p.accent, fontWeight: '800' }}>{single === a.id ? '■ Durdur' : '🔊 Dinle'}</Text>
                </Pressable>
                <Pressable onPress={() => onShareCard(a.text)} hitSlop={8} accessibilityRole="button">
                  <Text style={{ color: appearance.p.accent, fontWeight: '800' }}>🖼️ Kart</Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setEditing(a.id);
                    setEditText(a.text);
                  }}
                  hitSlop={8}
                >
                  <Text style={{ color: appearance.p.accent, fontWeight: '800' }}>Düzenle</Text>
                </Pressable>
                <Pressable
                  onPress={() =>
                    Alert.alert('Olumlama silinsin mi?', a.text, [
                      { text: 'Vazgeç', style: 'cancel' },
                      { text: 'Sil', style: 'destructive', onPress: () => update((d) => removeAffirmation(d, a.id)) },
                    ])
                  }
                  hitSlop={8}
                >
                  <Text style={ui.danger}>Sil</Text>
                </Pressable>
              </View>
            </>
          )}
        </View>
      ))}

      <View style={ui.card}>
        <Text style={ui.title}>Yeni olumlama</Text>
        <TextInput
          value={text}
          onChangeText={setText}
          multiline
          placeholder="Örn. Hayatıma huzur ve bolluk akıyor."
          placeholderTextColor={appearance.p.hint}
          style={ui.input}
        />
        <Pressable
          onPress={() => {
            update((d) => addAffirmation(d, text));
            setText('');
          }}
          style={ui.primary}
          accessibilityRole="button"
        >
          <Text style={ui.primaryText}>+ Ekle</Text>
        </Pressable>
        {data.affirmations.length < 3 ? (
          <>
            <Text style={[ui.hint, { marginTop: 12 }]}>İlham için bir örneğe dokun:</Text>
            {AFFIRMATION_IDEAS.filter((t) => !data.affirmations.some((a) => a.text === t)).map((t) => (
              <Pressable key={t} onPress={() => setText(t)} style={{ paddingVertical: 6 }} accessibilityRole="button">
                <Text style={{ color: appearance.p.accent, fontWeight: '600' }}>+ {t}</Text>
              </Pressable>
            ))}
          </>
        ) : null}
      </View>
    </Sheet>
  );
}
