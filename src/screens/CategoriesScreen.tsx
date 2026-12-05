import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { extractYouTubeId, parseKeywords, slugify, uniqueId } from '../lib/data';
import { builtInItems } from '../lib/defaults';
import type { AppData, Category, ContentItem } from '../types';

const COLORS = ['#7C5CFF', '#0EA5A4', '#D97706', '#2563EB', '#DB2777', '#E11D48', '#EA580C', '#9333EA', '#16A34A', '#475569'];

type Props = {
  data: AppData;
  update: (fn: (prev: AppData) => AppData) => void;
  reset: () => void;
  onClose: () => void;
};

export function CategoriesScreen({ data, update, reset, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const [editingId, setEditingId] = useState<string | 'new' | null>(null);

  if (editingId) {
    const existing = data.categories.find((c) => c.id === editingId) ?? null;
    return (
      <CategoryEditor
        key={editingId}
        category={existing}
        data={data}
        update={update}
        onDone={() => setEditingId(null)}
      />
    );
  }

  const toggle = (id: string, enabled: boolean) =>
    update((d) => ({ ...d, categories: d.categories.map((c) => (c.id === id ? { ...c, enabled } : c)) }));

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 8 }]}>
      <View style={styles.header}>
        <Text style={styles.h1}>Kategoriler</Text>
        <Pressable onPress={onClose} style={styles.headerBtn} accessibilityRole="button">
          <Text style={styles.headerBtnText}>Bitti</Text>
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 40 }]}>
        <Text style={styles.hint}>
          Açık olan kategoriler rastgele seçime katılır. Düzenlemek, anahtar kelime ya da kendi
          içeriğini eklemek için bir kategoriye dokun.
        </Text>
        {data.categories.map((c) => {
          const count =
            builtInItems.filter((i) => i.categoryId === c.id).length +
            data.userItems.filter((i) => i.categoryId === c.id).length;
          return (
            <Pressable
              key={c.id}
              onPress={() => setEditingId(c.id)}
              style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
              accessibilityRole="button"
            >
              <View style={[styles.dot, { backgroundColor: c.color }]}>
                <Text style={styles.dotEmoji}>{c.emoji}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>{c.name}</Text>
                <Text style={styles.rowSub} numberOfLines={1}>
                  {count} içerik · {c.keywords.join(', ') || 'anahtar kelime yok'}
                </Text>
              </View>
              <Switch value={c.enabled} onValueChange={(v) => toggle(c.id, v)} />
            </Pressable>
          );
        })}
        <Pressable onPress={() => setEditingId('new')} style={styles.primaryBtn} accessibilityRole="button">
          <Text style={styles.primaryBtnText}>＋ Yeni kategori</Text>
        </Pressable>
        <Pressable
          onPress={() =>
            Alert.alert(
              'Varsayılanlara dön',
              'Tüm kategori düzenlemelerin ve eklediğin içerikler silinecek. Emin misin?',
              [
                { text: 'Vazgeç', style: 'cancel' },
                { text: 'Sıfırla', style: 'destructive', onPress: reset },
              ],
            )
          }
          style={styles.linkBtn}
          accessibilityRole="button"
        >
          <Text style={styles.dangerText}>Varsayılanlara dön</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

type NewItemType = 'quote' | 'text' | 'youtube' | 'image';
const NEW_ITEM_LABEL: Record<NewItemType, string> = {
  quote: 'Alıntı',
  text: 'Yazı',
  image: 'Olumlama görseli',
  youtube: 'YouTube',
};

