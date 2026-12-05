import { useState } from 'react';
import { Alert, Image, Pressable, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { Sheet, ui } from '../components/Sheet';
import { deleteDreamImage, pickDreamImage } from '../lib/dreams';
import { addDream, removeDream } from '../lib/journal';
import type { AppData, Dream } from '../types';

type Props = { data: AppData; update: (fn: (d: AppData) => AppData) => void; onClose: () => void; onBack: () => void };

const TINTS = ['#0EA5E9', '#7C3AED', '#DB2777', '#EA580C', '#16A34A', '#0D9488'];

export function DreamsScreen({ data, update, onClose, onBack }: Props) {
  const [text, setText] = useState('');
  const [image, setImage] = useState<string | undefined>();
  const [draftId] = useState(() => `dr-img-${Date.now().toString(36)}`);
  const [open, setOpen] = useState<Dream | null>(null);
  const { width } = useWindowDimensions();
  const tile = (width - 32 - 12) / 2;

  if (open) {
    return (
      <Sheet title="Hayalim" onClose={onClose} onBack={() => setOpen(null)}>
        {open.imageUri ? (
          <Image source={{ uri: open.imageUri }} style={{ width: '100%', aspectRatio: 1, borderRadius: 18 }} />
        ) : null}
        <Text style={[ui.title, { fontSize: 24, lineHeight: 32, marginTop: 10 }]}>{open.text}</Text>
        <Text style={ui.hint}>Bunu zaten yaşıyormuşsun gibi birkaç saniye hisset.</Text>
      </Sheet>
    );
  }

  return (
    <Sheet title="Hayal panosu" onClose={onClose} onBack={onBack}>
      <View style={ui.card}>
        <Text style={ui.title}>Yeni bir hayal ekle</Text>
        <Text style={[ui.hint, { marginBottom: 10 }]}>
          Bir görsel seç ve onu şimdiki zamanda, gerçekleşmiş gibi yaz. Ör. “Deniz kenarındaki evimde huzurla sabah kahvemi içiyorum.”
        </Text>
        {image ? <Image source={{ uri: image }} style={{ width: '100%', aspectRatio: 1.6, borderRadius: 14, marginBottom: 10 }} /> : null}
        <Pressable
          onPress={async () => {
            try {
              const uri = await pickDreamImage(draftId);
              if (uri) setImage(uri);
            } catch {
              Alert.alert('Görsel eklenemedi', 'Lütfen başka bir görsel dene.');
            }
          }}
          style={[ui.secondary, { marginTop: 0 }]}
        >
          <Text style={ui.secondaryText}>{image ? 'Görseli değiştir' : '🖼️ Galeriden görsel seç'}</Text>
        </Pressable>
        <TextInput style={[ui.input, { marginTop: 10 }]} value={text} onChangeText={setText} placeholder="Hayalimi gerçekleşmiş gibi yazıyorum…" multiline maxLength={200} />
        <Pressable
          onPress={() => {
            if (!text.trim() && !image) return;
            update((d) => addDream(d, text, image));
            setText('');
            setImage(undefined);
          }}
          style={ui.primary}
        >
          <Text style={ui.primaryText}>Panoya ekle</Text>
        </Pressable>
      </View>

      {data.dreams.length === 0 ? (
        <Text style={ui.empty}>Panon henüz boş. İlk hayalini ekle 🌠</Text>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {data.dreams.map((d, i) => (
            <Pressable
              key={d.id}
              onPress={() => setOpen(d)}
              onLongPress={() =>
                Alert.alert('Hayal silinsin mi?', d.text, [
                  { text: 'Vazgeç', style: 'cancel' },
                  { text: 'Sil', style: 'destructive', onPress: () => { deleteDreamImage(d.imageUri); update((x) => removeDream(x, d.id)); } },
                ])
              }
              style={{ width: tile, height: tile * 1.25, borderRadius: 16, overflow: 'hidden', backgroundColor: TINTS[i % TINTS.length] }}
            >
              {d.imageUri ? <Image source={{ uri: d.imageUri }} style={{ position: 'absolute', width: '100%', height: '100%' }} /> : null}
              <View style={{ flex: 1, justifyContent: 'flex-end' }}>
                <Text numberOfLines={4} style={{ color: '#fff', fontWeight: '700', fontSize: 15, padding: 10, backgroundColor: 'rgba(0,0,0,0.35)' }}>
                  {d.text || ' '}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      )}
      {data.dreams.length > 0 ? <Text style={ui.hint}>Büyütmek için dokun, silmek için basılı tut. Not: Yedek dosyası hayal metinlerini içerir, görseller telefonda kalır.</Text> : null}
    </Sheet>
  );
}
