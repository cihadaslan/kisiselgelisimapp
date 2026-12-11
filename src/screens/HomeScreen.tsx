import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ContentCard } from '../components/ContentCard';
import { activeCategories } from '../lib/data';
import { baseItems } from '../lib/remote';
import { shareText, todayIntention } from '../lib/journal';
import { pickRandom, type Pick } from '../lib/random';
import { currentStreak } from '../lib/activity';
import { routineDone, suggestedRoutine, type RoutineKind } from '../lib/routine';
import type { UpdateInfo } from '../lib/updateCheck';
import type { AppData } from '../types';

const DEFAULT_COLOR = '#0284C7';

/** Rengi koyulaştırarak gradyanın ikinci tonunu üretir. */
function darken(hex: string, amount = 0.45): string {
  const n = parseInt(hex.replace('#', ''), 16);
  if (Number.isNaN(n)) return '#111827';
  const f = (v: number) => Math.max(0, Math.round(v * (1 - amount)));
  const r = f((n >> 16) & 255);
  const g = f((n >> 8) & 255);
  const b = f(n & 255);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

type Props = {
  data: AppData;
  onOpenMenu: () => void;
  onOpenIntention: () => void;
  onToggleFavorite: (itemId: string) => void;
  /** Bildirimden gelen içerik isteği; değiştiğinde o içerik gösterilir. */
  openRequest?: { itemId: string; at: number } | null;
  onOpenRoutine: (kind: RoutineKind) => void;
  onOpenStats: () => void;
  /** Yeni sürüm bilgisi (varsa ana ekranda duyurulur). */
  update: UpdateInfo | null;
  onOpenUpdate: () => void;
  onDismissUpdate: () => void;
  /** Yeni bir ilham içeriği gösterildiğinde (seri sayacı için). */
  onInspired: () => void;
};

export function HomeScreen({
  data,
  onOpenMenu,
  onOpenIntention,
  onToggleFavorite,
  openRequest,
  onOpenRoutine,
  onOpenStats,
  update,
  onOpenUpdate,
  onDismissUpdate,
  onInspired,
}: Props) {
  const insets = useSafeAreaInsets();
  const [current, setCurrent] = useState<Pick | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [empty, setEmpty] = useState(false);
  const categories = activeCategories(data.categories);
  const color = current?.category.color ?? DEFAULT_COLOR;
  const intention = todayIntention(data);
  const isFav = !!current && data.favorites.includes(current.item.id);
  const streak = currentStreak(data.activity);
  const routine = suggestedRoutine();
  const routineIsDone = routineDone(data, routine);

  // Bildirimden yeni bir içerik isteği geldiyse onu göster (render sırasında durum ayarlama kalıbı).
  const [seenAt, setSeenAt] = useState(0);
  if (openRequest && openRequest.at !== seenAt) {
    setSeenAt(openRequest.at);
    const item = [...baseItems(data), ...data.userItems].find((i) => i.id === openRequest.itemId);
    const category = item && data.categories.find((c) => c.id === item.categoryId);
    if (item && category) setCurrent({ category, item });
  }

  const inspire = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined);
    const next = pickRandom({
      categories: data.categories,
      builtInItems: baseItems(data),
      userItems: data.userItems,
      focusId: focusId && categories.some((c) => c.id === focusId) ? focusId : null,
      previousId: current?.item.id,
    });
    setEmpty(!next);
    setCurrent(next);
    if (next) onInspired();
  };

  return (
    <LinearGradient colors={[color, darken(color)]} style={styles.flex}>
      <View style={[styles.top, { paddingTop: insets.top + 8 }]}>
        <Text style={styles.appTitle}>✨ İlham</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Menü"
          onPress={onOpenMenu}
          style={({ pressed }) => [styles.manageBtn, pressed && { opacity: 0.6 }]}
        >
          <Text style={styles.manageText}>☰ Menü</Text>
        </Pressable>
      </View>

      {update ? (
        <View style={styles.updateBar}>
          <Pressable onPress={onOpenUpdate} style={styles.flex} accessibilityRole="button" accessibilityLabel={`Yeni sürüm ${update.version}. Güncellemek için dokun`}>
            <Text style={styles.updateText}>🎉 Yeni sürüm v{update.version} hazır · Güncelle ›</Text>
          </Pressable>
          <Pressable onPress={onDismissUpdate} hitSlop={12} accessibilityRole="button" accessibilityLabel="Şimdilik geç">
            <Text style={styles.updateText}>✕</Text>
          </Pressable>
        </View>
      ) : null}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chips}
        contentContainerStyle={styles.chipsContent}
      >
        <Chip label="🎲 Hepsi" active={!focusId} onPress={() => setFocusId(null)} />
        {categories.map((c) => (
          <Chip
            key={c.id}
            label={`${c.emoji} ${c.name}`}
            active={focusId === c.id}
            onPress={() => setFocusId(focusId === c.id ? null : c.id)}
          />
        ))}
      </ScrollView>

      <View style={styles.routineRow}>
        <Pressable
          onPress={() => onOpenRoutine(routine)}
          style={[styles.routineBtn, routineIsDone && { opacity: 0.75 }]}
          accessibilityRole="button"
        >
          <Text style={styles.intentionText} numberOfLines={1}>
            {routine === 'sabah' ? '☀️ Sabah rutini' : '🌙 Akşam rutini'}
            {routineIsDone ? ' ✓' : ' · 2 dk'}
          </Text>
        </Pressable>
        <Pressable
          onPress={onOpenStats}
          style={styles.streakBtn}
          accessibilityRole="button"
          accessibilityLabel={`${streak} günlük seri. Haftalık özeti aç`}
        >
          <Text style={styles.intentionText}>🔥 {streak}</Text>
        </Pressable>
      </View>

      <Pressable onPress={onOpenIntention} style={styles.intention} accessibilityRole="button">
        <Text style={styles.intentionText} numberOfLines={2}>
          {intention ? `🎯 ${intention.done ? '✓ ' : ''}${intention.text}` : '🎯 Bugün için bir niyet belirle'}
        </Text>
      </Pressable>

      <ScrollView style={styles.flex} contentContainerStyle={styles.content}>
        {current ? (
          <>
            <ContentCard key={current.item.id} category={current.category} item={current.item} />
            <View style={styles.actions}>
              <Pressable
                onPress={() => onToggleFavorite(current.item.id)}
                style={styles.actionBtn}
                accessibilityRole="button"
                accessibilityLabel={isFav ? 'Favoriden çıkar' : 'Favorilere ekle'}
              >
                <Text style={styles.actionText}>{isFav ? '♥ Favoride' : '♡ Favori'}</Text>
              </Pressable>
              <Pressable
                onPress={() => Share.share({ message: shareText(current.item, current.category) }).catch(() => undefined)}
                style={styles.actionBtn}
                accessibilityRole="button"
              >
                <Text style={styles.actionText}>↗ Paylaş</Text>
              </Pressable>
            </View>
          </>
        ) : (
          <View style={styles.welcome}>
            <Text style={styles.welcomeTitle}>Bugün sana iyi gelecek bir şey var.</Text>
            <Text style={styles.welcomeText}>
              {empty
                ? 'Açık kategori yok. Kategoriler bölümünden en az bir kategoriyi aç.'
                : 'Aşağıdaki butona bas; rastgele bir kategoriden yazı, görsel ya da video gelsin.'}
            </Text>
          </View>
        )}
      </ScrollView>

      <View style={[styles.bottom, { paddingBottom: insets.bottom + 20 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Bana ilham ver"
          onPress={inspire}
          style={({ pressed }) => [styles.bigButton, pressed && styles.bigButtonPressed]}
        >
          <Text style={[styles.bigButtonText, { color }]}>
            {current ? 'Bir tane daha ✨' : 'Bana ilham ver ✨'}
          </Text>
        </Pressable>
      </View>
    </LinearGradient>
  );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  appTitle: { color: '#fff', fontSize: 26, fontWeight: '800' },
  intention: {
    marginHorizontal: 16,
    marginBottom: 4,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  intentionText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  routineRow: { flexDirection: 'row', gap: 8, marginHorizontal: 16, marginBottom: 8 },
  routineBtn: { flex: 1, backgroundColor: 'rgba(255,255,255,0.24)', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, minHeight: 44, justifyContent: 'center' },
  streakBtn: { backgroundColor: 'rgba(255,255,255,0.24)', borderRadius: 14, paddingHorizontal: 14, minHeight: 44, justifyContent: 'center' },
  updateBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 16,
    marginBottom: 4,
    backgroundColor: 'rgba(0,0,0,0.28)',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  updateText: { color: '#fff', fontWeight: '800', fontSize: 14 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 14, justifyContent: 'center' },
  actionBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 999,
    paddingHorizontal: 18,
    paddingVertical: 11,
    minHeight: 44,
  },
  actionText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  manageBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  manageText: { color: '#fff', fontWeight: '600' },
  chips: { flexGrow: 0 },
  chipsContent: { paddingHorizontal: 16, gap: 8, paddingVertical: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  chipActive: { backgroundColor: '#fff' },
  chipText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  chipTextActive: { color: '#111827' },
  content: { padding: 20, paddingBottom: 40, flexGrow: 1 },
  welcome: { flex: 1, justifyContent: 'center', paddingVertical: 60 },
  welcomeTitle: { color: '#fff', fontSize: 30, fontWeight: '800', lineHeight: 38 },
  welcomeText: { color: '#fff', fontSize: 17, lineHeight: 25, opacity: 0.9, marginTop: 14 },
  bottom: { paddingHorizontal: 20, paddingTop: 12 },
  bigButton: {
    backgroundColor: '#fff',
    borderRadius: 999,
    paddingVertical: 22,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  bigButtonPressed: { transform: [{ scale: 0.97 }], opacity: 0.92 },
  bigButtonText: { fontSize: 22, fontWeight: '800' },
});
