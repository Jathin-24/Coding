import notifee, { AndroidImportance, EventType } from '@notifee/react-native';
import { navigate } from '../utils/navigation';

class NotificationService {
    async init() {
        // Request permissions (required for iOS)
        await notifee.requestPermission();

        // Create a channel (required for Android)
        await notifee.createChannel({
            id: 'reminders',
            name: 'Journey Reminders',
            importance: AndroidImportance.HIGH,
            vibration: true,
        });

        // Handle foreground events
        notifee.onForegroundEvent(({ type }) => {
            if (type === EventType.PRESS) {
                navigate('BaggageCheck');
            }
        });

        // Handle background events
        notifee.onBackgroundEvent(async ({ type }) => {
            if (type === EventType.PRESS) {
                navigate('BaggageCheck');
            }
        });
    }

    async triggerReminder(title: string, body: string) {
        await notifee.displayNotification({
            title: `<span style="color: #6366f1;"><b>${title}</b></span>`,
            body: body,
            android: {
                channelId: 'reminders',
                importance: AndroidImportance.HIGH,
                pressAction: {
                    id: 'default',
                },
            },
        });
    }
}

export const notificationService = new NotificationService();
