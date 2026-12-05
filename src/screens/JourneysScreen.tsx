import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Sheet, ui } from '../components/Sheet';
import { JOURNEY_LENGTH, JOURNEYS, startJourney, stopJourney, toggleJourneyDay, unlockedDay } from '../lib/journeys';
import type { AppData } from '../types';

type Props = { data: AppData; update: (fn: (d: AppData) => AppData) => void; onClose: () => void; onBack: () => void };

export function JourneysScreen({ data, update, onClose, onBack }: Props) {
  const [openId, setOpenId] = useState<string | null>(null);
  const cats = new Map(data.categories.map((c) => [c.id, c]));

  const journey = openId ? JOURNEYS.find((j) => j.categoryId === openId) : null;
  if (journey) {
    const cat = cats.get(journey.categoryId);
    const p = data.journeys[journey.categoryId];
    const today = p ? unlockedDay(p.start) : 0;
    return (
      <Sheet title={journey.title} onClose={onClose} onBack={() => setOpenId(null)}>
        <View style={[ui.card, { backgroundColor: cat?.color ?? '#0284C7' }]}>
          <Text style={{ color: '#fff', fontSize: 15, fontWeight: '700' }}>{cat ? `${cat.emoji} ${cat.name}` : ''}</Text>
          <Text style={{ color: '#fff', fontSize: 16, marginTop: 6, lineHeight: 23 }}>{journey.intro}</Text>
          {p ? (
            <Text style={{ color: '#fff', fontWeight: '800', marginTop: 10 }}>
              {p.done.length}/{JOURNEY_LENGTH} gün tamamlandı · Bugün {today}. gün
            </Text>
          ) : null}
        </View>
        {!p ? (
          <Pressable onPress={() => update((d) => startJourney(d, journey.categoryId))} style={ui.primary}>
            <Text style={ui.primaryText}>Yolculuğa bugün başla</Text>
          </Pressable>
        ) : (
          journey.days.map((d, i) => {
            const n = i + 1;
            const locked = n > today;
            const done = p.done.includes(n);
            return (
              <Pressable
                key={n}
                disabled={locked}
                onPress={() => update((x) => toggleJourneyDay(x, journey.categoryId, n))}
                style={[ui.card, ui.row, { alignItems: 'flex-start', opacity: locked ? 0.45 : 1 }, n === today && !done && { borderWidth: 2, borderColor: '#0EA5E9' }]}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: done, disabled: locked }}
              >
                <Text style={{ fontSize: 22 }}>{locked ? '🔒' : done ? '✅' : '⬜️'}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[ui.hint, { fontWeight: '700' }]}>{n}. gün{n === today ? ' · Bugün' : ''}</Text>
                  {locked ? (
                    <Text style={ui.hint}>Bu gün {n - today} gün sonra açılacak.</Text>
                  ) : (
                    <>
                      <Text style={[ui.body, { fontWeight: '600' }]}>{d.task}</Text>
                      <Text style={[ui.hint, { marginTop: 4 }]}>{d.thought}</Text>
                    </>
                  )}
                </View>
              </Pressable>
            );
          })
        )}
        {p ? (
          <Pressable
            onPress={() =>
              Alert.alert('Yolculuk sıfırlansın mı?', 'İlerlemen silinecek.', [
                { text: 'Vazgeç', style: 'cancel' },
                { text: 'Sıfırla', style: 'destructive', onPress: () => update((x) => stopJourney(x, journey.categoryId)) },
              ])
            }
            style={{ alignItems: 'center', paddingVertical: 14 }}
          >
            <Text style={ui.danger}>Yolculuğu sıfırla</Text>
          </Pressable>
        ) : null}
      </Sheet>
    );
  }

  return (
    <Sheet title="21 günlük yolculuklar" onClose={onClose} onBack={onBack}>
      <Text style={ui.hint}>Her gün küçük bir görev ve kısa bir düşünce. Her takvim günü yeni bir adım açılır.</Text>
      {JOURNEYS.filter((j) => cats.has(j.categoryId)).map((j) => {
        const cat = cats.get(j.categoryId)!;
        const p = data.journeys[j.categoryId];
        return (
          <Pressable key={j.categoryId} onPress={() => setOpenId(j.categoryId)} style={[ui.card, ui.row]} accessibilityRole="button">
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: cat.color, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 22 }}>{cat.emoji}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[ui.title, { marginBottom: 2 }]}>{j.title}</Text>
              {p ? (
                <View style={{ height: 6, borderRadius: 3, backgroundColor: '#E2E8F0', marginTop: 4 }}>
                  <View style={{ width: `${(p.done.length / JOURNEY_LENGTH) * 100}%`, height: 6, borderRadius: 3, backgroundColor: cat.color }} />
                </View>
              ) : (
                <Text style={ui.hint}>{cat.name}</Text>
              )}
            </View>
            <Text style={ui.hint}>{p ? `${p.done.length}/21` : '›'}</Text>
          </Pressable>
        );
      })}
    </Sheet>
  );
}
