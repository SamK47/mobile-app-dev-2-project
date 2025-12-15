import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Configures how notifications is handled when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function setupNotificationChannel() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Default',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }
}

export async function requestNotificationPermission() {
  const settings = await Notifications.getPermissionsAsync();
  let status = settings.status;
  if (status !== 'granted') {
    const req = await Notifications.requestPermissionsAsync();
    status = req.status;
  }
  return status === 'granted';
}

export async function scheduleToDoReminder(
  todoId,
  todoTitle,
  delayMinutes = 5
) {
  await setupNotificationChannel();
  const granted = await requestNotificationPermission();

  if (!granted) {
    throw new Error('Notification permission not granted');
  }

  // Using wall clock trigger for absolute time
  const triggerDate = new Date();
  triggerDate.setMinutes(triggerDate.getMinutes() + delayMinutes);

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: '⏰ Reminder',
      body: `Don't forget: ${todoTitle}`,
      sound: true,
    },
    trigger: {
      type: 'date',
      date: triggerDate,
      channelId: 'default',
    },
  });

  return id;
}

export async function cancelNotification(notificationId) {
  if (notificationId) {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (e) {
      console.log('Could not cancel notification:', e);
    }
  }
}
