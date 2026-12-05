import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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

export const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F2F8FC' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 8, gap: 8 },
  h1: { fontSize: 28, fontWeight: '800', color: '#0F172A', flexShrink: 1 },
  h1Small: { fontSize: 18 },
  headerBtn: { paddingVertical: 8, paddingHorizontal: 4, minHeight: 44, justifyContent: 'center' },
  headerBtnText: { color: ACCENT, fontSize: 17, fontWeight: '700' },
  list: { padding: 16, gap: 12 },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 16 },
  title: { fontSize: 17, fontWeight: '700', color: '#0F172A', marginBottom: 6 },
  body: { fontSize: 16, color: '#1E293B', lineHeight: 23 },
  hint: { fontSize: 14, color: '#64748B', lineHeight: 20 },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#0F172A',
    minHeight: 72,
    textAlignVertical: 'top',
  },
  primary: { backgroundColor: ACCENT, borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginTop: 10 },
  primaryText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  secondary: { borderWidth: 1, borderColor: ACCENT, borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginTop: 10 },
  secondaryText: { color: ACCENT, fontWeight: '800', fontSize: 16 },
  danger: { color: '#DC2626', fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  empty: { textAlign: 'center', color: '#64748B', fontSize: 15, paddingVertical: 30, lineHeight: 22 },
});
