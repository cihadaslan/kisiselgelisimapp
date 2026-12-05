import type { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { loadAppData } from '../lib/storage';
import { QuoteWidget } from './QuoteWidget';
import { dailyItem, widgetProps } from './widgetContent';

let offset = 0;

/** Android widget olaylarını işler (eklenince, güncellenince, dokununca). */
export async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  if (props.widgetAction === 'WIDGET_DELETED') return;
  if (props.widgetAction === 'WIDGET_CLICK' && props.clickAction === 'NEXT') offset += 1;
  else if (props.widgetAction === 'WIDGET_UPDATE') offset = 0;
  const data = await loadAppData();
  props.renderWidget(<QuoteWidget {...widgetProps(data, dailyItem(data, new Date(), offset))} />);
}