function CategoryEditor({
  category,
  data,
  update,
  onDone,
}: {
  category: Category | null;
  data: AppData;
  update: Props['update'];
  onDone: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState(category?.name ?? '');
  const [emoji, setEmoji] = useState(category?.emoji ?? '🌟');
  const [color, setColor] = useState(category?.color ?? COLORS[0]);
  const [keywords, setKeywords] = useState((category?.keywords ?? []).join(', '));

  const [itemType, setItemType] = useState<NewItemType>('quote');
  const [field1, setField1] = useState('');
  const [field2, setField2] = useState('');

  const userItems = category ? data.userItems.filter((i) => i.categoryId === category.id) : [];

  const save = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      Alert.alert('İsim gerekli', 'Lütfen kategoriye bir isim ver.');
      return;
    }
    const fields = {
      name: trimmed,
      emoji: emoji.trim() || '🌟',
      color,
      keywords: parseKeywords(keywords),
    };
    update((d) => {
      if (category) {
        return { ...d, categories: d.categories.map((c) => (c.id === category.id ? { ...c, ...fields } : c)) };
      }
      const id = uniqueId(slugify(trimmed), [...d.categories.map((c) => c.id), ...d.deletedBuiltInIds]);
      return { ...d, categories: [...d.categories, { id, ...fields, enabled: true, builtIn: false }] };
    });
    onDone();
  };

  const remove = () => {
    if (!category) return;
    Alert.alert('Kategoriyi sil', `"${category.name}" ve ona eklediğin içerikler silinsin mi?`, [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Sil',
        style: 'destructive',
        onPress: () => {
          update((d) => ({
            ...d,
            categories: d.categories.filter((c) => c.id !== category.id),
            userItems: d.userItems.filter((i) => i.categoryId !== category.id),
            deletedBuiltInIds: category.builtIn ? [...d.deletedBuiltInIds, category.id] : d.deletedBuiltInIds,
          }));
          onDone();
        },
      },
    ]);
  };

  const addItem = () => {
    if (!category) return;
    const a = field1.trim();
    const b = field2.trim();
    const id = `user-${Date.now().toString(36)}`;
    let item: ContentItem | null = null;
    if (itemType === 'quote' && a) item = { id, categoryId: category.id, type: 'quote', text: a, author: b, userAdded: true };
    if (itemType === 'text' && a && b) item = { id, categoryId: category.id, type: 'text', title: a, body: b, userAdded: true };
    if (itemType === 'image' && a) {
      item = { id, categoryId: category.id, type: 'image', text: a, imageSeed: id, imageUrl: b || undefined, userAdded: true };
    }
    if (itemType === 'youtube') {
      const videoId = extractYouTubeId(a);
      if (!videoId) {
        Alert.alert('Geçersiz bağlantı', 'Lütfen bir YouTube video bağlantısı yapıştır.');
        return;
      }
      item = { id, categoryId: category.id, type: 'youtube', videoId, title: b || 'YouTube videosu', userAdded: true, short: a.includes('/shorts/') };
    }
    if (!item) {
      Alert.alert('Eksik bilgi', 'Lütfen gerekli alanları doldur.');
      return;
    }
    const newItem = item;
    update((d) => ({ ...d, userItems: [...d.userItems, newItem] }));
    setField1('');
    setField2('');
  };

  const removeItem = (id: string) =>
    update((d) => ({ ...d, userItems: d.userItems.filter((i) => i.id !== id) }));

  const placeholders: Record<NewItemType, [string, string]> = {
    quote: ['Alıntı metni', 'Kimin sözü? (isteğe bağlı)'],
    text: ['Başlık', 'Yazının kendisi'],
    image: ['Görselin üzerindeki olumlama', 'Kendi görsel adresin (isteğe bağlı)'],
    youtube: ['YouTube bağlantısı (https://youtu.be/...)', 'Video başlığı (isteğe bağlı)'],
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.screen, { paddingTop: insets.top + 8 }]}>
        <View style={styles.header}>
          <Pressable onPress={onDone} style={styles.headerBtn} accessibilityRole="button">
            <Text style={styles.headerBtnText}>‹ Geri</Text>
          </Pressable>
          <Text style={styles.h2}>{category ? 'Kategoriyi düzenle' : 'Yeni kategori'}</Text>
          <Pressable onPress={save} style={styles.headerBtn} accessibilityRole="button">
            <Text style={styles.headerBtnText}>Kaydet</Text>
          </Pressable>
        </View>
        <ScrollView
          contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 60 }]}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.label}>İsim</Text>
          <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Ör. Sabır" />

          <Text style={styles.label}>Emoji</Text>
          <TextInput style={[styles.input, { width: 80 }]} value={emoji} onChangeText={setEmoji} maxLength={4} />

          <Text style={styles.label}>Renk</Text>
          <View style={styles.colors}>
            {COLORS.map((c) => (
              <Pressable
                key={c}
                onPress={() => setColor(c)}
                accessibilityLabel={`Renk ${c}`}
                style={[styles.swatch, { backgroundColor: c }, color === c && styles.swatchActive]}
              />
            ))}
          </View>

          <Text style={styles.label}>Anahtar kelimeler (virgülle ayır)</Text>
          <TextInput
            style={[styles.input, styles.multiline]}
            value={keywords}
            onChangeText={setKeywords}
            placeholder="sabır, dinginlik, kabullenme"
            multiline
          />
          <Text style={styles.hint}>
            Anahtar kelimeler “Keşfet” kartlarında kullanılır: YouTube ve web’de bu kelimelerle arama
            yapabilirsin. İçeriği olmayan yeni kategoriler de bu sayede hemen çalışır.
          </Text>

          {category ? (
            <>
              <Text style={[styles.h3, { marginTop: 28 }]}>Kendi içeriğini ekle</Text>
              <View style={styles.segment}>
                {(Object.keys(NEW_ITEM_LABEL) as NewItemType[]).map((t) => (
                  <Pressable
                    key={t}
                    onPress={() => setItemType(t)}
                    style={[styles.segBtn, itemType === t && styles.segBtnActive]}
                  >
                    <Text style={[styles.segText, itemType === t && styles.segTextActive]}>{NEW_ITEM_LABEL[t]}</Text>
                  </Pressable>
                ))}
              </View>
              <TextInput
                style={[styles.input, itemType !== 'youtube' && styles.multiline]}
                value={field1}
                onChangeText={setField1}
                placeholder={placeholders[itemType][0]}
                multiline={itemType !== 'youtube'}
                autoCapitalize={itemType === 'youtube' ? 'none' : 'sentences'}
              />
              <TextInput
                style={[styles.input, itemType === 'text' && styles.multilineTall]}
                value={field2}
                onChangeText={setField2}
                placeholder={placeholders[itemType][1]}
                multiline={itemType === 'text'}
                autoCapitalize={itemType === 'image' ? 'none' : 'sentences'}
              />
              <Pressable onPress={addItem} style={styles.primaryBtn} accessibilityRole="button">
                <Text style={styles.primaryBtnText}>İçeriği ekle</Text>
              </Pressable>

              {userItems.length > 0 ? (
                <>
                  <Text style={[styles.h3, { marginTop: 24 }]}>Eklediğin içerikler</Text>
                  {userItems.map((i) => (
                    <View key={i.id} style={styles.itemRow}>
                      <Text style={{ flex: 1 }} numberOfLines={2}>
                        {itemSummary(i)}
                      </Text>
                      <Pressable onPress={() => removeItem(i.id)} accessibilityRole="button">
                        <Text style={styles.dangerText}>Sil</Text>
                      </Pressable>
                    </View>
                  ))}
                </>
              ) : null}

              <Pressable onPress={remove} style={[styles.linkBtn, { marginTop: 32 }]} accessibilityRole="button">
                <Text style={styles.dangerText}>Kategoriyi sil</Text>
              </Pressable>
            </>
          ) : (
            <Text style={[styles.hint, { marginTop: 20 }]}>
              Kaydettikten sonra bu kategoriye kendi alıntılarını, yazılarını ve YouTube videolarını
              ekleyebilirsin.
            </Text>
          )}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

