import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

class NotificationService {
  async requestPermissions() {
    try {
      if (Platform.OS === 'web') return true;
      const { status } = await Notifications.requestPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Notification permission error:', error);
      return false;
    }
  }

  async sendImmediateNotification(title, body) {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) return null;

      return await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          sound: 'default',
          badge: 1,
          data: { timestamp: new Date().toISOString() },
        },
        trigger: null,
      });
    } catch (error) {
      console.error('Send notification error:', error);
      return null;
    }
  }

  async scheduleNotification(title, body, seconds) {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) return null;

      return await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          sound: 'default',
          badge: 1,
        },
        trigger: { seconds },
      });
    } catch (error) {
      console.error('Schedule notification error:', error);
      return null;
    }
  }

  async cancelNotification(notificationId) {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (error) {
      console.error('Cancel notification error:', error);
    }
  }

  setupListeners(onNotification) {
    const listener = Notifications.addNotificationReceivedListener((notification) => {
      if (onNotification) {
        onNotification(notification);
      }
    });

    const responseListener = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        console.log('Notification response:', response);
      }
    );

    return { listener, responseListener };
  }

  removeListeners(listeners) {
    if (listeners?.listener) {
      Notifications.removeNotificationSubscription(listeners.listener);
    }
    if (listeners?.responseListener) {
      Notifications.removeNotificationSubscription(listeners.responseListener);
    }
  }
}

export default new NotificationService();