import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Sheet, ui } from '../components/Sheet';
import { formatMB, type UpdateInfo } from '../lib/updateCheck';
import { checkForUpdate, currentVersion, downloadAndInstall, openInBrowser } from '../lib/updater';

type Props = {
  info: UpdateInfo | null;
  setInfo: (i: UpdateInfo | null) => void;
  onClose: () => void;
  onBack: () => void;
};

/** Uygulama içi güncelleme: yeni sürümü indirir ve Android kurulum ekranını açar. */
export function UpdateScreen({ info, setInfo, onClose, onBack }: Props) {
  const [state, setState] = useState<'idle' | 'checking' | 'none' | 'downloading' | 'installing' | 'error'>('idle');
  const [progress, setProgress] = useState(0);

  const check = async () => {
    setState('checking');
    const i = await checkForUpdate();
    setInfo(i);
    setState(i ? 'idle' : 'none');
  };

  const install = async () => {
    if (!info) return;
    setState('downloading');
    setProgress(0);
    try {
      await downloadAndInstall(info, setProgress);
      setState('installing');
    } catch {
      setState('error');
    }
  };

  return (
    <Sheet title="Güncelleme" onClose={onClose} onBack={onBack}>
      <View style={ui.card}>
        <Text style={ui.hint}>Yüklü sürüm</Text>
        <Text style={[ui.title, { fontSize: 22 }]}>v{currentVersion()}</Text>
      </View>

      {info ? (
        <View style={ui.card}>
          <Text style={[ui.title, { fontSize: 20 }]}>🎉 Yeni sürüm: v{info.version}</Text>
          {info.sizeBytes ? <Text style={ui.hint}>İndirme boyutu: {formatMB(info.sizeBytes)}</Text> : null}
          {info.notes ? <Text style={[ui.body, { marginTop: 10 }]}>{info.notes}</Text> : null}

          {state === 'downloading' ? (
            <View style={{ marginTop: 16 }} accessibilityLabel={`İndiriliyor yüzde ${Math.round(progress * 100)}`}>
              <View style={{ height: 10, borderRadius: 5, backgroundColor: '#E2E8F0', overflow: 'hidden' }}>
                <View style={{ width: `${Math.round(progress * 100)}%`, height: 10, backgroundColor: '#0284C7' }} />
              </View>
              <Text style={[ui.hint, { marginTop: 6, textAlign: 'center' }]}>İndiriliyor… %{Math.round(progress * 100)}</Text>
            </View>
          ) : (
            <Pressable onPress={install} style={ui.primary} accessibilityRole="button">
              <Text style={ui.primaryText}>⬇ İndir ve kur</Text>
            </Pressable>
          )}
          {state === 'installing' ? (
            <Text style={[ui.hint, { marginTop: 10 }]}>
              Kurulum ekranı açıldı. “Güncelle”ye dokun. Android ilk seferde “Bu kaynaktan yüklemeye izin ver” diye sorarsa izni aç
              ve geri dönüp tekrar “İndir ve kur”a bas. Verilerin silinmez.
            </Text>
          ) : null}
          {state === 'error' ? (
            <>
              <Text style={[ui.hint, { marginTop: 10, color: '#B45309' }]}>
                İndirme tamamlanamadı. İnternet bağlantını kontrol edip tekrar dene ya da tarayıcıyla indir.
              </Text>
              <Pressable onPress={() => openInBrowser(info)} style={ui.secondary} accessibilityRole="button">
                <Text style={ui.secondaryText}>Tarayıcıyla indir</Text>
              </Pressable>
            </>
          ) : null}
        </View>
      ) : (
        <View style={ui.card}>
          {state === 'checking' ? (
            <ActivityIndicator color="#0284C7" />
          ) : (
            <Text style={ui.body}>{state === 'none' ? '✓ En güncel sürümü kullanıyorsun.' : 'Yeni sürüm olup olmadığını denetleyebilirsin.'}</Text>
          )}
          <Pressable onPress={check} style={ui.primary} accessibilityRole="button" disabled={state === 'checking'}>
            <Text style={ui.primaryText}>Güncellemeleri denetle</Text>
          </Pressable>
        </View>
      )}
      <Text style={[ui.hint, { paddingHorizontal: 4 }]}>
        Uygulama açıldığında yeni sürümleri kendisi denetler ve ana ekranda haber verir.
      </Text>
    </Sheet>
  );
}