function itemSummary(i: ContentItem): string {
  switch (i.type) {
    case 'quote':
      return `💬 ${i.text}`;
    case 'text':
      return `📝 ${i.title}`;
    case 'image':
      return `🖼️ ${i.text}`;
    case 'youtube':
      return `▶ ${i.title}`;
    case 'discover':
      return `🔎 ${i.keyword}`;
  }
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  screen: { flex: 1, backgroundColor: '#F7F7FB' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  headerBtn: { paddingVertical: 8, paddingHorizontal: 4 },
  headerBtnText: { color: '#6D28D9', fontSize: 17, fontWeight: '600' },
  h1: { fontSize: 28, fontWeight: '800', color: '#111827' },
  h2: { fontSize: 17, fontWeight: '700', color: '#111827' },
  h3: { fontSize: 18, fontWeight: '700', color: '#111827', marginBottom: 10 },
  list: { padding: 16, gap: 10 },
  hint: { color: '#6B7280', fontSize: 14, lineHeight: 20 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 16,
  },
  dot: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  dotEmoji: { fontSize: 22 },
  rowTitle: { fontSize: 16, fontWeight: '700', color: '#111827' },
  rowSub: { fontSize: 13, color: '#6B7280', marginTop: 2 },
  primaryBtn: {
    backgroundColor: '#6D28D9',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  linkBtn: { alignItems: 'center', paddingVertical: 12 },
  dangerText: { color: '#DC2626', fontWeight: '600' },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginTop: 8 },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#111827',
  },
  multiline: { minHeight: 64, textAlignVertical: 'top' },
  multilineTall: { minHeight: 120, textAlignVertical: 'top' },
  colors: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  swatch: { width: 36, height: 36, borderRadius: 18 },
  swatchActive: { borderWidth: 3, borderColor: '#111827' },
  segment: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  segBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: '#E5E7EB' },
  segBtnActive: { backgroundColor: '#6D28D9' },
  segText: { color: '#374151', fontWeight: '600' },
  segTextActive: { color: '#fff' },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 12,
  },
});
