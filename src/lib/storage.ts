import AsyncStorage from '@react-native-async-storage/async-storage';
import type { AppData } from '../types';
import { mergeWithDefaults } from './data';
import { defaultAppData } from './defaults';

const KEY = 'kisiselgelisim:data:v1';

export async function loadAppData(): Promise<AppData> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return mergeWithDefaults(raw ? (JSON.parse(raw) as AppData) : null, defaultAppData());
  } catch {
    return defaultAppData();
  }
}

export async function saveAppData(data: AppData): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(data));
}
