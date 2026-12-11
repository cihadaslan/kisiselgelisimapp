import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const ACCENT = '#0284C7';

/** Alt sayfalar için ortak düzen: başlık, Bitti/Geri butonu ve kaydırılabilir içerik. */
export function Sheet({
  title,
  onClose,
  onBack,
  children,
}: {
  title: string;
  onClose: () => void;
  onBack?: () => void;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[ui.screen, { paddingTop: insets.top + 8 }]}>
        <View style={ui.header}>
          {onBack ? (
            <Pressable onPress={onBack} style={ui.headerBtn} accessibilityRole="button">
              <Text style={ui.headerBtnText}>‹ Menü</Text>
            </Pressable>
          ) : null}
          <Text style={[ui.h1, onBack && ui.h1Small]} numberOfLines={1}>
            {title}
          </Text>
          <Pressable onPress={onClose} style={ui.headerBtn} accessibilityRole="button">
            <Text style={ui.headerBtnText}>Bitti</Text>
          </Pressable>
        </View>
        <ScrollView
          contentContainerStyle={[ui.list, { paddingBottom: insets.bottom + 40 }]}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

export type Palette = {
  bg: string;
  card: string;
  text: string;
  body: string;
  hint: string;
  border: string;
  input: string;
  accent: string;
  note: string;
  success: string;
};

export const LIGHT: Palette = {
  bg: '#F2F8FC',
  card: '#FFFFFF',
  text: '#0F172A',
  body: '#1E293B',
  hint: '#64748B',
  border: '#CBD5E1',
  input: '#FFFFFF',
  accent: ACCENT,
  note: '#FEF3C7',
  success: '#ECFDF5',
};

export const DARK: Palette = {
  bg: '#0B1220',
  card: '#162033',
  text: '#F1F5F9',
  body: '#E2E8F0',
  hint: '#94A3B8',
  border: '#334155',
  input: '#0F172A',
  accent: '#38BDF8',
  note: '#3B2F0B',
  success: '#0B3B2B',
};

/** Geçerli görünüm (koyu tema ve yazı boyutu). applyAppearance ile değişir. */
export const appearance = { dark: false, scale: 1, p: LIGHT };

function makeUi(p: Palette, k: number) {
  const f = (n: number) => Math.round(n * k);
  return {
    screen: { flex: 1, backgroundColor: p.bg },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 8, gap: 8 },
    h1: { fontSize: f(28), fontWeight: '800', color: p.text, flexShrink: 1 },
    h1Small: { fontSize: f(18) },
    headerBtn: { paddingVertical: 8, paddingHorizontal: 4, minHeight: 44, justifyContent: 'center' },
    headerBtnText: { color: p.accent, fontSize: f(17), fontWeight: '700' },
    list: { padding: 16, gap: 12 },
    card: { backgroundColor: p.card, borderRadius: 18, padding: 16 },
    noteCard: { backgroundColor: p.note },
    successCard: { backgroundColor: p.success },
    title: { fontSize: f(17), fontWeight: '700', color: p.text, marginBottom: 6 },
    body: { fontSize: f(16), color: p.body, lineHeight: f(23) },
    hint: { fontSize: f(14), color: p.hint, lineHeight: f(20) },
    input: {
      backgroundColor: p.input,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: p.border,
      paddingHorizontal: 12,
      paddingVertical: 10,
      fontSize: f(16),
      color: p.text,
      minHeight: 72,
      textAlignVertical: 'top',
    },
    primary: { backgroundColor: ACCENT, borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginTop: 10 },
    primaryText: { color: '#fff', fontWeight: '800', fontSize: f(16) },
    secondary: { borderWidth: 1, borderColor: p.accent, borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginTop: 10 },
    secondaryText: { color: p.accent, fontWeight: '800', fontSize: f(16) },
    danger: { color: '#DC2626', fontWeight: '700' },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    empty: { textAlign: 'center', color: p.hint, fontSize: f(15), paddingVertical: 30, lineHeight: f(22) },
  } as const;
}

type Ui = ReturnType<typeof makeUi>;
/** Ortak stiller. Görünüm değişince yerinde güncellenir (bkz. applyAppearance). */
export const ui: { -readonly [K in keyof Ui]: Ui[K] } = { ...makeUi(LIGHT, 1) };

/** Koyu temayı ve yazı boyutunu uygular. Ekranlar yeniden çizildiğinde yeni stiller kullanılır. */
export function applyAppearance(dark: boolean, scale: number): boolean {
  if (appearance.dark === dark && appearance.scale === scale) return false;
  appearance.dark = dark;
  appearance.scale = scale;
  appearance.p = dark ? DARK : LIGHT;
  Object.assign(ui, makeUi(appearance.p, scale));
  return true;
}
