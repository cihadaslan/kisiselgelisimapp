import { FlexWidget, TextWidget } from 'react-native-android-widget';

export type QuoteWidgetProps = { label: string; text: string; author?: string };

/** Ana ekran widget'ı: Günün sözü. Metne dokununca uygulama açılır, “Yenile” başka bir söz getirir. */
export function QuoteWidget({ label, text, author }: QuoteWidgetProps) {
  return (
    <FlexWidget
      style={{
        height: 'match_parent',
        width: 'match_parent',
        backgroundGradient: { from: '#7DD3FC', to: '#0369A1', orientation: 'TL_BR' },
        borderRadius: 22,
        padding: 16,
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
      clickAction="OPEN_APP"
    >
      <FlexWidget style={{ flexDirection: 'row', justifyContent: 'space-between', width: 'match_parent', alignItems: 'center' }}>
        <TextWidget text={`✨ ${label}`} style={{ fontSize: 13, color: '#FFFFFF', fontWeight: '700' }} maxLines={1} truncate="END" />
        <FlexWidget clickAction="NEXT" style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, backgroundColor: '#33FFFFFF' }}>
          <TextWidget text="↻ Yenile" style={{ fontSize: 12, color: '#FFFFFF', fontWeight: '700' }} />
        </FlexWidget>
      </FlexWidget>
      <TextWidget
        text={text}
        style={{ fontSize: 17, color: '#FFFFFF', fontWeight: '600' }}
        maxLines={5}
        truncate="END"
      />
      {author ? <TextWidget text={`— ${author}`} style={{ fontSize: 13, color: '#E0F2FE' }} maxLines={1} /> : <TextWidget text=" " style={{ fontSize: 4 }} />}
    </FlexWidget>
  );
}
