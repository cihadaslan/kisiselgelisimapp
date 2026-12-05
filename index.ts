import { registerRootComponent } from 'expo';
import { registerWidgetTaskHandler } from 'react-native-android-widget';

import App from './App';
import { widgetTaskHandler } from './src/widget/widgetTaskHandler';

// registerRootComponent, AppRegistry.registerComponent('main', () => App) çağrısını yapar.
registerRootComponent(App);
// Android ana ekran widget'ı (Günün sözü).
registerWidgetTaskHandler(widgetTaskHandler);
