import { useEffect, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { appearance, Sheet, ui } from '../components/Sheet';
import { checkPin, isValidPin, makeLock, PIN_LENGTH } from '../lib/lock';
import type { AppData } from '../types';
import { askBiometric, biometricAvailable } from './LockScreen';
import { Toggle } from './RoutineScreen';

type Props = { data: AppData; update: (fn: (d: AppData) => AppData) => void; onClose: () => void; onBack: () => void };

/** Uygulama kilidi ayarları: PIN belirle, parmak izini aç/kapat, kilidi kaldır. */
export function SecurityScreen({ data, update, onClose, onBack }: Props) {
  const lock = data.settings.lock;
  const [bioOk, setBioOk] = useState(false);
  const [pin1, setPin1] = useState('');
  const [pin2, setPin2] = useState('');
  const [current, setCurrent] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    biometricAvailable().then(setBioOk);
  }, []);

  const setLock = (l: AppData['settings']['lock']) => update((d) => ({ ...d, settings: { ...d.settings, lock: l } }));

  const create = async () => {
    if (!isValidPin(pin1)) return setMsg(`PIN ${PIN_LENGTH} rakamdan oluşmalı.`);
    if (pin1 !== pin2) return setMsg('İki PIN aynı değil.');
    if (lock?.enabled && !(await checkPin(lock, current))) return setMsg('Mevcut PIN yanlış.');
    setLock(await makeLock(pin1, bioOk));
    setPin1('');
    setPin2('');
    setCurrent('');
    setMsg(lock?.enabled ? 'PIN değiştirildi ✓' : 'Kilit açıldı ✓ Uygulama her açılışta PIN ya da parmak izi isteyecek.');
  };

  const remove = async () => {
    if (!lock) return;
    if (!(await checkPin(lock, current))) return setMsg('Kilidi kaldırmak için mevcut PIN\'i doğru gir.');
    setLock(undefined);
    setCurrent('');
    setMsg('Kilit kaldırıldı.');
  };

  const pinInput = (value: string, set: (v: string) => void, placeholder: string) => (
    <TextInput
      value={value}
      onChangeText={(t) => set(t.replace(/\D/g, '').slice(0, PIN_LENGTH))}
      keyboardType="number-pad"
      secureTextEntry
      maxLength={PIN_LENGTH}
      placeholder={placeholder}
      placeholderTextColor={appearance.p.hint}
      style={[ui.input, { minHeight: 48, marginTop: 8, letterSpacing: 8, fontSize: 20 }]}
    />
  );

  return (
    <Sheet title="Uygulama kilidi" onClose={onClose} onBack={onBack}>
      <View style={ui.card}>
        <Text style={ui.title}>{lock?.enabled ? '🔒 Kilit açık' : '🔓 Kilit kapalı'}</Text>
        <Text style={ui.hint}>
          Günlüğün, hedeflerin ve notların sana özel. Kilit açıkken İlham her açılışta ve 30 saniyeden uzun arka planda kaldıktan sonra PIN
          {bioOk ? ' ya da parmak izi' : ''} ister.
        </Text>
        {lock?.enabled ? (
          bioOk ? (
            <Toggle
              label="👆 Parmak izi / yüz tanıma ile aç"
              value={lock.biometric}
              onChange={async (v) => {
                if (v && !(await askBiometric('Parmak izini doğrula'))) return;
                setLock({ ...lock, biometric: v });
              }}
            />
          ) : (
            <Text style={[ui.hint, { marginTop: 8 }]}>Bu telefonda kayıtlı parmak izi bulunamadı; yalnızca PIN kullanılır.</Text>
          )
        ) : null}
      </View>

      <View style={ui.card}>
        <Text style={ui.title}>{lock?.enabled ? 'PIN\'i değiştir' : `${PIN_LENGTH} haneli PIN belirle`}</Text>
        {lock?.enabled ? pinInput(current, setCurrent, 'Mevcut PIN') : null}
        {pinInput(pin1, setPin1, 'Yeni PIN')}
        {pinInput(pin2, setPin2, 'Yeni PIN (tekrar)')}
        <Pressable onPress={create} style={ui.primary} accessibilityRole="button">
          <Text style={ui.primaryText}>{lock?.enabled ? 'PIN\'i değiştir' : 'Kilidi aç'}</Text>
        </Pressable>
        <Text style={[ui.hint, { marginTop: 8 }]}>
          {"PIN'ini unutma: PIN"}{' '}
           telefonda yalnızca şifrelenmiş özet olarak saklanır ve yedek dosyasına girmez.
        </Text>
      </View>

      {lock?.enabled ? (
        <View style={ui.card}>
          <Text style={ui.title}>Kilidi kaldır</Text>
          {pinInput(current, setCurrent, 'Mevcut PIN')}
          <Pressable onPress={remove} style={ui.secondary} accessibilityRole="button">
            <Text style={[ui.secondaryText, { color: '#DC2626' }]}>Kilidi kaldır</Text>
          </Pressable>
        </View>
      ) : null}
      {msg ? <Text style={[ui.body, { textAlign: 'center' }]}>{msg}</Text> : null}
    </Sheet>
  );
}
