import React from 'react';
import { View, StyleSheet } from 'react-native';
import { IconButton, List, Checkbox, Button, Text } from 'react-native-paper';

export default function TodoItem({
  item,
  onToggle,
  onDelete,
  onSetReminder,
  onClearReminder,
}) {
  const hasReminder = !!item.reminderTime;
  const reminderDate = hasReminder ? new Date(item.reminderTime) : null;

  return (
    <View style={styles.container}>
      <List.Item
        title={item.title}
        style={styles.item}
        left={() => (
          <Checkbox
            status={item.done ? 'checked' : 'unchecked'}
            onPress={() => onToggle(item.id)}
          />
        )}
        right={() => (
          <IconButton
            icon="delete"
            size={20}
            onPress={() => onDelete(item.id)}
          />
        )}
      />
      <View style={styles.reminderRow}>
        {hasReminder ? (
          <>
            <Text style={styles.reminderText}>
              ⏰{' '}
              {reminderDate.toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Text>
            <Button size="small" onPress={() => onClearReminder(item.id)}>
              Clear
            </Button>
          </>
        ) : (
          <Button
            size="small"
            onPress={() => onSetReminder(item.id, item.title)}>
            Set reminder
          </Button>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 8 },
  item: { paddingVertical: 0 },
  reminderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 8,
    gap: 8,
  },
  reminderText: { fontSize: 12, color: '#666', flex: 1 },
});
