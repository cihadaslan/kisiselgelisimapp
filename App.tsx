import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, Modal, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { onNotificationTap, rescheduleReminders } from './src/lib/notifications';
import { useAppData } from './src/lib/useAppData';
import { CategoriesScreen } from './src/screens/CategoriesScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { RemindersScreen } from './src/screens/RemindersScreen';

export default function App() {
  const { data, update, reset } = useAppData();
  const [sheet, setSheet] = useState<'categories' | 'reminders' | null>(null);
  const [openRequest, setOpenRequest] = useState<{ itemId: string; at: number } | null>(null);
  const dataRef = useRef(data);
  dataRef.current = data;

  // Bildirime dokunulunca o içeriği göster.
  useEffect(() => onNotificationTap((itemId) => setOpenRequest({ itemId, at: Date.now() })), []);

  // Ayarlar ya da içerikler değişince hatırlatıcıları yeniden planla (kısa gecikmeyle).
  const planKey = data
    ? JSON.stringify([data.reminders, data.categories.map((c) => [c.id, c.enabled, c.name, c.emoji]), data.userItems.length])
    : '';
  useEffect(() => {
    if (!data) return;
    const t = setTimeout(() => rescheduleReminders(data).catch(() => undefined), 800);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planKey]);

  // Uygulama öne geldiğinde planı ileriye doğru tazele.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active' && dataRef.current) rescheduleReminders(dataRef.current).catch(() => undefined);
    });
    return () => sub.remove();
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style={sheet ? 'dark' : 'light'} />
      {data ? (
        <>
          <HomeScreen
            data={data}
            onOpenCategories={() => setSheet('categories')}
            onOpenReminders={() => setSheet('reminders')}
            openRequest={openRequest}
          />
          <Modal visible={sheet !== null} animationType="slide" onRequestClose={() => setSheet(null)}>
            <SafeAreaProvider>
              {sheet === 'reminders' ? (
                <RemindersScreen data={data} update={update} onClose={() => setSheet(null)} />
              ) : (
                <CategoriesScreen data={data} update={update} reset={reset} onClose={() => setSheet(null)} />
              )}
            </SafeAreaProvider>
          </Modal>
        </>
      ) : (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#0EA5E9' }}>
          <ActivityIndicator color="#fff" />
        </View>
      )}
    </SafeAreaProvider>
  );
}
