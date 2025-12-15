import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Appbar, Button, List, Snackbar } from 'react-native-paper';
import {
  requestNotificationPermission,
  setupNotificationChannel,
} from '../utils/notifications';
import { useTodos } from '../store/TodoContext';

export default function SettingsScreen() {
  const [granted, setGranted] = useState(null);
  const [snackVisible, setSnackVisible] = useState(false);
  const [snackMessage, setSnackMessage] = useState('');
  const { clearAll, todos } = useTodos();

  const ask = async () => {
    const ok = await requestNotificationPermission();
    setGranted(ok);
    if (ok) {
      setSnackMessage('Permission granted!');
      setSnackVisible(true);
    } else {
      Alert.alert(
        'Permission Denied',
        'Please enable notifications in your device settings.'
      );
    }
  };

  const scheduleTest = async () => {
    try {
      await setupNotificationChannel();
      const { scheduleNotificationAsync } = await import('expo-notifications');
      await scheduleNotificationAsync({
        content: {
          title: '✅ Test Reminder',
          body: 'This is a test notification from your app!',
          sound: true,
        },
        trigger: { seconds: 5, channelId: 'default' },
      });
      setSnackMessage('Test notification scheduled!');
      setSnackVisible(true);
    } catch (e) {
      Alert.alert('Error', 'Could not schedule test notification.');
    }
  };

  useEffect(() => {
    (async () => setGranted(await requestNotificationPermission()))();
  }, []);

  return (
    <View style={{ flex: 1 }}>
      <Appbar.Header>
        <Appbar.Content title="Settings" />
      </Appbar.Header>
      <View style={styles.container}>
        <List.Section>
          <List.Subheader>Notifications</List.Subheader>
          <List.Item
            title={`Permission: ${granted ? 'granted' : 'not granted'}`}
          />
          <Button mode="contained" onPress={ask} style={styles.button}>
            Request Permission
          </Button>
          <Button mode="outlined" onPress={scheduleTest} style={styles.button}>
            Test Notification
          </Button>
        </List.Section>

        <List.Section>
          <List.Subheader>Data Management</List.Subheader>
          <List.Item
            title={`Total Todos: ${todos.length}`}
            description={`${todos.filter((t) => t.done).length} completed`}
          />
          <Button
            mode="outlined"
            onPress={clearAll}
            style={styles.button}
            icon="delete-sweep">
            Clear All Todos
          </Button>
        </List.Section>
      </View>
      <Snackbar
        visible={snackVisible}
        onDismiss={() => setSnackVisible(false)}
        duration={3000}>
        {snackMessage}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  button: { marginTop: 8 },
});
