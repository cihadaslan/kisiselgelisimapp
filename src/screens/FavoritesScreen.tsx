import { Pressable, Share, Text, View } from 'react-native';
import { Sheet, ui } from '../components/Sheet';
import { builtInItems } from '../lib/defaults';
import { shareText, toggleFavorite } from '../lib/journal';
import type { AppData, ContentItem } from '../types';

type Props = {
  data: AppData;
  update: (fn: (d: AppData) => AppData) => void;
  onClose: () => void;
  onBack: () => void;
  onOpen: (itemId: string) => void;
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

export function FavoritesScreen({ data, update, onClose, onBack, onOpen }: Props) {
  const all = [...builtInItems, ...data.userItems];
  const favs = data.favorites.map((id) => all.find((i) => i.id === id)).filter((i): i is ContentItem => !!i);
  return (
    <Sheet title="Favorilerim" onClose={onClose} onBack={onBack}>
      {favs.length === 0 ? (
        <Text style={ui.empty}>Henüz favorin yok.{'\n'}Ana ekranda bir içeriğin altındaki ♡ ile ekleyebilirsin.</Text>
      ) : (
        favs.map((i) => {
          const cat = data.categories.find((c) => c.id === i.categoryId);
          return (
            <View key={i.id} style={ui.card}>
              <Pressable onPress={() => onOpen(i.id)} accessibilityRole="button">
                <Text style={[ui.hint, { marginBottom: 4 }]}>{cat ? `${cat.emoji} ${cat.name}` : ''}</Text>
                <Text style={ui.body} numberOfLines={4}>
                  {summary(i)}
                </Text>
              </Pressable>
              <View style={[ui.row, { marginTop: 10, justifyContent: 'flex-end', gap: 20 }]}>
                <Pressable onPress={() => Share.share({ message: shareText(i, cat) })} hitSlop={8}>
                  <Text style={{ color: '#0284C7', fontWeight: '700' }}>Paylaş</Text>
                </Pressable>
                <Pressable onPress={() => update((d) => toggleFavorite(d, i.id))} hitSlop={8}>
                  <Text style={ui.danger}>Favoriden çıkar</Text>
                </Pressable>
              </View>
            </View>
          );
        })
      )}
    </Sheet>
  );
}
