import { AppRegistry } from 'react-native';
import App from './src/App';
import { name as appName } from './app.json';
import notifee, { EventType } from '@notifee/react-native';
import { navigate } from './src/utils/navigation';
import { notificationService } from './src/services/notification';

// Pre-initialize notification settings
notificationService.init();

// Top-level background event handler for notifications
notifee.onBackgroundEvent(async ({ type, detail }) => {
    if (type === EventType.PRESS) {
        navigate('BaggageCheck');
    }
});

AppRegistry.registerComponent(appName, () => App);
