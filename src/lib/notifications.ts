import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { AppData } from '../types';
import { baseItems } from './remote';
import { smartNotifications } from './smart';
import { notifiableItems, notificationText, rotation, routineNotifications, upcomingDates } from './reminders';

const CHANNEL = 'ilham-hatirlatici';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

async function ensureChannel() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Hatırlatıcılar',
      description: 'Seçtiğin saatlerde gelen ilham bildirimleri',
      // eslint-disable-next-line import/namespace
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
}

/** Bildirim iznini kontrol eder, gerekirse ister. İzin verildiyse true. */
export async function ensurePermission(): Promise<boolean> {
  await ensureChannel();
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/**
 * Tüm hatırlatıcıları baştan planlar. Her bildirime farklı bir içerik konur.
 * Uygulama her açıldığında yeniden çağrılır; böylece plan hep ileriye doğru tazelenir.
 * Dönüş: planlanan bildirim sayısı.
 */
export async function rescheduleReminders(data: AppData): Promise<number> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  const perm = await Notifications.getPermissionsAsync();
  if (!perm.granted) return 0;
  await ensureChannel();
  const now = new Date();
  let count = 0;

  // Sabah/akşam rutini ve haftalık özet (14 gün ileriye).
  for (const r of routineNotifications(data.settings, now, 14)) {
    await Notifications.scheduleNotificationAsync({
      content: { title: r.title, body: r.body, data: { open: r.open } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: r.date, channelId: CHANNEL },
    });
    count++;
  }

  // Akıllı hatırlatıcı: en sık kullandığın saatte, o gün henüz bir şey yapmadıysan.
  for (const r of smartNotifications(data, now, 14)) {
    await Notifications.scheduleNotificationAsync({
      content: { title: r.title, body: r.body, data: { open: 'akilli' } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: r.date, channelId: CHANNEL },
    });
    count++;
  }

  const dates = upcomingDates(data.reminders, now, 30, (Platform.OS === 'ios' ? 60 : 120) - count);
  if (dates.length === 0) return count;
  const items = rotation(notifiableItems(data.categories, baseItems(data), data.userItems), dates.length);
  if (items.length === 0) return count;
  const cats = new Map(data.categories.map((c) => [c.id, c]));
  for (let i = 0; i < dates.length; i++) {
    const item = items[i];
    const { title, body } = notificationText(item, cats.get(item.categoryId));
    await Notifications.scheduleNotificationAsync({
      content: { title, body, data: { itemId: item.id } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: dates[i], channelId: CHANNEL },
    });
    count++;
  }
  return count;
}

/** Hemen (birkaç saniye içinde) bir deneme bildirimi gönderir. */
export async function sendTestNotification(data: AppData): Promise<boolean> {
  if (!(await ensurePermission())) return false;
  const [item] = rotation(notifiableItems(data.categories, baseItems(data), data.userItems), 1);
  if (!item) return false;
  const { title, body } = notificationText(item, data.categories.find((c) => c.id === item.categoryId));
  await Notifications.scheduleNotificationAsync({
    content: { title, body, data: { itemId: item.id } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 3, channelId: CHANNEL },
  });
  return true;
}

export async function scheduledCount(): Promise<number> {
  return (await Notifications.getAllScheduledNotificationsAsync()).length;
}

/** Bildirime dokunulduğunda içerik kimliğiyle ya da açılacak bölümle çağrılır. Temizleme fonksiyonu döner. */
export function onNotificationTap(handler: (target: { itemId?: string; open?: string }) => void): () => void {
  const read = (r: Notifications.NotificationResponse | null) => {
    const d = r?.notification.request.content.data;
    const itemId = typeof d?.itemId === 'string' ? d.itemId : undefined;
    const open = typeof d?.open === 'string' ? d.open : undefined;
    if (itemId || open) handler({ itemId, open });
    try {
      Notifications.clearLastNotificationResponse();
    } catch {
      // yoksay
    }
  };
  try {
    read(Notifications.getLastNotificationResponse());
  } catch {
    // yoksay
  }
  const sub = Notifications.addNotificationResponseReceivedListener(read);
  return () => sub.remove();
}
