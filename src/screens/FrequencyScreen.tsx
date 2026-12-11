import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Sheet, ui } from '../components/Sheet';
import { logActivity } from '../lib/activity';
import { baseItems } from '../lib/remote';
import { LEVELS, levelOf, nextLevel } from '../lib/frequency';
import { notifiableItems, rotation } from '../lib/reminders';
import type { AppData } from '../types';

type Props = {
  data: AppData;
  update: (fn: (d: AppData) => AppData) => void;
  onClose: () => void;
  onBack: () => void;
  onOpen: (itemId: string) => void;
  onBreath: () => void;
};

export function FrequencyScreen({ data, update, onClose, onBack, onOpen, onBreath }: Props) {
  const [chosen, setChosen] = useState<number | null>(null);
  const recent = data.moods.slice(0, 7);

  const choose = (level: number) => {
    setChosen(level);
    update((d) => logActivity({ ...d, moods: [{ at: new Date().toISOString(), level }, ...d.moods].slice(0, 400) }, 'frekans'));
  };

  if (chosen !== null) {
    const now = levelOf(chosen)!;
    const up = nextLevel(chosen);
    const pool = notifiableItems(data.categories, baseItems(data), data.userItems).filter((i) => i.categoryId === up.categoryId);
    const [suggest] = rotation(pool.length ? pool : notifiableItems(data.categories, baseItems(data), data.userItems), 1);
    return (
      <Sheet title="Bir basamak yukarı" onClose={onClose} onBack={onBack}>
        <View style={ui.card}>
          <Text style={ui.hint}>Şu an: {now.emoji} {now.name}</Text>
          {chosen < LEVELS.length ? <Text style={[ui.title, { marginTop: 6 }]}>Hedef: {up.emoji} {up.name}</Text> : <Text style={[ui.title, { marginTop: 6 }]}>Harika bir frekanstasın {up.emoji}</Text>}
          <Text style={[ui.hint, { marginTop: 4 }]}>Bir anda en üste sıçramak gerekmez. Sadece bir basamak yeter.</Text>
        </View>
        <View style={ui.card}>
          <Text style={ui.title}>Bu düşünceyi dene</Text>
          <Text style={ui.body}>{now.reframe}</Text>
        </View>
        <View style={ui.card}>
          <Text style={ui.title}>Şimdi küçük bir adım</Text>
          <Text style={ui.body}>{now.action}</Text>
        </View>
        {suggest ? (
          <Pressable onPress={() => onOpen(suggest.id)} style={ui.primary} accessibilityRole="button">
            <Text style={ui.primaryText}>Sana iyi gelecek bir içerik aç ✨</Text>
          </Pressable>
        ) : null}
        <Pressable onPress={onBreath} style={ui.secondary} accessibilityRole="button">
          <Text style={ui.secondaryText}>🌬️ 1 dakikalık nefes molası</Text>
        </Pressable>
        <Pressable onPress={() => setChosen(null)} style={{ alignItems: 'center', paddingVertical: 14 }}>
          <Text style={ui.hint}>Tekrar seç</Text>
        </Pressable>
      </Sheet>
    );
  }

  return (
    <Sheet title="Frekans kontrolü" onClose={onClose} onBack={onBack}>
      <Text style={[ui.title, { fontSize: 20 }]}>Şu an nasıl hissediyorsun?</Text>
      <Text style={[ui.hint, { marginBottom: 4 }]}>Dürüstçe seç; her duygu geçerli. Sana bir üst basamağa çıkman için bir düşünce ve küçük bir adım önereceğim.</Text>
      {[...LEVELS].reverse().map((l) => (
        <Pressable
          key={l.level}
          onPress={() => choose(l.level)}
          style={({ pressed }) => [ui.card, ui.row, { paddingVertical: 12 }, pressed && { opacity: 0.7 }]}
          accessibilityRole="button"
        >
          <Text style={{ fontSize: 28 }}>{l.emoji}</Text>
          <Text style={[ui.body, { flex: 1, fontWeight: '600' }]}>{l.name}</Text>
          <View style={{ width: 60, height: 6, borderRadius: 3, backgroundColor: '#E2E8F0' }}>
            <View style={{ width: `${(l.level / LEVELS.length) * 100}%`, height: 6, borderRadius: 3, backgroundColor: '#0EA5E9' }} />
          </View>
        </Pressable>
      ))}
      {recent.length > 0 ? (
        <View style={ui.card}>
          <Text style={ui.title}>Son kayıtların</Text>
          <Text style={ui.body}>{recent.map((m) => levelOf(m.level)?.emoji ?? '').join('  ')}</Text>
          <Text style={[ui.hint, { marginTop: 4 }]}>Soldaki en yenisi.</Text>
        </View>
      ) : null}
    </Sheet>
  );
}
