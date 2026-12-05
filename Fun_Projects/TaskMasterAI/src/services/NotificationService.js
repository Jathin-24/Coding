// src/services/NotificationService.js

import PushNotification from 'react-native-push-notification';
import PushNotificationIOS from '@react-native-community/push-notification-ios';
import { Platform } from 'react-native';

class NotificationService {
  constructor() {
    this.configure();
    this.createDefaultChannels();
  }

  configure() {
    PushNotification.configure({
      // Called when Token is generated
      onRegister: function (token) {
        console.log('TOKEN:', token);
      },

      // Called when a remote or local notification is opened or received
      onNotification: function (notification) {
        console.log('NOTIFICATION:', notification);

        // Process notification
        if (notification.userInteraction) {
          // User tapped on notification
          this.handleNotificationTap(notification);
        }

        // Required on iOS only
        notification.finish(PushNotificationIOS.FetchResult.NoData);
      },

      // Android only: GCM or FCM Sender ID
      senderID: 'YOUR_SENDER_ID',

      // iOS permissions
      permissions: {
        alert: true,
        badge: true,
        sound: true,
      },

      // Should the initial notification be popped automatically
      popInitialNotification: true,

      requestPermissions: Platform.OS === 'ios',
    });
  }

  createDefaultChannels() {
    PushNotification.createChannel(
      {
        channelId: 'task-reminders',
        channelName: 'Task Reminders',
        channelDescription: 'Reminders for your tasks',
        playSound: true,
        soundName: 'default',
        importance: 4,
        vibrate: true,
      },
      (created) => console.log(`Channel created: ${created}`)
    );

    PushNotification.createChannel(
      {
        channelId: 'daily-summary',
        channelName: 'Daily Summary',
        channelDescription: 'Daily task summaries',
        playSound: true,
        soundName: 'default',
        importance: 3,
        vibrate: false,
      },
      (created) => console.log(`Channel created: ${created}`)
    );

    PushNotification.createChannel(
      {
        channelId: 'location-reminders',
        channelName: 'Location Reminders',
        channelDescription: 'Location-based task reminders',
        playSound: true,
        soundName: 'default',
        importance: 4,
        vibrate: true,
      },
      (created) => console.log(`Channel created: ${created}`)
    );
  }

  // Schedule task reminder
  scheduleTaskReminder(task) {
    if (!task.reminderTime) return null;

    const reminderDate = new Date(task.reminderTime);
    const now = new Date();

    // Don't schedule past reminders
    if (reminderDate <= now) return null;

    const notificationId = `task-${task.id}-${Date.now()}`;

    PushNotification.localNotificationSchedule({
      channelId: 'task-reminders',
      id: notificationId,
      title: '📋 Task Reminder',
      message: task.title,
      date: reminderDate,
      allowWhileIdle: true,
      playSound: true,
      soundName: 'default',
      vibrate: true,
      vibration: 300,
      priority: 'high',
      visibility: 'public',
      importance: 'high',
      userInfo: {
        taskId: task.id,
        type: 'task_reminder',
      },
      actions: ['Complete', 'Snooze'],
    });

    return notificationId;
  }

  // Schedule deadline warning
  scheduleDeadlineWarning(task, hoursBeforeDeadline = 2) {
    if (!task.dueDate || !task.dueTime) return null;

    const deadlineDate = new Date(`${task.dueDate}T${task.dueTime}`);
    const warningDate = new Date(deadlineDate.getTime() - hoursBeforeDeadline * 60 * 60 * 1000);
    const now = new Date();

    if (warningDate <= now) return null;

    const notificationId = `deadline-${task.id}-${Date.now()}`;

    PushNotification.localNotificationSchedule({
      channelId: 'task-reminders',
      id: notificationId,
      title: '⚠️ Deadline Approaching',
      message: `"${task.title}" is due in ${hoursBeforeDeadline} hours`,
      date: warningDate,
      allowWhileIdle: true,
      playSound: true,
      soundName: 'default',
      vibrate: true,
      priority: 'high',
      userInfo: {
        taskId: task.id,
        type: 'deadline_warning',
      },
    });

    return notificationId;
  }

