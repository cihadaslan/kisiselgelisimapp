import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ActivityIndicator, Modal, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAppData } from './src/lib/useAppData';
import { CategoriesScreen } from './src/screens/CategoriesScreen';
import { HomeScreen } from './src/screens/HomeScreen';

export default function App() {
  const { data, update, reset } = useAppData();
  const [managing, setManaging] = useState(false);

  return (
    <SafeAreaProvider>
      <StatusBar style={managing ? 'dark' : 'light'} />
      {data ? (
        <>
          <HomeScreen data={data} onOpenCategories={() => setManaging(true)} />
          <Modal visible={managing} animationType="slide" onRequestClose={() => setManaging(false)}>
            <SafeAreaProvider>
              <CategoriesScreen data={data} update={update} reset={reset} onClose={() => setManaging(false)} />
            </SafeAreaProvider>
          </Modal>
        </>
      ) : (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#6D28D9' }}>
          <ActivityIndicator color="#fff" />
        </View>
      )}
    </SafeAreaProvider>
  );
}
