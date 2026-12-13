import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Sheet, ui } from '../components/Sheet';
import { daysSinceBackup, exportBackup, pickBackup } from '../lib/backup';
import { backupSummary, restoreInto } from '../lib/journal';
import type { AppData } from '../types';

type Props = {
  data: AppData;
  update: (fn: (d: AppData) => AppData) => void;
  onClose: () => void;
  onBack: () => void;
};

export function BackupScreen({ data, update, onClose, onBack }: Props) {
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, setPending] = useState<{ data: AppData; exportedAt: string | null } | null>(null);
  const since = daysSinceBackup(data.settings.lastBackupAt);
  const summary = backupSummary(data);

  const doExport = async () => {
    try {
      await exportBackup(data);
      update((d) => ({ ...d, settings: { ...d.settings, lastBackupAt: new Date().toISOString() } }));
      setMsg('Yedek dosyası hazırlandı. Açılan menüden Drive, WhatsApp ya da Dosyalar\'a kaydedebilirsin.');
    } catch {
      setMsg('Yedek oluşturulamadı. Lütfen tekrar dene.');
    }
  };

  const doPick = async () => {
    setMsg(null);
    try {
      const next = await pickBackup();
      if (next) setPending(next);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Yedek okunamadı.');
    }
  };

  const confirmRestore = () => {
    if (!pending) return;
    update((cur) => restoreInto(cur, pending.data));
    setPending(null);
    setMsg('Yedek geri yüklendi ✓');
  };

  if (pending) {
    const s = backupSummary(pending.data);
    return (
      <Sheet title="Yedeği geri yükle" onClose={onClose} onBack={() => setPending(null)}>
        <View style={[ui.card, ui.noteCard]}>
          <Text style={ui.title}>Bu yedekte neler var?</Text>
          {pending.exportedAt ? (
            <Text style={ui.hint}>Alındığı tarih: {new Date(pending.exportedAt).toLocaleString('tr-TR')}</Text>
          ) : null}
          <View style={{ marginTop: 8 }}>
            {s.length ? (
              s.map((x) => (
                <Text key={x.label} style={ui.body}>
                  • {x.count} {x.label.toLocaleLowerCase('tr')}
                </Text>
              ))
            ) : (
              <Text style={ui.body}>Yalnızca ayarlar ve kategoriler.</Text>
            )}
          </View>
        </View>
        <Text style={ui.body}>
          Geri yüklersen bu telefondaki verilerin yedektekilerle değiştirilir. Uygulama kilidin (PIN) olduğu gibi kalır.
        </Text>
        <Pressable onPress={confirmRestore} style={ui.primary} accessibilityRole="button">
          <Text style={ui.primaryText}>Evet, geri yükle</Text>
        </Pressable>
        <Pressable onPress={() => setPending(null)} style={ui.secondary} accessibilityRole="button">
          <Text style={ui.secondaryText}>Vazgeç</Text>
        </Pressable>
      </Sheet>
    );
  }

  return (
    <Sheet title="Yedekleme" onClose={onClose} onBack={onBack}>
      <View style={[ui.card, since === null || since >= 30 ? ui.noteCard : ui.successCard]}>
        <Text style={ui.title}>
          {since === null ? '⚠️ Henüz yedek almadın' : since === 0 ? '✅ Bugün yedek aldın' : `${since >= 30 ? '⚠️' : '✅'} Son yedek: ${since} gün önce`}
        </Text>
        <Text style={ui.hint}>Ayda bir yedek almanı öneririz. Telefon değişse ya da uygulama silinse de verilerin kaybolmaz.</Text>
      </View>
      <View style={ui.card}>
        <Text style={ui.title}>Neler yedeklenir?</Text>
        {summary.length ? (
          summary.map((x) => (
            <Text key={x.label} style={ui.body}>
              • {x.count} {x.label.toLocaleLowerCase('tr')}
            </Text>
          ))
        ) : (
          <Text style={ui.body}>Kategorilerin ve ayarların.</Text>
        )}
        <Text style={[ui.hint, { marginTop: 8 }]}>
          Ayrıca kategorilerin, hatırlatıcı ve görünüm ayarların, program ilerlemen. Hayal panosundaki fotoğrafların kendisi ve uygulama kilidi (PIN) yedeğe girmez.
        </Text>
      </View>
      <Pressable onPress={doExport} style={ui.primary} accessibilityRole="button">
        <Text style={ui.primaryText}>💾 Yedeği dosyaya kaydet</Text>
      </Pressable>
      <Pressable onPress={doPick} style={ui.secondary} accessibilityRole="button">
        <Text style={ui.secondaryText}>📂 Yedekten geri yükle</Text>
      </Pressable>
      {msg ? <Text style={[ui.body, { marginTop: 10, textAlign: 'center' }]}>{msg}</Text> : null}
    </Sheet>
  );
}
