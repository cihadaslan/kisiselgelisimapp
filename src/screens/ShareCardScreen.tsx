import { LinearGradient } from 'expo-linear-gradient';
import * as Sharing from 'expo-sharing';
import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, Share, Text, useWindowDimensions, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { Sheet, ui } from '../components/Sheet';

export type CardRequest = { text: string; author?: string; label?: string; color?: string };

const THEMES: { name: string; colors: [string, string]; text: string }[] = [
  { name: 'Gökyüzü', colors: ['#38BDF8', '#1E3A8A'], text: '#fff' },
  { name: 'Gün batımı', colors: ['#F97316', '#BE185D'], text: '#fff' },
  { name: 'Orman', colors: ['#34D399', '#065F46'], text: '#fff' },
  { name: 'Lavanta', colors: ['#C4B5FD', '#6D28D9'], text: '#fff' },
  { name: 'Gece', colors: ['#1E293B', '#020617'], text: '#F8FAFC' },
  { name: 'Kum', colors: ['#FEF3C7', '#FBCFE8'], text: '#1F2937' },
];

const FONTS: { name: string; style: { fontStyle?: 'italic'; fontWeight: '400' | '700' | '800'; fontFamily?: string } }[] = [
  { name: 'Kalın', style: { fontWeight: '800' } },
  { name: 'İnce', style: { fontWeight: '400' } },
  { name: 'Eğik', style: { fontWeight: '700', fontStyle: 'italic' } },
  { name: 'Klasik', style: { fontWeight: '400', fontFamily: 'serif' } },
];

/** Söz ya da olumlamadan paylaşılabilir kare görsel kart üretir (Instagram, WhatsApp durum...). */
export function ShareCardScreen({ card, onClose, onBack }: { card: CardRequest; onClose: () => void; onBack: () => void }) {
  const { width } = useWindowDimensions();
  const size = Math.min(width - 32, 420);
  const ref = useRef<ComponentRef<typeof View>>(null);
  const [theme, setTheme] = useState(0);
  const [font, setFont] = useState(0);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const t = THEMES[theme];
  const long = card.text.length > 140;

  const shareImage = async () => {
    if (!ref.current) return;
    setBusy(true);
    setMsg(null);
    try {
      const uri = await captureRef(ref as Parameters<typeof captureRef>[0], { format: 'png', quality: 1, width: 1080, height: 1080, result: 'tmpfile' });
      await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Söz kartını paylaş' });
    } catch {
      setMsg('Görsel oluşturulamadı. Metin olarak paylaşabilirsin.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet title="Söz kartı" onClose={onClose} onBack={onBack}>
      <View ref={ref} collapsable={false} style={{ width: size, height: size, alignSelf: 'center', borderRadius: 4, overflow: 'hidden' }}>
        <LinearGradient colors={t.colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1, padding: size * 0.09, justifyContent: 'center' }}>
          <Text style={{ color: t.text, opacity: 0.5, fontSize: size * 0.16, fontWeight: '800', lineHeight: size * 0.16, marginBottom: -size * 0.02 }}>“</Text>
          <Text
            style={[
              { color: t.text, fontSize: size * (long ? 0.052 : card.text.length > 70 ? 0.064 : 0.078), lineHeight: size * (long ? 0.075 : card.text.length > 70 ? 0.09 : 0.105) },
              FONTS[font].style,
            ]}
          >
            {card.text}
          </Text>
          {card.author ? (
            <Text style={{ color: t.text, opacity: 0.85, fontSize: size * 0.042, marginTop: size * 0.04, fontWeight: '600' }}>— {card.author}</Text>
          ) : null}
          <View style={{ position: 'absolute', left: size * 0.09, right: size * 0.09, bottom: size * 0.06, flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: t.text, opacity: 0.75, fontSize: size * 0.034, fontWeight: '700' }} numberOfLines={1}>
              {card.label ?? ''}
            </Text>
            <Text style={{ color: t.text, opacity: 0.75, fontSize: size * 0.034, fontWeight: '800' }}>✨ İlham</Text>
          </View>
        </LinearGradient>
      </View>

      <Text style={[ui.hint, { marginTop: 6 }]}>Arka plan</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {THEMES.map((th, i) => (
          <Pressable key={th.name} onPress={() => setTheme(i)} accessibilityLabel={th.name} accessibilityState={{ selected: i === theme }}>
            <LinearGradient
              colors={th.colors}
              style={{ width: 44, height: 44, borderRadius: 22, borderWidth: i === theme ? 3 : 0, borderColor: '#0284C7' }}
            />
          </Pressable>
        ))}
      </View>
      <Text style={[ui.hint, { marginTop: 6 }]}>Yazı</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {FONTS.map((f, i) => (
          <Pressable
            key={f.name}
            onPress={() => setFont(i)}
            style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: i === font ? '#0284C7' : '#E0F2FE' }}
            accessibilityState={{ selected: i === font }}
          >
            <Text style={[{ color: i === font ? '#fff' : '#075985' }, f.style]}>{f.name}</Text>
          </Pressable>
        ))}
      </View>

      <Pressable onPress={shareImage} disabled={busy} style={[ui.primary, busy && { opacity: 0.6 }]} accessibilityRole="button">
        <Text style={ui.primaryText}>{busy ? 'Hazırlanıyor…' : '🖼️ Görsel olarak paylaş'}</Text>
      </Pressable>
      <Pressable
        onPress={() =>
          Share.share({ message: `“${card.text}”${card.author ? `\n— ${card.author}` : ''}\n\nİlham uygulamasından ✨` }).catch(() => undefined)
        }
        style={ui.secondary}
        accessibilityRole="button"
      >
        <Text style={ui.secondaryText}>Metin olarak paylaş</Text>
      </Pressable>
      {msg ? <Text style={[ui.hint, { textAlign: 'center' }]}>{msg}</Text> : null}
    </Sheet>
  );
}
