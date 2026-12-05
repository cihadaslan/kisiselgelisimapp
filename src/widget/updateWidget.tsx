import { Platform } from 'react-native';
import { requestWidgetUpdate } from 'react-native-android-widget';
import type { AppData } from '../types';
import { QuoteWidget } from './QuoteWidget';
import { dailyItem, widgetProps } from './widgetContent';

export const WIDGET_NAME = 'GununSozu';

/** Uygulama içindeki değişikliklerden sonra ana ekrandaki widget'ı tazeler. */
export function refreshWidget(data: AppData) {
  if (Platform.OS !== 'android') return;
  requestWidgetUpdate({
    widgetName: WIDGET_NAME,
    renderWidget: () => <QuoteWidget {...widgetProps(data, dailyItem(data))} />,
    widgetNotFound: () => undefined,
  }).catch(() => undefined);
}
