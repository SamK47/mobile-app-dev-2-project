import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Modal,
  ScrollView,
} from 'react-native';
import {
  Appbar,
  Button,
  Divider,
  List,
  TextInput,
  Snackbar,
  Text,
} from 'react-native-paper';
import { useTodos } from '../store/TodoContext';
import {
  scheduleToDoReminder,
  cancelNotification,
} from '../utils/notifications';
import TodoItem from '../components/TodoItem';

export default function TodosScreen() {
  const {
    todos,
    addTodo,
    toggleTodo,
    deleteTodo,
    setReminder,
    clearReminder,
    loading,
    error,
  } = useTodos();
  const [input, setInput] = useState('');
  const [snackVisible, setSnackVisible] = useState(false);
  const [snackMessage, setSnackMessage] = useState('');
  const [reminderModalVisible, setReminderModalVisible] = useState(false);
  const [selectedTodoId, setSelectedTodoId] = useState(null);
  const [reminderMinutes, setReminderMinutes] = useState('5');

  const handleSetReminder = async (todoId, todoTitle, minutes) => {
    const mins = parseInt(reminderMinutes) || 5;
    if (mins <= 0) {
      Alert.alert('Error', 'Please enter a valid number of minutes');
      return;
    }
    try {
      const notificationId = await scheduleToDoReminder(
        todoId,
        todoTitle,
        mins
      );
      const reminderTime = new Date(Date.now() + mins * 60 * 1000).getTime();
      setReminder(todoId, reminderTime, notificationId);
      setSnackMessage(`Reminder set for ${mins} minutes`);
      setSnackVisible(true);
      setReminderModalVisible(false);
    } catch (e) {
      Alert.alert(
        'Error',
        'Could not set reminder. Check notification permissions.'
      );
    }
  };

  const handleClearReminder = async (todoId) => {
    const todo = todos.find((t) => t.id === todoId);
    if (todo && todo.notificationId) {
      await cancelNotification(todo.notificationId);
    }
    clearReminder(todoId);
    setSnackMessage('Reminder cleared');
    setSnackVisible(true);
  };

  const openReminderModal = (todoId) => {
    setSelectedTodoId(todoId);
    setReminderMinutes('5');
    setReminderModalVisible(true);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Appbar.Header>
        <Appbar.Content title="Your Todos" />
      </Appbar.Header>
      <View style={styles.container}>
        <TextInput
          label="New todo"
          value={input}
          onChangeText={setInput}
          style={styles.input}
        />
        <Button
          mode="contained"
          onPress={() => {
            addTodo(input);
            setInput('');
          }}>
          Add
        </Button>

        <Divider style={{ marginVertical: 12 }} />
        {loading ? (
          <List.Item title="Loading saved todos..." />
        ) : error ? (
          <List.Item title={error} />
        ) : todos.length === 0 ? (
          <List.Item
            title="No todos yet"
            description="Add your first task above"
          />
        ) : (
          <List.Section>
            {todos.map((t) => (
              <TodoItem
                key={t.id}
                item={t}
                onToggle={toggleTodo}
                onDelete={deleteTodo}
                onSetReminder={() => openReminderModal(t.id)}
                onClearReminder={handleClearReminder}
              />
            ))}
          </List.Section>
        )}
      </View>
      <Snackbar
        visible={snackVisible}
        onDismiss={() => setSnackVisible(false)}
        duration={2000}>
        {snackMessage}
      </Snackbar>

      <Modal
        visible={reminderModalVisible}
        onDismiss={() => setReminderModalVisible(false)}
        contentContainerStyle={styles.modalContent}>
        <Text style={styles.modalTitle}>Set Reminder Time</Text>
        <TextInput
          label="Minutes until reminder"
          value={reminderMinutes}
          onChangeText={setReminderMinutes}
          keyboardType="number-pad"
          style={styles.modalInput}
        />
        <View style={styles.modalButtons}>
          <Button
            mode="outlined"
            onPress={() => setReminderModalVisible(false)}>
            Cancel
          </Button>
          <Button
            mode="contained"
            onPress={() => {
              const todo = todos.find((t) => t.id === selectedTodoId);
              if (todo) {
                handleSetReminder(selectedTodoId, todo.title, reminderMinutes);
              }
            }}>
            Set
          </Button>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  input: { marginBottom: Platform.select({ ios: 12, android: 8 }) },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    margin: 20,
    borderRadius: 8,
  },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
  modalInput: { marginBottom: 16 },
  modalButtons: { flexDirection: 'row', gap: 12, justifyContent: 'flex-end' },
});