  // Schedule daily summary
  scheduleDailySummary(hour = 8, minute = 0) {
    // Schedule recurring daily notification
    const date = new Date();
    date.setHours(hour);
    date.setMinutes(minute);
    date.setSeconds(0);

    // If time has passed today, schedule for tomorrow
    if (date <= new Date()) {
      date.setDate(date.getDate() + 1);
    }

    PushNotification.localNotificationSchedule({
      channelId: 'daily-summary',
      id: 'daily-summary',
      title: '🌅 Good Morning!',
      message: 'Check your tasks for today',
      date: date,
      repeatType: 'day',
      allowWhileIdle: true,
      playSound: true,
      userInfo: {
        type: 'daily_summary',
      },
    });
  }

  // Morning briefing notification
  scheduleMorningBriefing(briefingText, hour = 7, minute = 0) {
    const date = new Date();
    date.setHours(hour);
    date.setMinutes(minute);
    date.setSeconds(0);

    if (date <= new Date()) {
      date.setDate(date.getDate() + 1);
    }

    PushNotification.localNotificationSchedule({
      channelId: 'daily-summary',
      id: 'morning-briefing',
      title: '🌞 Your Morning Briefing',
      message: briefingText,
      date: date,
      repeatType: 'day',
      allowWhileIdle: true,
      playSound: true,
      userInfo: {
        type: 'morning_briefing',
      },
    });
  }

  // Location-based reminder
  triggerLocationReminder(task) {
    PushNotification.localNotification({
      channelId: 'location-reminders',
      title: '📍 You\'re near a task location!',
      message: task.title,
      playSound: true,
      vibrate: true,
      priority: 'high',
      userInfo: {
        taskId: task.id,
        type: 'location_reminder',
      },
      actions: ['View Task', 'Dismiss'],
    });
  }

  // Send immediate notification
  sendImmediateNotification(title, message, data = {}) {
    PushNotification.localNotification({
      channelId: 'task-reminders',
      title: title,
      message: message,
      playSound: true,
      vibrate: true,
      userInfo: data,
    });
  }

  // Cancel specific notification
  cancelNotification(notificationId) {
    PushNotification.cancelLocalNotification(notificationId);
  }

  // Cancel all notifications for a task
  cancelTaskNotifications(taskId) {
    PushNotification.cancelLocalNotifications({ taskId: taskId });
  }

  // Cancel all notifications
  cancelAllNotifications() {
    PushNotification.cancelAllLocalNotifications();
  }

  // Get scheduled notifications
  getScheduledNotifications(callback) {
    PushNotification.getScheduledLocalNotifications(callback);
  }

  // Handle notification tap
  handleNotificationTap(notification) {
    const { taskId, type } = notification.data || notification.userInfo || {};

    switch (type) {
      case 'task_reminder':
      case 'deadline_warning':
      case 'location_reminder':
        // Navigate to task detail
        // This will be handled by navigation service
        console.log('Navigate to task:', taskId);
        break;
      case 'daily_summary':
      case 'morning_briefing':
        // Navigate to home/tasks screen
        console.log('Navigate to tasks screen');
        break;
      default:
        console.log('Unknown notification type');
    }
  }

  // Request permissions (especially for iOS)
  async requestPermissions() {
    return new Promise((resolve, reject) => {
      PushNotification.requestPermissions()
        .then(permissions => {
          console.log('Notification permissions:', permissions);
          resolve(permissions);
        })
        .catch(error => {
          console.error('Permission request failed:', error);
          reject(error);
        });
    });
  }

  // Check if notifications are enabled
  checkPermissions(callback) {
    PushNotification.checkPermissions(callback);
  }

  // Set badge number (iOS)
  setBadgeNumber(number) {
    if (Platform.OS === 'ios') {
      PushNotification.setApplicationIconBadgeNumber(number);
    }
  }

  // Get badge number (iOS)
  getBadgeNumber(callback) {
    if (Platform.OS === 'ios') {
      PushNotification.getApplicationIconBadgeNumber(callback);
    }
  }

  // Abandon permissions (iOS)
  abandonPermissions() {
    PushNotification.abandonPermissions();
  }
}

export default new NotificationService();