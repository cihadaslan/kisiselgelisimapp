import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Sheet, ui } from '../components/Sheet';
import { exportBackup, pickBackup } from '../lib/backup';
import type { AppData } from '../types';

type Props = { data: AppData; replace: (d: AppData) => void; onClose: () => void; onBack: () => void };

export function BackupScreen({ data, replace, onClose, onBack }: Props) {
  const [msg, setMsg] = useState<string | null>(null);

  const doExport = async () => {
    try {
      await exportBackup(data);
      setMsg('Yedek dosyası hazırlandı. Açılan menüden Drive, WhatsApp ya da Dosyalar\'a kaydedebilirsin.');
    } catch {
      setMsg('Yedek oluşturulamadı. Lütfen tekrar dene.');
    }
  };

  const doImport = async () => {
    try {
      const next = await pickBackup();
      if (!next) return;
      Alert.alert('Yedek geri yüklensin mi?', 'Şu anki kategorilerin, içeriklerin, favorilerin ve notların yedektekilerle değiştirilecek.', [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Geri yükle',
          onPress: () => {
            replace(next);
            setMsg('Yedek geri yüklendi ✓');
          },
        },
      ]);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Yedek okunamadı.');
    }
  };

  return (
    <Sheet title="Yedekleme" onClose={onClose} onBack={onBack}>
      <View style={ui.card}>
        <Text style={ui.title}>Neler yedeklenir?</Text>
        <Text style={ui.body}>
          Kategorilerin ve anahtar kelimelerin, eklediğin içerikler ({data.userItems.length}), favorilerin (
          {data.favorites.length}), niyetlerin ({data.intentions.length}), kanıt defterin ({data.evidence.length}) ve
          hatırlatıcı ayarların.
        </Text>
        <Text style={[ui.hint, { marginTop: 8 }]}>
          Telefon değiştirirken ya da uygulamayı silip yeniden kurarken verilerin kaybolmasın diye ara sıra yedek al.
        </Text>
      </View>
      <Pressable onPress={doExport} style={ui.primary} accessibilityRole="button">
        <Text style={ui.primaryText}>Yedeği dosyaya kaydet</Text>
      </Pressable>
      <Pressable onPress={doImport} style={ui.secondary} accessibilityRole="button">
        <Text style={ui.secondaryText}>Yedekten geri yükle</Text>
      </Pressable>
      {msg ? <Text style={[ui.body, { marginTop: 10, textAlign: 'center' }]}>{msg}</Text> : null}
    </Sheet>
  );
}
