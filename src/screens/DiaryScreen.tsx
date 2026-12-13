import { useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { appearance, Sheet, ui } from '../components/Sheet';
import { dayKey } from '../lib/dates';
import { diaryFor, promptFor, PROMPTS, removeDiary, saveDiary, searchDiary } from '../lib/diary';
import { formatDay } from '../lib/journal';
import type { AppData } from '../types';

type Props = { data: AppData; update: (fn: (d: AppData) => AppData) => void; onClose: () => void; onBack: () => void };

/** Günlük: her gün değişen bir soru, serbest yazı ve geçmiş yazılar. */
export function DiaryScreen({ data, update, onClose, onBack }: Props) {
  const today = dayKey();
  const existing = diaryFor(data, today);
  const [prompt, setPrompt] = useState(existing?.prompt ?? promptFor());
  const [text, setText] = useState(existing?.text ?? '');
  const [saved, setSaved] = useState(!!existing);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const past = searchDiary(data.diary.filter((e) => e.date !== today), q);

  const save = () => {
    update((d) => saveDiary(d, text, prompt));
    setSaved(true);
  };

  const otherPrompt = () => {
    const i = PROMPTS.indexOf(prompt);
    setPrompt(PROMPTS[(i + 7) % PROMPTS.length]);
  };

  return (
    <Sheet title="Günlük" onClose={onClose} onBack={onBack}>
      <View style={[ui.card, { backgroundColor: '#7C3AED' }]}>
        <Text style={{ color: '#EDE9FE', fontWeight: '700', fontSize: 13 }}>✍️ GÜNÜN SORUSU · {formatDay(today)}</Text>
        <Text style={{ color: '#fff', fontSize: 20, fontWeight: '800', marginTop: 8, lineHeight: 27 }}>{prompt}</Text>
        {!saved ? (
          <Pressable onPress={otherPrompt} hitSlop={8} style={{ marginTop: 10 }} accessibilityRole="button">
            <Text style={{ color: '#EDE9FE', fontWeight: '700' }}>↻ Başka bir soru</Text>
          </Pressable>
        ) : null}
      </View>
      <TextInput
        value={text}
        onChangeText={(t) => {
          setText(t);
          setSaved(false);
        }}
        multiline
        placeholder="Aklına gelenleri serbestçe yaz. Doğru ya da yanlış cevap yok."
        placeholderTextColor={appearance.p.hint}
        style={[ui.input, { minHeight: 180 }]}
      />
      <Pressable onPress={save} style={[ui.primary, saved && { backgroundColor: '#16A34A' }]} accessibilityRole="button">
        <Text style={ui.primaryText}>{saved && text.trim() ? '✓ Kaydedildi' : 'Kaydet'}</Text>
      </Pressable>

      {data.diary.length > 1 || (data.diary.length === 1 && !existing) ? (
        <>
          <Text style={[ui.title, { marginTop: 14 }]}>📖 Geçmiş yazıların ({data.diary.length - (existing ? 1 : 0)})</Text>
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="🔍 Günlükte ara"
            placeholderTextColor={appearance.p.hint}
            style={[ui.input, { minHeight: 44, paddingVertical: 8 }]}
          />
          {past.map((e) => (
            <Pressable key={e.date} onPress={() => setOpen(open === e.date ? null : e.date)} style={ui.card} accessibilityRole="button">
              <Text style={[ui.hint, { fontWeight: '700' }]}>{formatDay(e.date)}</Text>
              <Text style={[ui.hint, { fontStyle: 'italic', marginTop: 2 }]}>{e.prompt}</Text>
              <Text style={[ui.body, { marginTop: 6 }]} numberOfLines={open === e.date ? undefined : 3}>
                {e.text}
              </Text>
              {open === e.date ? (
                <Pressable
                  onPress={() =>
                    Alert.alert('Bu yazı silinsin mi?', formatDay(e.date), [
                      { text: 'Vazgeç', style: 'cancel' },
                      { text: 'Sil', style: 'destructive', onPress: () => update((d) => removeDiary(d, e.date)) },
                    ])
                  }
                  style={{ alignSelf: 'flex-end', marginTop: 8 }}
                  hitSlop={8}
                >
                  <Text style={ui.danger}>Sil</Text>
                </Pressable>
              ) : null}
            </Pressable>
          ))}
          {past.length === 0 ? <Text style={ui.empty}>Aramana uyan yazı yok.</Text> : null}
        </>
      ) : (
        <Text style={[ui.hint, { marginTop: 8 }]}>
          Yazdıkların yalnızca bu telefonda saklanır. Yedekleme bölümünden dosyaya kaydedebilirsin.
        </Text>
      )}
    </Sheet>
  );
}
