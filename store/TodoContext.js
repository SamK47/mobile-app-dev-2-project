import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'todos_v1';

export const useTodos = create((set) => {
  // Load initial state
  (async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          set({ todos: parsed, loading: false });
        }
      } else {
        set({ loading: false });
      }
    } catch (err) {
      set({ error: 'Failed to load saved data', loading: false });
    }
  })();

  return {
    todos: [],
    loading: true,
    error: null,

    addTodo: (title) => {
      const trimmed = (title || '').trim();
      if (!trimmed) return;
      set((state) => {
        const newTodos = [
          ...state.todos,
          {
            id: Date.now().toString(),
            title: trimmed,
            done: false,
            reminderTime: null,
            notificationId: null,
          },
        ];
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newTodos));
        return { todos: newTodos };
      });
    },

    toggleTodo: (id) => {
      set((state) => {
        const newTodos = state.todos.map((t) =>
          t.id === id ? { ...t, done: !t.done } : t
        );
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newTodos));
        return { todos: newTodos };
      });
    },

    deleteTodo: (id) => {
      set((state) => {
        const newTodos = state.todos.filter((t) => t.id !== id);
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newTodos));
        return { todos: newTodos };
      });
    },

    setReminder: (id, reminderTime, notificationId) => {
      set((state) => {
        const newTodos = state.todos.map((t) =>
          t.id === id ? { ...t, reminderTime, notificationId } : t
        );
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newTodos));
        return { todos: newTodos };
      });
    },

    clearReminder: (id) => {
      set((state) => {
        const newTodos = state.todos.map((t) =>
          t.id === id ? { ...t, reminderTime: null, notificationId: null } : t
        );
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newTodos));
        return { todos: newTodos };
      });
    },

    clearAll: async () => {
      set({ todos: [] });
      try {
        await AsyncStorage.removeItem(STORAGE_KEY);
      } catch (e) {
        //
      }
    },
  };
});
