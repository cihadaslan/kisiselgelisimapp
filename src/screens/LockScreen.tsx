import * as Haptics from 'expo-haptics';
import * as LocalAuthentication from 'expo-local-authentication';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { checkPin, PIN_LENGTH } from '../lib/lock';
import type { LockSettings } from '../types';

/** Biyometrik doğrulama (parmak izi / yüz). Cihaz desteklemiyorsa false. */
export async function biometricAvailable(): Promise<boolean> {
  try {
    return (await LocalAuthentication.hasHardwareAsync()) && (await LocalAuthentication.isEnrolledAsync());
  } catch {
    return false;
  }
}

export async function askBiometric(message = 'İlham kilidini aç'): Promise<boolean> {
  try {
    const r = await LocalAuthentication.authenticateAsync({ promptMessage: message, cancelLabel: 'PIN kullan', disableDeviceFallback: true });
    return r.success;
  } catch {
    return false;
  }
}

/** Uygulama kilit ekranı: PIN tuş takımı ve (açıksa) parmak izi. */
export function LockScreen({ lock, onUnlock }: { lock: LockSettings; onUnlock: () => void }) {
  const insets = useSafeAreaInsets();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const tryBio = useCallback(async () => {
    if (lock.biometric && (await biometricAvailable()) && (await askBiometric())) onUnlock();
  }, [lock.biometric, onUnlock]);

  useEffect(() => {
    tryBio();
  }, [tryBio]);

  const press = async (d: string) => {
    Haptics.selectionAsync().catch(() => undefined);
    setError(false);
    const next = (pin + d).slice(0, PIN_LENGTH);
    setPin(next);
    if (next.length === PIN_LENGTH) {
      if (await checkPin(lock, next)) onUnlock();
      else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => undefined);
        setError(true);
        setPin('');
      }
    }
  };

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', lock.biometric ? 'bio' : '', '0', 'del'];
  return (
    <View style={{ flex: 1, backgroundColor: '#0369A1', paddingTop: insets.top + 40, paddingBottom: insets.bottom + 30, alignItems: 'center' }}>
      <Text style={{ fontSize: 44 }}>🔒</Text>
      <Text style={{ color: '#fff', fontSize: 24, fontWeight: '800', marginTop: 10 }}>✨ İlham</Text>
      <Text style={{ color: '#E0F2FE', fontSize: 16, marginTop: 6 }}>{error ? 'PIN yanlış, tekrar dene' : 'PIN kodunu gir'}</Text>
      <View style={{ flexDirection: 'row', gap: 18, marginVertical: 30 }}>
        {Array.from({ length: PIN_LENGTH }, (_, i) => (
          <View
            key={i}
            style={{ width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: '#fff', backgroundColor: i < pin.length ? '#fff' : 'transparent' }}
          />
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', width: 288, justifyContent: 'center', gap: 18 }}>
        {keys.map((k, i) => (
          <Pressable
            key={i}
            disabled={!k}
            onPress={() => (k === 'del' ? setPin(pin.slice(0, -1)) : k === 'bio' ? tryBio() : press(k))}
            style={({ pressed }) => ({
              width: 78, height: 78, borderRadius: 39, alignItems: 'center', justifyContent: 'center',
              backgroundColor: k && k !== 'del' && k !== 'bio' ? (pressed ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.18)') : 'transparent',
            })}
            accessibilityRole="button"
            accessibilityLabel={k === 'del' ? 'Sil' : k === 'bio' ? 'Parmak izi ile aç' : k}
          >
            <Text style={{ color: '#fff', fontSize: k === 'del' || k === 'bio' ? 26 : 30, fontWeight: '700' }}>
              {k === 'del' ? '⌫' : k === 'bio' ? '👆' : k}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
