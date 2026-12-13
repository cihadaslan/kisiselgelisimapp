import { useState } from 'react';
import { Pressable, Share, Text, View } from 'react-native';
import { appearance, Sheet, ui } from '../components/Sheet';
import { moodEmoji } from '../lib/mood';
import { compareMonths, monthReport, previousMonth, reportComment, reportShareText } from '../lib/report';
import type { AppData } from '../types';

type Props = { data: AppData; onClose: () => void; onBack: () => void };

/** Aylık gelişim karnesi: ruh hali, rutinler, alışkanlıklar, kanıtlar ve geçen ayla kıyas. */
export function ReportScreen({ data, onClose, onBack }: Props) {
  const now = new Date();
  const [ym, setYm] = useState({ year: now.getFullYear(), month: now.getMonth() });
  const cur = monthReport(data, ym.year, ym.month, now);
  const pm = previousMonth(ym.year, ym.month);
  const prev = monthReport(data, pm.year, pm.month, now);
  const rows = compareMonths(cur, prev);
  const isCurrent = ym.year === now.getFullYear() && ym.month === now.getMonth();
  const next = () => setYm(ym.month === 11 ? { year: ym.year + 1, month: 0 } : { year: ym.year, month: ym.month + 1 });

  const tiles: { icon: string; value: string; label: string }[] = [
    { icon: '🔥', value: `${cur.activeDays}/${cur.days}`, label: 'aktif gün' },
    { icon: '☀️', value: String(cur.routines), label: 'rutin' },
    { icon: cur.moodAvg !== null ? moodEmoji(cur.moodAvg) : '😶', value: cur.moodAvg !== null ? (Math.round(cur.moodAvg * 10) / 10).toString() : '–', label: 'ruh hali (1–9)' },
    { icon: '✅', value: cur.habitRate !== null ? `%${Math.round(cur.habitRate * 100)}` : '–', label: 'alışkanlık' },
    { icon: '📔', value: String(cur.evidence), label: 'kanıt' },
    { icon: '✍️', value: String(cur.diary), label: 'günlük' },
    { icon: '📅', value: String(cur.totals.program + cur.totals.seri), label: 'program/seri' },
    { icon: '🏁', value: String(cur.goalsDone), label: 'hedef' },
  ];

  return (
    <Sheet title="Aylık gelişim karnesi" onClose={onClose} onBack={onBack}>
      <View style={[ui.row, { justifyContent: 'space-between' }]}>
        <Pressable onPress={() => setYm(pm)} hitSlop={10} style={{ padding: 8 }} accessibilityLabel="Önceki ay">
          <Text style={[ui.title, { marginBottom: 0 }]}>‹</Text>
        </Pressable>
        <Text style={[ui.title, { marginBottom: 0, fontSize: 20 }]}>{cur.label}</Text>
        <Pressable onPress={next} disabled={isCurrent} hitSlop={10} style={{ padding: 8, opacity: isCurrent ? 0.3 : 1 }} accessibilityLabel="Sonraki ay">
          <Text style={[ui.title, { marginBottom: 0 }]}>›</Text>
        </Pressable>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {tiles.map((t) => (
          <View key={t.label} style={[ui.card, { width: '47%', flexGrow: 1, alignItems: 'center', paddingVertical: 14 }]}>
            <Text style={{ fontSize: 26 }}>{t.icon}</Text>
            <Text style={[ui.title, { fontSize: 22, marginBottom: 0, marginTop: 4 }]}>{t.value}</Text>
            <Text style={ui.hint}>{t.label}</Text>
          </View>
        ))}
      </View>

      <View style={[ui.card, ui.noteCard]}>
        <Text style={ui.body}>{reportComment(cur, prev)}</Text>
        {cur.highlight ? <Text style={[ui.hint, { marginTop: 8 }]}>Bu ayın güzel anı: “{cur.highlight}”</Text> : null}
      </View>

      <View style={ui.card}>
        <Text style={ui.title}>Geçen ayla kıyas ({prev.label})</Text>
        {rows.map((r) => (
          <View key={r.label} style={[ui.row, { paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: appearance.p.border }]}>
            <Text style={[ui.body, { flex: 1 }]}>{r.label}</Text>
            <Text style={[ui.body, { fontWeight: '800', width: 60, textAlign: 'right' }]}>{r.now}</Text>
            <Text
              style={{
                width: 64, textAlign: 'right', fontWeight: '800',
                color: r.better === null ? appearance.p.hint : r.better ? '#16A34A' : '#DC2626',
              }}
            >
              {r.diff === null || r.diff === 0 ? '·' : `${r.diff > 0 ? '▲' : '▼'} ${fmtDiff(r.label, r.diff)}`}
            </Text>
          </View>
        ))}
      </View>

      {cur.activeDays > 0 ? (
        <Pressable onPress={() => Share.share({ message: reportShareText(cur) }).catch(() => undefined)} style={ui.secondary} accessibilityRole="button">
          <Text style={ui.secondaryText}>↗ Karnemi paylaş</Text>
        </Pressable>
      ) : null}
      <Text style={ui.hint}>Karne; rutinlerinden, ruh hali kayıtlarından, alışkanlıklarından, kanıt defterinden ve günlüğünden kendiliğinden oluşur.</Text>
    </Sheet>
  );
}

function fmtDiff(label: string, d: number): string {
  if (label === 'Alışkanlık') return `${Math.round(Math.abs(d) * 100)}`;
  return String(Math.round(Math.abs(d) * 10) / 10);
}
