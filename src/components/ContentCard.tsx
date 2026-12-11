import { Image } from 'expo-image';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { imageUrlFor, webSearchUrl, youtubeSearchUrl } from '../lib/links';
import type { Category, ContentItem } from '../types';
import { appearance } from './Sheet';
import { YouTubePlayer } from './YouTubePlayer';

/** Yazı boyutu ayarına göre ölçeklenmiş yazı stili. */
const sz = (size: number, line?: number) => {
  const k = appearance.scale;
  return k === 1 ? null : { fontSize: Math.round(size * k), ...(line ? { lineHeight: Math.round(line * k) } : {}) };
};

const TYPE_LABEL: Record<ContentItem['type'], string> = {
  quote: 'Alıntı',
  text: 'Yazı',
  image: 'Görsel',
  youtube: 'Video',
  discover: 'Keşfet',
};

function typeLabel(item: ContentItem): string {
  if (item.type === 'youtube' && item.short) return 'Kısa video';
  return TYPE_LABEL[item.type];
}

export function ContentCard({ category, item }: { category: Category; item: ContentItem }) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.badge}>
          {category.emoji} {category.name}
        </Text>
        <Text style={styles.type}>{typeLabel(item)}</Text>
      </View>
      <Body item={item} />
    </View>
  );
}

function Body({ item }: { item: ContentItem }) {
  switch (item.type) {
    case 'quote':
      return (
        <View>
          <Text style={styles.quoteMark}>“</Text>
          <Text style={[styles.quote, sz(24, 34)]}>{item.text}</Text>
          {item.author ? <Text style={styles.author}>— {item.author}</Text> : null}
        </View>
      );
    case 'text':
      return (
        <View>
          <Text style={[styles.title, sz(21)]}>{item.title}</Text>
          <Text style={[styles.body, sz(17, 26)]}>{item.body}</Text>
        </View>
      );
    case 'image':
      return (
        <View style={styles.image} accessible accessibilityLabel={item.text}>
          <Image
            source={{ uri: item.imageUrl || imageUrlFor(item.imageSeed) }}
            style={[StyleSheet.absoluteFill, styles.imageInner]}
            cachePolicy="disk"
            transition={250}
            placeholder={{ blurhash: 'L6PZfSi_.AyE_3t7t7R**0o#DgR4' }}
          />
          <View style={styles.imageShade}>
            <Text style={[styles.imageText, sz(22, 30)]}>{item.text}</Text>
          </View>
        </View>
      );
    case 'youtube':
      return (
        <View>
          <YouTubePlayer videoId={item.videoId} vertical={item.short} />
          <Text style={[styles.title, { marginTop: 8 }]}>{item.title}</Text>
          {item.speaker ? <Text style={styles.author}>{item.speaker}</Text> : null}
        </View>
      );
    case 'discover':
      return (
        <View>
          <Image source={{ uri: imageUrlFor(item.imageSeed, 900, 600) }} style={styles.discoverImage} cachePolicy="disk" transition={250} />
          <Text style={styles.title}>“{item.keyword}” üzerine keşfet</Text>
          <Text style={styles.body}>
            Bu konuda internetteki videolara ve yazılara göz at. Bugün seni en çok etkileyen bir
            fikri not al.
          </Text>
          <View style={styles.row}>
            <LinkButton label="▶ YouTube'da ara" url={youtubeSearchUrl(item.keyword)} />
            <LinkButton label="🔎 Web'de ara" url={webSearchUrl(item.keyword)} />
          </View>
        </View>
      );
  }
}

function LinkButton({ label, url }: { label: string; url: string }) {
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => Linking.openURL(url)}
      style={({ pressed }) => [styles.linkBtn, pressed && { opacity: 0.6 }]}
    >
      <Text style={styles.linkText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  badge: { color: '#fff', fontWeight: '700', fontSize: 15 },
  type: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    opacity: 0.85,
    backgroundColor: 'rgba(0,0,0,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
  quoteMark: { color: '#fff', fontSize: 64, lineHeight: 64, opacity: 0.5, marginBottom: -16 },
  quote: { color: '#fff', fontSize: 24, lineHeight: 34, fontWeight: '600' },
  author: { color: '#fff', opacity: 0.85, marginTop: 12, fontSize: 15 },
  title: { color: '#fff', fontSize: 21, fontWeight: '700', marginBottom: 10 },
  body: { color: '#fff', fontSize: 17, lineHeight: 26, opacity: 0.95 },
  image: { width: '100%', aspectRatio: 3 / 4, justifyContent: 'flex-end' },
  imageInner: { borderRadius: 18 },
  imageShade: {
    backgroundColor: 'rgba(0,0,0,0.38)',
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    padding: 20,
  },
  imageText: { color: '#fff', fontSize: 22, lineHeight: 30, fontWeight: '700' },
  discoverImage: { width: '100%', aspectRatio: 3 / 2, borderRadius: 18, marginBottom: 14 },
  row: { flexDirection: 'row', gap: 10, marginTop: 14, flexWrap: 'wrap' },
  linkBtn: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
  },
  linkText: { color: '#fff', fontWeight: '600' },
});
