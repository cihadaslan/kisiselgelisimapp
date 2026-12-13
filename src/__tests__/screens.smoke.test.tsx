import { describe, expect, it, jest } from '@jest/globals';
import { act, type ReactElement } from 'react';
import { createRoot } from 'test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { builtInItems, defaultAppData } from '../lib/defaults';
import { addHabit, addGoal, addGoalStep } from '../lib/habits';
import { addAffirmation, addFolder, toggleInFolder } from '../lib/mine';
import { saveDiary } from '../lib/diary';
import { startProgram, PROGRAMS } from '../lib/programs';
import { HabitsScreen } from '../screens/HabitsScreen';
import { DiaryScreen } from '../screens/DiaryScreen';
import { ReportScreen } from '../screens/ReportScreen';
import { ProgramsScreen } from '../screens/ProgramsScreen';
import { AffirmationsScreen } from '../screens/AffirmationsScreen';
import { ShareCardScreen } from '../screens/ShareCardScreen';
import { SecurityScreen } from '../screens/SecurityScreen';
import { LockScreen } from '../screens/LockScreen';
import { FavoritesScreen } from '../screens/FavoritesScreen';
import { BackupScreen } from '../screens/BackupScreen';
import { MenuScreen } from '../screens/MenuScreen';
import { RemindersScreen } from '../screens/RemindersScreen';
import { QuoteWidget } from '../widget/QuoteWidget';

jest.mock('../lib/notifications', () => ({ ensurePermission: async () => true, scheduledCount: async () => 0, sendTestNotification: async () => true }));
jest.mock('expo-local-authentication', () => ({ hasHardwareAsync: async () => false, isEnrolledAsync: async () => false, authenticateAsync: async () => ({ success: false }) }));
jest.mock('react-native-view-shot', () => ({ captureRef: jest.fn() }));
jest.mock('react-native-android-widget', () => ({ FlexWidget: 'FlexWidget', TextWidget: 'TextWidget' }));

let d = addHabit(defaultAppData(), 'Su', '💧');
d = addGoal(d, 'Hedef', 'neden');
d = addGoalStep(d, d.goals[0].id, 'adım');
d = addAffirmation(d, 'Ben değerliyim');
d = addFolder(d, 'Sabah');
d = toggleInFolder(d, d.folders[0].id, builtInItems[0].id);
d = saveDiary(d, 'dün', 'soru', new Date(Date.now() - 86_400_000));
d = startProgram(d, PROGRAMS[0].id);
const noop = () => undefined;
const P = { data: d, update: noop, onClose: noop, onBack: noop };

const cases: [string, () => ReactElement][] = [
  ['habits', () => <HabitsScreen {...P} />],
  ['diary', () => <DiaryScreen {...P} />],
  ['report', () => <ReportScreen {...P} />],
  ['programs', () => <ProgramsScreen {...P} />],
  ['affirm', () => <AffirmationsScreen {...P} onListened={noop} onShareCard={noop} />],
  ['card', () => <ShareCardScreen card={{ text: 'Söz', author: 'X', label: 'L' }} onClose={noop} onBack={noop} />],
  ['security', () => <SecurityScreen {...P} />],
  ['lock', () => <LockScreen lock={{ enabled: true, pinHash: 'x', salt: 'y', biometric: true }} onUnlock={noop} />],
  ['favorites', () => <FavoritesScreen {...P} onOpen={noop} onShareCard={noop} onAffirmations={noop} />],
  ['backup', () => <BackupScreen {...P} />],
  ['menu', () => <MenuScreen data={d} go={noop} onClose={noop} />],
  ['reminders', () => <RemindersScreen data={d} update={noop} onClose={noop} />],
  ['widget', () => <QuoteWidget label="L" text="T" author="A" />],
];

const metrics = { frame: { x: 0, y: 0, width: 390, height: 800 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } };

describe('ekranlar çizilebiliyor', () => {
  for (const [name, el] of cases) {
    it(name, async () => {
      const root = createRoot();
      await act(async () => root.render(<SafeAreaProvider initialMetrics={metrics}>{el()}</SafeAreaProvider>));
      const json = JSON.stringify(root.container.toJSON());
      expect(json.length).toBeGreaterThan(50);
      await act(async () => root.unmount());
    });
  }
});
