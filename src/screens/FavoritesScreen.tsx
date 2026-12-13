import { useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import { appearance, Sheet, ui } from '../components/Sheet';
import { baseItems } from '../lib/remote';
import { toggleFavorite } from '../lib/journal';
import { addFolder, removeFolder, removeFromAllFolders, toggleInFolder } from '../lib/mine';
import type { AppData, ContentItem } from '../types';
import type { CardRequest } from './ShareCardScreen';

type Props = {
  data: AppData;
  update: (fn: (d: AppData) => AppData) => void;
  onClose: () => void;
  onBack: () => void;
  onOpen: (itemId: string) => void;
  onShareCard: (card: CardRequest) => void;
  onAffirmations: () => void;
};

function summary(i: ContentItem): string {
  switch (i.type) {
    case 'quote':
      return `“${i.text}”${i.author ? ` — ${i.author}` : ''}`;
    case 'text':
      return i.title;
    case 'image':
      return i.text;
    case 'youtube':
      return `▶ ${i.title}`;
    case 'discover':
      return i.keyword;
  }
}

export function cardFor(i: ContentItem, label?: string): CardRequest | null {
  if (i.type === 'quote') return { text: i.text, author: i.author, label };
  if (i.type === 'image') return { text: i.text, label };
  if (i.type === 'text') return { text: i.title, label };
  return null;
}

const FOLDER_EMOJIS = ['📁', '🌅', '💪', '💗', '🌊', '🧘', '⭐', '🔥'];

export function FavoritesScreen({ data, update, onClose, onBack, onOpen, onShareCard, onAffirmations }: Props) {
  const [folderId, setFolderId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('📁');
  const [pickFor, setPickFor] = useState<string | null>(null);
  const all = [...baseItems(data), ...data.userItems];
  const folder = data.folders.find((f) => f.id === folderId);
  const ids = folder ? folder.itemIds : data.favorites;
  const favs = ids.map((id) => all.find((i) => i.id === id)).filter((i): i is ContentItem => !!i);

  return (
    <Sheet title="Favorilerim" onClose={onClose} onBack={onBack}>
      <Pressable onPress={onAffirmations} style={[ui.card, ui.row]} accessibilityRole="button">
        <Text style={{ fontSize: 26 }}>💬</Text>
        <View style={{ flex: 1 }}>
          <Text style={[ui.title, { marginBottom: 0 }]}>Olumlamalarım</Text>
          <Text style={ui.hint}>Kendi yazdıkların · {data.affirmations.length} olumlama · sesli dinle</Text>
        </View>
        <Text style={ui.hint}>›</Text>
      </Pressable>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <FolderChip label={`♥ Tümü (${data.favorites.length})`} on={!folderId} onPress={() => setFolderId(null)} />
        {data.folders.map((f) => (
          <FolderChip
            key={f.id}
            label={`${f.emoji} ${f.name} (${f.itemIds.length})`}
            on={folderId === f.id}
            onPress={() => setFolderId(f.id)}
            onLongPress={() =>
              Alert.alert(`“${f.name}” klasörü silinsin mi?`, 'İçerikler favorilerinde kalır.', [
                { text: 'Vazgeç', style: 'cancel' },
                {
                  text: 'Sil',
                  style: 'destructive',
                  onPress: () => {
                    update((d) => removeFolder(d, f.id));
                    setFolderId(null);
                  },
                },
              ])
            }
          />
        ))}
        <FolderChip label="+ Klasör" on={false} onPress={() => setAdding(!adding)} />
      </View>
      {data.folders.length ? <Text style={[ui.hint, { fontSize: 12 }]}>Klasörü silmek için üzerine basılı tut.</Text> : null}

      {adding ? (
        <View style={ui.card}>
          <Text style={ui.title}>Yeni klasör</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
            {FOLDER_EMOJIS.map((e) => (
              <Pressable key={e} onPress={() => setEmoji(e)} style={{ padding: 6, borderRadius: 10, backgroundColor: e === emoji ? '#BAE6FD' : 'transparent' }}>
                <Text style={{ fontSize: 20 }}>{e}</Text>
              </Pressable>
            ))}
          </View>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Örn. Sabah okumalarım"
            placeholderTextColor={appearance.p.hint}
            style={[ui.input, { minHeight: 48 }]}
          />
          <Pressable
            onPress={() => {
              update((d) => addFolder(d, name, emoji));
              setName('');
              setAdding(false);
            }}
            style={ui.primary}
          >
            <Text style={ui.primaryText}>Oluştur</Text>
          </Pressable>
        </View>
      ) : null}

      {favs.length === 0 ? (
        <Text style={ui.empty}>
          {folder
            ? 'Bu klasör boş.\nTümü sekmesinde bir içeriğin altındaki “📁 Klasöre” ile ekleyebilirsin.'
            : 'Henüz favorin yok.\nAna ekranda bir içeriğin altındaki ♡ ile ekleyebilirsin.'}
        </Text>
      ) : (
        favs.map((i) => {
          const cat = data.categories.find((c) => c.id === i.categoryId);
          const card = cardFor(i, cat ? `${cat.emoji} ${cat.name}` : undefined);
          return (
            <View key={i.id} style={ui.card}>
              <Pressable onPress={() => onOpen(i.id)} accessibilityRole="button">
                <Text style={[ui.hint, { marginBottom: 4 }]}>{cat ? `${cat.emoji} ${cat.name}` : ''}</Text>
                <Text style={ui.body} numberOfLines={4}>
                  {summary(i)}
                </Text>
              </Pressable>
              <View style={[ui.row, { marginTop: 10, justifyContent: 'flex-end', gap: 18, flexWrap: 'wrap' }]}>
                {card ? (
                  <Pressable onPress={() => onShareCard({ ...card, color: cat?.color })} hitSlop={8}>
                    <Text style={{ color: appearance.p.accent, fontWeight: '700' }}>🖼️ Kart</Text>
                  </Pressable>
                ) : null}
                <Pressable onPress={() => setPickFor(pickFor === i.id ? null : i.id)} hitSlop={8}>
                  <Text style={{ color: appearance.p.accent, fontWeight: '700' }}>📁 Klasöre</Text>
                </Pressable>
                <Pressable
                  onPress={() => update((d) => (folder ? toggleInFolder(d, folder.id, i.id) : removeFromAllFolders(toggleFavorite(d, i.id), i.id)))}
                  hitSlop={8}
                >
                  <Text style={ui.danger}>{folder ? 'Klasörden çıkar' : 'Favoriden çıkar'}</Text>
                </Pressable>
              </View>
              {pickFor === i.id ? (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                  {data.folders.length === 0 ? <Text style={ui.hint}>Önce yukarıdan “+ Klasör” ile bir klasör oluştur.</Text> : null}
                  {data.folders.map((f) => (
                    <FolderChip
                      key={f.id}
                      label={`${f.itemIds.includes(i.id) ? '✓ ' : ''}${f.emoji} ${f.name}`}
                      on={f.itemIds.includes(i.id)}
                      onPress={() => update((d) => toggleInFolder(d, f.id, i.id))}
                    />
                  ))}
                </View>
              ) : null}
            </View>
          );
        })
      )}
    </Sheet>
  );
}

function FolderChip({ label, on, onPress, onLongPress }: { label: string; on: boolean; onPress: () => void; onLongPress?: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: on ? '#0284C7' : '#E0F2FE' }}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
    >
      <Text style={{ color: on ? '#fff' : '#075985', fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
}
